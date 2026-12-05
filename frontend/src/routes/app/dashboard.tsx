import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Award, CalendarDays, Hammer, Lock, Play, PlayCircle, Plus, Radio } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { useCatalog } from '@/lib/catalog'
import { ProgramCard, ProgramCardSkeleton, useProgramLocked } from '@/components/club/program-card'
import { CoverImage } from '@/components/formations/cover-image'
import { Page, SectionTitle, primaryButton, primaryButtonLarge, secondaryButton, sectionTitleLarge } from '@/components/club/page'
import { FAQ, TRUST_LOGOS } from '@/data/landing'
import { cn } from '@/lib/utils'
import type { Database } from '@/lib/database.types'

export const Route = createFileRoute('/app/dashboard')({
  component: HomePage,
})

/** Vidéo de présentation du Club (la même que dans l'onboarding). */
const INTRO_VIDEO_ID = 'cd0oc4a0wb8'

function HomePage() {
  const isFree = useIsFreeAccount()
  return isFree ? <JoinHome /> : <MemberHome />
}

/* ======================================================================
   Accueil d'un compte gratuit : présentation du Club et appel à rejoindre
   ====================================================================== */

function JoinHome() {
  const catalog = useCatalog()
  const programs = catalog.data ?? []
  const lessons = programs.reduce((n, p) => n + (p.chapter_count || 0), 0)
  const isLocked = useProgramLocked()

  return (
    <div>
      {/* Accueil : dégradé qui part du haut (sous la barre transparente)
          et se fond dans le fond de la page, comme l'exemple. */}
      <div className="relative isolate">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[-64px] -z-10 overflow-hidden bg-[linear-gradient(to_bottom,#1D6BF3_0%,#3B82F6_25%,#5B97F7_45%,#7DAEF9_60%,transparent_100%)] lg:top-[-74px]"
        >
          <div className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1.2px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,black_0%,black_45%,transparent_80%)]" />
        </div>
        <section className="mx-auto flex w-full max-w-[1080px] flex-col items-center px-4 pb-16 pt-10 text-center md:pb-20 md:pt-16 lg:px-6">
          <h1 className="max-w-[980px] text-balance text-[clamp(34px,7.4vw,52px)] font-medium leading-[0.95] tracking-[-0.03em] text-white lg:text-[64px]">
            Le Club IA
          </h1>
          <p className="mt-4 max-w-[602px] text-pretty text-[16px] font-medium leading-6 tracking-[-0.01em] text-white/85 md:text-[17px]">
            Apprends l'IA et construis de vrais projets, avec une équipe qui t'accompagne chaque semaine.
          </p>
          <div className="mt-10 w-full max-w-[860px]">
            <IntroVideo />
          </div>
          <Link to="/abonnement" className={cn(primaryButtonLarge, 'mt-10')}>
            Rejoindre Le Club
          </Link>
        </section>
      </div>

      {/* Manifeste, entre deux filets */}
      <section className="mx-auto w-full max-w-[1080px] border-[var(--ga4)] px-[18px] pb-16 pt-16 min-[761px]:border-x min-[761px]:px-[80px] min-[761px]:py-[clamp(120px,18vh,200px)]">
        <p className="text-balance text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--g12)] min-[761px]:text-[clamp(32px,3.2vw,44px)]">
          L'IA est la compétence qui fait la différence aujourd'hui.{' '}
          <span className="text-[var(--g9)]">
            Ceux qui avancent le plus vite ne sont pas des développeurs : ce sont des gens qui ont appris à s'en servir,
            un projet après l'autre.
          </span>{' '}
          Le Club t'apprend exactement ça, en français, à ton rythme.
        </p>
        <div className="mt-12">
          <p className="text-[13px] font-medium text-[var(--g11)]">Les outils que tu vas maîtriser</p>
          <LogoMarquee />
        </div>
      </section>

      {/* Programmes */}
      <section className="mx-auto w-full max-w-[1080px] px-4 pb-[60px] min-[761px]:pb-[100px] lg:px-0">
        <h2 className={sectionTitleLarge}>
          {catalog.isLoading ? 'Les programmes.' : `${programs.length} programmes + ${lessons} leçons.`}
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-video animate-pulse rounded-[10px] bg-[var(--g3)]" />
              ))
            : programs.slice(0, 9).map((p) => (
                <Link
                  key={p.id}
                  to="/app/formations/$slug"
                  params={{ slug: p.slug }}
                  className="group relative block overflow-hidden rounded-[10px] border border-[var(--ga4)]"
                >
                  <CoverImage src={p.cover_image_url} alt={p.title} className="transition-transform duration-300 group-hover:scale-[1.02]" />
                  {isLocked(p) && (
                    <span className="absolute left-3 top-3 flex items-center rounded-[4px] border border-white/10 bg-[#171717] p-2 text-white">
                      <Lock className="h-4 w-4" aria-label="Réservé aux membres" />
                    </span>
                  )}
                </Link>
              ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link to="/app/formations" className={secondaryButton}>
            Voir tous les programmes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Ce que tu fais dans le Club */}
      <section className="mx-auto w-full max-w-[1080px] px-4 pb-[60px] min-[761px]:pb-[100px] lg:px-0">
        <div className="grid gap-px overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--ga5)] md:grid-cols-3">
          <ValueCard
            icon={Hammer}
            title="Tu apprends en faisant"
            text="Chaque leçon se termine par quelque chose de concret : une vidéo, un site, une automatisation, un agent."
          />
          <ValueCard
            icon={Radio}
            title="Des lives chaque semaine"
            text="Pose tes questions en direct, regarde les replays quand tu veux, avance avec les autres membres."
          />
          <ValueCard
            icon={Award}
            title="Un certificat à la fin"
            text="Termine un programme et reçois ton certificat Le Club IA à ton nom, à partager sur LinkedIn."
          />
        </div>
      </section>

      {/* Certificat */}
      <CertificatePreview defaultName={useDisplayName()} />

      {/* FAQ */}
      <FaqSection />

      {/* Appel final */}
      <section className="bg-[#F5F3EE] dark:bg-[var(--g2)]">
        <div className="mx-auto grid w-full max-w-[1080px] items-center gap-8 px-4 py-16 md:grid-cols-[1.2fr_1fr] md:py-24 lg:px-0">
          <h2 className={cn(sectionTitleLarge, 'max-w-[20ch]')}>
            Apprends et construis.{' '}
            <span className="text-[var(--g9)]">Ton premier projet IA en 30 jours.</span>
          </h2>
          <div>
            <p className="text-[16px] leading-[1.5] text-[var(--g11)]">
              Tous les programmes, les lives, les replays et ton certificat. Paiement par Mobile Money ou carte.
            </p>
            <Link to="/abonnement" className={cn(primaryButtonLarge, 'mt-6')}>
              Rejoindre Le Club
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function useDisplayName() {
  const profile = useAuthStore((s) => s.profile)
  return [profile?.first_name, profile?.last_name].filter(Boolean).join(' ')
}

function IntroVideo() {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="relative aspect-video overflow-hidden rounded-[16px] bg-black shadow-[0_24px_80px_-24px_rgba(0,0,0,0.6)]">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO_ID}?autoplay=1&rel=0`}
          title="Présentation du Club IA"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full"
          aria-label="Lire la vidéo de présentation"
        >
          <img
            src={`https://i.ytimg.com/vi/${INTRO_VIDEO_ID}/hqdefault.jpg`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <Play className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow-lg transition group-hover:scale-110" />
          <span className="absolute bottom-5 left-5 text-left text-white sm:bottom-7 sm:left-7">
            <span className="block text-[22px] font-medium leading-tight tracking-[-0.02em] sm:text-[32px]">
              Le Club IA en vidéo
            </span>
          </span>
        </button>
      )}
    </div>
  )
}

