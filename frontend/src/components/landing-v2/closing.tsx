import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Plus, Quote } from 'lucide-react'
import { BRAND, FAQ, FAQ_TITLE, FINAL_CTA, FOUNDERS, LEVELS, LINKS, whatsappHref } from '@/data/landing'
import { PRICING, eurToFcfaLabel } from '@/data/pricing'
import { Container, CtaButton, MaybeTodo, PaymentNote, SectionTitle, Todo } from './ui'
import { ThemeSwitch } from './theme-switch'
import type { ThemePref } from './theme'

// ── 4.11 Où en es-tu avec l'IA ? ─────────────────────────────────────
export function LevelQuiz() {
  const [choice, setChoice] = useState(0)
  const o = LEVELS.options[choice]

  return (
    <section className="lv-section">
      <Container>
        <SectionTitle className="lv-reveal">{LEVELS.title}</SectionTitle>

        <div
          role="group"
          aria-label={LEVELS.title}
          className="lv-reveal mt-8 inline-flex max-w-full flex-col gap-1 rounded-2xl border border-[var(--lv-line)] bg-[var(--lv-card)] p-1 sm:flex-row"
        >
          {LEVELS.options.map((opt, i) => (
            <button
              key={opt.label}
              type="button"
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
              className={`min-h-11 rounded-xl px-4 py-2 text-left text-[15px] font-medium transition-all sm:text-center ${
                choice === i
                  ? 'bg-white text-[var(--lv-ink)] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]'
                  : 'text-[var(--lv-muted)] hover:text-[var(--lv-ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          <p className="mt-8 max-w-3xl text-[17px] leading-relaxed text-[var(--lv-muted)]">{o.answer}</p>
          <div className="relative mt-6 overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-white p-6 shadow-[0_20px_50px_-24px_rgb(0_0_0/0.18)] sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[var(--lv-line)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase">
                {o.tag}
              </span>
              <Link
                to={LINKS.start}
                aria-label="Commencer gratuitement"
                className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--lv-line)] hover:border-neutral-400"
              >
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <p className="lv-h mt-8 text-3xl sm:pr-48">{o.stepTitle}</p>
            <p className="mt-2 max-w-xs text-[var(--lv-muted)]">Ton point de départ dans le parcours.</p>
            <div className="mt-6 flex flex-col items-start gap-2">
              <CtaButton withPrice />
              <PaymentNote className="text-xs" />
            </div>
            <span
              aria-hidden
              className="lv-h lv-gradient-num pointer-events-none absolute right-6 bottom-[-0.14em] hidden text-[9rem] leading-none sm:block"
            >
              {o.stepNum}
            </span>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ── 4.12 Le mot des fondateurs ───────────────────────────────────────
export function Founders() {
  return (
    <section className="lv-section">
      <Container>
        <SectionTitle className="lv-reveal">{FOUNDERS.title}</SectionTitle>
        <div className="mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          {/* Photo */}
          {FOUNDERS.people.map((p) => (
            <figure
              key={p.name}
              className="lv-reveal relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-neutral-200 lg:mx-0 lg:max-w-none"
            >
              {p.photo ? (
                <img
                  src={p.photo}
                  alt={p.name}
                  width={720}
                  height={720}
                  loading="lazy"
                  className="size-full object-cover object-[50%_20%]"
                />
              ) : (
                <Todo>[À REMPLIR : photo]</Todo>
              )}
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur">
                <span className="lv-h block text-lg leading-tight">
                  <MaybeTodo text={p.name} className="text-sm" />
                </span>
                <span className="block text-sm text-[var(--lv-muted)]">{p.role}</span>
              </figcaption>
            </figure>
          ))}

          {/* Texte */}
          <div className="lv-reveal">
            <Quote aria-hidden className="size-7 fill-[var(--lv-accent)] text-[var(--lv-accent)]" />
            <p className="lv-h mt-3 text-2xl leading-snug font-medium sm:text-3xl">
              <MaybeTodo text={FOUNDERS.quote} className="text-lg font-normal" />
            </p>
            <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[var(--lv-muted)]">
              {FOUNDERS.paragraphs.map((p) => (
                <p key={p}>
                  <MaybeTodo text={p} />
                </p>
              ))}
            </div>
            <div className="mt-8 border-t border-[var(--lv-line)] pt-6">
              {FOUNDERS.signatureImage ? (
                <>
                  <img
                    src={FOUNDERS.signatureImage}
                    alt={`Signature de ${FOUNDERS.people[0].name}`}
                    width={993}
                    height={389}
                    loading="lazy"
                    className="lv-signature h-20 w-auto"
                  />
                  <p className="mt-1 text-sm text-[var(--lv-muted)]">
                    {FOUNDERS.people[0].name} · {FOUNDERS.people[0].role}
                  </p>
                </>
              ) : (
                <p className="lv-h text-xl">{FOUNDERS.people[0].name}</p>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ── 4.13 FAQ ─────────────────────────────────────────────────────────
export function Faq() {
  return (
    <section id="faq" className="lv-section">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="lv-reveal lg:sticky lg:top-28 lg:self-start">
          <SectionTitle>{FAQ_TITLE}</SectionTitle>
          <p className="mt-4 max-w-xs text-[var(--lv-muted)]">
            Une autre question ?{' '}
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--lv-accent)] underline-offset-4 hover:underline">
              Écris-nous sur WhatsApp
            </a>
            .
          </p>
        </div>
        <div className="lv-reveal border-t border-[var(--lv-line)]">
          {/* Une question dont la réponse est encore « [À REMPLIR » n'est pas affichée. */}
          {FAQ.filter((item) => !item.a.includes('[À REMPLIR')).map((item) => (
            <details key={item.q} className="group border-b border-[var(--lv-line)] open:bg-[var(--lv-card)]">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left text-[17px] font-semibold">
                {item.q}
                <Plus aria-hidden className="lv-plus size-5 shrink-0 text-[var(--lv-muted)] transition-transform" />
              </summary>
              <p className="px-4 pb-5 leading-relaxed text-[var(--lv-muted)]">
                <MaybeTodo text={item.a} />
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ── 4.14 Dernier appel + pied de page ────────────────────────────────
export function FinalCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="lv-dark-band overflow-hidden rounded-[28px] px-5 py-20 text-center text-white sm:py-28">
        <h2 className="lv-reveal lv-h mx-auto max-w-3xl text-[2.3rem] leading-[1.05] text-balance sm:text-6xl">
          {FINAL_CTA.title} <span className="text-[#93c5fd]">{FINAL_CTA.titleAccent}</span>
        </h2>
        <div className="mt-10 flex flex-col items-center gap-3">
          <CtaButton variant="light" withPrice className="w-full max-w-sm sm:w-auto sm:min-w-80" />
          <p className="text-sm text-white/70">
            soit environ {eurToFcfaLabel(PRICING.fromPrice)} {PRICING.fromPriceNote} · Mobile Money ou carte
          </p>
        </div>
      </div>
    </section>
  )
}

export function Footer({ themePref, onThemeChange }: { themePref: ThemePref; onThemeChange: (v: ThemePref) => void }) {
  const cols = [
    {
      title: 'Apprendre',
      links: [
        { label: 'Programme', href: '#programme' },
        { label: 'FAQ', href: '#faq' },
      ],
    },
    {
      title: 'Compte',
      links: [
        { label: 'Se connecter', to: LINKS.login },
        { label: 'Commencer gratuitement', to: LINKS.start },
      ],
    },
    {
      title: 'Communauté',
      links: [{ label: 'Chaîne WhatsApp', href: whatsappHref, external: true }],
    },
  ] as { title: string; links: { label: string; href?: string; to?: typeof LINKS.start; external?: boolean }[] }[]

  return (
    <footer className="pt-16 pb-8">
      <Container>
        <div className="grid grid-cols-3 gap-x-4 gap-y-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img src="/brand/mark.png" alt="" width={36} height={36} loading="lazy" className="size-9" />
              <span>
                <span className="lv-h block text-[17px] leading-none">{BRAND.name}</span>
                <span className="block text-[11px] text-[var(--lv-muted)]">{BRAND.tagline}</span>
              </span>
            </div>
            <p className="mt-4 max-w-56 text-sm text-[var(--lv-muted)]">
              Apprends l'IA en construisant de vrais projets, en français.
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--lv-muted)] uppercase">{c.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to} className="hover:text-[var(--lv-accent)]">
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="hover:text-[var(--lv-accent)]"
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[var(--lv-line)] pt-6 text-sm text-[var(--lv-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {BRAND.copyrightYear} {BRAND.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <nav aria-label="Liens légaux">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <Link to={LINKS.cgu} className="hover:text-[var(--lv-ink)]">
                  CGU
                </Link>
              </li>
              <li>
                <Link to={LINKS.privacy} className="hover:text-[var(--lv-ink)]">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link to={LINKS.legal} className="hover:text-[var(--lv-ink)]">
                  Mentions légales
                </Link>
              </li>
            </ul>
          </nav>
            <ThemeSwitch value={themePref} onChange={onThemeChange} />
          </div>
        </div>
      </Container>
    </footer>
  )
}
