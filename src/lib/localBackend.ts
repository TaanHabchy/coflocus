import type { Backend } from './backend'
import { DEFAULT_ROOM, type Member, type Room } from './types'

/**
 * Demo backend used when Supabase env vars are missing.
 * Syncs rooms and presence between tabs of the same browser via BroadcastChannel.
 */
type Msg =
  | { type: 'room'; room: Room }
  | { type: 'hello'; roomId: string; member: Member; reply?: boolean }
  | { type: 'bye'; roomId: string; id: string }

export function createLocalBackend(): Backend {
  const bc = new BroadcastChannel('cofocus-local')
  const roomListeners = new Set<(r: Room) => void>()
  const msgListeners = new Set<(m: Msg) => void>()
  bc.onmessage = (e: MessageEvent<Msg>) => {
    const msg = e.data
    if (msg.type === 'room') roomListeners.forEach((l) => l(msg.room))
    msgListeners.forEach((l) => l(msg))
  }
  const k = (id: string) => `cofocus:local-room:${id}`
  const read = (id: string): Room | null => {
    const raw = localStorage.getItem(k(id))
    return raw ? (JSON.parse(raw) as Room) : null
  }
  const write = (r: Room) => {
    localStorage.setItem(k(r.id), JSON.stringify(r))
    bc.postMessage({ type: 'room', room: r } satisfies Msg)
    roomListeners.forEach((l) => l(r))
  }

  return {
    mode: 'local',
    async init() {},
    async clockOffset() {
      return 0
    },
    async createRoom({ id, name }) {
      const room: Room = { ...DEFAULT_ROOM, id, name, created_at: new Date().toISOString() }
      write(room)
      return room
    },
    async getRoom(id) {
      return read(id)
    },
    async updateRoom(id, version, patch) {
      const cur = read(id)
      if (!cur || cur.version !== version) return null
      const next: Room = { ...cur, ...patch, version: version + 1, updated_at: new Date().toISOString() }
      write(next)
      return next
    },
    subscribeRoom(id, onChange, onReconnect) {
      const l = (r: Room) => r.id === id && onChange(r)
      roomListeners.add(l)
      queueMicrotask(() => onReconnect?.())
      return () => roomListeners.delete(l)
    },
    joinPresence(roomId, me, onSync) {
      let self = me
      const others = new Map<string, { m: Member; seen: number }>()
      const emit = () => onSync([self, ...[...others.values()].map((o) => o.m)])
      const hello = (reply = false) => bc.postMessage({ type: 'hello', roomId, member: self, reply } satisfies Msg)
      const onMsg = (msg: Msg) => {
        if (msg.type === 'room' || msg.roomId !== roomId) return
        if (msg.type === 'hello' && msg.member.id !== self.id) {
          const isNew = !others.has(msg.member.id)
          others.set(msg.member.id, { m: msg.member, seen: Date.now() })
          if (isNew && !msg.reply) hello(true)
          emit()
        } else if (msg.type === 'bye') {
          others.delete(msg.id)
          emit()
        }
      }
      msgListeners.add(onMsg)
      hello()
      emit()
      const beat = setInterval(() => {
        hello(true)
        const cutoff = Date.now() - 8000
        let changed = false
        others.forEach((o, id) => {
          if (o.seen < cutoff) (others.delete(id), (changed = true))
        })
        if (changed) emit()
      }, 3000)
      const bye = () => bc.postMessage({ type: 'bye', roomId, id: self.id } satisfies Msg)
      window.addEventListener('pagehide', bye)
      return {
        update(m) {
          self = m
          hello(true)
          emit()
        },
        leave() {
          clearInterval(beat)
          msgListeners.delete(onMsg)
          window.removeEventListener('pagehide', bye)
          bye()
        },
      }
    },
    async uploadBackground(_roomId, file) {
      if (!file.type.startsWith('image/')) {
        throw new Error('Video backgrounds need Supabase storage. Images work in demo mode.')
      }
      return downscale(file, 1920, 0.82)
    },
  }
}

async function downscale(file: File, max: number, quality: number): Promise<string> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}