function LogoMarquee() {
  const logos = [...TRUST_LOGOS, ...TRUST_LOGOS]
  return (
    <div className="relative mt-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-[club-marquee_40s_linear_infinite] gap-2 motion-reduce:animate-none">
        {logos.map((l, i) => (
          <span
            key={`${l.name}-${i}`}
            className="flex h-10 items-center gap-2 rounded-[10px] border border-[var(--ga5)] bg-[var(--g2)] px-3 text-[14px] font-medium text-[var(--g12)]"
            aria-hidden={i >= TRUST_LOGOS.length}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#fff] p-0.5">
              <img src={l.src} alt="" className="h-full w-full object-contain" loading="lazy" />
            </span>
            {l.name}
          </span>
        ))}
      </div>
    </div>
  )
}

function ValueCard({ icon: Icon, title, text }: { icon: typeof Hammer; title: string; text: string }) {
  return (
    <div className="bg-[var(--g2)] p-6">
      <Icon className="h-5 w-5 text-[var(--g12)]" />
      <h3 className="mt-6 text-[18px] font-semibold leading-[1.3] tracking-[-0.012em] text-[var(--g12)]">{title}</h3>
      <p className="mt-2 text-[14px] leading-[1.6] text-[var(--g11)]">{text}</p>
    </div>
  )
}

