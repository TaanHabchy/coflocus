import { useEffect, useRef, useState } from 'react'
import { backend, type PresenceHandle } from '../lib/backend'
import { TAB_ID, type MeSettings } from '../lib/me'
import type { Member } from '../lib/types'

export function usePresence(roomId: string, me: MeSettings, enabled: boolean) {
  const [members, setMembers] = useState<Member[]>([])
  const handle = useRef<PresenceHandle | null>(null)
  const joinedAt = useRef(Date.now())
  const self: Member = { id: TAB_ID, name: me.name, color: me.color, task: me.task, joinedAt: joinedAt.current }
  const selfRef = useRef(self)
  selfRef.current = self

  useEffect(() => {
    if (!enabled) return
    let h: PresenceHandle | null = null
    let cancelled = false
    backend.init().then(() => {
      if (cancelled) return
      h = backend.joinPresence(roomId, selfRef.current, (list) =>
        setMembers([...list].sort((a, b) => a.joinedAt - b.joinedAt)),
      )
      handle.current = h
    })
    return () => {
      cancelled = true
      h?.leave()
      handle.current = null
    }
  }, [roomId, enabled])

  useEffect(() => {
    handle.current?.update(selfRef.current)
  }, [me.name, me.color, me.task])

  return members
}
