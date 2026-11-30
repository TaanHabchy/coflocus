import { createClient } from '@supabase/supabase-js'
import type { Backend } from './backend'
import type { Member, Room } from './types'

export function createSupabaseBackend(url: string, key: string): Backend {
  const sb = createClient(url, key)
  let ready: Promise<void> | null = null

  return {
    mode: 'supabase',

    init() {
      ready ??= (async () => {
        const { data } = await sb.auth.getSession()
        if (!data.session) {
          const { error } = await sb.auth.signInAnonymously()
          if (error) throw error
        }
      })()
      return ready
    },

    async clockOffset() {
      const samples: number[] = []
      for (let i = 0; i < 3; i++) {
        const t0 = Date.now()
        const { data, error } = await sb.rpc('server_now')
        const t1 = Date.now()
        if (error || !data) continue
        samples.push(Date.parse(data as string) - (t0 + t1) / 2)
      }
      if (!samples.length) return 0
      samples.sort((a, b) => a - b)
      return samples[Math.floor(samples.length / 2)]
    },

    async createRoom(room) {
      const { data, error } = await sb.from('rooms').insert(room).select().single()
      if (error) throw error
      return data as Room
    },

    async getRoom(id) {
      const { data, error } = await sb.from('rooms').select('*').eq('id', id).maybeSingle()
      if (error) throw error
      return (data as Room) ?? null
    },

    async updateRoom(id, version, patch) {
      const { data, error } = await sb
        .from('rooms')
        .update({ ...patch, version: version + 1 })
        .eq('id', id)
        .eq('version', version)
        .select()
        .maybeSingle()
      if (error) throw error
      return (data as Room) ?? null
    },

    subscribeRoom(id, onChange, onReconnect) {
      const ch = sb
        .channel(`room-row:${id}`)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${id}` }, (p) =>
          onChange(p.new as Room),
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') onReconnect?.()
        })
      return () => {
        sb.removeChannel(ch)
      }
    },

    joinPresence(roomId, me, onSync) {
      let current = me
      let subscribed = false
      const ch = sb.channel(`presence:${roomId}`, { config: { presence: { key: me.id } } })
      ch.on('presence', { event: 'sync' }, () => {
        const state = ch.presenceState<Member>()
        const members = Object.values(state)
          .map((metas) => metas[metas.length - 1])
          .filter(Boolean)
          .map(({ id, name, color, task, joinedAt }) => ({ id, name, color, task, joinedAt }))
        onSync(members)
      })
      ch.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          subscribed = true
          ch.track(current)
        }
      })
      return {
        update(m) {
          current = m
          if (subscribed) ch.track(m)
        },
        leave() {
          ch.untrack()
          sb.removeChannel(ch)
        },
      }
    },

    async uploadBackground(roomId, file) {
      const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
      const path = `${roomId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      const { error } = await sb.storage
        .from('backgrounds')
        .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
      if (error) throw error
      return sb.storage.from('backgrounds').getPublicUrl(path).data.publicUrl
    },
  }
}