function CertificatePreview({ defaultName }: { defaultName: string }) {
  const [name, setName] = useState(defaultName)
  const shown = name.trim() || 'Ton nom ici'
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <section className="mx-auto w-full max-w-[1080px] pb-[60px] min-[761px]:pb-[100px] min-[761px]:pt-[80px]">
      <h2 className={cn(sectionTitleLarge, 'mx-auto max-w-[900px] px-[18px] pb-[42px] text-center min-[761px]:px-[40px] min-[761px]:pb-[70px]')}>
        Termine un programme, reçois ton certificat.
      </h2>
      <div className="mx-auto max-w-[760px] px-4">
        <div className="relative aspect-[1.414] w-full overflow-hidden rounded-[12px] bg-[#FBFAF7] p-6 text-[#121212] shadow-[0_24px_80px_-32px_rgba(0,0,0,0.5)] sm:p-10">
          <div className="absolute inset-3 rounded-[8px] border border-[#121212]/15" aria-hidden />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between">
              <span className="text-[clamp(15px,2.6vw,21px)] font-bold leading-none tracking-[-0.02em]">le club ia</span>
              <Award className="h-6 w-6 text-[#121212]/70 sm:h-8 sm:w-8" />
            </div>
            <div className="my-auto">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#121212]/50 sm:text-xs">Certificat de réussite</p>
              <p className="mt-3 break-words text-[clamp(26px,5vw,48px)] font-semibold leading-[1.05] tracking-[-0.03em]">{shown}</p>
              <p className="mt-3 max-w-sm text-[11px] leading-relaxed text-[#121212]/60 sm:text-sm">
                a terminé un programme du Club IA et réalisé un projet concret avec l'IA.
              </p>
            </div>
            <div className="flex items-end justify-between text-[10px] text-[#121212]/50 sm:text-xs">
              <span>{today}</span>
              <span className="font-medium text-[#121212]">leclub-ia.com</span>
            </div>
          </div>
        </div>
        <label htmlFor="cert-name" className="mt-8 block text-center text-[14px] font-medium text-[var(--g11)]">
          Écris ton nom pour voir ton certificat
        </label>
        <input
          id="cert-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Ton nom"
          className="mx-auto mt-3 block h-11 w-full max-w-sm rounded-[10px] border border-[var(--ga5)] bg-[var(--g3)] px-4 text-center text-[16px] text-[var(--g12)] outline-none transition placeholder:text-[var(--g9)] focus:border-[var(--ga6)]"
        />
      </div>
    </section>
  )
}

