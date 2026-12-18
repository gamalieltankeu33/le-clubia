import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Check, Clapperboard, Clock, Menu, PackageOpen, Plus, Briefcase, X, type LucideIcon } from 'lucide-react'
import '@/components/landing-v2/landing.css'
import './ia-side-business.css'
import { Container, Eyebrow, SectionHeader, SectionTitle } from '@/components/landing-v2/ui'
import { useAllowZoomOnLanding, useRevealOnScroll } from '@/components/landing-v2/hooks'
import { useLandingTheme } from '@/components/landing-v2/theme'
import { ThemeSwitch } from '@/components/landing-v2/theme-switch'
import { BRAND, LINKS, whatsappHref } from '@/data/landing'
import {
  ABOUT,
  ADMISSION,
  BOOKING,
  FAQ,
  FIT,
  HERO,
  INCLUDED,
  PAINS,
  PATHS,
  PROGRAM_NAME,
  REAL_ISSUE,
  SIX_MONTHS,
  type Path,
} from '@/data/ia-side-business'
import { Booking } from './booking'

const BOOKING_ANCHOR = '#reserver'

/** Tous les boutons de la page mènent à l'agenda, en haut de page. */
function BookCta({
  variant = 'accent',
  size = 'lg',
  label = BOOKING.ctaLabel,
  className = '',
}: {
  variant?: 'accent' | 'dark' | 'light'
  size?: 'sm' | 'lg'
  label?: string
  className?: string
}) {
  return (
    <a
      href={BOOKING_ANCHOR}
      className={`lv-btn group shrink-0 lv-btn-${variant} ${size === 'lg' ? 'min-h-14 px-7 text-[17px]' : 'min-h-10 px-4 text-sm'} ${className}`}
    >
      {label}
      {size === 'lg' && <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />}
    </a>
  )
}

// ── Navigation ───────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: 'Les voies', href: '#voies' },
  { label: 'Les 6 mois', href: '#programme' },
  { label: 'Inclus', href: '#inclus' },
  { label: 'FAQ', href: '#faq' },
]

function AccNav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-white/90 backdrop-blur transition-colors ${
        scrolled || open ? 'border-[var(--lv-line)]' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-4 sm:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label={`${BRAND.name}, ${PROGRAM_NAME}, haut de page`}>
          <img src="/brand/mark.png" alt="" width={36} height={36} className="size-8 shrink-0 sm:size-9" />
          <span className="min-w-0 leading-tight">
            <span className="block lv-h text-[17px] leading-none">{BRAND.name}</span>
            <span className="block truncate text-[10.5px] font-semibold tracking-[0.12em] text-[var(--lv-accent)] uppercase sm:text-[11px]">
              {PROGRAM_NAME}
            </span>
          </span>
        </a>

        <nav aria-label="Navigation principale" className="ml-auto hidden items-center gap-7 text-[15px] font-medium md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-[var(--lv-accent)]">
              {l.label}
            </a>
          ))}
          <Link to="/" className="text-[var(--lv-muted)] hover:text-[var(--lv-accent)]">
            Le Club IA
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-6">
          <BookCta size="sm" variant="dark" label={BOOKING.ctaShort} />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-stone-100 md:hidden"
            aria-expanded={open}
            aria-controls="acc-mobile-menu"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="acc-mobile-menu" aria-label="Menu mobile" className="border-t border-[var(--lv-line)] bg-white md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-5 py-2 text-lg font-medium">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block py-3" onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/" className="block py-3 text-[var(--lv-muted)]">
                Le Club IA
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}

