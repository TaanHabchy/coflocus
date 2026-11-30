import { Check } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, THEMES, photoThumb, themeIdOf, type Theme, type ThemeCategory } from '../lib/themes'
import { AnimatedScene } from './AnimatedScene'

const ROW_LIMIT = 8

export function ThemeLibrary({ value, onPick }: { value: string | null; onPick: (id: string) => void }) {
  const [filter, setFilter] = useState<ThemeCategory | 'all'>('all')
  const activeId = themeIdOf(value)
  const card = (t: Theme, wide = false) => <ThemeCard key={t.id} theme={t} active={t.id === activeId} wide={wide} onPick={onPick} />

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {[{ id: 'all' as const, label: 'All' }, ...CATEGORIES].map((c) => {
          const on = filter === c.id
          return (
            <button
              key={c.id}
              aria-pressed={on}
              onClick={() => setFilter(c.id)}
              className={`rounded-full px-3 py-1 text-xs transition ${
                on ? 'font-medium text-neutral-900' : 'bg-(--field) text-(--fg-muted) hover:bg-(--field-hover) hover:text-(--fg)'
              }`}
              style={on ? { background: 'var(--accent)' } : undefined}
            >
              {c.label}
            </button>
          )
        })}
      </div>

      {filter === 'all' ? (
        CATEGORIES.map((c) => {
          const items = THEMES.filter((t) => t.category === c.id)
          return (
            <div key={c.id} className="mt-4">
              <div className="mb-2 flex items-baseline justify-between">
                <h4 className="text-sm font-medium">{c.label}</h4>
                <button onClick={() => setFilter(c.id)} className="text-xs text-(--fg-muted) hover:text-(--fg)">
                  See all ({items.length})
                </button>
              </div>
              <div className="theme-row -mx-1 flex gap-2.5 overflow-x-auto px-1 pt-1 pb-2">{items.slice(0, ROW_LIMIT).map((t) => card(t))}</div>
            </div>
          )
        })
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-1 pt-1">{THEMES.filter((t) => t.category === filter).map((t) => card(t, true))}</div>
      )}
    </div>
  )
}

function ThemeCard({ theme, active, wide, onPick }: { theme: Theme; active: boolean; wide: boolean; onPick: (id: string) => void }) {
  return (
    <button
      onClick={() => onPick(theme.id)}
      aria-pressed={active}
      aria-label={`${theme.label} background`}
      className={`group flex flex-col items-center gap-1.5 ${wide ? 'w-full' : 'w-36 shrink-0'}`}
    >
      <span
        className={`relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-(--field) transition ${
          active ? 'ring-2 ring-(--accent)' : 'ring-1 ring-(--glass-border) group-hover:ring-(--fg-muted)'
        }`}
      >
        <span className="absolute inset-0 transition duration-300 group-hover:scale-105">
          {theme.kind === 'image' && (
            <img src={photoThumb(theme.photo)} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />
          )}
          {theme.kind === 'gradient' && <span className="absolute inset-0" style={{ background: theme.css }} />}
          {theme.kind === 'animated' && <AnimatedScene scene={theme.scene} />}
        </span>
        {active && (
          <span className="absolute right-1.5 bottom-1.5 grid h-5 w-5 place-items-center rounded-full text-neutral-900 shadow" style={{ background: 'var(--accent)' }}>
            <Check size={12} strokeWidth={3} />
          </span>
        )}
      </span>
      <span className={`max-w-full truncate text-xs ${active ? 'text-(--fg)' : 'text-(--fg-muted) group-hover:text-(--fg)'}`}>{theme.label}</span>
    </button>
  )
}
