import { useId, useMemo, useState } from 'react'
import { BadgeCheck, Check, ChevronDown, PenLine } from 'lucide-react'
import { BRAND, FOUNDERS, GUARANTEE, INCLUDED, JOURNEY_90, WEEKS } from '@/data/landing'
import { FROM_PRICE_LABEL, PRICING, eurToFcfaLabel, formatEur } from '@/data/pricing'
import { Container, CtaButton, Eyebrow, MaybeTodo, PaymentNote, PaymentPills, SectionHeader, SectionTitle } from './ui'

// ── 4.8 Le parcours de 90 jours ──────────────────────────────────────
export function Journey90() {
  const [open, setOpen] = useState<number | null>(0)
  const baseId = useId()

  return (
    <section className="lv-section">
      <Container>
        <SectionHeader
          title={
            <>
              30 jours pour apprendre, <span className="text-[var(--lv-accent)]">90 jours</span> pour être certifié
            </>
          }
          intro="Tout le monde commence par la formation. Ensuite, la pratique et un projet réel t'amènent jusqu'à la certification."
        />

        <ol className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3 md:items-start md:gap-5">
          {JOURNEY_90.steps.map((s, i) => {
            const isOpen = open === i
            const panelId = `${baseId}-step-${i}`
            return (
              <li
                key={s.name}
                className={`lv-reveal relative overflow-hidden rounded-[24px] border bg-white transition-colors ${
                  isOpen ? 'border-[var(--lv-accent)]/35' : 'border-[var(--lv-line)]'
                }`}
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="relative block w-full p-6 text-left"
                >
                  <span className="flex items-center justify-between">
                    <span className="rounded-full border border-[var(--lv-line)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase">
                      {s.label}
                    </span>
                    <ChevronDown
                      aria-hidden
                      className={`size-5 text-[var(--lv-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </span>
                  {/* Le grand chiffre se place sous le texte : il ne le recouvre jamais. */}
                  <span className="block pb-[4.25rem]">
                    <span className="lv-h mt-6 block text-3xl">{s.name}</span>
                    <span className="mt-1 block text-[var(--lv-muted)]">{s.summary}</span>
                  </span>
                  <span
                    aria-hidden
                    className="lv-h lv-gradient-num pointer-events-none absolute right-4 bottom-[-0.12em] text-[5.5rem] leading-none"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </button>
                <div id={panelId} hidden={!isOpen} className="border-t border-[var(--lv-line)] bg-[var(--lv-card)] px-6 py-5">
                  <ul className="space-y-2.5">
                    {s.details.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[15px] leading-snug">
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--lv-accent)]" strokeWidth={3} />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="lv-reveal mt-10 flex justify-center">
          <span className="lv-btn lv-btn-dark min-h-12 px-5 text-[15px]">
            <BadgeCheck aria-hidden className="size-5 text-[#93c5fd]" />
            Jour 90 · {JOURNEY_90.badge}
          </span>
        </div>
      </Container>
    </section>
  )
}

// ── 4.9 Ce qui est inclus et le prix (façon ticket de caisse) ────────
export function Pricing() {
  return (
    <section id="prix" className="lv-section bg-[var(--lv-card)]">
      <Container>
        <SectionTitle className="lv-reveal text-center">
          Tout ce qui est inclus, <span className="text-[var(--lv-accent)]">{FROM_PRICE_LABEL}</span>
        </SectionTitle>

        <div className="lv-reveal lv-receipt-wrap mx-auto mt-14 max-w-xl">
          <div className="lv-receipt lv-light px-6 py-9 sm:px-10">
            <div className="flex items-center justify-between border-b border-dashed border-neutral-300 pb-3">
              <Eyebrow>Article</Eyebrow>
              <Eyebrow>Inclus</Eyebrow>
            </div>
            <ul className="divide-y divide-dashed divide-neutral-300">
              {INCLUDED.map((item, i) => (
                <li key={item} className="flex items-end gap-3 py-3.5">
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold tracking-[0.14em] text-[var(--lv-muted)] uppercase">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="block text-[15px] leading-snug font-medium sm:text-base">{item}</span>
                  </span>
                  <span aria-hidden className="lv-leader" />
                  <Check aria-label="inclus" className="mb-0.5 size-4 shrink-0 text-[var(--lv-accent)]" strokeWidth={3} />
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-end justify-between gap-4 border-t-2 border-[var(--lv-ink)] pt-5">
              <div>
                <Eyebrow>Total</Eyebrow>
                <p className="mt-1 text-sm text-[var(--lv-muted)]">
                  soit environ {eurToFcfaLabel(PRICING.fromPrice)} {PRICING.fromPriceNote}
                </p>
              </div>
              <p className="lv-h shrink-0 text-right leading-none whitespace-nowrap">
                <span className="block text-xs font-semibold tracking-normal text-[var(--lv-muted)]">à partir de</span>
                <span className="text-5xl sm:text-6xl">{formatEur(PRICING.fromPrice)}</span>
                <span className="text-lg tracking-normal text-[var(--lv-muted)]">/mois</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lv-reveal mt-12 flex flex-col items-center gap-4">
          <CtaButton withPrice className="w-full sm:w-auto sm:min-w-80" />
          <PaymentPills />
          <PaymentNote className="text-center" />
          <p className="text-sm text-[var(--lv-muted)]">Pas de renouvellement automatique.</p>
        </div>
      </Container>
    </section>
  )
}

// ── 4.10 Garantie et certificat ──────────────────────────────────────
export function Guarantee() {
  const [name, setName] = useState('')
  const today = useMemo(
    () => new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    [],
  )

  return (
    <section className="lv-section">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lv-reveal">
          <SectionTitle className="lg:text-5xl">{GUARANTEE.title}</SectionTitle>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[var(--lv-muted)]">{GUARANTEE.text}</p>
        </div>

        <div className="lv-reveal">
          {/* Aperçu du certificat */}
          <figure aria-label="Aperçu du certificat" className="lv-cert-frame rounded-[22px] p-3 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.35)] sm:p-4">
            <div className="lv-light relative overflow-hidden rounded-[12px] bg-white px-5 py-7 sm:px-8 sm:py-8">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{BRAND.name}</p>
                  <p className="lv-h mt-3 min-h-[2.2em] text-[2rem] leading-[1.05] break-words sm:text-[2.6rem]" aria-live="polite">
                    {name.trim() || <span className="text-neutral-300">{GUARANTEE.certificate.namePlaceholder}</span>}
                  </p>
                  <p className="mt-2 text-sm text-[var(--lv-muted)]">a terminé le parcours de 90 jours</p>
                </div>
                <img src="/brand/mark.png" alt="" width={64} height={64} loading="lazy" className="size-14 shrink-0 sm:size-16" />
              </div>

              <p className="mt-6 text-[11px] font-semibold tracking-[0.14em] text-[var(--lv-accent)] uppercase">
                {GUARANTEE.certificate.heading}
              </p>
              <ul className="mt-3 grid gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-2">
                {WEEKS.map((w) => (
                  <li key={w.num} className="flex gap-2">
                    <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--lv-accent)]" />
                    {w.name}
                  </li>
                ))}
              </ul>

              <div className="relative z-10 mt-7 grid grid-cols-2 items-end gap-4 border-t border-[var(--lv-line)] pt-4 text-[12px] sm:grid-cols-2">
                {GUARANTEE.certificate.signatures.map((s) => (
                  <p key={s}>
                    {FOUNDERS.signatureImage ? (
                      <img src={FOUNDERS.signatureImage} alt="" loading="lazy" className="-mb-1 h-9 w-auto" />
                    ) : null}
                    <MaybeTodo text={s} className="text-[11px]" />
                    <span className="mt-1 block text-[var(--lv-muted)]">Fondateur</span>
                  </p>
                ))}
                <p className="text-right">
                  <span className="lv-h block text-base">{today}</span>
                  <span className="block text-[var(--lv-muted)]">Délivré le</span>
                </p>
              </div>
            </div>
          </figure>

          <label htmlFor="lv-cert-name" className="mt-6 block text-sm font-semibold">
            Ton nom
          </label>
          <div className="relative mt-2">
            <PenLine aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--lv-accent)]" />
            <input
              id="lv-cert-name"
              type="text"
              autoComplete="name"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Écris ton nom"
              className="h-12 w-full rounded-xl border border-[var(--lv-line)] bg-white pr-4 pl-10 text-base outline-none focus:border-[var(--lv-accent)] focus:ring-3 focus:ring-[rgb(37_99_235/0.15)]"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
