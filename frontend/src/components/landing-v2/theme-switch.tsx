import { useRef } from 'react'
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import type { ThemePref } from './theme'

const OPTIONS: { value: ThemePref; label: string; Icon: LucideIcon }[] = [
  { value: 'system', label: 'Système', Icon: Monitor },
  { value: 'light', label: 'Clair', Icon: Sun },
  { value: 'dark', label: 'Sombre', Icon: Moon },
]

/** Sélecteur Système / Clair / Sombre, en bas de page. */
export function ThemeSwitch({ value, onChange }: { value: ThemePref; onChange: (v: ThemePref) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // Flèches gauche/droite pour passer d'une option à l'autre (comportement d'un groupe radio).
  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (i + step + OPTIONS.length) % OPTIONS.length
    onChange(OPTIONS[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="Thème de couleur"
      className="inline-flex items-center gap-0.5 rounded-full border border-[var(--lv-line)] bg-[var(--lv-card)] p-0.5"
    >
      {OPTIONS.map(({ value: v, label, Icon }, i) => {
        const active = v === value
        return (
          <button
            key={v}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`inline-flex size-8 items-center justify-center rounded-full transition-colors ${
              active
                ? 'lv-switch-on text-[var(--lv-ink)] shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_rgb(0_0_0/0.06)]'
                : 'text-[var(--lv-muted)] hover:text-[var(--lv-ink)]'
            }`}
          >
            <Icon aria-hidden className="size-4" strokeWidth={2} />
          </button>
        )
      })}
    </div>
  )
}
