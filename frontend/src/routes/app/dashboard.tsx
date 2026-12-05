import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Award, CalendarDays, ChevronDown, Hammer, Play, PlayCircle, Radio } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { useCatalog } from '@/lib/catalog'
import { ProgramCard, ProgramCardSkeleton, useProgramLocked } from '@/components/club/program-card'
import { Page, SectionTitle, primaryButton, secondaryButton } from '@/components/club/page'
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
  const firstName = useAuthStore((s) => s.profile?.first_name)?.trim() || ''
  const catalog = useCatalog()
  const programs = catalog.data ?? []
  const lessons = programs.reduce((n, p) => n + (p.chapter_count || 0), 0)
  const isLocked = useProgramLocked()

  return (
    <Page className="space-y-16 sm:space-y-20">
      {/* Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <p className="text-sm font-semibold text-[var(--club-accent)]">
            {firstName ? `Bienvenue ${firstName} 👋` : 'Bienvenue 👋'}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Apprends l'IA en construisant de vrais projets.
          </h1>
          <p className="mt-4 max-w-xl text-base text-[var(--muted-foreground)] sm:text-lg">
            Des programmes guidés, des lives chaque semaine et un certificat à la fin. Tout en
            français, pensé pour l'Afrique francophone.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/abonnement" className={primaryButton}>
              Rejoindre Le Club
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/app/formations" className={secondaryButton}>
              Voir les programmes
            </Link>
          </div>
        </div>
        <IntroVideo />
      </section>

      {/* Outils */}
      <section aria-label="Les outils que tu vas maîtriser">
        <p className="text-center text-sm font-medium text-[var(--muted-foreground)]">
          Les outils que tu vas maîtriser
        </p>
        <LogoMarquee />
      </section>

      {/* Ce que tu fais dans le Club */}
      <section className="grid gap-4 md:grid-cols-3">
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
      </section>

      {/* Programmes */}
      <section>
        <SectionTitle
          title={
            catalog.isLoading ? (
              'Les programmes'
            ) : (
              <>
                {programs.length} programmes <span className="text-[var(--muted-foreground)]">+ {lessons} leçons</span>
              </>
            )
          }
          subtitle="Tout est débloqué dès que tu rejoins Le Club."
          action={
            <Link
              to="/app/formations"
              className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-[var(--club-accent)] sm:inline-flex"
            >
              Tout voir <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {catalog.isLoading
            ? Array.from({ length: 6 }).map((_, i) => <ProgramCardSkeleton key={i} />)
            : programs.slice(0, 6).map((p) => <ProgramCard key={p.id} program={p} locked={isLocked(p)} />)}
        </div>
      </section>

      {/* Certificat */}
      <CertificatePreview defaultName={useDisplayName()} />

      {/* FAQ */}
      <FaqSection />

      {/* Appel final */}
      <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center sm:px-12">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Commence à construire aujourd'hui.</h2>
        <p className="mx-auto mt-3 max-w-lg text-[var(--muted-foreground)]">
          Tous les programmes, les lives, les replays et ton certificat. Paiement par Mobile Money ou carte.
        </p>
        <Link to="/abonnement" className={cn(primaryButton, 'mt-7')}>
          Rejoindre Le Club
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </Page>
  )
}

function useDisplayName() {
  const profile = useAuthStore((s) => s.profile)
  return [profile?.first_name, profile?.last_name].filter(Boolean).join(' ')
}

function IntroVideo() {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="relative aspect-video overflow-hidden rounded-3xl border border-[var(--border)] bg-black shadow-2xl shadow-black/20">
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
            className="absolute inset-0 h-full w-full object-cover opacity-80 transition group-hover:opacity-90"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-xl transition group-hover:scale-105">
            <Play className="ml-1 h-7 w-7 fill-current" />
          </span>
          <span className="absolute bottom-4 left-4 text-left text-sm font-semibold text-white">
            Découvre Le Club IA en vidéo
          </span>
        </button>
      )}
    </div>
  )
}

function LogoMarquee() {
  const logos = [...TRUST_LOGOS, ...TRUST_LOGOS]
  return (
    <div className="relative mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-[club-marquee_40s_linear_infinite] gap-3 motion-reduce:animate-none">
        {logos.map((l, i) => (
          <span
            key={`${l.name}-${i}`}
            className="flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-semibold text-neutral-800"
            aria-hidden={i >= TRUST_LOGOS.length}
          >
            <img src={l.src} alt="" className="h-5 w-5 object-contain" loading="lazy" />
            {l.name}
          </span>
        ))}
      </div>
    </div>
  )
}

function ValueCard({ icon: Icon, title, text }: { icon: typeof Hammer; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--club-accent-soft)] text-[var(--club-accent)]">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">{text}</p>
    </div>
  )
}

