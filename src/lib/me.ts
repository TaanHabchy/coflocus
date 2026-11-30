import { useSyncExternalStore } from 'react'
import { load, save } from './storage'
import type { SoundKind } from './sound'

export interface MeSettings {
  name: string
  color: string
  task: string
  sound: SoundKind
  volume: number
  notify: boolean
}

export const AVATAR_COLORS = ['#f4a261', '#e76f51', '#e9c46a', '#2a9d8f', '#8ecae6', '#a78bfa', '#f472b6', '#84cc16']

const KEY = 'cofocus:me'
let state: MeSettings = load<MeSettings>(KEY, {
  name: '',
  color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
  task: '',
  sound: 'bell',
  volume: 0.6,
  notify: true,
})
const listeners = new Set<() => void>()

export function setMe(patch: Partial<MeSettings>) {
  state = { ...state, ...patch }
  save(KEY, state)
  listeners.forEach((l) => l())
}

export function getMe() {
  return state
}

export function useMe(): MeSettings {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )
}

/** randomUUID only exists on https/localhost; coworkers may open the app over http on the LAN. */
export function uid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

/** Stable per-tab id so the same person in two tabs shows twice rather than flickering. */
export const TAB_ID = (() => {
  try {
    const existing = sessionStorage.getItem('cofocus:tab')
    if (existing) return existing
    const id = uid()
    sessionStorage.setItem('cofocus:tab', id)
    return id
  } catch {
    return uid()
  }
})()

export interface RecentRoom {
  id: string
  name: string
  at: number
}

export function getRecent(): RecentRoom[] {
  return load<{ list: RecentRoom[] }>('cofocus:recent', { list: [] }).list
}

export function pushRecent(r: Omit<RecentRoom, 'at'>) {
  const list = [{ ...r, at: Date.now() }, ...getRecent().filter((x) => x.id !== r.id)].slice(0, 6)
  save('cofocus:recent', { list })
}
