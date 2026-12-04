import { RESULTS, SHOW_TESTIMONIALS, SHOW_TRUST_BAR, TRUST_LOGOS, TRUST_TITLE } from '@/data/landing'
import { Container, MaybeTodo, SectionTitle } from './ui'
import { usePrefersReducedMotion } from './hooks'

// ── 4.3 Bandeau de logos qui défile ──────────────────────────────────
export function TrustBar() {
  const reduced = usePrefersReducedMotion()
  if (!SHOW_TRUST_BAR || TRUST_LOGOS.length === 0) return null
  // Liste doublée pour une boucle sans à-coup (sauf si les animations sont coupées).
  const items = reduced ? TRUST_LOGOS : [...TRUST_LOGOS, ...TRUST_LOGOS]

  return (
    <section aria-label={TRUST_TITLE} className="pb-2 sm:pb-8">
      <Container>
        <p className="flex items-center justify-center gap-4 text-center text-[11px] font-semibold tracking-[0.18em] text-[var(--lv-muted)] uppercase sm:text-xs">
          <span aria-hidden className="hidden h-px w-12 bg-neutral-300 sm:block" />
          {TRUST_TITLE}
          <span aria-hidden className="hidden h-px w-12 bg-neutral-300 sm:block" />
        </p>
      </Container>
      <div className="lv-marquee mt-8 overflow-hidden">
        <ul className="lv-ticker lv-logo-track items-center">
          {items.map((l, i) => (
            <li
              key={`${l.name}-${i}`}
              aria-hidden={i >= TRUST_LOGOS.length ? true : undefined}
              className="flex shrink-0 items-center gap-2.5 px-5 text-xl font-semibold tracking-tight text-neutral-500 sm:px-7 sm:text-2xl"
            >
              <img src={l.src} alt="" width={28} height={28} loading="lazy" className="size-6 opacity-60 grayscale sm:size-7" />
              {l.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── 4.7 Résultats des membres (masqué tant que SHOW_TESTIMONIALS = false)
export function Results() {
  const reduced = usePrefersReducedMotion()
  if (!SHOW_TESTIMONIALS) return null

  const tickerItems = reduced ? RESULTS.ticker : [...RESULTS.ticker, ...RESULTS.ticker]

  return (
    <section id="resultats" className="py-20 sm:py-28">
      <Container>
        <SectionTitle className="lv-reveal text-center">{RESULTS.title}</SectionTitle>
        <ul className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3">
          {RESULTS.testimonials.map((t, i) => (
            <li key={i} className="lv-reveal flex flex-col rounded-[24px] border-t-2 border-t-[var(--lv-accent)] border border-[var(--lv-line)] bg-white p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
              <div className="flex items-center gap-3">
                {t.photo ? (
                  <img src={t.photo} alt="" loading="lazy" width={48} height={48} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="size-12 rounded-full border border-dashed border-amber-400 bg-amber-50" aria-hidden />
                )}
                <div>
                  <p className="font-semibold">
                    <MaybeTodo text={t.name} />
                  </p>
                  <p className="text-sm text-[var(--lv-accent)]">
                    <MaybeTodo text={t.built} />
                  </p>
                </div>
              </div>
              <blockquote className="mt-5 text-lg leading-relaxed">
                <MaybeTodo text={t.quote} />
              </blockquote>
            </li>
          ))}
        </ul>
      </Container>

      <div className="mt-10 overflow-hidden" aria-label="Résultats de membres">
        <ul className="lv-ticker px-5">
          {tickerItems.map((m, i) => (
            <li
              key={i}
              aria-hidden={i >= RESULTS.ticker.length || undefined}
              className="shrink-0 rounded-2xl border border-[var(--lv-line)] bg-stone-50 px-4 py-3 text-sm"
            >
              <span className="font-semibold">
                <MaybeTodo text={m.name} />
              </span>{' '}
              <MaybeTodo text={m.result} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
