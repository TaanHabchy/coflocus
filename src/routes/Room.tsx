import { Expand, Loader2, Minimize, Settings2, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Background } from '../components/Background'
import { JoinModal } from '../components/JoinModal'
import { Participants } from '../components/Participants'
import { SettingsDrawer, type Tab } from '../components/SettingsDrawer'
import { TimerDisplay } from '../components/TimerDisplay'
import { Toasts, useToasts } from '../components/Toasts'
import { IconButton } from '../components/ui'
import { useCountdown } from '../hooks/useCountdown'
import { usePresence } from '../hooks/usePresence'
import { useRoom } from '../hooks/useRoom'
import { backend } from '../lib/backend'
import { fontCss } from '../lib/looks'
import { TAB_ID, getMe, pushRecent, useMe } from '../lib/me'
import { playSound, unlockAudio } from '../lib/sound'
import { PHASE_LABEL, formatMs, remainingMs, timerActions } from '../lib/timer'
import { DEFAULT_ROOM, type Room, type RoomPatch } from '../lib/types'

function describe(r: Room, prev: Room): string | null {
  const who = r.last_actor || 'Someone'
  const phase = PHASE_LABEL[r.phase].toLowerCase()
  switch (r.last_action) {
    case 'start':
      return `${who} started ${phase}`
    case 'resume':
      return `${who} resumed the timer`
    case 'pause':
      return `${who} paused the timer`
    case 'skip':
      return `${who} skipped to ${phase}`
    case 'reset':
      return `${who} reset the timer`
    case 'phase':
      return `${who} switched to ${phase}`
    case 'config':
      return `${who} updated the timer`
    case 'look':
      return `${who} changed the room's look`
    case 'rename':
      return r.name !== prev.name ? `${who} renamed the room` : null
    default:
      return null
  }
}

function phaseEnded(r: Room, prev: Room) {
  const me = getMe()
  playSound(me.sound, me.volume)
  if (me.notify && document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification(`${PHASE_LABEL[prev.phase]} complete`, {
      body: r.status === 'running' ? `${PHASE_LABEL[r.phase]} has started.` : `Ready for ${PHASE_LABEL[r.phase].toLowerCase()}.`,
      tag: 'cofocus-phase',
    })
  }
}

