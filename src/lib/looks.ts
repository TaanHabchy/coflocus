import { THEMES, findTheme, photoFull, photoSrcSet, themeIdOf, type AnimatedScene } from './themes'

export const ACCENTS = ['#f4a261', '#e76f51', '#e9c46a', '#84cc16', '#2dd4bf', '#60a5fa', '#a78bfa', '#f472b6', '#ffffff']

export const FONTS: { id: string; label: string; css: string }[] = [
  { id: 'outfit', label: 'Outfit', css: "'Outfit', ui-sans-serif, system-ui, sans-serif" },
  { id: 'inter', label: 'Inter', css: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'fraunces', label: 'Fraunces', css: "'Fraunces', ui-serif, Georgia, serif" },
  { id: 'grotesk', label: 'Space Grotesk', css: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  { id: 'mono', label: 'JetBrains Mono', css: "'JetBrains Mono', ui-monospace, monospace" },
]

export const fontCss = (id: string) => (FONTS.find((f) => f.id === id) ?? FONTS[0]).css

export type BackgroundSpec =
  | { kind: 'gradient'; value: string }
  | { kind: 'image'; value: string; srcSet?: string }
  | { kind: 'video'; value: string }
  | { kind: 'animated'; value: string; scene: AnimatedScene }

export function backgroundKind(url: string | null): BackgroundSpec {
  const id = themeIdOf(url)
  if (id !== null) {
    const t = findTheme(id) ?? THEMES[0]
    if (t.kind === 'image') return { kind: 'image', value: photoFull(t.photo), srcSet: photoSrcSet(t.photo) }
    if (t.kind === 'animated') return { kind: 'animated', value: t.id, scene: t.scene }
    return { kind: 'gradient', value: t.css }
  }
  const u = url!
  if (/\.(mp4|webm)(\?|$)/i.test(u) || u.startsWith('data:video')) return { kind: 'video', value: u }
  return { kind: 'image', value: u }
}
