export type SoundKind = 'bell' | 'chime' | 'soft' | 'none'

export const SOUNDS: { id: SoundKind; label: string }[] = [
  { id: 'bell', label: 'Bell' },
  { id: 'chime', label: 'Chime' },
  { id: 'soft', label: 'Soft' },
  { id: 'none', label: 'Silent' },
]

let ctx: AudioContext | null = null
const audio = () => (ctx ??= new AudioContext())

/** Call from a user gesture so later chimes are allowed to play. */
export function unlockAudio() {
  const c = audio()
  if (c.state === 'suspended') void c.resume()
}

function tone(freq: number, start: number, dur: number, vol: number, type: OscillatorType = 'sine', attack = 0.01) {
  const c = audio()
  const t = c.currentTime + start
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol, t + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

export function playSound(kind: SoundKind, volume = 0.6) {
  if (kind === 'none' || volume <= 0) return
  try {
    unlockAudio()
    const v = 0.25 * volume
    if (kind === 'bell') {
      for (const s of [0, 0.9]) {
        tone(880, s, 2.4, v)
        tone(1760, s, 1.4, v * 0.35)
        tone(2640, s, 0.8, v * 0.15)
      }
    } else if (kind === 'chime') {
      ;[1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, i * 0.16, 1.6, v * 0.8, 'triangle'))
    } else {
      tone(523.25, 0, 2.2, v, 'sine', 0.35)
      tone(784, 0.25, 2.2, v * 0.6, 'sine', 0.35)
    }
  } catch {
    /* audio unavailable */
  }
}
