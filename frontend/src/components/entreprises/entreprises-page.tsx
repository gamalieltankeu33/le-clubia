import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  AppWindow,
  ArrowRight,
  Check,
  Clock,
  Globe,
  GraduationCap,
  Menu,
  Plus,
  Workflow,
  X,
  type LucideIcon,
} from 'lucide-react'
import '@/components/landing-v2/landing.css'
import './entreprises.css'
import { Container, Eyebrow, SectionHeader, SectionTitle } from '@/components/landing-v2/ui'
import { useAllowZoomOnLanding, useRevealOnScroll } from '@/components/landing-v2/hooks'
import { useLandingTheme } from '@/components/landing-v2/theme'
import { ThemeSwitch } from '@/components/landing-v2/theme-switch'
import { BRAND, LINKS, whatsappHref } from '@/data/landing'
import {
  ABOUT,
  BOOKING,
  COMMITMENTS,
  ENT_FAQ,
  ENT_HERO,
  EXAMPLE,
  METHOD,
  OFFERS,
  PAINS,
} from '@/data/entreprises'
import { Booking } from './booking'

const BOOKING_ANCHOR = '#diagnostic'

/** Tous les boutons de la page mènent au même endroit : la réservation du diagnostic. */
function DiagCta({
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
  { label: 'Offres', href: '#offres' },
  { label: 'Méthode', href: '#methode' },
  { label: 'FAQ', href: '#faq' },
]

function EntNav() {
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
        <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label={`${BRAND.name} Entreprises, haut de page`}>
          <img src="/brand/mark.png" alt="" width={36} height={36} className="size-8 shrink-0 sm:size-9" />
          <span className="min-w-0 leading-tight">
            <span className="block lv-h text-[17px] leading-none">{BRAND.name}</span>
            <span className="block truncate text-[10.5px] font-semibold tracking-[0.12em] text-[var(--lv-accent)] uppercase sm:text-[11px]">
              Entreprises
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
          <DiagCta size="sm" variant="dark" label={BOOKING.ctaShort} />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-stone-100 md:hidden"
            aria-expanded={open}
            aria-controls="ent-mobile-menu"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="ent-mobile-menu" aria-label="Menu mobile" className="border-t border-[var(--lv-line)] bg-white md:hidden">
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

// ── Accroche ─────────────────────────────────────────────────────────
function EntHero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 right-[-10%] size-[620px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.12),transparent)]"
      />
      <Container className="relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--lv-line)] bg-white px-3 py-1.5 text-[13px] font-medium">
            <img src="/brand/mark.png" alt="" width={20} height={20} className="size-5" />
            {ENT_HERO.eyebrow}
          </span>
          <h1 className="lv-h mt-6 text-[2.6rem] leading-[1.02] text-balance sm:text-6xl lg:text-[4.4rem]">
            {ENT_HERO.title} <span className="text-[var(--lv-accent)]">{ENT_HERO.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed text-[var(--lv-muted)] sm:text-lg">{ENT_HERO.subtitle}</p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <DiagCta className="w-full sm:w-auto" />
            <a href="#offres" className="text-center text-[15px] font-medium text-[var(--lv-muted)] hover:text-[var(--lv-ink)]">
              Voir ce que nous construisons
            </a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--lv-muted)]">
            {ENT_HERO.reassurance.map((r) => (
              <li key={r} className="inline-flex items-center gap-1.5">
                <Check aria-hidden className="size-4 text-[var(--lv-accent)]" />
                {r}
              </li>
            ))}
          </ul>
        </div>

        {/* Carte « ce que vous repartez avec » */}
        <div className="lv-journey-card relative rounded-[28px] border border-[var(--lv-line)] p-6 shadow-[0_30px_60px_-30px_rgb(15_30_77/0.35)] sm:p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[var(--lv-accent)] px-3 py-1 text-[12px] font-semibold text-white">Offert</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--lv-muted)]">
              <Clock aria-hidden className="size-4" /> {BOOKING.duration} · visio
            </span>
          </div>
          <p className="lv-h mt-6 text-3xl">{ENT_HERO.ticket.label}</p>
          <Eyebrow className="mt-6">Vous repartez avec</Eyebrow>
          <ol className="mt-3 space-y-3">
            {ENT_HERO.ticket.takeaways.map((t, i) => (
              <li key={t} className="flex gap-3 rounded-2xl border border-[var(--lv-line)] bg-white p-3.5 text-[15px] font-medium">
                <span className="lv-h inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--lv-accent-soft)] text-sm text-[var(--lv-accent)]">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-center gap-3 border-t border-[var(--lv-line)] pt-5">
            <img
              src={ABOUT.photo}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover object-[50%_20%]"
            />
            <p className="text-sm leading-tight">
              <span className="block font-semibold">Avec {ABOUT.name}</span>
              <span className="text-[var(--lv-muted)]">{ABOUT.role}</span>
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ── Le problème ──────────────────────────────────────────────────────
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

// ── Les offres ───────────────────────────────────────────────────────
const OFFER_ICONS: Record<string, LucideIcon> = {
  automatisations: Workflow,
  application: AppWindow,
  site: Globe,
  formation: GraduationCap,
}

function Offers() {
  return (
    <section id="offres" className="lv-section bg-[var(--lv-paper)]">
      <Container>
        <SectionHeader title={OFFERS.title} intro={OFFERS.intro} />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14">
          {OFFERS.items.map((o) => {
            const Icon = OFFER_ICONS[o.id] ?? Workflow
            return (
              <article
                key={o.id}
                className="lv-reveal flex flex-col rounded-[24px] border border-[var(--lv-line)] bg-white p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-8"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--lv-accent-soft)] text-[var(--lv-accent)]">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="lv-h mt-5 text-2xl">{o.name}</h3>
                <p className="mt-2 text-[17px] leading-relaxed">{o.pitch}</p>
                <p className="mt-4 text-[15px] leading-relaxed text-[var(--lv-muted)]">
                  <span className="font-semibold text-[var(--lv-ink)]">Pour qui : </span>
                  {o.forWho}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--lv-line)] pt-5">
                  {o.deliverables.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--lv-accent)]" />
                      {d}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--lv-muted)]">
                    <Clock aria-hidden className="size-4" /> {o.timing}
                  </span>
                  <a
                    href={BOOKING_ANCHOR}
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--lv-accent)] hover:underline underline-offset-4"
                  >
                    En parler pendant le diagnostic <ArrowRight aria-hidden className="size-4" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

