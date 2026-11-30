import { useCallback, useEffect, useRef, useState } from 'react'
import { backend } from '../lib/backend'
import { getMe } from '../lib/me'
import type { Room, RoomPatch } from '../lib/types'

export type RoomState = 'loading' | 'ready' | 'missing' | 'error'
export type Build = (room: Room, now: number) => RoomPatch | null

interface Options {
  /** Called for changes made by someone else (not this tab). */
  onRemoteChange?: (room: Room, prev: Room) => void
  /** Called for every new version, local or remote. */
  onChange?: (room: Room, prev: Room) => void
}

export function useRoom(id: string, opts: Options = {}) {
  const [room, setRoom] = useState<Room | null>(null)
  const [state, setState] = useState<RoomState>('loading')
  const [offset, setOffset] = useState(0)
  const roomRef = useRef<Room | null>(null)
  const offsetRef = useRef(0)
  const ownVersions = useRef(new Set<number>())
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const optsRef = useRef(opts)
  optsRef.current = opts

  const apply = useCallback((next: Room) => {
    const prev = roomRef.current
    if (prev && next.version <= prev.version) return
    roomRef.current = next
    setRoom(next)
    if (prev) {
      optsRef.current.onChange?.(next, prev)
      if (!ownVersions.current.has(next.version)) optsRef.current.onRemoteChange?.(next, prev)
    }
  }, [])

  const refetch = useCallback(async () => {
    const fresh = await backend.getRoom(id)
    if (fresh) apply(fresh)
    return fresh
  }, [id, apply])

  useEffect(() => {
    let cancelled = false
    roomRef.current = null
    setRoom(null)
    setState('loading')
    ;(async () => {
      try {
        await backend.init()
        const [r, off] = await Promise.all([backend.getRoom(id), backend.clockOffset()])
        if (cancelled) return
        offsetRef.current = off
        setOffset(off)
        if (!r) return setState('missing')
        apply(r)
        setState('ready')
      } catch (e) {
        console.error(e)
        if (!cancelled) setState('error')
      }
    })()
    const unsub = backend.subscribeRoom(id, apply, () => void refetch().catch(() => {}))
    const onVisible = () => document.visibilityState === 'visible' && void refetch().catch(() => {})
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      unsub()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [id, apply, refetch])

  /**
   * Apply a change computed from the latest room state. Actions are serialized per tab and
   * guarded by `version`, so concurrent clicks from different people resolve to one winner.
   * `retry` re-applies the patch on top of the winner (use for absolute settings, not toggles).
   */
  const act = useCallback(
    (label: string, build: Build, { retry = false } = {}): Promise<boolean> => {
      const run = async () => {
        for (let attempt = 0; attempt < (retry ? 3 : 1); attempt++) {
          const r = roomRef.current
          if (!r) return false
          const patch = build(r, Date.now() + offsetRef.current)
          if (!patch) return false
          const updated = await backend.updateRoom(r.id, r.version, {
            ...patch,
            last_actor: getMe().name || 'Someone',
            last_action: label,
          })
          if (updated) {
            ownVersions.current.add(updated.version)
            apply(updated)
            return true
          }
          await refetch()
        }
        return false
      }
      const p = queue.current.then(run, run)
      queue.current = p.catch(() => {})
      return p
    },
    [apply, refetch],
  )

  return { room, state, offset, act }
}
