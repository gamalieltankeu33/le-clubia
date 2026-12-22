import { useEffect, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, Check, Clapperboard, Copy, Eye, Heart, Mail, Smartphone } from 'lucide-react'
import './media-kit.css'
import {
  AGES,
  BRANDS,
  CONTACT_EMAIL,
  COPY,
  COUNTRIES,
  OFFERS,
  PHOTO,
  PLATFORMS,
  TOTAL_FOLLOWERS,
  WHY,
  formatFull,
  formatPrice,
  formatShort,
  type Lang,
} from '@/data/media-kit'

// ── Langue : anglais par défaut, ?lang=fr pour envoyer la version française ──
function readLang(): Lang {
  if (typeof window === 'undefined') return 'en'
  return new URLSearchParams(window.location.search).get('lang') === 'fr' ? 'fr' : 'en'
}

function useLang() {
  const [lang, setLangState] = useState<Lang>(readLang)
  const setLang = (next: Lang) => {
    setLangState(next)
    const url = new URL(window.location.href)
    if (next === 'fr') url.searchParams.set('lang', 'fr')
    else url.searchParams.delete('lang')
    window.history.replaceState(window.history.state, '', url)
  }
  useEffect(() => {
    const prevTitle = document.title
    const prevLang = document.documentElement.lang
    document.title = COPY.metaTitle[lang]
    document.documentElement.lang = lang
    return () => {
      document.title = prevTitle
      document.documentElement.lang = prevLang
    }
  }, [lang])
  return [lang, setLang] as const
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.mk .mk-reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// ── Icônes des plateformes (Simple Icons, CC0) ──
const PLATFORM_PATHS: Record<(typeof PLATFORMS)[number]['key'], string> = {
  facebook:
    'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  instagram:
    'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  tiktok:
    'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  youtube:
    'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
}

function PlatformIcon({ k, className = 'size-5' }: { k: keyof typeof PLATFORM_PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={PLATFORM_PATHS[k]} />
    </svg>
  )
}

function SectionHead({ eyebrow, title, center }: { eyebrow: string; title: ReactNode; center?: boolean }) {
  return (
    <div className={`mk-reveal mb-8 md:mb-10 ${center ? 'text-center' : ''}`}>
      <span className="mk-eyebrow">{eyebrow}</span>
      <h2 className="mt-3 text-[30px] font-extrabold leading-[1.08] md:text-[44px]">{title}</h2>
    </div>
  )
}

// ── En-tête ──
function TopBar({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--mk-line)]/70 bg-[var(--mk-bg)]/80 backdrop-blur-xl">
      <div className="mk-wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <img src={PHOTO} alt="" className="size-9 shrink-0 rounded-full border border-[var(--mk-line)] bg-white object-cover object-top" />
          <span className="truncate text-[15px] font-bold">Gamaliel</span>
        </a>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Language" className="flex rounded-full border border-[var(--mk-line)] bg-white p-1 text-[13px] font-semibold">
            {(['en', 'fr'] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`min-h-8 rounded-full px-3 uppercase transition-colors ${lang === l ? 'bg-[var(--mk-ink)] text-white' : 'text-[var(--mk-muted)] hover:text-[var(--mk-ink)]'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <a href="#contact" className="mk-btn mk-btn-primary hidden !min-h-10 !px-4 !text-sm sm:inline-flex">
            {COPY.navContact[lang]}
          </a>
        </div>
      </div>
    </header>
  )
}

// ── 1. Accroche ──
function Hero({ lang }: { lang: Lang }) {
  return (
    <section id="top" className="mk-hero-glow relative">
      <div className="mk-wrap grid items-center gap-10 pb-14 pt-10 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:pb-20 md:pt-16">
        <div className="mk-reveal">
          <span className="mk-eyebrow">{COPY.eyebrow[lang]}</span>
          <h1 className="mt-4 text-[44px] font-extrabold leading-[0.98] sm:text-[56px] md:text-[68px]">
            {COPY.heroTitle[lang]}
          </h1>
          <p className="mt-4 text-[15px] font-semibold text-[var(--mk-blue)]">{COPY.heroRole[lang]}</p>
          <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-[var(--mk-muted)] md:text-[18px]">
            {COPY.heroLead[lang]}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#contact" className="mk-btn mk-btn-primary group">
              {COPY.ctaPrimary[lang]}
              <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#audience" className="mk-btn mk-btn-ghost">
              {COPY.ctaSecondary[lang]}
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </div>
          <div className="mt-7 flex items-center gap-4 text-[var(--mk-muted)]">
            {PLATFORMS.map((p) => (
              <span key={p.key} title={p.name}>
                <PlatformIcon k={p.key} className="size-5" />
                <span className="sr-only">{p.name}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="mk-reveal relative mx-auto w-full max-w-[420px]">
          <div className="mk-card overflow-hidden !rounded-[32px] bg-white">
            <img
              src={PHOTO}
              alt="Gamaliel"
              width={1130}
              height={1400}
              className="aspect-[4/5] w-full object-cover object-top"
              fetchPriority="high"
            />
          </div>
          <div className="mk-float absolute -left-2 bottom-8 rounded-2xl bg-[var(--mk-lime)] px-4 py-3 shadow-[0_14px_30px_-14px_rgb(11_16_32/0.45)] sm:-left-6">
            <p className="text-[26px] font-extrabold leading-none tracking-tight">{formatShort(TOTAL_FOLLOWERS, lang)}</p>
            <p className="mt-1 text-[12px] font-semibold uppercase tracking-wider">{COPY.chipFollowers[lang]}</p>
          </div>
          <div className="mk-float mk-float-delay absolute -right-2 top-8 rounded-2xl border border-[var(--mk-line)] bg-white px-4 py-3 shadow-[0_14px_30px_-14px_rgb(11_16_32/0.35)] sm:-right-6">
            <p className="text-[26px] font-extrabold leading-none tracking-tight text-[var(--mk-blue)]">{COPY.viewsValue[lang]}</p>
            <p className="mt-1 text-[12px] font-semibold uppercase tracking-wider text-[var(--mk-muted)]">{COPY.chipViews[lang]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 2 et 3. Audience, vues et engagement ──
function Audience({ lang }: { lang: Lang }) {
  return (
    <section id="audience" className="scroll-mt-20 py-14 md:py-20">
      <div className="mk-wrap">
        <SectionHead eyebrow={COPY.audienceEyebrow[lang]} title={lang === 'en' ? 'The numbers' : 'Les chiffres'} />

        <div className="mk-reveal relative overflow-hidden rounded-[28px] bg-[var(--mk-night)] px-6 py-9 text-white md:px-10 md:py-12">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[var(--mk-blue)] opacity-40 blur-3xl" />
          <p className="relative text-[clamp(52px,15vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            {formatFull(TOTAL_FOLLOWERS, lang)}
          </p>
          <p className="relative mt-3 text-[16px] font-medium text-white/70 md:text-[18px]">{COPY.totalLabel[lang]}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:mt-5 md:grid-cols-4 md:gap-4">
          {PLATFORMS.map((p) => {
            const share = Math.round((p.followers / TOTAL_FOLLOWERS) * 100)
            return (
              <div key={p.key} className="mk-card mk-reveal p-4 md:p-5">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-[var(--mk-blue-soft)] text-[var(--mk-blue)]">
                    <PlatformIcon k={p.key} className="size-[18px]" />
                  </span>
                  <span className="text-[14px] font-semibold">{p.name}</span>
                </div>
                <p className="mt-4 text-[30px] font-extrabold leading-none tracking-tight md:text-[36px]">
                  {formatShort(p.followers, lang)}
                </p>
                <div className="mk-bar mt-4 !h-1.5">
                  <span style={{ width: `${Math.max(share, 2)}%` }} />
                </div>
                <p className="mt-2 text-[12px] text-[var(--mk-muted)]">
                  {lang === 'fr' ? `${share} %` : `${share}%`} {COPY.shareOfTotal[lang]}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-4 grid gap-3 md:mt-5 md:grid-cols-2 md:gap-4">
          <div className="mk-reveal flex items-center gap-5 rounded-[24px] bg-[var(--mk-lime)] p-6 md:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--mk-ink)] text-[var(--mk-lime)]">
              <Eye aria-hidden className="size-6" />
            </span>
            <div>
              <p className="text-[44px] font-extrabold leading-none tracking-[-0.04em] md:text-[56px]">{COPY.viewsValue[lang]}</p>
              <p className="mt-2 text-[16px] font-bold">{COPY.viewsLabel[lang]}</p>
              <p className="text-[13px] text-[var(--mk-ink)]/70">{COPY.viewsNote[lang]}</p>
            </div>
          </div>
          <div className="mk-card mk-reveal flex items-center gap-5 p-6 md:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--mk-blue)] text-white">
              <Heart aria-hidden className="size-6" />
            </span>
            <div>
              <p className="text-[44px] font-extrabold leading-none tracking-[-0.04em] md:text-[56px]">{COPY.engagementValue[lang]}</p>
              <p className="mt-2 text-[16px] font-bold">{COPY.engagementLabel[lang]}</p>
              <p className="text-[13px] text-[var(--mk-muted)]">{COPY.engagementNote[lang]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 4. Âge et pays ──
function Demographics({ lang }: { lang: Lang }) {
  const maxAge = Math.max(...AGES.map((a) => a.pct))
  const pct = (n: number) => (lang === 'fr' ? `${String(n).replace('.', ',')} %` : `${n}%`)
  return (
    <section className="py-14 md:py-20">
      <div className="mk-wrap">
        <SectionHead eyebrow={COPY.demoEyebrow[lang]} title={COPY.demoTitle[lang]} />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="mk-card mk-reveal p-6 md:p-8">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--mk-muted)]">{COPY.ageTitle[lang]}</h3>
            <ul className="mt-6 space-y-4">
              {AGES.map((a) => (
                <li key={a.range} className="grid grid-cols-[56px_1fr_56px] items-center gap-3">
                  <span className="text-[14px] font-medium text-[var(--mk-muted)]">{a.range}</span>
                  <div className="mk-bar">
                    <span
                      style={{ width: `${(a.pct / maxAge) * 100}%` }}
                      className={a.pct === maxAge ? '' : '!bg-[#7ea8ff]'}
                    />
                  </div>
                  <span className="text-right text-[14px] font-bold tabular-nums">{pct(a.pct)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mk-card mk-reveal p-6 md:p-8">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--mk-muted)]">{COPY.countriesTitle[lang]}</h3>
            <ol className="mt-4 divide-y divide-[var(--mk-line)]">
              {COUNTRIES.map((c, i) => (
                <li key={c.name.en} className="flex items-center gap-4 py-3">
                  <span className="w-5 text-[13px] font-bold tabular-nums text-[var(--mk-blue)]">{String(i + 1).padStart(2, '0')}</span>
                  <span aria-hidden className="text-[22px] leading-none">{c.flag}</span>
                  <span className="text-[16px] font-semibold">{c.name[lang]}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 5. Marques ──
function Brands({ lang }: { lang: Lang }) {
  return (
    <section className="py-14 md:py-20">
      <div className="mk-wrap">
        <SectionHead eyebrow={COPY.brandsEyebrow[lang]} title={COPY.brandsTitle[lang]} center />
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-6">
          {BRANDS.map((b) => (
            <li key={b.name} className="mk-card mk-brand mk-reveal flex flex-col items-center justify-center gap-3 px-2 py-5 !rounded-[20px]">
              <span className="flex h-11 w-full items-center justify-center">
                <img
                  src={`/media-kit/logos/${b.logo}`}
                  alt=""
                  loading="lazy"
                  className={`mk-logo object-contain ${b.wide ? 'h-6 w-[76%]' : 'size-10 rounded-[10px]'}`}
                />
              </span>
              <span className="text-center text-[13px] font-semibold leading-tight">{b.name}</span>
            </li>
          ))}
        </ul>
        <p className="mk-reveal mt-6 text-center text-[16px] font-semibold text-[var(--mk-muted)]">{COPY.brandsMore[lang]}</p>
      </div>
    </section>
  )
}

// ── 6. Offres ──
function Offers({ lang }: { lang: Lang }) {
  return (
    <section className="py-14 md:py-20">
      <div className="mk-wrap">
        <SectionHead eyebrow={COPY.offersEyebrow[lang]} title={COPY.offersTitle[lang]} />
        <div className="grid gap-4 md:grid-cols-2">
          {OFFERS.map((o) => {
            const Icon = o.icon === 'short' ? Smartphone : Clapperboard
            return (
              <article key={o.icon} className="mk-card mk-reveal flex flex-col p-6 md:p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-[var(--mk-blue-soft)] text-[var(--mk-blue)]">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="mt-5 text-[22px] font-bold">{o.title[lang]}</h3>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-[13px] font-semibold uppercase tracking-wider text-[var(--mk-muted)]">{COPY.from[lang]}</span>
                  <span className="text-[40px] font-extrabold leading-none tracking-[-0.04em] text-[var(--mk-blue)]">
                    {formatPrice(o.price, lang)}
                  </span>
                </p>
                <p className="mt-4 text-[16px] leading-relaxed text-[var(--mk-muted)]">{o.body[lang]}</p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--mk-line)] pt-5">
                  {o.points.map((pt) => (
                    <li key={pt.en} className="flex items-center gap-2.5 text-[15px] font-medium">
                      <Check aria-hidden className="size-4 shrink-0 text-[var(--mk-blue)]" strokeWidth={3} />
                      {pt[lang]}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ── 7. Pourquoi moi ──
function Why({ lang }: { lang: Lang }) {
  return (
    <section className="py-14 md:py-20">
      <div className="mk-wrap">
        <div className="mk-reveal relative overflow-hidden rounded-[28px] bg-[var(--mk-night)] px-6 py-10 text-white md:px-12 md:py-14">
          <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-[var(--mk-blue)] opacity-35 blur-3xl" />
          <h2 className="relative text-[30px] font-extrabold leading-[1.08] md:text-[44px]">{COPY.whyTitle[lang]}</h2>
          <ul className="relative mt-8 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {WHY.map((w) => (
              <li key={w.en} className="flex gap-3.5 text-[16px] leading-snug text-white/90 md:text-[17px]">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--mk-lime)] text-[var(--mk-ink)]">
                  <Check aria-hidden className="size-3.5" strokeWidth={3.5} />
                </span>
                {w[lang]}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

// ── 8. Contact ──
function Contact({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false)
  const subject = encodeURIComponent(COPY.emailSubject[lang])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* presse-papiers indisponible : l'adresse reste sélectionnable */
    }
  }
  return (
    <section id="contact" className="scroll-mt-20 pb-16 pt-14 md:pb-24 md:pt-20">
      <div className="mk-wrap">
        <div className="mk-card mk-reveal mx-auto max-w-[640px] p-6 md:p-10">
          <span className="grid size-12 place-items-center rounded-2xl bg-[var(--mk-blue-soft)] text-[var(--mk-blue)]">
            <Mail aria-hidden className="size-6" />
          </span>
          <h2 className="mt-5 text-[32px] font-extrabold leading-[1.05] md:text-[44px]">{COPY.contactTitle[lang]}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-[var(--mk-muted)]">{COPY.contactLead[lang]}</p>

          {CONTACT_EMAIL ? (
            <>
              <p className="mt-7 text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--mk-muted)]">{COPY.emailLabel[lang]}</p>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-[var(--mk-line)] bg-[var(--mk-bg)] py-2 pl-4 pr-2">
                <span className="min-w-0 select-all truncate text-[15px] font-semibold">{CONTACT_EMAIL}</span>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--mk-line)] bg-white px-3.5 text-[14px] font-semibold"
                >
                  {copied ? <Check aria-hidden className="size-4 text-[var(--mk-blue)]" /> : <Copy aria-hidden className="size-4" />}
                  {copied ? COPY.copied[lang] : COPY.copy[lang]}
                </button>
              </div>
              <div className="mt-4 grid gap-3">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${subject}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mk-btn mk-btn-primary group"
                >
                  {COPY.openGmail[lang]}
                  <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
                </a>
                <a href={`mailto:${CONTACT_EMAIL}?subject=${subject}`} className="mk-btn mk-btn-ghost">
                  {COPY.openMailApp[lang]}
                </a>
              </div>
            </>
          ) : (
            <p className="mt-7 rounded-2xl border border-dashed border-[var(--mk-line)] bg-[var(--mk-bg)] p-4 text-[15px] font-medium text-[var(--mk-muted)]">
              {COPY.emailSoon[lang]}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export function MediaKitPage() {
  const [lang, setLang] = useLang()
  useReveal()
  return (
    <div className="mk">
      <TopBar lang={lang} setLang={setLang} />
      <main>
        <Hero lang={lang} />
        <Audience lang={lang} />
        <Demographics lang={lang} />
        <Brands lang={lang} />
        <Offers lang={lang} />
        <Why lang={lang} />
        <Contact lang={lang} />
      </main>
      <footer className="border-t border-[var(--mk-line)] py-8">
        <div className="mk-wrap flex flex-col items-center justify-between gap-4 text-[13px] text-[var(--mk-muted)] sm:flex-row">
          <span>© {new Date().getFullYear()} {COPY.footer[lang]}</span>
          <div className="flex items-center gap-4">
            {PLATFORMS.map((p) => (
              <span key={p.key} title={p.name}>
                <PlatformIcon k={p.key} className="size-4" />
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
