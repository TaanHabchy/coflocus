import type { Member, Room, RoomPatch } from './types'
import { createSupabaseBackend } from './supabaseBackend'
import { createLocalBackend } from './localBackend'

export interface PresenceHandle {
  update(me: Member): void
  leave(): void
}

export interface Backend {
  mode: 'supabase' | 'local'
  init(): Promise<void>
  /** serverTime - localTime, in ms */
  clockOffset(): Promise<number>
  createRoom(room: Pick<Room, 'id' | 'name'>): Promise<Room>
  getRoom(id: string): Promise<Room | null>
  /** Optimistic-concurrency update. Resolves null when `version` is stale. */
  updateRoom(id: string, version: number, patch: RoomPatch): Promise<Room | null>
  subscribeRoom(id: string, onChange: (room: Room) => void, onReconnect?: () => void): () => void
  joinPresence(roomId: string, me: Member, onSync: (members: Member[]) => void): PresenceHandle
  uploadBackground(roomId: string, file: File): Promise<string>
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const backend: Backend = url && key ? createSupabaseBackend(url, key) : createLocalBackend()