// ── Accroche + agenda ────────────────────────────────────────────────
function Hero({ dark }: { dark: boolean }) {
  return (
    <section id="top" className="relative overflow-hidden pt-24 pb-14 sm:pt-32 sm:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 right-[-10%] size-[620px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.12),transparent)]"
      />
      <Container className="relative grid items-start gap-8 lg:grid-cols-[1fr_minmax(0,540px)] lg:gap-14">
        <div className="lg:pt-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--lv-line)] bg-white px-3 py-1.5 text-[13px] font-medium">
            <img src="/brand/mark.png" alt="" width={20} height={20} className="size-5" />
            {HERO.eyebrow}
          </span>
          <h1 className="lv-h mt-5 text-[2.4rem] leading-[1.02] text-balance sm:text-6xl lg:text-[4rem]">
            {HERO.title} <span className="text-[var(--lv-accent)]">{HERO.titleAccent}</span>
          </h1>
          <p className="mt-5 max-w-[36rem] text-[17px] leading-relaxed text-[var(--lv-muted)] sm:text-lg">{HERO.subtitle}</p>

          <div className="mt-7 max-w-[36rem] rounded-2xl border border-[var(--lv-line)] bg-white p-4 sm:p-5">
            <Eyebrow>{HERO.callTitle}</Eyebrow>
            <ol className="mt-3 space-y-2">
              {HERO.callPoints.map((t, i) => (
                <li key={t} className="flex items-center gap-3 text-[15px] font-medium">
                  <span className="lv-h inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--lv-accent-soft)] text-xs text-[var(--lv-accent)]">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--lv-muted)]">
            {HERO.reassurance.map((r) => (
              <li key={r} className="inline-flex items-center gap-1.5">
                <Check aria-hidden className="size-4 text-[var(--lv-accent)]" />
                {r}
              </li>
            ))}
          </ul>
          <div className="mt-6 hidden items-center gap-3 lg:flex">
            <img src={ABOUT.photo} alt="" width={44} height={44} className="size-11 rounded-full object-cover object-[50%_20%]" />
            <p className="text-sm leading-tight">
              <span className="block font-semibold">Avec {ABOUT.name}</span>
              <span className="text-[var(--lv-muted)]">{ABOUT.role}</span>
            </p>
          </div>
        </div>

        {/* L'agenda, visible dès l'arrivée sur la page */}
        <div
          id="reserver"
          className="scroll-mt-24 rounded-[28px] border border-[var(--lv-line)] bg-white p-3 shadow-[0_30px_60px_-30px_rgb(15_30_77/0.35)] sm:p-4"
        >
          <div className="flex items-center justify-between gap-3 px-2 pt-2 pb-1">
            <div className="flex items-center gap-3">
              <img src={ABOUT.photo} alt="" width={40} height={40} className="size-10 rounded-full object-cover object-[50%_20%]" />
              <p className="leading-tight">
                <span className="lv-h block text-lg">{BOOKING.callName}</span>
                <span className="text-sm text-[var(--lv-muted)]">Gratuit · choisis une date ci-dessous</span>
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--lv-accent-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--lv-accent)]">
              <Clock aria-hidden className="size-3.5" /> {BOOKING.duration}
            </span>
          </div>
          <Booking dark={dark} />
        </div>
      </Container>
    </section>
  )
}

