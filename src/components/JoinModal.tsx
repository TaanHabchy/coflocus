import { motion } from 'framer-motion'
import { useState } from 'react'
import { AVATAR_COLORS, setMe, useMe } from '../lib/me'
import { unlockAudio } from '../lib/sound'
import { Avatar } from './ui'

export function JoinModal({ roomName, count }: { roomName: string; count: number }) {
  const me = useMe()
  const [name, setName] = useState(me.name)
  const [color, setColor] = useState(me.color)
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
      <motion.form
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          unlockAudio()
          setMe({ name: name.trim(), color })
        }}
        className="glass-strong w-full max-w-sm rounded-3xl p-6 text-(--fg)"
      >
        <p className="text-sm text-(--fg-muted)">You're joining</p>
        <h2 className="mt-1 text-2xl font-medium">{roomName}</h2>
        <p className="mt-1 text-sm text-(--fg-muted)">
          {count > 0 ? `${count} ${count === 1 ? 'person is' : 'people are'} here already.` : 'Be the first one in the flow.'}
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Avatar name={name} color={color} size={44} />
          <input
            autoFocus
            value={name}
            maxLength={32}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="min-w-0 flex-1 rounded-full bg-(--field) px-4 py-2.5 outline-none focus:ring-2 focus:ring-(--accent)"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {AVATAR_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full transition hover:scale-110 ${color === c ? 'ring-2 ring-(--fg) ring-offset-2 ring-offset-transparent' : ''}`}
              style={{ background: c }}
            />
          ))}
        </div>
        <button
          disabled={!name.trim()}
          className="mt-6 w-full rounded-full py-3 font-medium text-neutral-900 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
        >
          Join the flow
        </button>
      </motion.form>
    </div>
  )
}
