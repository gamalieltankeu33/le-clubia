import { RESULTS, SHOW_TESTIMONIALS, SHOW_TRUST_BAR, TRUST_LOGOS } from '@/data/landing'
import { Container, MaybeTodo, SectionTitle } from './ui'
import { usePrefersReducedMotion } from './hooks'

// ── 4.3 Bandeau de confiance (logos de partenaires réels uniquement) ─
export function TrustBar() {
  if (!SHOW_TRUST_BAR || TRUST_LOGOS.length === 0) return null
  return (
    <section aria-label="Ils nous font confiance" className="border-y border-[var(--lv-line)] py-10">
      <Container>
        <p className="text-center text-sm font-medium text-[var(--lv-muted)]">Ils nous font confiance</p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {TRUST_LOGOS.map((l) => (
            <li key={l.name}>
              <img src={l.src} alt={l.name} loading="lazy" className="h-8 w-auto opacity-70 grayscale" />
            </li>
          ))}
        </ul>
      </Container>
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