export function RoomPage() {
  const { roomId = '' } = useParams()
  const navigate = useNavigate()
  const me = useMe()
  const { toasts, push } = useToasts()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('timer')
  const [fullscreen, setFullscreen] = useState(false)

  const { room: serverRoom, state, offset, act } = useRoom(roomId, {
    onRemoteChange: (r, prev) => {
      const msg = describe(r, prev)
      if (msg) push(msg)
    },
    onChange: (r, prev) => {
      if (r.last_action === 'complete' && (r.phase !== prev.phase || r.cycle !== prev.cycle)) phaseEnded(r, prev)
    },
  })

  // Debounced, coalesced edits so sliders and steppers don't flood the room with versions.
  const [draft, setDraft] = useState<RoomPatch>({})
  const pending = useRef<{ label: string; patch: RoomPatch }>({ label: 'config', patch: {} })
  const flushTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const flush = useCallback(async () => {
    const { label, patch } = pending.current
    pending.current = { label, patch: {} }
    if (!Object.keys(patch).length) return
    await act(label, () => patch, { retry: true })
    setDraft((d) => {
      const next = { ...d } as Record<string, unknown>
      for (const k of Object.keys(patch)) if (next[k] === (patch as Record<string, unknown>)[k]) delete next[k]
      return next as RoomPatch
    })
  }, [act])
  const edit = useCallback(
    (label: string, patch: RoomPatch) => {
      setDraft((d) => ({ ...d, ...patch }))
      if (pending.current.label !== label && Object.keys(pending.current.patch).length) void flush()
      pending.current = { label, patch: { ...pending.current.patch, ...patch } }
      clearTimeout(flushTimer.current)
      flushTimer.current = setTimeout(() => void flush(), 350)
    },
    [flush],
  )

  const room = serverRoom ? { ...serverRoom, ...draft } : null
  const { remaining, progress } = useCountdown(room, offset)
  const joined = !!me.name.trim()
  const members = usePresence(roomId, me, state === 'ready').filter((m) => m.name.trim())

  useEffect(() => {
    if (serverRoom) pushRecent({ id: serverRoom.id, name: serverRoom.name })
  }, [serverRoom?.id, serverRoom?.name]) // eslint-disable-line react-hooks/exhaustive-deps

  // Schedule completion exactly at ends_at (a single timeout survives background-tab throttling better than ticks).
  useEffect(() => {
    if (!serverRoom || serverRoom.status !== 'running' || !serverRoom.ends_at) return
    let t: ReturnType<typeof setTimeout>
    const check = () => {
      const r = serverRoom
      const left = remainingMs(r, Date.now() + offset)
      if (left > 0) t = setTimeout(check, Math.min(left + 30, 60_000))
      else void act('complete', timerActions.complete)
    }
    check()
    return () => clearTimeout(t)
  }, [serverRoom, offset, act])

  const toggle = useCallback(() => {
    unlockAudio()
    if (serverRoom?.status === 'running') void act('pause', timerActions.pause)
    else void act(serverRoom?.status === 'paused' ? 'resume' : 'start', timerActions.start)
  }, [act, serverRoom?.status])
  const skip = useCallback(() => void act('skip', timerActions.skip), [act])
  const reset = useCallback(() => void act('reset', timerActions.reset), [act])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable=true]') || e.metaKey || e.ctrlKey || e.altKey || !joined) return
      if (e.code === 'Space') (e.preventDefault(), toggle())
      else if (e.key === 's') skip()
      else if (e.key === 'r') reset()
      else if (e.key === 'f') toggleFullscreen()
      else if (e.key === ',') setSettingsOpen((o) => !o)
      else if (e.key === 'Escape') setSettingsOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, skip, reset, joined])

  useEffect(() => {
    const on = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  useEffect(() => {
    if (!room) return
    const icon = room.status === 'running' ? (room.phase === 'focus' ? '●' : '◐') : '❚❚'
    document.title = room.status === 'idle' ? `${room.name} · cofocus` : `${icon} ${formatMs(remaining)} · ${PHASE_LABEL[room.phase]}`
    return () => {
      document.title = 'cofocus'
    }
  }, [room?.status, room?.phase, room?.name, remaining]) // eslint-disable-line react-hooks/exhaustive-deps

  const look = room ?? { ...DEFAULT_ROOM, id: '' }
  const vars = {
    '--accent': look.accent,
    '--blur': `${look.blur}px`,
    fontFamily: fontCss(look.font),
  } as CSSProperties

  const invite = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/r/${roomId}`)
      push('Invite link copied')
    } catch {
      push(`Share this link: ${location.origin}/r/${roomId}`)
    }
  }

  return (
    <div data-theme={look.theme} style={vars} className="relative flex min-h-dvh flex-col text-(--fg)">
      <Background url={look.background_url} dim={look.dim} theme={look.theme} />
      <Toasts toasts={toasts} />

      {state === 'loading' && (
        <div className="grid flex-1 place-items-center">
          <Loader2 className="animate-spin opacity-70" />
        </div>
      )}

      {(state === 'missing' || state === 'error') && (
        <div className="grid flex-1 place-items-center p-4">
          <div className="glass-strong max-w-sm rounded-3xl p-6 text-center">
            <h1 className="text-xl font-medium">{state === 'missing' ? 'This room doesn’t exist' : 'Couldn’t connect'}</h1>
            <p className="mt-2 text-sm text-(--fg-muted)">
              {state === 'missing'
                ? 'Check the link, or start a fresh room.'
                : 'The room server couldn’t be reached. Check your connection or the Supabase settings.'}
            </p>
            <button onClick={() => navigate('/')} className="mt-5 rounded-full px-5 py-2.5 font-medium text-neutral-900" style={{ background: 'var(--accent)' }}>
              Back to start
            </button>
          </div>
        </div>
      )}

      {room && state === 'ready' && (
        <>
          <header className="flex items-center justify-between gap-2 p-3 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" className="text-lg font-medium tracking-tight opacity-90 hover:opacity-100">
                cofocus
              </Link>
              <span className="text-(--fg-muted)">/</span>
              <RoomName name={room.name} onRename={(name) => void act('rename', () => ({ name }), { retry: true })} />
            </div>
            <div className="flex items-center gap-1">
              <button onClick={invite} className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm transition hover:scale-[1.03] active:scale-95">
                <UserPlus size={16} /> <span className="hidden sm:inline">Invite</span>
              </button>
              <IconButton label="Fullscreen (F)" onClick={toggleFullscreen} className="hidden sm:grid">
                {fullscreen ? <Minimize size={18} /> : <Expand size={18} />}
              </IconButton>
              <IconButton label="Settings (,)" onClick={() => setSettingsOpen(true)}>
                <Settings2 size={18} />
              </IconButton>
            </div>
          </header>

          <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-6">
            <TimerDisplay
              room={room}
              remaining={remaining}
              progress={progress}
              onToggle={toggle}
              onSkip={skip}
              onReset={reset}
              onPhase={(p) => void act('phase', timerActions.setPhase(p))}
            />
          </main>

          <footer className="flex items-end justify-between gap-2 p-3 sm:p-5">
            <Participants members={members} selfId={TAB_ID} />
            {backend.mode === 'local' && (
              <span className="glass hidden rounded-full px-3 py-1.5 text-xs text-(--fg-muted) sm:inline" title="Add Supabase keys to sync across computers">
                Demo mode · syncs between tabs only
              </span>
            )}
          </footer>

          <SettingsDrawer open={settingsOpen} tab={tab} onTab={setTab} onClose={() => setSettingsOpen(false)} room={room} onEdit={edit} />
          {!joined && <JoinModal roomName={room.name} count={members.length} />}
        </>
      )}
    </div>
  )
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => {})
}

function RoomName({ name, onRename }: { name: string; onRename: (n: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(name)
  useEffect(() => setValue(name), [name])
  if (!editing)
    return (
      <button onClick={() => setEditing(true)} className="truncate text-(--fg-muted) transition hover:text-(--fg)" title="Rename room">
        {name}
      </button>
    )
  const commit = () => {
    setEditing(false)
    const v = value.trim()
    if (v && v !== name) onRename(v.slice(0, 48))
    else setValue(name)
  }
  return (
    <input
      autoFocus
      value={value}
      maxLength={48}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'Escape') (setValue(name), setEditing(false))
      }}
      className="w-48 min-w-0 rounded-full bg-(--field) px-3 py-1 outline-none focus:ring-2 focus:ring-(--accent)"
    />
  )
}