// ── Exemple avant / après ────────────────────────────────────────────
function Example() {
  const cols = [
    { ...EXAMPLE.before, after: false },
    { ...EXAMPLE.after, after: true },
  ]
  return (
    <section className="lv-section">
      <Container>
        <SectionTitle className="lv-reveal">{EXAMPLE.title}</SectionTitle>
        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-2">
          {cols.map((c) => (
            <div
              key={c.label}
              className={`lv-reveal rounded-[24px] border p-6 sm:p-8 ${
                c.after
                  ? 'border-[var(--lv-accent)] bg-[var(--lv-accent-soft)]'
                  : 'border-[var(--lv-line)] bg-[var(--lv-card)]'
              }`}
            >
              <Eyebrow className={c.after ? 'text-[var(--lv-accent)]' : ''}>{c.label}</Eyebrow>
              <ol className="mt-5 space-y-4">
                {c.steps.map((s, i) => (
                  <li key={s} className="flex gap-3.5 text-[16px] leading-snug">
                    <span
                      className={`lv-h inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm ${
                        c.after ? 'bg-[var(--lv-accent)] text-white' : 'border border-neutral-300 text-[var(--lv-muted)]'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className={c.after ? 'font-medium' : 'text-[var(--lv-muted)]'}>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="lv-reveal mt-5 text-sm text-[var(--lv-muted)]">{EXAMPLE.note}</p>
      </Container>
    </section>
  )
}

// ── Méthode ──────────────────────────────────────────────────────────
function Method() {
  return (
    <section id="methode" className="lv-section">
      <Container>
        <SectionHeader title={METHOD.title} intro={METHOD.intro} />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {METHOD.steps.map((s, i) => (
            <li key={s.title} className="lv-reveal relative overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-white p-6">
              <span aria-hidden className="lv-h lv-gradient-num block text-[4.5rem] leading-none">
                {i + 1}
              </span>
              <p className="lv-h mt-4 text-xl">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--lv-muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="lv-reveal mt-10 flex justify-center">
          <DiagCta />
        </div>
      </Container>
    </section>
  )
}

// ── Engagements ──────────────────────────────────────────────────────
function Commitments() {
  return (
    <section className="px-3 sm:px-5">
      <div className="lv-dark-band overflow-hidden rounded-[28px] px-5 py-16 text-white sm:px-10 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="lv-reveal lv-h text-[2.1rem] leading-[1.05] sm:text-5xl">{COMMITMENTS.title}</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMMITMENTS.items.map((c) => (
              <li key={c.title} className="lv-reveal rounded-[20px] border border-white/10 bg-white/5 p-6 backdrop-blur">
                <Check aria-hidden className="size-6 text-[#93c5fd]" />
                <p className="lv-h mt-4 text-lg leading-snug">{c.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

// ── Qui vous accompagne ──────────────────────────────────────────────
function About() {
  return (
    <section className="lv-section">
      <Container className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <figure className="lv-reveal relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[24px] border border-[var(--lv-line)] bg-neutral-200 lg:mx-0">
          <img
            src={ABOUT.photo}
            alt={ABOUT.name}
            width={720}
            height={900}
            loading="lazy"
            className="size-full object-cover object-[50%_20%]"
          />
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
            <DiagCta variant="dark" />
            <Link to="/" className="text-[15px] font-medium text-[var(--lv-muted)] hover:text-[var(--lv-ink)]">
              Découvrir le Club IA
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ── FAQ ──────────────────────────────────────────────────────────────
function EntFaq() {
  return (
    <section id="faq" className="lv-section">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="lv-reveal lg:sticky lg:top-28 lg:self-start">
          <SectionTitle>Vos questions.</SectionTitle>
          <p className="mt-4 max-w-xs text-[var(--lv-muted)]">
            Une autre question ?{' '}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--lv-accent)] underline-offset-4 hover:underline"
            >
              Écrivez-nous sur WhatsApp
            </a>
            .
          </p>
        </div>
        <div className="lv-reveal border-t border-[var(--lv-line)]">
          {ENT_FAQ.map((item) => (
            <details key={item.q} className="group border-b border-[var(--lv-line)] open:bg-[var(--lv-card)]">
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

// ── Réservation ──────────────────────────────────────────────────────
function BookingSection({ dark }: { dark: boolean }) {
  return (
    <section id="diagnostic" className="lv-section bg-[var(--lv-paper)]">
      <Container className="max-w-4xl">
        <div className="lv-reveal text-center">
          <span className="rounded-full bg-[var(--lv-accent)] px-3 py-1 text-[12px] font-semibold text-white">
            Offert · {BOOKING.duration}
          </span>
          <SectionTitle className="mt-5">Réservez votre diagnostic IA.</SectionTitle>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-[var(--lv-muted)]">
            Choisissez votre créneau, puis répondez à quelques questions pour préparer l’appel. Vous repartez avec vos 3 priorités, même si
            nous ne travaillons pas ensemble ensuite.
          </p>
        </div>
        <div className="lv-reveal mt-10 rounded-[28px] border border-[var(--lv-line)] bg-white p-5 shadow-[0_30px_60px_-30px_rgb(15_30_77/0.3)] sm:p-8">
          <Booking dark={dark} />
        </div>
      </Container>
    </section>
  )
}

// ── Pied de page ─────────────────────────────────────────────────────
function EntFooter({ theme }: { theme: ReturnType<typeof useLandingTheme> }) {
  return (
    <footer className="pt-16 pb-8">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/brand/mark.png" alt="" width={36} height={36} loading="lazy" className="size-9" />
            <span>
              <span className="lv-h block text-[17px] leading-none">{BRAND.name}</span>
              <span className="block text-[11px] text-[var(--lv-muted)]">L’IA au service de votre entreprise</span>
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
              <a href={BOOKING_ANCHOR} className="hover:text-[var(--lv-accent)]">
                Diagnostic offert
              </a>
            </li>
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

/** Page « Le Club IA pour les entreprises ». Textes : src/data/entreprises.ts. */
export function EntreprisesPage() {
  useRevealOnScroll()
  useAllowZoomOnLanding()
  const theme = useLandingTheme()

  useEffect(() => {
    const previous = document.title
    document.title = 'Le Club IA pour les entreprises · Diagnostic IA offert'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="lv lv-ent min-h-screen font-sans antialiased" data-theme={theme.resolved}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>
      <EntNav />
      <main id="contenu">
        <EntHero />
        <Pains />
        <Offers />
        <Example />
        <Method />
        <Commitments />
        <About />
        <EntFaq />
        <BookingSection dark={theme.resolved === 'dark'} />
      </main>
      <EntFooter theme={theme} />
    </div>
  )
}
