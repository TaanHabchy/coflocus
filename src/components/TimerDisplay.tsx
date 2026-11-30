import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { PHASE_LABEL, completedInSet, formatMs } from '../lib/timer'
import type { Phase, Room } from '../lib/types'

interface Props {
  room: Room
  remaining: number
  progress: number
  onToggle: () => void
  onSkip: () => void
  onReset: () => void
  onPhase: (p: Phase) => void
}

export function TimerDisplay({ room, remaining, progress, onToggle, onSkip, onReset, onPhase }: Props) {
  const running = room.status === 'running'
  const done = completedInSet(room)
  return (
    <div className="flex flex-col items-center text-(--fg)">
      <div className="glass mb-8 flex gap-1 rounded-full p-1">
        {(Object.keys(PHASE_LABEL) as Phase[]).map((p) => (
          <button
            key={p}
            onClick={() => onPhase(p)}
            className={`rounded-full px-4 py-1.5 text-sm transition sm:px-5 ${
              room.phase === p ? 'bg-(--fg) text-(--bg-invert)' : 'text-(--fg-muted) hover:text-(--fg)'
            }`}
          >
            {PHASE_LABEL[p]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={room.phase}
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="timer-digits text-[22vw] leading-none tracking-tight transition-[font-weight] duration-300 tabular-nums select-none sm:text-[11rem] md:text-[13rem]"
          style={{ fontWeight: room.timer_weight ?? 200 }}
          aria-live="off"
        >
          {formatMs(remaining)}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 h-1 w-64 overflow-hidden rounded-full bg-(--field-hover) sm:w-80">
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-linear"
          style={{ width: `${progress * 100}%`, background: 'var(--accent)' }}
        />
      </div>

      <div className="mt-4 flex items-center gap-2" aria-label={`Session ${room.cycle} of ${room.cycles_before_long}`}>
        {Array.from({ length: room.cycles_before_long }, (_, i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full transition"
            style={{
              background: i < done ? 'var(--accent)' : 'var(--field-hover)',
              outline: i === done && room.phase === 'focus' ? '1px solid var(--accent)' : 'none',
              outlineOffset: 2,
            }}
          />
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={onReset}
          aria-label="Reset (R)"
          title="Reset (R)"
          className="glass grid h-12 w-12 place-items-center rounded-full transition hover:scale-105 active:scale-95"
        >
          <RotateCcw size={18} />
        </button>
        <button
          onClick={onToggle}
          aria-label={running ? 'Pause (Space)' : 'Start (Space)'}
          title={running ? 'Pause (Space)' : 'Start (Space)'}
          className="flex h-14 min-w-36 items-center justify-center gap-2 rounded-full px-8 text-base font-medium text-neutral-900 shadow-lg shadow-black/20 transition hover:scale-[1.03] hover:brightness-105 active:scale-95"
          style={{ background: 'var(--accent)' }}
        >
          {running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          {running ? 'Pause' : room.status === 'paused' ? 'Resume' : 'Start'}
        </button>
        <button
          onClick={onSkip}
          aria-label="Skip (S)"
          title="Skip (S)"
          className="glass grid h-12 w-12 place-items-center rounded-full transition hover:scale-105 active:scale-95"
        >
          <SkipForward size={18} />
        </button>
      </div>
    </div>
  )
}
