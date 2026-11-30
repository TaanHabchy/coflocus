import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: { label: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full text-(--fg) transition hover:bg-(--field-hover) active:scale-95 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Stepper({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  suffix?: string
  onChange: (v: number) => void
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)))
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-(--fg-muted)">{label}</span>
      <div className="flex items-center gap-1 rounded-full bg-(--field) p-1">
        <button className="h-7 w-7 rounded-full transition hover:bg-(--field-hover)" onClick={() => set(value - 1)} aria-label={`Decrease ${label}`}>
          −
        </button>
        <input
          className="w-10 bg-transparent text-center tabular-nums outline-none"
          value={value}
          inputMode="numeric"
          aria-label={label}
          onChange={(e) => {
            const n = parseInt(e.target.value.replace(/\D/g, ''), 10)
            if (!Number.isNaN(n)) set(n)
          }}
        />
        <button className="h-7 w-7 rounded-full transition hover:bg-(--field-hover)" onClick={() => set(value + 1)} aria-label={`Increase ${label}`}>
          +
        </button>
        {suffix && <span className="pr-2 text-xs text-(--fg-muted)">{suffix}</span>}
      </div>
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2">
      <span className="text-sm text-(--fg-muted)">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative h-6 w-11 rounded-full transition"
        style={{ background: checked ? 'var(--accent)' : 'var(--field-hover)' }}
      >
        <span
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(20px)' : 'none' }}
        />
      </button>
    </label>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex rounded-full bg-(--field) p-1">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex-1 rounded-full px-3 py-1.5 text-sm transition ${
            value === o.id ? 'bg-(--fg) text-(--bg-invert) shadow' : 'text-(--fg-muted) hover:text-(--fg)'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-3">
      <h3 className="mb-2 text-xs font-medium tracking-[0.14em] text-(--fg-muted) uppercase">{title}</h3>
      {children}
    </section>
  )
}

export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  const initials = name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?'
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-medium text-neutral-900 ring-2 ring-white/40"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  )
}
