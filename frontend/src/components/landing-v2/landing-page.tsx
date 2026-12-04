import './landing.css'
import { Nav } from './nav'
import { Hero } from './hero'
import { TrustBar, Results } from './proof'
import { Method, Journey30, Support } from './program'
import { Journey90, Pricing, Guarantee } from './offer'
import { LevelQuiz, Founders, Faq, FinalCta, Footer } from './closing'
import { useAllowZoomOnLanding, useRevealOnScroll } from './hooks'
import { useLandingTheme } from './theme'

/**
 * Nouvelle landing du Club IA (parcours de 90 jours).
 * Contenus : src/data/landing.ts — prix : src/data/pricing.ts.
 */
export function LandingPage() {
  useRevealOnScroll()
  useAllowZoomOnLanding()
  const theme = useLandingTheme()

  return (
    <div className="lv min-h-screen font-sans antialiased" data-theme={theme.resolved}>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>
      <Nav />
      <main id="contenu">
        <Hero />
        <TrustBar />
        <Method />
        <Journey30 />
        <Support />
        <Results />
        <Journey90 />
        <Pricing />
        <Guarantee />
        <LevelQuiz />
        <Founders />
        <Faq />
        <FinalCta />
      </main>
      <Footer themePref={theme.pref} onThemeChange={theme.setPref} />
    </div>
  )
}