function FaqSection() {
  // Les réponses encore à écrire ne sont pas affichées.
  const items = FAQ.filter((f) => !f.a.includes('[À REMPLIR'))
  const [open, setOpen] = useState<number | null>(0)
  if (!items.length) return null
  return (
    <section className="mx-auto w-full max-w-[1080px] pb-[60px] min-[761px]:pb-[100px] min-[761px]:pt-[80px]">
      <h2 className={cn(sectionTitleLarge, 'px-[18px] pb-[42px] text-center min-[761px]:px-[40px] min-[761px]:pb-[70px]')}>
        Avant de te lancer…
      </h2>
      <div className="mx-auto max-w-[760px] border-t border-[var(--ga5)] px-4 min-[761px]:px-0">
        {items.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={f.q} className="border-b border-[var(--ga5)]">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-medium tracking-[-0.01em] text-[var(--g12)] sm:text-[18px]"
              >
                {f.q}
                <Plus className={cn('h-5 w-5 shrink-0 text-[var(--g11)] transition-transform', isOpen && 'rotate-45')} />
              </button>
              {isOpen && <p className="pb-6 pr-8 text-[15px] leading-[1.6] text-[var(--g11)]">{f.a}</p>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ======================================================================
   Accueil d'un membre : reprendre, programmes, prochain live
   ====================================================================== */

type EventRow = Database['public']['Tables']['events']['Row']

function MemberHome() {
  const firstName = useAuthStore((s) => s.profile?.first_name)?.trim() || ''
  const catalog = useCatalog()
  const isLocked = useProgramLocked()
  const programs = catalog.data ?? []

  const inProgress = useMemo(
    () =>
      programs
        .filter((p) => (p.has_started || (p.progress_percent ?? 0) > 0) && (p.progress_percent ?? 0) < 100)
        .sort((a, b) => (b.progress_percent ?? 0) - (a.progress_percent ?? 0)),
    [programs],
  )
  const resume = inProgress[0]

  const nextEvent = useQuery({
    queryKey: ['home-next-event'],
    queryFn: async (): Promise<EventRow | null> => {
      const since = new Date(Date.now() - 30 * 60 * 1000).toISOString()
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_published', true)
        .gte('starts_at', since)
        .order('starts_at', { ascending: true })
        .limit(1)
      if (error) throw error
      return (data?.[0] as EventRow | undefined) ?? null
    },
    staleTime: 60_000,
  })

  return (
    <Page className="space-y-14">
      <section>
        <h1 className="text-[40px] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--g12)] sm:text-[56px]">
          {firstName ? `Bon retour, ${firstName}` : 'Bon retour'}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.45] text-[var(--g11)] sm:text-[16px]">On reprend là où tu t'es arrêté.</p>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          {resume ? (
            <Link
              to="/app/formations/$slug"
              params={{ slug: resume.slug }}
              className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[18px] border border-[var(--ga5)] bg-black p-6 text-white"
            >
              {resume.cover_image_url && (
                <img src={resume.cover_image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition group-hover:opacity-60" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="relative">
                <p className="text-[13px] font-medium text-white/70">Continuer</p>
                <h2 className="mt-1 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em]">{resume.title}</h2>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1 w-40 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-[#fff]" style={{ width: `${resume.progress_percent ?? 0}%` }} />
                  </div>
                  <span className="text-[13px] font-medium tabular-nums">{resume.progress_percent ?? 0} %</span>
                  <span className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#fff] px-4 text-[14px] font-medium text-black">
                    <PlayCircle className="h-4 w-4" />
                    Reprendre
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="flex min-h-[260px] flex-col justify-end rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)] p-6">
              <h2 className="text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--g12)]">Choisis ton premier programme</h2>
              <p className="mt-2 text-[15px] text-[var(--g11)]">Commence par celui qui correspond à ton objectif.</p>
              <Link to="/app/formations" className={cn(primaryButton, 'mt-5 self-start')}>
                Voir les programmes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <NextEventCard event={nextEvent.data ?? null} loading={nextEvent.isLoading} />
        </div>
      </section>

      {inProgress.length > 1 && (
        <section>
          <SectionTitle title="En cours" />
          <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
            {inProgress.slice(1, 4).map((p) => (
              <ProgramCard key={p.id} program={p} locked={isLocked(p)} />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle
          title="Tous les programmes"
          action={
            <Link to="/app/formations" className="inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-[var(--g11)] hover:text-[var(--g12)]">
              Tout voir <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
          {catalog.isLoading
            ? Array.from({ length: 3 }).map((_, i) => <ProgramCardSkeleton key={i} />)
            : programs.slice(0, 6).map((p) => <ProgramCard key={p.id} program={p} locked={isLocked(p)} />)}
        </div>
      </section>
    </Page>
  )
}

function NextEventCard({ event, loading }: { event: EventRow | null; loading: boolean }) {
  if (loading) return <div className="min-h-[260px] animate-pulse rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)]" />
  if (!event) {
    return (
      <Link
        to="/app/events"
        className="flex min-h-[260px] flex-col justify-end rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)] p-6 transition-colors hover:bg-[var(--g3)]"
      >
        <CalendarDays className="h-6 w-6 text-[var(--g11)]" />
        <h3 className="mt-4 text-[17px] font-semibold leading-[1.3] text-[var(--g12)]">Pas de live prévu pour l'instant</h3>
        <p className="mt-1 text-[14px] text-[var(--g11)]">Regarde les replays en attendant.</p>
      </Link>
    )
  }
  const d = new Date(event.starts_at)
  return (
    <Link
      to="/app/events"
      className="flex min-h-[260px] flex-col rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)] p-6 transition-colors hover:bg-[var(--g3)]"
    >
      <p className="text-[13px] font-medium text-[var(--g11)]">Prochain live</p>
      <h3 className="mt-2 line-clamp-2 text-[20px] font-semibold leading-[1.25] tracking-[-0.01em] text-[var(--g12)]">{event.title}</h3>
      <div className="mt-auto flex items-center gap-3 pt-6">
        <span className="flex h-14 w-14 flex-col items-center justify-center rounded-[10px] border border-[var(--ga5)] bg-[var(--g3)]">
          <span className="text-[10px] font-semibold uppercase text-[var(--g11)]">
            {d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')}
          </span>
          <span className="text-[20px] font-semibold leading-none text-[var(--g12)]">{d.getDate()}</span>
        </span>
        <div className="text-[13px]">
          <p className="font-medium capitalize text-[var(--g12)]">{d.toLocaleDateString('fr-FR', { weekday: 'long' })}</p>
          <p className="text-[var(--g11)]">
            {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {event.duration_minutes} min
          </p>
        </div>
      </div>
    </Link>
  )
}
