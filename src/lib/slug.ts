const ADJ = ['calm', 'quiet', 'misty', 'golden', 'still', 'gentle', 'deep', 'bright', 'soft', 'lucid', 'amber', 'cedar', 'lunar', 'mellow', 'serene', 'velvet', 'hazy', 'crisp', 'sunny', 'cosmic']
const NOUN = ['otter', 'fern', 'harbor', 'meadow', 'heron', 'canyon', 'willow', 'comet', 'tide', 'grove', 'lantern', 'summit', 'brook', 'falcon', 'orchid', 'pebble', 'aurora', 'dune', 'maple', 'koi']

export function makeRoomId(): string {
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  const tail = Array.from(bytes, (b) => (b % 36).toString(36)).join('')
  return `${pick(ADJ)}-${pick(NOUN)}-${tail}`
}

/** Accepts a full invite link or a bare room id. */
export function parseRoomInput(input: string): string | null {
  const s = input.trim()
  if (!s) return null
  const m = s.match(/\/r\/([a-z0-9-]+)/i)
  const id = (m ? m[1] : s).toLowerCase()
  return /^[a-z0-9-]{4,64}$/.test(id) ? id : null
}
