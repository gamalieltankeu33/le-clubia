import { useId, useState } from 'react'
import { Check, FolderOpen, MessageCircle, PenLine, Play, Radio, Sparkles, type LucideIcon } from 'lucide-react'
import { JOURNEY_30, METHOD, SUPPORT, WEEKS, type SupportIcon } from '@/data/landing'
import { Container, Eyebrow, SectionHeader, SectionTitle } from './ui'

// ── 4.4 Le problème et la méthode ────────────────────────────────────
export function Method() {
  const last = METHOD.loop.length - 1
  return (
    <section className="py-24 sm:py-32">
      <Container className="max-w-4xl text-center">
        <div className="lv-reveal">
          <SectionTitle>{METHOD.title}</SectionTitle>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-[var(--lv-muted)] sm:text-lg">
            {METHOD.text}
          </p>
        </div>

        <ol className="mt-16 space-y-1 sm:mt-24">
          {METHOD.loop.map((line, i) => (
            <li
              key={line}
              className={`lv-reveal lv-h text-[1.75rem] leading-[1.12] sm:text-5xl lg:text-6xl ${
                i === last ? 'mt-5 text-[var(--lv-accent)] sm:mt-8' : ''
              }`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              {line}
            </li>
          ))}
        </ol>

        <p className="lv-reveal mx-auto mt-12 max-w-md text-[var(--lv-muted)] sm:mt-16">{METHOD.closing}</p>
      </Container>
    </section>
  )
}

// ── 4.5 Le parcours de 30 jours ──────────────────────────────────────
const TOTAL_DAYS = 30

function weekForDay(day: number) {
  return WEEKS.find((w) => day >= w.from && day <= w.to) ?? WEEKS[0]
}

export function Journey30() {
  const [day, setDay] = useState(1)
  const week = weekForDay(day)
  const ids = { title: useId(), panel: useId() }
  const fill = `${((day - 1) / (TOTAL_DAYS - 1)) * 100}%`

  return (
    <section id="programme" aria-labelledby={ids.title} className="py-24 sm:py-32">
      <Container>
        <SectionHeader
          id={ids.title}
          title={JOURNEY_30.title}
          intro={
            <>
              <span className="font-semibold text-[var(--lv-ink)]">Semaine {week.num} : {week.name}.</span> {week.learn}
            </>
          }
        />

        <div className="lv-reveal lv-journey-card mt-10 rounded-[28px] border border-[var(--lv-line)] p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_20px_50px_-20px_rgb(0_0_0/0.12)] sm:mt-14 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="lv-h min-h-[2.4em] text-2xl leading-tight sm:min-h-0 sm:text-3xl">{week.name}</p>
            <p className="hidden text-sm font-medium text-[var(--lv-accent)] sm:block">{JOURNEY_30.hint}</p>
          </div>

          <p className="lv-h lv-big-num mt-4 tabular-nums" aria-hidden>
            {String(day).padStart(2, '0')}
            <span className="ml-1 align-baseline text-[0.28em] tracking-[-0.03em] text-[var(--lv-muted)]">/{TOTAL_DAYS}</span>
          </p>

          {/* Curseur gradué : un trait par jour, un trait plus long par semaine */}
          <div className="relative mt-6">
            <div aria-hidden className="absolute inset-x-[9px] top-0 flex h-2 justify-between">
              {Array.from({ length: TOTAL_DAYS }, (_, i) => (
                <span key={i} className={`w-px ${i < day ? 'bg-[var(--lv-accent)]/50' : 'bg-neutral-300'}`} />
              ))}
            </div>
            <div aria-hidden className="absolute inset-x-[9px] top-0 h-4">
              {WEEKS.slice(1).map((w) => (
                <span
                  key={w.num}
                  className="absolute top-0 h-4 w-[1.5px] bg-neutral-400"
                  style={{ left: `${((w.from - 1.5) / (TOTAL_DAYS - 1)) * 100}%` }}
                />
              ))}
            </div>
            <label htmlFor="lv-day" className="sr-only">
              Jour du parcours
            </label>
            <input
              id="lv-day"
              type="range"
              min={1}
              max={TOTAL_DAYS}
              step={1}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              aria-valuetext={`Jour ${day} sur ${TOTAL_DAYS} — semaine ${week.num} : ${week.name}`}
              aria-controls={ids.panel}
              className="lv-range relative mt-3"
              style={{ ['--fill' as string]: fill }}
            />
          </div>
          <p className="mt-1 text-center text-sm font-medium text-[var(--lv-accent)] sm:hidden">{JOURNEY_30.hint}</p>

          {/* Ce qu'on construit cette semaine */}
          <div id={ids.panel} aria-live="polite" className="mt-6 rounded-2xl border border-[var(--lv-line)] bg-white p-5 sm:p-6">
            <Eyebrow className="text-[var(--lv-accent)]">Ce que tu construis</Eyebrow>
            <p className="lv-h mt-2 text-xl leading-snug sm:text-2xl">{week.build}</p>
          </div>

          {/* Les 4 semaines, cliquables (lisibles sans glisser) */}
          <div role="group" aria-label="Choisir une semaine" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {WEEKS.map((w) => {
              const active = w.num === week.num
              return (
                <button
                  key={w.num}
                  type="button"
                  aria-pressed={active}
                  aria-controls={ids.panel}
                  onClick={() => setDay(w.from)}
                  className={`min-h-16 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--lv-accent)]/40 bg-[var(--lv-accent-soft)]'
                      : 'border-[var(--lv-line)] bg-white hover:border-neutral-300'
                  }`}
                >
                  <span
                    className={`block text-[11px] font-semibold tracking-[0.14em] uppercase ${
                      active ? 'text-[var(--lv-accent)]' : 'text-[var(--lv-muted)]'
                    }`}
                  >
                    Semaine {String(w.num).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug font-medium">{w.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <p className="lv-reveal mx-auto mt-8 max-w-2xl text-center text-[var(--lv-muted)]">{JOURNEY_30.after}</p>
      </Container>
    </section>
  )
}

// ── 4.6 Tu n'apprends jamais seul ────────────────────────────────────
const SUPPORT_ICONS: Record<SupportIcon, LucideIcon> = {
  live: Radio,
  community: MessageCircle,
  review: PenLine,
  replay: FolderOpen,
}

/** Petites illustrations faites maison (formes CSS + icônes), une par carte. */
function Illustration({ kind }: { kind: SupportIcon }) {
  const Icon = SUPPORT_ICONS[kind]
  return (
    <div aria-hidden className="lv-illu relative flex h-44 items-center justify-center overflow-hidden rounded-2xl sm:h-52">
      {kind === 'live' && (
        <>
          <div className="lv-sketch absolute top-8 left-[14%] h-20 w-32 rounded-xl p-2 sm:w-40">
            <div className="flex h-full items-center justify-center rounded-md bg-neutral-900">
              <Play className="size-6 fill-white text-white" />
            </div>
          </div>
          <div className="lv-tile absolute right-[16%] bottom-8 flex size-20 rotate-6 items-center justify-center rounded-2xl text-white">
            <Icon className="size-9" strokeWidth={2.4} />
          </div>
          <span className="absolute top-7 right-[22%] rounded-md bg-[var(--lv-ink)] px-2 py-0.5 text-[10px] font-bold tracking-wider text-white">
            EN DIRECT
          </span>
        </>
      )}
      {kind === 'community' && (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="lv-sketch absolute h-9 rounded-full px-4 text-xs"
              style={{
                left: `${12 + i * 6}%`,
                top: `${22 + i * 24}%`,
                width: `${44 - i * 6}%`,
              }}
            >
              <span className="mt-3.5 block h-1.5 w-3/4 rounded-full bg-neutral-200" />
            </div>
          ))}
          <div className="lv-tile absolute right-[12%] flex size-20 -rotate-6 items-center justify-center rounded-2xl text-white">
            <Icon className="size-9" strokeWidth={2.4} />
          </div>
        </>
      )}
      {kind === 'review' && (
        <>
          <div className="lv-sketch absolute top-7 left-[14%] w-[48%] space-y-2 rounded-xl p-3">
            <span className="block h-2 w-full rounded-full bg-neutral-200" />
            <span className="block h-2 w-5/6 rounded-full bg-neutral-200" />
            <span className="block h-2 w-2/3 rounded-full bg-[var(--lv-accent)]/60" />
            <span className="block h-2 w-3/4 rounded-full bg-neutral-200" />
          </div>
          <div className="lv-tile absolute right-[14%] bottom-7 flex size-20 rotate-3 items-center justify-center rounded-2xl text-white">
            <Icon className="size-9" strokeWidth={2.4} />
          </div>
          <span className="absolute bottom-9 left-[20%] flex size-9 items-center justify-center rounded-full border-2 border-[var(--lv-ink)] bg-emerald-400">
            <Check className="size-5 text-[var(--lv-ink)]" strokeWidth={3} />
          </span>
        </>
      )}
      {kind === 'replay' && (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="lv-sketch absolute h-24 w-36 rounded-xl p-2"
              style={{ left: `${14 + i * 9}%`, top: `${16 + i * 8}%`, transform: `rotate(${-6 + i * 5}deg)` }}
            >
              <span className="block h-2 w-1/2 rounded-full bg-neutral-200" />
            </div>
          ))}
          <div className="lv-tile absolute right-[14%] flex size-20 items-center justify-center rounded-2xl text-white">
            <Sparkles className="size-9" strokeWidth={2.2} />
          </div>
        </>
      )}
    </div>
  )
}

export function Support() {
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <SectionHeader title={SUPPORT.title} intro={SUPPORT.intro} />
        <ul className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-2 md:gap-5">
          {SUPPORT.cards.map((c, i) => (
            <li
              key={c.title}
              className="lv-reveal rounded-[24px] border border-[var(--lv-line)] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
              style={{ transitionDelay: `${(i % 2) * 80}ms` }}
            >
              <Illustration kind={c.icon} />
              <div className="px-3 pt-6 pb-4 sm:px-5">
                <h3 className="lv-h text-2xl">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-[var(--lv-muted)]">{c.text}</p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--lv-line)] pt-5">
                  {c.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--lv-accent)]" strokeWidth={3} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