// ── Le constat ───────────────────────────────────────────────────────
function Pains() {
  return (
    <section className="lv-section">
      <Container>
        <SectionHeader title={PAINS.title} intro={PAINS.intro} />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {PAINS.items.map((p) => (
            <li key={p.title} className="lv-reveal rounded-[20px] border border-[var(--lv-line)] bg-[var(--lv-card)] p-6">
              <p className="lv-h text-xl">{p.title}</p>
              <p className="mt-2 leading-relaxed text-[var(--lv-muted)]">{p.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

// ── Le vrai sujet : seul / accompagné ────────────────────────────────
function RealIssue() {
  const cols = [
    { ...REAL_ISSUE.alone, together: false },
    { ...REAL_ISSUE.together, together: true },
  ]
  return (
    <section className="lv-section bg-[var(--lv-paper)]">
      <Container>
        <SectionHeader title={REAL_ISSUE.title} intro={REAL_ISSUE.intro} />
        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-2">
          {cols.map((c) => (
            <div
              key={c.label}
              className={`lv-reveal rounded-[24px] border p-6 sm:p-8 ${
                c.together ? 'border-[var(--lv-accent)] bg-[var(--lv-accent-soft)]' : 'border-[var(--lv-line)] bg-white'
              }`}
            >
              <Eyebrow className={c.together ? 'text-[var(--lv-accent)]' : ''}>{c.label}</Eyebrow>
              <ul className="mt-5 space-y-4">
                {c.steps.map((s) => (
                  <li key={s} className="flex gap-3.5 text-[16px] leading-snug">
                    {c.together ? (
                      <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--lv-accent)]" />
                    ) : (
                      <X aria-hidden className="mt-0.5 size-5 shrink-0 text-neutral-400" />
                    )}
                    <span className={c.together ? 'font-medium' : 'text-[var(--lv-muted)]'}>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ── Les trois voies ──────────────────────────────────────────────────
const PATH_ICONS: Record<Path['id'], LucideIcon> = {
  contenu: Clapperboard,
  produits: PackageOpen,
  freelance: Briefcase,
}

function Paths() {
  return (
    <section id="voies" className="lv-section scroll-mt-16">
      <Container>
        <SectionHeader title={PATHS.title} intro={PATHS.intro} />
        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-3">
          {PATHS.items.map((p) => {
            const Icon = PATH_ICONS[p.id]
            return (
              <article
                key={p.id}
                className="lv-reveal flex flex-col rounded-[24px] border border-[var(--lv-line)] bg-white p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-8"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--lv-accent-soft)] text-[var(--lv-accent)]">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="lv-h mt-5 text-2xl">{p.name}</h3>
                <p className="mt-2 text-[17px] leading-relaxed">{p.pitch}</p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--lv-line)] pt-5">
                  {p.examples.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--lv-accent)]" />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto pt-6 text-[15px] font-medium text-[var(--lv-muted)]">{p.forWho}</p>
              </article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

// ── Les 6 mois ───────────────────────────────────────────────────────
function SixMonths() {
  return (
    <section id="programme" className="lv-section scroll-mt-16 bg-[var(--lv-paper)]">
      <Container>
        <SectionHeader title={SIX_MONTHS.title} intro={SIX_MONTHS.intro} />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {SIX_MONTHS.steps.map((s, i) => (
            <li key={s.title} className="lv-reveal relative overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-white p-6">
              <div className="flex items-end justify-between">
                <span aria-hidden className="lv-h lv-gradient-num block text-[4rem] leading-none">
                  {i + 1}
                </span>
                <Eyebrow>{s.month}</Eyebrow>
              </div>
              <p className="lv-h mt-4 text-xl">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--lv-muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="lv-reveal mt-10 flex justify-center">
          <BookCta />
        </div>
      </Container>
    </section>
  )
}

// ── Ce qui est inclus ────────────────────────────────────────────────
function Included() {
  return (
    <section id="inclus" className="scroll-mt-16 px-3 sm:px-5">
      <div className="lv-dark-band overflow-hidden rounded-[28px] px-5 py-16 text-white sm:px-10 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 className="lv-reveal lv-h text-[2.1rem] leading-[1.05] sm:text-5xl">{INCLUDED.title}</h2>
            <ul className="mt-10 space-y-3">
              {INCLUDED.circles.map((c, i) => (
                <li key={c.title} className="lv-reveal flex gap-4 rounded-[20px] border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <span className="lv-h inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#93c5fd]">
                    {i + 1}
                  </span>
                  <span>
                    <span className="lv-h block text-lg leading-snug">{c.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-white/70">{c.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lv-reveal self-center rounded-[24px] border border-white/10 bg-white/5 p-6 sm:p-8">
            <p className="lv-h text-2xl">{INCLUDED.listTitle}</p>
            <ul className="mt-6 space-y-4">
              {INCLUDED.items.map((it) => (
                <li key={it} className="flex gap-3 text-[16px] leading-snug">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-[#93c5fd]" />
                  {it}
                </li>
              ))}
            </ul>
            <BookCta variant="light" className="mt-8 w-full" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Pour qui / pas pour qui ──────────────────────────────────────────
function Fit() {
  const cols = [
    { ...FIT.yes, ok: true },
    { ...FIT.no, ok: false },
  ]
  return (
    <section className="lv-section">
      <Container>
        <SectionTitle className="lv-reveal">{FIT.title}</SectionTitle>
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {cols.map((c) => (
            <div
              key={c.label}
              className={`lv-reveal rounded-[24px] border p-6 sm:p-8 ${
                c.ok ? 'border-[var(--lv-accent)] bg-[var(--lv-accent-soft)]' : 'border-[var(--lv-line)] bg-[var(--lv-card)]'
              }`}
            >
              <p className="lv-h text-xl">{c.label}</p>
              <ul className="mt-5 space-y-3.5">
                {c.items.map((s) => (
                  <li key={s} className="flex gap-3 text-[16px] leading-snug">
                    {c.ok ? (
                      <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--lv-accent)]" />
                    ) : (
                      <X aria-hidden className="mt-0.5 size-5 shrink-0 text-neutral-400" />
                    )}
                    <span className={c.ok ? 'font-medium' : 'text-[var(--lv-muted)]'}>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ── Qui t'accompagne ─────────────────────────────────────────────────
function About() {
  return (
    <section className="lv-section bg-[var(--lv-paper)]">
      <Container className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <figure className="lv-reveal relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-neutral-200 lg:mx-0">
          <img src={ABOUT.photo} alt={ABOUT.name} width={720} height={900} loading="lazy" className="size-full object-cover object-[50%_20%]" />
          <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur">
            <span className="lv-h block text-lg leading-tight">{ABOUT.name}</span>
            <span className="block text-sm text-[var(--lv-muted)]">{ABOUT.role}</span>
          </figcaption>
        </figure>
        <div className="lv-reveal">
          <SectionTitle>{ABOUT.title}</SectionTitle>
          <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-[var(--lv-muted)]">
            {ABOUT.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <BookCta variant="dark" />
            <Link to="/" className="text-[15px] font-medium text-[var(--lv-muted)] hover:text-[var(--lv-ink)]">
              Découvrir le Club IA
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ── Admission ────────────────────────────────────────────────────────
function Admission() {
  return (
    <section className="lv-section">
      <Container>
        <SectionTitle className="lv-reveal">{ADMISSION.title}</SectionTitle>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADMISSION.steps.map((s, i) => (
            <li key={s.title} className="lv-reveal rounded-[24px] border border-[var(--lv-line)] bg-white p-6">
              <span className="lv-h inline-flex size-9 items-center justify-center rounded-full bg-[var(--lv-accent)] text-white">{i + 1}</span>
              <p className="lv-h mt-4 text-xl">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--lv-muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="lv-reveal mt-10 flex flex-col items-center gap-3">
          <BookCta />
          <p className="text-sm text-[var(--lv-muted)]">Gratuit et sans engagement</p>
        </div>
      </Container>
    </section>
  )
}

// ── FAQ ──────────────────────────────────────────────────────────────
function AccFaq() {
  return (
    <section id="faq" className="lv-section scroll-mt-16 bg-[var(--lv-paper)]">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="lv-reveal lg:sticky lg:top-28 lg:self-start">
          <SectionTitle>Tes questions.</SectionTitle>
          <p className="mt-4 max-w-xs text-[var(--lv-muted)]">
            Une autre question ?{' '}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--lv-accent)] underline-offset-4 hover:underline"
            >
              Écris-nous sur WhatsApp
            </a>
            .
          </p>
        </div>
        <div className="lv-reveal border-t border-[var(--lv-line)]">
          {FAQ.map((item) => (
            <details key={item.q} className="group border-b border-[var(--lv-line)] open:bg-white">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left text-[17px] font-semibold">
                {item.q}
                <Plus aria-hidden className="lv-plus size-5 shrink-0 text-[var(--lv-muted)] transition-transform" />
              </summary>
              <p className="px-4 pb-5 leading-relaxed text-[var(--lv-muted)]">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}

// ── Dernier appel ────────────────────────────────────────────────────
function FinalCta() {
  return (
    <section className="lv-section">
      <Container className="max-w-3xl text-center">
        <div className="lv-reveal">
          <span className="rounded-full bg-[var(--lv-accent)] px-3 py-1 text-[12px] font-semibold text-white">
            Gratuit · {BOOKING.duration}
          </span>
          <SectionTitle className="mt-5">Dans 6 mois, ton business peut tourner.</SectionTitle>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-[var(--lv-muted)]">
            Ou tu peux encore en être aux idées. Réserve ton appel découverte : on regarde ta situation ensemble, et tu sais en 45 minutes si
            l’accompagnement est fait pour toi.
          </p>
          <BookCta className="mt-8" label="Choisir mon créneau" />
        </div>
      </Container>
    </section>
  )
}

// ── Pied de page ─────────────────────────────────────────────────────
function AccFooter({ theme }: { theme: ReturnType<typeof useLandingTheme> }) {
  return (
    <footer className="pt-16 pb-8">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/brand/mark.png" alt="" width={36} height={36} loading="lazy" className="size-9" />
            <span>
              <span className="lv-h block text-[17px] leading-none">{BRAND.name}</span>
              <span className="block text-[11px] text-[var(--lv-muted)]">{PROGRAM_NAME} · accompagnement individuel</span>
            </span>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="hover:text-[var(--lv-accent)]">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/" className="hover:text-[var(--lv-accent)]">
                Le Club IA
              </Link>
            </li>
          </ul>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--lv-line)] pt-6 text-sm text-[var(--lv-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {BRAND.copyrightYear} {BRAND.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
            <nav aria-label="Liens légaux">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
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
            <ThemeSwitch value={theme.pref} onChange={theme.setPref} />
          </div>
        </div>
      </Container>
    </footer>
  )
}

/** Page de l'accompagnement individuel 6 mois. Textes : src/data/ia-side-business.ts. */
export function IaSideBusinessPage() {
  useRevealOnScroll()
  useAllowZoomOnLanding()
  const theme = useLandingTheme()

  useEffect(() => {
    const previous = document.title
    document.title = `${PROGRAM_NAME} · Crée ta seconde source de revenus avec l’IA · ${BRAND.name}`
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="lv lv-acc min-h-screen font-sans antialiased" data-theme={theme.resolved}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>
      <AccNav />
      <main id="contenu">
        <Hero dark={theme.resolved === 'dark'} />
        <Pains />
        <RealIssue />
        <Paths />
        <SixMonths />
        <Included />
        <Fit />
        <About />
        <Admission />
        <AccFaq />
        <FinalCta />
      </main>
      <AccFooter theme={theme} />
    </div>
  )
}
