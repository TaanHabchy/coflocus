import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, Link2, Loader2, Volume2, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { backend } from '../lib/backend'
import { ACCENTS, FONTS } from '../lib/looks'
import { themeIdOf } from '../lib/themes'
import { AVATAR_COLORS, setMe, useMe } from '../lib/me'
import { SOUNDS, playSound, type SoundKind } from '../lib/sound'
import type { Room, RoomPatch, ThemeMode } from '../lib/types'
import { ThemeLibrary } from './ThemeLibrary'
import { Avatar, IconButton, Section, Segmented, Stepper, Toggle } from './ui'

export type Tab = 'timer' | 'look' | 'you'

interface Props {
  open: boolean
  tab: Tab
  onTab: (t: Tab) => void
  onClose: () => void
  room: Room
  onEdit: (label: 'config' | 'look', patch: RoomPatch) => void
}

export function SettingsDrawer({ open, tab, onTab, onClose, room, onEdit }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-label="Settings"
            className="glass-strong fixed inset-y-2 right-2 z-50 flex w-[calc(100%-1rem)] max-w-sm flex-col rounded-3xl text-(--fg)"
            initial={{ x: '110%' }}
            animate={{ x: 0 }}
            exit={{ x: '110%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <header className="flex items-center justify-between px-5 pt-4 pb-2">
              <h2 className="text-lg font-medium">Settings</h2>
              <IconButton label="Close settings" onClick={onClose}>
                <X size={18} />
              </IconButton>
            </header>
            <div className="px-5 pb-2">
              <Segmented<Tab>
                value={tab}
                onChange={onTab}
                options={[
                  { id: 'timer', label: 'Timer' },
                  { id: 'look', label: 'Look' },
                  { id: 'you', label: 'You' },
                ]}
              />
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-6">
              {tab === 'timer' && <TimerTab room={room} onEdit={(p) => onEdit('config', p)} />}
              {tab === 'look' && <LookTab room={room} onEdit={(p) => onEdit('look', p)} />}
              {tab === 'you' && <YouTab />}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Shared({ children }: { children: ReactNode }) {
  return <p className="mt-1 mb-2 text-xs text-(--fg-muted)">{children}</p>
}

function TimerTab({ room, onEdit }: { room: Room; onEdit: (p: RoomPatch) => void }) {
  return (
    <>
      <Shared>Timer settings are shared with everyone in the room.</Shared>
      <Section title="Durations">
        <Stepper label="Focus" value={room.focus_min} min={1} max={180} suffix="min" onChange={(v) => onEdit({ focus_min: v })} />
        <Stepper label="Short break" value={room.short_break_min} min={1} max={60} suffix="min" onChange={(v) => onEdit({ short_break_min: v })} />
        <Stepper label="Long break" value={room.long_break_min} min={1} max={120} suffix="min" onChange={(v) => onEdit({ long_break_min: v })} />
      </Section>
      <Section title="Rhythm">
        <Stepper
          label="Focus sessions before long break"
          value={room.cycles_before_long}
          min={1}
          max={12}
          onChange={(v) => onEdit({ cycles_before_long: v, cycle: Math.min(room.cycle, v) })}
        />
        <Toggle label="Auto-start next phase" checked={room.auto_start} onChange={(v) => onEdit({ auto_start: v })} />
      </Section>
      <Section title="Presets">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Classic', f: 25, s: 5, l: 15 },
            { label: 'Deep', f: 50, s: 10, l: 20 },
            { label: 'Sprint', f: 15, s: 3, l: 10 },
          ].map((p) => {
            const active = room.focus_min === p.f && room.short_break_min === p.s && room.long_break_min === p.l
            return (
              <button
                key={p.label}
                onClick={() => onEdit({ focus_min: p.f, short_break_min: p.s, long_break_min: p.l })}
                className={`rounded-2xl px-3 py-2 text-left text-sm transition ${active ? 'ring-2 ring-(--accent)' : ''} bg-(--field) hover:bg-(--field-hover)`}
              >
                <div>{p.label}</div>
                <div className="text-xs text-(--fg-muted) tabular-nums">
                  {p.f}/{p.s}/{p.l}
                </div>
              </button>
            )
          })}
        </div>
      </Section>
    </>
  )
}

function LookTab({ room, onEdit }: { room: Room; onEdit: (p: RoomPatch) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState('')

  const upload = async (file: File | undefined) => {
    if (!file) return
    setError('')
    if (!/^(image|video)\//.test(file.type)) return setError('Choose an image or a video file.')
    if (file.size > 50 * 1024 * 1024) return setError('That file is over 50 MB.')
    setUploading(true)
    try {
      const url = await backend.uploadBackground(room.id, file)
      onEdit({ background_url: url })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const isUpload = themeIdOf(room.background_url) === null

  return (
    <>
      <Shared>The room's look is shared, so everyone sees your changes.</Shared>
      <Section title="Background">
        <div
          onDragOver={(e) => (e.preventDefault(), setDragging(true))}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            void upload(e.dataTransfer.files[0])
          }}
          onClick={() => fileRef.current?.click()}
          className={`relative flex h-28 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed text-sm transition ${
            dragging ? 'border-(--accent) bg-(--field-hover)' : 'border-(--glass-border) bg-(--field) hover:bg-(--field-hover)'
          }`}
        >
          {isUpload && !uploading && (
            <img src={room.background_url!} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" onError={(e) => (e.currentTarget.style.display = 'none')} />
          )}
          <span className="relative flex flex-col items-center gap-1">
            {uploading ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
            <span>{uploading ? 'Uploading…' : 'Drop an image or video, or click to upload'}</span>
            <span className="text-xs text-(--fg-muted)">JPG, PNG, WebP, GIF, MP4, WebM · up to 50 MB</span>
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/mp4,video/webm"
            hidden
            onChange={(e) => {
              void upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        {linkOpen ? (
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (/^https:\/\//.test(link.trim())) {
                onEdit({ background_url: link.trim() })
                setLink('')
                setLinkOpen(false)
              } else setError('Use an https:// image or video link.')
            }}
          >
            <input
              autoFocus
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://…/photo.jpg"
              className="min-w-0 flex-1 rounded-full bg-(--field) px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-(--accent)"
            />
            <button className="rounded-full px-4 text-sm font-medium text-neutral-900" style={{ background: 'var(--accent)' }}>
              Use
            </button>
          </form>
        ) : (
          <button onClick={() => setLinkOpen(true)} className="mt-3 flex items-center gap-1.5 text-xs text-(--fg-muted) hover:text-(--fg)">
            <Link2 size={14} /> Use an image link instead
          </button>
        )}
      </Section>

      <Section title="Theme library">
        <ThemeLibrary value={room.background_url} onPick={(id) => onEdit({ background_url: `theme:${id}` })} />
      </Section>

      <Section title="Accent">
        <div className="flex flex-wrap items-center gap-2">
          {ACCENTS.map((c) => (
            <button
              key={c}
              aria-label={`Accent ${c}`}
              onClick={() => onEdit({ accent: c })}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-transparent transition hover:scale-110 ${room.accent === c ? 'ring-2 ring-(--fg)' : ''}`}
              style={{ background: c }}
            />
          ))}
          <label
            className="relative h-8 w-8 cursor-pointer overflow-hidden rounded-full ring-1 ring-(--glass-border)"
            title="Custom color"
            style={{ background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }}
          >
            <input
              type="color"
              value={room.accent}
              onChange={(e) => onEdit({ accent: e.target.value })}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Custom accent color"
            />
          </label>
        </div>
      </Section>

      <Section title="Theme">
        <Segmented<ThemeMode>
          value={room.theme}
          onChange={(v) => onEdit({ theme: v })}
          options={[
            { id: 'dark', label: 'Dark' },
            { id: 'light', label: 'Light' },
          ]}
        />
      </Section>

      <Section title="Timer font">
        <div className="grid grid-cols-2 gap-2">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => onEdit({ font: f.id })}
              className={`rounded-2xl bg-(--field) px-3 py-2 text-left transition hover:bg-(--field-hover) ${room.font === f.id ? 'ring-2 ring-(--accent)' : ''}`}
              style={{ fontFamily: f.css }}
            >
              <div className="text-xl tabular-nums" style={{ fontWeight: room.timer_weight ?? 200 }}>25:00</div>
              <div className="text-xs text-(--fg-muted)">{f.label}</div>
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-3 py-2">
          <span className="w-16 text-sm text-(--fg-muted)">Boldness</span>
          <span className="text-xs text-(--fg-muted)" style={{ fontWeight: 100 }}>Aa</span>
          <input
            type="range"
            min={100}
            max={800}
            step={100}
            value={room.timer_weight ?? 200}
            onChange={(e) => onEdit({ timer_weight: Number(e.target.value) })}
            className="flex-1"
            aria-label="Timer boldness"
          />
          <span className="text-xs text-(--fg-muted)" style={{ fontWeight: 800 }}>Aa</span>
        </label>
      </Section>

      <Section title="Glass & overlay">
        <Range label="Blur" value={room.blur} min={0} max={40} onChange={(v) => onEdit({ blur: v })} />
        <Range label={room.theme === 'dark' ? 'Dim' : 'Fade'} value={room.dim} min={0} max={80} onChange={(v) => onEdit({ dim: v })} />
      </Section>
    </>
  )
}

function Range({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 py-2">
      <span className="w-12 text-sm text-(--fg-muted)">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1" />
      <span className="w-8 text-right text-xs text-(--fg-muted) tabular-nums">{value}</span>
    </label>
  )
}

function YouTab() {
  const me = useMe()
  return (
    <>
      <Shared>These settings only affect you.</Shared>
      <Section title="Profile">
        <div className="flex items-center gap-3">
          <Avatar name={me.name} color={me.color} size={40} />
          <input
            value={me.name}
            maxLength={32}
            onChange={(e) => setMe({ name: e.target.value })}
            placeholder="Your name"
            className="min-w-0 flex-1 rounded-full bg-(--field) px-4 py-2 outline-none focus:ring-2 focus:ring-(--accent)"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              aria-label={`Avatar color ${c}`}
              onClick={() => setMe({ color: c })}
              className={`h-7 w-7 rounded-full transition hover:scale-110 ${me.color === c ? 'ring-2 ring-(--fg) ring-offset-2 ring-offset-transparent' : ''}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </Section>
      <Section title="Phase-end sound">
        <Segmented<SoundKind> value={me.sound} onChange={(v) => (setMe({ sound: v }), playSound(v, me.volume))} options={SOUNDS} />
        <label className="mt-3 flex items-center gap-3">
          <Volume2 size={16} className="text-(--fg-muted)" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={me.volume}
            onChange={(e) => setMe({ volume: Number(e.target.value) })}
            onPointerUp={() => playSound(me.sound, me.volume)}
            className="flex-1"
          />
        </label>
      </Section>
      <Section title="Notifications">
        <Toggle
          label="Desktop notification when a phase ends"
          checked={me.notify && typeof Notification !== 'undefined' && Notification.permission !== 'denied'}
          onChange={async (v) => {
            if (v && typeof Notification !== 'undefined' && Notification.permission === 'default') {
              await Notification.requestPermission()
            }
            setMe({ notify: v })
          }}
        />
      </Section>
    </>
  )
}
