import { useEffect, useRef, useState } from 'react'
import { BRAND, HERO } from '@/data/landing'
import { FROM_PRICE_LABEL, PRICING, eurToFcfaLabel } from '@/data/pricing'
import { Container, CtaButton, PaymentNote } from './ui'
import { usePrefersReducedMotion } from './hooks'

export function Hero() {
  const reduced = usePrefersReducedMotion()
  const [tick, setTick] = useState(0)
  // Animations coupées : le premier mot reste fixe.
  const index = reduced ? 0 : tick

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setTick((i) => (i + 1) % HERO.rotatingWords.length), 2000)
    return () => window.clearInterval(id)
  }, [reduced])

  // Largeur de chaque mot, pour que la pastille s'ajuste au mot affiché.
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [widths, setWidths] = useState<number[]>([])
  useEffect(() => {
    const measure = () => setWidths(wordRefs.current.map((el) => el?.offsetWidth ?? 0))
    measure()
    const ro = new ResizeObserver(measure)
    wordRefs.current.forEach((el) => el && ro.observe(el))
    return () => ro.disconnect()
  }, [])

  const allWords = HERO.rotatingWords.map((w) => w.word).join(', ')

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      {/* halo très léger derrière le logo */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-10 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.12),transparent)]"
      />
      <Container className="relative flex flex-col items-center text-center">
        <img
          src="/brand/mark.png"
          alt={BRAND.name}
          width={128}
          height={128}
          fetchPriority="high"
          className="size-24 drop-shadow-[0_10px_24px_rgb(37_99_235/0.25)] sm:size-32"
        />

        <h1 className="lv-h lv-hero-title mt-8 sm:mt-10">
          <span className="sr-only">
            {HERO.titleStart} {allWords} {HERO.titleEnd}
          </span>
          <span aria-hidden className="block">
            {HERO.titleStart}
          </span>
          <span aria-hidden className="mt-[0.12em] flex items-center justify-center">
            <span className="lv-chip inline-flex items-center rounded-[0.32em] px-[0.28em] py-[0.06em]">
              <span className="lv-rotator" style={widths[index] ? { width: widths[index] } : undefined}>
                {HERO.rotatingWords.map((w, i) => {
                  const full = w.logo.endsWith('.png')
                  return (
                    <span
                      key={w.word}
                      ref={(el) => {
                        wordRefs.current[i] = el
                      }}
                      className={`inline-flex w-max items-center gap-[0.28em] ${i === index ? 'is-active' : ''}`}
                    >
                      <span className="lv-logo-tile">
                        <img
                          src={w.logo}
                          alt=""
                          width={64}
                          height={64}
                          decoding="async"
                          className={full ? 'size-full object-cover' : w.logo.includes('n8n') ? 'w-[82%] object-contain' : 'size-[62%] object-contain'}
                        />
                      </span>
                      <span className="whitespace-nowrap">{w.word}</span>
                    </span>
                  )
                })}
              </span>
            </span>
          </span>
          <span aria-hidden className="mt-[0.12em] block text-[var(--lv-accent)]">
            {HERO.titleEnd}
          </span>
        </h1>

        <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-[var(--lv-muted)] sm:text-lg">{HERO.subtitle}</p>

        <div className="mt-10 flex w-full flex-col items-center gap-3 sm:w-auto">
          <CtaButton withPrice className="w-full sm:w-auto sm:min-w-80" />
          <p className="text-sm text-[var(--lv-muted)]">
            Gratuit pour commencer. Le Club complet {FROM_PRICE_LABEL} (≈ {eurToFcfaLabel(PRICING.fromPrice)}).
          </p>
          <PaymentNote className="text-xs" />
        </div>
      </Container>
    </section>
  )
}
