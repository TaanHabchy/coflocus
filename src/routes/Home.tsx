import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Background } from '../components/Background'
import { backend } from '../lib/backend'
import { getRecent } from '../lib/me'
import { makeRoomId, parseRoomInput } from '../lib/slug'

export function Home() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [join, setJoin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const recent = getRecent()

  const create = async () => {
    setBusy(true)
    setError('')
    try {
      await backend.init()
      const id = makeRoomId()
      await backend.createRoom({ id, name: name.trim() || 'Focus room' })
      navigate(`/r/${id}`)
    } catch (e) {
      console.error(e)
      setError('Couldn’t create the room. Check the Supabase setup.')
      setBusy(false)
    }
  }

  return (
    <div data-theme="dark" style={{ '--accent': '#f4a261', '--blur': '18px' } as CSSProperties} className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-12 text-(--fg)">
      <Background url="gradient:dusk" dim={25} theme="dark" />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full max-w-md flex-col items-center text-center"
      >
        <h1 className="text-6xl font-extralight tracking-tight sm:text-7xl">cofocus</h1>
        <p className="mt-3 text-(--fg-muted)">Focus together. One timer, the whole team in flow.</p>

        <form
          className="glass-strong mt-10 w-full rounded-3xl p-5 text-left"
          onSubmit={(e) => {
            e.preventDefault()
            void create()
          }}
        >
          <label className="text-xs font-medium tracking-[0.14em] text-(--fg-muted) uppercase" htmlFor="room-name">
            New room
          </label>
          <input
            id="room-name"
            value={name}
            maxLength={48}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name it (optional), like Design team deep work"
            className="mt-2 w-full rounded-full bg-(--field) px-4 py-2.5 text-sm outline-none placeholder:text-(--fg-muted) focus:ring-2 focus:ring-(--accent)"
          />
          <button
            disabled={busy}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3 font-medium text-neutral-900 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
            style={{ background: 'var(--accent)' }}
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            Start a flow room
          </button>
          {error && <p className="mt-2 text-xs text-red-300">{error}</p>}

          <div className="my-5 flex items-center gap-3 text-xs text-(--fg-muted)">
            <span className="h-px flex-1 bg-(--glass-border)" /> or join one <span className="h-px flex-1 bg-(--glass-border)" />
          </div>
          <div className="flex gap-2">
            <input
              value={join}
              onChange={(e) => setJoin(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  const id = parseRoomInput(join)
                  if (id) navigate(`/r/${id}`)
                }
              }}
              placeholder="Paste an invite link or code"
              className="min-w-0 flex-1 rounded-full bg-(--field) px-4 py-2.5 text-sm outline-none placeholder:text-(--fg-muted) focus:ring-2 focus:ring-(--accent)"
            />
            <button
              type="button"
              aria-label="Join room"
              disabled={!parseRoomInput(join)}
              onClick={() => {
                const id = parseRoomInput(join)
                if (id) navigate(`/r/${id}`)
              }}
              className="grid h-10 w-10 place-items-center rounded-full bg-(--field-hover) transition hover:bg-(--fg) hover:text-(--bg-invert) disabled:opacity-40"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </form>

        {recent.length > 0 && (
          <div className="mt-6 w-full">
            <p className="mb-2 text-xs tracking-[0.14em] text-(--fg-muted) uppercase">Recent rooms</p>
            <div className="flex flex-wrap justify-center gap-2">
              {recent.map((r) => (
                <Link key={r.id} to={`/r/${r.id}`} className="glass rounded-full px-4 py-1.5 text-sm transition hover:scale-[1.03]">
                  {r.name}
                </Link>
              ))}
            </div>
          </div>
        )}
        {backend.mode === 'local' && (
          <p className="mt-8 max-w-sm text-xs text-(--fg-muted)">
            Demo mode: rooms sync between tabs in this browser. Add your Supabase keys to share rooms with coworkers.
          </p>
        )}
      </motion.div>
    </div>
  )
}
