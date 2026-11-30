export type Phase = 'focus' | 'short' | 'long'
export type Status = 'idle' | 'running' | 'paused'
export type ThemeMode = 'light' | 'dark'

export interface Room {
  id: string
  name: string
  focus_min: number
  short_break_min: number
  long_break_min: number
  cycles_before_long: number
  auto_start: boolean
  phase: Phase
  cycle: number
  status: Status
  ends_at: string | null
  remaining_ms: number | null
  version: number
  last_actor: string | null
  last_action: string | null
  background_url: string | null
  accent: string
  theme: ThemeMode
  font: string
  blur: number
  dim: number
  timer_weight: number
  created_at?: string
  updated_at?: string
}

export type RoomPatch = Partial<Omit<Room, 'id' | 'version'>>

export interface Member {
  id: string
  name: string
  color: string
  task: string
  joinedAt: number
}

export const DEFAULT_ROOM: Omit<Room, 'id'> = {
  name: 'Focus room',
  focus_min: 25,
  short_break_min: 5,
  long_break_min: 15,
  cycles_before_long: 4,
  auto_start: true,
  phase: 'focus',
  cycle: 1,
  status: 'idle',
  ends_at: null,
  remaining_ms: null,
  version: 0,
  last_actor: null,
  last_action: null,
  background_url: 'gradient:dusk',
  accent: '#f4a261',
  theme: 'dark',
  font: 'outfit',
  blur: 16,
  dim: 30,
  timer_weight: 200,
}
