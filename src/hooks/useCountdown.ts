import { useEffect, useState } from 'react'
import { phaseDuration, remainingMs } from '../lib/timer'
import type { Room } from '../lib/types'

/** Live remaining time for the shared timer, corrected for server clock offset. */
export function useCountdown(room: Room | null, offset: number) {
  const [now, setNow] = useState(() => Date.now() + offset)
  const running = room?.status === 'running'

  useEffect(() => {
    setNow(Date.now() + offset)
    if (!running) return
    const id = setInterval(() => setNow(Date.now() + offset), 250)
    return () => clearInterval(id)
  }, [running, offset, room?.version])

  if (!room) return { remaining: 0, total: 1, progress: 0 }
  const total = phaseDuration(room)
  const remaining = remainingMs(room, now)
  return { remaining, total, progress: Math.min(1, Math.max(0, 1 - remaining / total)) }
}
