import type { Phase, Room, RoomPatch } from './types'

export const PHASE_LABEL: Record<Phase, string> = {
  focus: 'Focus',
  short: 'Short break',
  long: 'Long break',
}

export function phaseDuration(r: Room, phase: Phase = r.phase): number {
  const min = phase === 'focus' ? r.focus_min : phase === 'short' ? r.short_break_min : r.long_break_min
  return min * 60_000
}

export function remainingMs(r: Room, now: number): number {
  if (r.status === 'running' && r.ends_at) return Math.max(0, Date.parse(r.ends_at) - now)
  if (r.status === 'paused' && r.remaining_ms != null) return r.remaining_ms
  return phaseDuration(r)
}

export function formatMs(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? h + ':' : ''}${mm.padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function nextPhase(r: Room): { phase: Phase; cycle: number } {
  if (r.phase === 'focus') {
    return { phase: r.cycle % r.cycles_before_long === 0 ? 'long' : 'short', cycle: r.cycle }
  }
  return { phase: 'focus', cycle: r.phase === 'long' ? 1 : r.cycle + 1 }
}

/** Focus sessions finished in the current set (for the cycle dots). */
export function completedInSet(r: Room): number {
  const done = r.phase === 'focus' ? r.cycle - 1 : r.cycle
  return Math.min(Math.max(done, 0), r.cycles_before_long)
}

const iso = (ms: number) => new Date(ms).toISOString()

type Build = (r: Room, now: number) => RoomPatch | null

const advance = (r: Room, now: number, run: boolean): RoomPatch => {
  const n = nextPhase(r)
  return {
    ...n,
    status: run ? 'running' : 'idle',
    ends_at: run ? iso(now + phaseDuration(r, n.phase)) : null,
    remaining_ms: null,
  }
}

export const timerActions = {
  start: ((r, now) => {
    if (r.status === 'running') return null
    const ms = r.status === 'paused' && r.remaining_ms != null ? r.remaining_ms : phaseDuration(r)
    return { status: 'running', ends_at: iso(now + ms), remaining_ms: null }
  }) as Build,

  pause: ((r, now) => {
    if (r.status !== 'running') return null
    return { status: 'paused', remaining_ms: Math.round(remainingMs(r, now)), ends_at: null }
  }) as Build,

  reset: ((r) => {
    if (r.status === 'idle') return null
    return { status: 'idle', ends_at: null, remaining_ms: null }
  }) as Build,

  skip: ((r, now) => advance(r, now, r.status === 'running')) as Build,

  /** Fired by every client when the clock hits zero; versioning makes only one win. */
  complete: ((r, now) => {
    if (r.status !== 'running' || remainingMs(r, now) > 0) return null
    return advance(r, now, r.auto_start)
  }) as Build,

  setPhase: (phase: Phase): Build => (r) =>
    r.phase === phase && r.status === 'idle'
      ? null
      : { phase, status: 'idle', ends_at: null, remaining_ms: null },
}