function CertificatePreview({ defaultName }: { defaultName: string }) {
  const [name, setName] = useState(defaultName)
  const shown = name.trim() || 'Ton nom ici'
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Termine un programme, reçois ton certificat.
        </h2>
        <p className="mt-3 text-[var(--muted-foreground)]">
          Chaque programme terminé te donne un certificat Le Club IA à ton nom. Écris ton nom pour voir le tien.
        </p>
        <label htmlFor="cert-name" className="mt-6 block text-sm font-semibold">
          Ton nom
        </label>
        <input
          id="cert-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Écris ton nom"
          className="mt-2 h-12 w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 text-base outline-none transition focus:border-[var(--club-accent)]"
        />
      </div>
      <div className="relative aspect-[1.414] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-[#FBFAF7] p-6 text-neutral-900 shadow-2xl shadow-black/20 sm:p-10">
        <div className="absolute inset-3 rounded-xl border border-[#0F1E4D]/20" aria-hidden />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold tracking-tight text-[#0F1E4D] sm:text-base">Le Club IA</span>
            <Award className="h-6 w-6 text-[#D4AF37] sm:h-8 sm:w-8" />
          </div>
          <div className="my-auto text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500 sm:text-xs">
              Certificat de réussite
            </p>
            <p className="mt-2 text-[11px] text-neutral-500 sm:text-sm">décerné à</p>
            <p className="mt-1 break-words font-serif text-2xl italic leading-tight text-[#0F1E4D] sm:text-4xl">{shown}</p>
            <p className="mx-auto mt-3 max-w-xs text-[10px] text-neutral-600 sm:text-xs">
              pour avoir terminé un programme du Club IA et réalisé un projet concret avec l'IA.
            </p>
          </div>
          <div className="flex items-end justify-between text-[10px] text-neutral-500 sm:text-xs">
            <span>{today}</span>
            <span className="font-semibold text-[#0F1E4D]">leclub-ia.com</span>
          </div>
        </div>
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
    <section className="mx-auto max-w-3xl">
      <h2 className="text-center font-display text-3xl font-bold tracking-tight sm:text-4xl">Avant de te lancer</h2>
      <div className="mt-8 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {items.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={f.q}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
              >
                {f.q}
                <ChevronDown className={cn('h-5 w-5 shrink-0 transition-transform', isOpen && 'rotate-180')} />
              </button>
              {isOpen && <p className="px-5 pb-5 text-sm leading-relaxed text-[var(--muted-foreground)]">{f.a}</p>}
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
    <Page className="space-y-12">
      <section>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {firstName ? `Bon retour, ${firstName}` : 'Bon retour'}
        </h1>
        <p className="mt-1 text-[var(--muted-foreground)]">On reprend là où tu t'es arrêté.</p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          {resume ? (
            <Link
              to="/app/formations/$slug"
              params={{ slug: resume.slug }}
              className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-3xl border border-[var(--border)] bg-black p-6 text-white"
            >
              {resume.cover_image_url && (
                <img src={resume.cover_image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition group-hover:opacity-60" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Continuer</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">{resume.title}</h2>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-white" style={{ width: `${resume.progress_percent ?? 0}%` }} />
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{resume.progress_percent ?? 0}%</span>
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                    <PlayCircle className="h-4 w-4" />
                    Reprendre
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="flex min-h-[220px] flex-col justify-end rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">
              <h2 className="font-display text-2xl font-bold tracking-tight">Choisis ton premier programme</h2>
              <p className="mt-1 text-[var(--muted-foreground)]">Commence par celui qui correspond à ton objectif.</p>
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
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            <Link to="/app/formations" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--club-accent)]">
              Tout voir <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {catalog.isLoading
            ? Array.from({ length: 3 }).map((_, i) => <ProgramCardSkeleton key={i} />)
            : programs.slice(0, 6).map((p) => <ProgramCard key={p.id} program={p} locked={isLocked(p)} />)}
        </div>
      </section>
    </Page>
  )
}

function NextEventCard({ event, loading }: { event: EventRow | null; loading: boolean }) {
  if (loading) return <div className="min-h-[220px] animate-pulse rounded-3xl border border-[var(--border)] bg-[var(--card)]" />
  if (!event) {
    return (
      <Link
        to="/app/events"
        className="flex min-h-[220px] flex-col justify-end rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 transition hover:border-[var(--muted-foreground)]/40"
      >
        <CalendarDays className="h-6 w-6 text-[var(--club-accent)]" />
        <h3 className="mt-3 font-display text-lg font-semibold">Pas de live prévu pour l'instant</h3>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Regarde les replays en attendant.</p>
      </Link>
    )
  }
  const d = new Date(event.starts_at)
  return (
    <Link
      to="/app/events"
      className="flex min-h-[220px] flex-col rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 transition hover:border-[var(--muted-foreground)]/40"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--club-accent)]">Prochain live</p>
      <h3 className="mt-2 line-clamp-2 font-display text-xl font-semibold tracking-tight">{event.title}</h3>
      <div className="mt-auto flex items-center gap-3 pt-6">
        <span className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-[var(--club-raised)]">
          <span className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">
            {d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')}
          </span>
          <span className="font-display text-xl font-bold leading-none">{d.getDate()}</span>
        </span>
        <div className="text-sm">
          <p className="font-semibold capitalize">{d.toLocaleDateString('fr-FR', { weekday: 'long' })}</p>
          <p className="text-[var(--muted-foreground)]">
            {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {event.duration_minutes} min
          </p>
        </div>
      </div>
    </Link>
  )
}
