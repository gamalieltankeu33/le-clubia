import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  Link2,
  Loader2,
  Lock,
  PlayCircle,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useCoachStore } from '@/stores/coach-store'
import {
  formatDuration,
  LEVEL_LABELS,
} from '@/lib/formation-helpers'
import { copyFormationInviteLink } from '@/lib/formation-invite'
import { getResourceSignedUrl } from '@/lib/resource-helpers'
import type {
  ChapterResource,
  Formation,
  FormationChapter,
  UserFormationProgress,
} from '@/lib/database.types'
import { ProgressBar } from '@/components/formations/progress-bar'
import { ChapterList } from '@/components/formations/chapter-list'
import { ChapterPlayer } from '@/components/formations/chapter-player'
import { MarkdownRenderer } from '@/components/coach/markdown-renderer'
import { saveProgressKeepalive } from '@/lib/save-progress-keepalive'
import { useChapterProgressTracker } from '@/lib/use-chapter-progress-tracker'
import { FormationReviewModal } from '@/components/formations/formation-review-modal'
import {
  ChallengeLockedScreen,
  GuestFormationLockedScreen,
  PremiumLockedScreen,
  useIsChallengeUser,
  useIsGuestFormationUser,
  useIsTrialUser,
} from '@/components/shared/premium-lock'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

export const Route = createFileRoute('/app/formations/$slug')({
  component: FormationDetailPage,
})

interface FormationData {
  formation: Formation
  chapters: FormationChapter[]
  /** Aperçu seul : la formation n'est pas ouverte à ce compte (plan sans vidéo). */
  outline?: OutlineData
}

interface OutlineChapter {
  id: string
  order_index: number
  title: string
  duration_minutes: number
}

interface OutlineData {
  formation: Pick<
    Formation,
    | 'id'
    | 'slug'
    | 'title'
    | 'description'
    | 'category'
    | 'cover_image_url'
    | 'level'
    | 'duration_minutes'
    | 'is_premium'
    | 'is_free'
    | 'base_participants_count'
  >
  chapters: OutlineChapter[]
}

// Plan d'une formation non ouverte (titres et durées, jamais les vidéos).
async function fetchFormationOutline(slug: string): Promise<OutlineData | null> {
  const { data, error } = await supabase.rpc('get_formation_outline', { p_slug: slug })
  if (error) throw error
  return (data as OutlineData | null) ?? null
}

async function fetchFormationBySlug(slug: string): Promise<FormationData | null> {
  const decoded = decodeURIComponent(slug).trim()
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded)

  let query = supabase.from('formations').select('*')
  if (isUuid) {
    query = query.or(`slug.eq.${decoded},id.eq.${decoded}`)
  } else {
    query = query.eq('slug', decoded)
  }

  const { data: formation, error: fErr } = await query.maybeSingle()
  if (fErr) throw fErr
  if (!formation) {
    // La RLS cache les formations que ce compte ne peut pas ouvrir : on
    // affiche alors leur plan, verrouillé.
    const outline = await fetchFormationOutline(decoded)
    if (!outline) return null
    return { formation: outline.formation as Formation, chapters: [], outline }
  }

  const { data: chapters, error: cErr } = await supabase
    .from('formation_chapters')
    .select('*')
    .eq('formation_id', formation.id)
    .order('order_index', { ascending: true })
  if (cErr) throw cErr

  return {
    formation: formation as Formation,
    chapters: (chapters ?? []) as FormationChapter[],
  }
}

async function fetchProgressForFormation(
  userId: string,
  formationId: string,
): Promise<UserFormationProgress[]> {
  const { data, error } = await supabase
    .from('user_formation_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('formation_id', formationId)
  if (error) throw error
  return (data ?? []) as UserFormationProgress[]
}

async function fetchUserReviews(userId: string, formationId: string) {
  const { data, error } = await supabase
    .from('formation_reviews')
    .select('*')
    .eq('user_id', userId)
    .eq('formation_id', formationId)
  if (error) throw error
  return data
}

function FormationDetailPage() {
  const { slug } = Route.useParams()
  const userId = useAuthStore((s) => s.user?.id)
  const isTrial = useIsTrialUser()
  const isChallenge = useIsChallengeUser()
  const isGuest = useIsGuestFormationUser()
  const refreshHistory = useCoachStore((s) => s.refreshHistory)
  const refreshQuota = useCoachStore((s) => s.refreshQuota)
  const setContext = useCoachStore((s) => s.setContext)

  const formationQuery = useQuery({
    queryKey: ['formation', slug],
    queryFn: () => fetchFormationBySlug(slug),
    staleTime: 5 * 60 * 1000,
  })

  const formation = formationQuery.data?.formation ?? null
  const chapters = formationQuery.data?.chapters ?? []
  const outline = formationQuery.data?.outline ?? null

  const progressQuery = useQuery({
    queryKey: ['formation-progress', userId, formation?.id],
    queryFn: () => fetchProgressForFormation(userId!, formation!.id),
    enabled: Boolean(userId && formation?.id),
    staleTime: 30_000,
  })

  const enrollmentQuery = useQuery({
    queryKey: ['formation-enrollment', userId, formation?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('formation_enrollments')
        .select('*')
        .eq('user_id', userId!)
        .eq('formation_id', formation!.id)
        .maybeSingle()
      if (error) throw error
      return data !== null
    },
    enabled: Boolean(userId && formation?.id && !outline),
    staleTime: 30_000,
  })

  const enrollmentsCountQuery = useQuery({
    queryKey: ['formation-enrollments-count', formation?.id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('formation_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('formation_id', formation!.id)
      if (error) throw error
      return count ?? 0
    },
    enabled: Boolean(formation?.id),
    staleTime: 30_000,
  })

  const isEnrolled = enrollmentQuery.data ?? false
  const enrollmentsCount = enrollmentsCountQuery.data ?? 0
  const profile = useAuthStore((s) => s.profile)
  const isAdmin = profile?.role === 'admin'
  const isMember = useAuthStore((s) => s.isMember)()
  const canAccess =
    !outline && (isEnrolled || isAdmin || isMember || isChallenge || Boolean(formation?.is_free))

  // Auto-inscription en arrière-plan pour les membres autorisés n'ayant pas encore de ligne d'enrollment
  useEffect(() => {
    if (canAccess && !isEnrolled && userId && formation?.id) {
      void supabase
        .from('formation_enrollments')
        .insert({ user_id: userId, formation_id: formation.id })
        .then(() => {
          void enrollmentQuery.refetch()
          void enrollmentsCountQuery.refetch()
        })
    }
  }, [canAccess, isEnrolled, userId, formation?.id, enrollmentQuery, enrollmentsCountQuery])

  // Calculate total participants count
  const participantsCount = (formation?.base_participants_count ?? 0) + enrollmentsCount

  // Charge stats coach à l'arrivée sur la page + set context
  useEffect(() => {
    void refreshHistory()
    void refreshQuota()
    
    if (formation?.title) {
      setContext(`Formation : ${formation.title}`)
    }
    
    return () => {
      setContext(null)
    }
  }, [refreshHistory, refreshQuota, formation?.title, setContext])

  const progressByChapter = useMemo(() => {
    const m = new Map<string, UserFormationProgress>()
    for (const p of progressQuery.data ?? []) m.set(p.chapter_id, p)
    return m
  }, [progressQuery.data])

  const progressPercentByChapter = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of progressQuery.data ?? []) {
      m.set(p.chapter_id, p.progress_percent ?? 0)
    }
    return m
  }, [progressQuery.data])

  const completedChapterIds = useMemo(() => {
    const s = new Set<string>()
    for (const p of progressQuery.data ?? []) {
      if (p.completed) s.add(p.chapter_id)
    }
    return s
  }, [progressQuery.data])

  const [activeChapterId, setActiveChapterId] = useState<string | null>(null)

  // Gestion de l'avis formation. Une seule modale, déclenchée uniquement
  // quand la formation atteint 100 % ET que le membre n'a pas encore
  // donné d'avis. Plus de modale par chapitre — jugée trop intrusive.
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  // Une seule auto-ouverture par session, même si l'utilisateur ferme et
  // qu'il revient sur la page. Pour redonner son avis, il doit utiliser
  // le bouton manuel "Donner mon avis".
  const [autoTriggeredThisSession, setAutoTriggeredThisSession] =
    useState(false)

  const closeReviewModal = useCallback(() => {
    setReviewModalOpen(false)
  }, [])

  const reviewsQuery = useQuery({
    queryKey: ['formation-reviews', userId, formation?.id],
    queryFn: () => fetchUserReviews(userId!, formation!.id),
    enabled: Boolean(userId && formation?.id),
    staleTime: 60_000,
  })

  // Le membre a-t-il déjà laissé un avis formation (chapter_id null) ?
  const hasFormationReview = useMemo(() => {
    return (reviewsQuery.data ?? []).some((r) => !r.chapter_id)
  }, [reviewsQuery.data])

  // IDs de chapitres pour lesquels l'utilisateur a re-cliqué alors qu'ils
  // étaient déjà complétés → on redémarre la lecture à 0 (revisite).
  const [resetChapterIds, setResetChapterIds] = useState<Set<string>>(
    () => new Set(),
  )

  // Dernière position reportée par le player, par chapitre. Sert au beforeunload
  // et à la sauvegarde lors d'un changement de chapitre.
  const lastTickRef = useRef<Map<string, number>>(new Map())

  // Sélectionne le chapitre par défaut :
  // 1. Le dernier chapitre consulté (basé sur updated_at le plus récent)
  // 2. Sinon le premier non complété
  // 3. Sinon le tout premier chapitre
  useEffect(() => {
    if (!chapters.length || activeChapterId || !progressQuery.isSuccess) return

    const progressData = progressQuery.data ?? []
    
    // 1. Chercher le plus récent
    if (progressData.length > 0) {
      const sorted = [...progressData].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      )
      const lastId = sorted[0].chapter_id
      if (chapters.some((c) => c.id === lastId)) {
        setActiveChapterId(lastId)
        return
      }
    }

    // 2. Fallback : premier incomplet
    const firstIncomplete = chapters.find(
      (c) => !completedChapterIds.has(c.id),
    )
    setActiveChapterId(firstIncomplete?.id ?? chapters[0].id)
  }, [chapters, completedChapterIds, activeChapterId, progressQuery.isSuccess, progressQuery.data])

  const activeChapter =
    chapters.find((c) => c.id === activeChapterId) ?? null
  const activeIndex = chapters.findIndex((c) => c.id === activeChapterId)
  const isCompleted = activeChapter
    ? completedChapterIds.has(activeChapter.id)
    : false
  const completedCount = completedChapterIds.size
  const totalChapters = chapters.length
  // Pourcentage global = moyenne des pct chapitre (chapitres sans
  // progression comptent comme 0). Cohérent avec la RPC catalogue.
  const overallPct = useMemo(() => {
    if (totalChapters === 0) return 0
    let sum = 0
    for (const c of chapters) {
      sum += progressByChapter.get(c.id)?.progress_percent ?? 0
    }
    return Math.round(sum / totalChapters)
  }, [chapters, progressByChapter, totalChapters])
  const isFullyCompleted = totalChapters > 0 && completedCount === totalChapters

  // Toast déclenché à la transition non-completed → completed (que ce
  // soit auto à 90% ou via le bouton manuel).
  const handleJustCompleted = useCallback(() => {
    const remaining = totalChapters - completedCount - 1
    if (remaining > 0) {
      toast.success(
        `Chapitre terminé ! Plus que ${remaining} chapitre${
          remaining > 1 ? 's' : ''
        }.`,
      )
    } else {
      toast.success('Bravo, tu as terminé la formation !')
    }
  }, [totalChapters, completedCount])

  // Tracker : centralise update_chapter_progress() avec throttle 5 s,
  // anti-régression et invalidation des queries (catalogue + détail).
  const tracker = useChapterProgressTracker({
    chapterId: activeChapterId,
    formationId: formation?.id ?? null,
    initialPercent:
      progressByChapter.get(activeChapterId ?? '')?.progress_percent ?? 0,
    isCompleted: activeChapterId
      ? completedChapterIds.has(activeChapterId)
      : false,
    onJustCompleted: handleJustCompleted,
  })

  const [markPending, setMarkPending] = useState(false)
  const handleManualComplete = useCallback(async () => {
    if (markPending) return
    setMarkPending(true)
    try {
      await tracker.markComplete()
    } catch {
      toast.error('Impossible de sauvegarder. Réessaie.')
    } finally {
      setMarkPending(false)
    }
  }, [markPending, tracker])

  // Toast de félicitations la première fois qu'on atteint 100%
  const [celebratedFor, setCelebratedFor] = useState<string | null>(null)
  useEffect(() => {
    if (
      isFullyCompleted &&
      formation?.id &&
      celebratedFor !== formation.id
    ) {
      toast.success('Bravo ! Tu as terminé cette formation 🎉')
      setCelebratedFor(formation.id)
    }
  }, [isFullyCompleted, formation?.id, celebratedFor])

  // Auto-déclenchement du modal d'avis — uniquement à 100 % formation,
  // jamais à la fin d'un chapitre individuel. Garde-fous :
  //  - reviewsQuery.isSuccess : on attend d'avoir la réponse serveur sur
  //    l'éventuel avis existant avant de potentiellement ouvrir le modal
  //    (sinon flash d'ouverture suivi de fermeture si un avis existe déjà).
  //  - hasFormationReview : pas de réouverture si le membre a déjà donné
  //    son avis (à la place on affiche la pill "Avis donné").
  //  - autoTriggeredThisSession : 1× max par session, même si la session
  //    re-navigue et revient sur la page. Pour redonner son avis, le
  //    membre utilise le bouton manuel "Donner mon avis".
  useEffect(() => {
    if (!isFullyCompleted) return
    if (!reviewsQuery.isSuccess) return
    if (hasFormationReview) return
    if (autoTriggeredThisSession) return
    if (reviewModalOpen) return

    const timer = setTimeout(() => {
      setReviewModalOpen(true)
      setAutoTriggeredThisSession(true)
    }, 1500)
    return () => clearTimeout(timer)
  }, [
    isFullyCompleted,
    reviewsQuery.isSuccess,
    hasFormationReview,
    autoTriggeredThisSession,
    reviewModalOpen,
  ])

  // Sauve la position courante, puis change de chapitre.
  // Si la cible est un chapitre déjà complété ET différent du courant,
  // on remet la lecture à 0 (le membre veut le revoir depuis le début).
  const selectChapter = useCallback(
    (chapterId: string) => {
      if (chapterId === activeChapterId) return

      // Flush une dernière fois la position avant de switcher.
      if (activeChapterId) {
        const lastSeconds = lastTickRef.current.get(activeChapterId) ?? 0
        if (lastSeconds > 0) {
          tracker.flushFinal(lastSeconds)
        }
      }

      // Reset si le chapitre cible est terminé (revisite voulue)
      if (completedChapterIds.has(chapterId)) {
        setResetChapterIds((prev) => {
          if (prev.has(chapterId)) return prev
          const next = new Set(prev)
          next.add(chapterId)
          return next
        })
      }

      setActiveChapterId(chapterId)
    },
    [activeChapterId, completedChapterIds, tracker],
  )

  function navigateChapter(delta: 1 | -1) {
    const next = activeIndex + delta
    if (next >= 0 && next < chapters.length) {
      selectChapter(chapters[next].id)
    }
  }

  // Position de départ du player pour le chapitre actif :
  // - 0 si l'utilisateur a cliqué pour revisiter un chapitre terminé
  // - sinon la dernière position sauvegardée
  const playerStartSeconds = activeChapter
    ? resetChapterIds.has(activeChapter.id)
      ? 0
      : progressByChapter.get(activeChapter.id)?.last_position_seconds ?? 0
    : 0

  // Sauvegarde au beforeunload (fermeture brutale d'onglet) — best effort
  useEffect(() => {
    if (!userId || !formation) return
    const handler = () => {
      for (const [chapterId, seconds] of lastTickRef.current.entries()) {
        if (seconds > 0) {
          saveProgressKeepalive({
            userId,
            formationId: formation.id,
            chapterId,
            seconds,
          })
        }
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [userId, formation])


  useEffect(() => {
    return () => {
      if (!userId || !formation) return
      for (const [chapterId, seconds] of lastTickRef.current.entries()) {
        if (seconds > 0) {
          saveProgressKeepalive({
            userId,
            formationId: formation.id,
            chapterId,
            seconds,
          })
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, formation?.id])

  // Raccourcis clavier ← / → pour précédent / suivant.
  // Ignore si le focus est dans un champ de saisie.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const target = e.target as HTMLElement | null
      if (target) {
        const tag = target.tagName
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return
        }
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        navigateChapter(-1)
      } else {
        e.preventDefault()
        navigateChapter(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, chapters.length, activeChapterId, completedChapterIds])

  if (formationQuery.isLoading) {
    return <DetailSkeleton />
  }
  if (formationQuery.isError || !formation) {
    return <NotFoundState />
  }
  // Verrou Plan Découverte : la RLS empêche déjà la lecture des chapitres
  // côté DB (cf. migration 0058), mais on rend l'écran d'upgrade dès le
  // niveau formation pour offrir un message clair plutôt qu'un état vide.
  if (formation.is_premium && isTrial) {
    return <PremiumLockedScreen backTo="/app/formations" itemKind="formation" />
  }

  // Verrou IA Business Challenge : seul le contenu autorisé au challenge est déverrouillé.
  if (isChallenge && !formation.is_challenge_allowed) {
    return <ChallengeLockedScreen backTo="/app/formations" itemKind="formation" />
  }

  // Compte gratuit sur une formation réservée : plan visible, leçons verrouillées.
  if (outline) {
    return <LockedFormationView outline={outline} />
  }

  // Repli (droits en cours de chargement ou incohérents)
  if (!canAccess) {
    if (enrollmentQuery.isLoading) return <DetailSkeleton />
    return (
      <GuestFormationLockedScreen
        backTo="/app/formations"
        formationTitle={formation.title}
      />
    )
  }

  return (
    <div className="pb-16">
      <div className="mx-auto max-w-6xl px-6 pt-8 flex flex-wrap items-center justify-between gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link to="/app/formations">
            <ArrowLeft className="h-4 w-4" />
            Retour au catalogue
          </Link>
        </Button>

        {isAdmin && formation.invite_token && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => copyFormationInviteLink(formation.invite_token, formation.title)}
            className="gap-2 border-[var(--or)]/40 text-[var(--or-deep)] hover:bg-[var(--or)]/10 text-xs font-medium"
            title="Copier le lien d'accès invité pour donner accès uniquement à cette formation"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Copier le lien d'accès invité</span>
          </Button>
        )}
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm md:p-8"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--primary)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--primary)]">
              {formation.category}
            </span>
            <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted-foreground)]">
              {LEVEL_LABELS[formation.level]}
            </span>
            {isGuest && (
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-semibold flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-emerald-600" />
                {formation.is_free ? 'Formation gratuite' : 'Accès offert'}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            {formation.title}
          </h1>

          {formation.description && (
            <div className="mt-4 max-w-3xl text-[var(--muted-foreground)]">
              <MarkdownRenderer content={formation.description} />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <PlayCircle className="h-4 w-4" />
              {totalChapters} chapitre{totalChapters > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {formatDuration(formation.duration_minutes)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4" />
              {LEVEL_LABELS[formation.level]}
            </span>
            {participantsCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {participantsCount} apprenant{participantsCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {totalChapters > 0 && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">
                  {completedCount}/{totalChapters} chapitre
                  {totalChapters > 1 ? 's' : ''} complétés
                </span>
                <span className="font-medium">{overallPct}%</span>
              </div>
              <ProgressBar value={overallPct} />
            </div>
          )}

          {/* CTA avis — visible uniquement quand la formation est 100 %
              terminée. Bouton si pas encore d'avis, pill "Avis donné"
              sinon. Reste de l'écran inchangé. */}
          {isFullyCompleted && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {hasFormationReview ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bleu-ciel)]/15 px-4 py-2 text-sm font-medium text-[var(--bleu-ciel-deep)] ring-1 ring-[var(--bleu-ciel)]/25">
                  <CheckCircle2 className="h-4 w-4" />
                  Avis donné
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--bleu-ciel)] px-5 py-2.5 text-sm font-semibold text-[var(--bleu-ciel-foreground)] shadow-sm transition-all hover:bg-[var(--bleu-ciel-soft)] active:scale-95"
                >
                  <Star className="h-4 w-4" />
                  Donner mon avis
                </button>
              )}
            </div>
          )}
        </motion.div>

        {totalChapters === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-10 text-center">
            <p className="text-[var(--muted-foreground)]">
              Cette formation n'a pas encore de chapitres.
            </p>
          </div>
        ) : !canAccess ? (
          <EnrollmentSection
            formationId={formation.id}
            userId={userId}
            onEnrolled={() => {
              void enrollmentQuery.refetch()
              void enrollmentsCountQuery.refetch()
            }}
          />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[35%_1fr]">
            {/* Colonne gauche : liste chapitres */}
            <aside className="order-2 lg:order-1 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <h2 className="px-1 pb-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Chapitres
              </h2>
              <ChapterList
                chapters={chapters}
                activeChapterId={activeChapterId}
                completedChapterIds={completedChapterIds}
                progressByChapterId={progressPercentByChapter}
                onSelect={selectChapter}
              />
            </aside>

            {/* Colonne droite : player + détails */}
            <div className="order-1 lg:order-2 space-y-6">
              {activeChapter ? (
                <>
                  <ChapterPlayer
                    chapter={activeChapter}
                    initialPositionSeconds={playerStartSeconds}
                    onProgressTick={(seconds, duration) => {
                      lastTickRef.current.set(activeChapter.id, seconds)
                      tracker.reportProgress(seconds, duration)
                    }}
                  />

                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                      Chapitre {activeIndex + 1} sur {totalChapters}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                      {activeChapter.title}
                    </h2>
                    {activeChapter.duration_minutes > 0 && (
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                        {formatDuration(activeChapter.duration_minutes)}
                      </p>
                    )}

                    {activeChapter.description && (
                      <div className="mt-5">
                        <MarkdownRenderer
                          content={activeChapter.description}
                        />
                      </div>
                    )}

                    <div className="mt-6">
                      <Button
                        variant={isCompleted ? 'outline' : 'default'}
                        onClick={handleManualComplete}
                        disabled={markPending || isCompleted}
                      >
                        {markPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Circle className="h-4 w-4" />
                        )}
                        {isCompleted
                          ? 'Marqué comme terminé'
                          : 'Marquer comme terminé'}
                      </Button>
                    </div>
                  </div>

                  <ResourcesSection resources={activeChapter.resources ?? []} />

                  <div className="flex items-center justify-between">
                    <Button
                      variant="outline"
                      onClick={() => navigateChapter(-1)}
                      disabled={activeIndex <= 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Chapitre précédent
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigateChapter(1)}
                      disabled={activeIndex >= totalChapters - 1}
                    >
                      Chapitre suivant
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                </>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {formation && userId && (
        <FormationReviewModal
          isOpen={reviewModalOpen}
          onClose={closeReviewModal}
          formationId={formation.id}
          formationTitle={formation.title}
          userId={userId}
        />
      )}
    </div>
  )
}

function ResourcesSection({ resources }: { resources: ChapterResource[] }) {
  if (!resources || resources.length === 0) return null
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
      <h3 className="font-display text-base font-semibold tracking-tight">
        Ressources de ce chapitre
      </h3>
      <ul className="mt-4 space-y-2">
        {resources.map((r, i) => (
          <ResourceLink key={i} resource={r} />
        ))}
      </ul>
    </div>
  )
}

function ResourceLink({ resource }: { resource: ChapterResource }) {
  const isFile = Boolean(resource.path)
  // Pour les ressources uploadées : on régénère une signed URL à
  // l'arrivée du composant pour ne pas tomber sur une URL expirée
  // stockée en JSONB (les signed URLs sont valides 24h max).
  // getResourceSignedUrl() a son propre cache localStorage 1h, donc on
  // ne refait pas un round-trip à chaque navigation entre chapitres.
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(
    isFile ? null : resource.url,
  )
  const [resolving, setResolving] = useState(isFile)

  useEffect(() => {
    if (!isFile || !resource.path) {
      setResolvedUrl(resource.url)
      setResolving(false)
      return
    }
    let cancelled = false
    setResolving(true)
    getResourceSignedUrl(resource.path)
      .then((url) => {
        if (!cancelled) {
          setResolvedUrl(url)
          setResolving(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          // Fallback sur l'URL stockée — peut être expirée mais c'est
          // mieux que rien.
          setResolvedUrl(resource.url || null)
          setResolving(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [isFile, resource.path, resource.url])

  const isExternal =
    !isFile &&
    !/\.(pdf|zip|csv|docx?|xlsx?|txt)(\?|$)/i.test(resource.url)

  const Icon = isFile || !isExternal ? Download : ExternalLink
  const actionLabel = isFile || !isExternal ? 'Télécharger' : 'Ouvrir'

  return (
    <li>
      <a
        href={resolvedUrl ?? '#'}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={resolving || !resolvedUrl}
        onClick={(e) => {
          if (resolving || !resolvedUrl) e.preventDefault()
        }}
        className="group flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 transition-colors hover:border-[var(--primary)]/30 hover:bg-[var(--secondary)] aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
          {resolving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Icon className="h-4 w-4" />
          )}
        </span>
        <span className="flex-1 truncate text-sm font-medium">
          {resource.label}
        </span>
        <span className="text-xs text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
          {resolving ? '…' : actionLabel}
        </span>
      </a>
    </li>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="h-9 w-48 animate-pulse rounded-md bg-[var(--secondary)]" />
      <div className="mt-6 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8">
        <div className="h-6 w-1/3 animate-pulse rounded bg-[var(--secondary)]" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-[var(--secondary)]" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--secondary)]" />
      </div>
    </div>
  )
}

function NotFoundState() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Formation introuvable
      </h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        Elle a peut-être été dépubliée ou son lien a changé.
      </p>
      <Button asChild className="mt-6">
        <Link to="/app/formations">
          <ArrowLeft className="h-4 w-4" />
          Retour au catalogue
        </Link>
      </Button>
    </div>
  )
}

function EnrollmentSection({
  formationId,
  userId,
  onEnrolled,
}: {
  formationId: string
  userId: string | undefined
  onEnrolled: () => void
}) {
  const profile = useAuthStore((s) => s.profile)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const [firstName, setFirstName] = useState(profile?.first_name ?? '')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) {
      toast.error("Tu dois être connecté pour t'inscrire.")
      return
    }

    const trimmedName = firstName.trim()
    if (!trimmedName) {
      toast.error("S'il te plaît, entre ton prénom pour continuer.")
      return
    }

    setLoading(true)
    try {
      // 1. Update first_name in profile if it changed or wasn't set
      if (profile?.first_name !== trimmedName) {
        const { error: profileErr } = await supabase
          .from('profiles')
          .update({ first_name: trimmedName })
          .eq('id', userId)

        if (profileErr) throw profileErr
        await refreshUserData()
      }

      // 2. Insert into formation_enrollments
      const { error: enrollErr } = await supabase
        .from('formation_enrollments')
        .insert({
          user_id: userId,
          formation_id: formationId,
        })

      if (enrollErr) throw enrollErr

      toast.success('Inscription réussie ! Profite bien de ta formation 🎉')
      onEnrolled()
    } catch (err) {
      console.error(err)
      toast.error("Une erreur est survenue lors de l'inscription. Réessaye.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mx-auto mt-10 max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-lg text-center relative overflow-hidden"
    >
      {/* Visual background accents */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-[var(--primary)]/5 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 h-40 w-40 rounded-full bg-[var(--bleu-ciel)]/10 blur-3xl pointer-events-none" />

      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)]/5 text-[var(--primary)] mb-6 ring-8 ring-[var(--primary)]/5">
        <GraduationCap className="h-7 w-7 animate-pulse" />
      </span>

      <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)]">
        Débloque cette formation
      </h2>
      
      <p className="mt-3 text-[var(--muted-foreground)] text-sm leading-relaxed max-w-sm mx-auto">
        Rejoins les autres membres du Club IA et accède immédiatement à tous les chapitres, leçons vidéo et ressources exclusives.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 max-w-sm mx-auto">
        <div className="space-y-1.5 text-left">
          <label htmlFor="first_name" className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] ml-1">
            Ton prénom
          </label>
          <input
            id="first_name"
            type="text"
            required
            placeholder="Ex: Joel"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm font-medium transition-all focus:border-[var(--primary)]/40 focus:outline-none focus:ring-4 focus:ring-[var(--primary)]/5 hover:border-[var(--muted-foreground)]/30"
          />
        </div>

        <Button
          type="submit"
          className="w-full py-6 rounded-xl bg-[var(--primary)] text-white font-semibold transition-all hover:bg-[var(--primary-light)] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2 group"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              Commencer la formation
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </form>
    </motion.div>
  )
}

/**
 * Formation non ouverte à ce compte : couverture, description et plan
 * complet (titres, durées). Chaque leçon est verrouillée ; un clic montre
 * ce qu'elle contient et mène au déblocage.
 */
function LockedFormationView({ outline }: { outline: OutlineData }) {
  const { formation, chapters } = outline
  const [picked, setPicked] = useState<string | null>(null)
  const totalMinutes =
    chapters.reduce((sum, c) => sum + (c.duration_minutes || 0), 0) || formation.duration_minutes

  async function share() {
    const url = `${window.location.origin}/app/formations/${formation.slug}`
    try {
      if (navigator.share) await navigator.share({ title: formation.title, url })
      else {
        await navigator.clipboard.writeText(url)
        toast.success('Lien copié')
      }
    } catch {
      /* partage annulé */
    }
  }

  const stats: [string, string][] = [
    ['Leçons', String(chapters.length)],
    ['Durée', formatDuration(totalMinutes)],
    ['Accès', 'Membres'],
    ['Progression', '0 %'],
  ]

  return (
    <div className="px-4 pb-10 pt-6 lg:px-6 lg:pt-8">
      <Link
        to="/app/formations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Tous les programmes
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <p className="mt-6 text-sm font-medium text-[var(--muted-foreground)]">
          {formation.category} · {LEVEL_LABELS[formation.level]}
        </p>
        <h1 className="mt-1 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--g12)] sm:text-[52px]">{formation.title}</h1>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--ga5)] sm:grid-cols-4">
          {stats.map(([k, v]) => (
            <div key={k} className="bg-[var(--g2)] px-4 py-3">
              <dt className="text-[12px] text-[var(--g11)]">{k}</dt>
              <dd className="mt-0.5 text-[18px] font-semibold tracking-[-0.012em] text-[var(--g12)]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="relative mt-6 overflow-hidden rounded-[12px] border border-[var(--ga5)]">
          {formation.cover_image_url ? (
            <img src={formation.cover_image_url} alt="" className="aspect-[21/9] w-full object-cover" />
          ) : (
            <div className="aspect-[21/9] w-full bg-gradient-to-br from-[#0F1E4D] to-[#2563EB]" />
          )}
          <button
            type="button"
            onClick={() => void share()}
            className="absolute right-4 top-4 inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/10 bg-[#171717]/80 px-3 text-[14px] font-medium text-white backdrop-blur transition hover:bg-[#171717]"
          >
            <Link2 className="h-4 w-4" />
            Partager
          </button>
        </div>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          {formation.description && (
            <section>
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--g12)]">À propos</h2>
              <div className="mt-2 text-[var(--muted-foreground)]">
                <MarkdownRenderer content={formation.description} />
              </div>
            </section>
          )}

          <section>
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--g12)]">
              Contenu du programme
            </h2>
            {chapters.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted-foreground)]">Les leçons arrivent bientôt.</p>
            ) : (
              <ol className="mt-4 divide-y divide-[var(--ga5)] overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    {picked === c.id ? (
                      <div className="flex items-center justify-between gap-3 bg-[var(--club-accent-soft)] px-4 py-3.5">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--club-accent)]">
                          <Lock className="h-4 w-4" />
                          Rejoins Le Club pour débloquer cette leçon
                        </span>
                        <button type="button" onClick={openJoinOffer} className="shrink-0 text-sm font-semibold text-[var(--club-accent)] underline">
                          Rejoindre
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPicked(c.id)}
                        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--g3)]"
                      >
                        <span className="w-6 shrink-0 text-sm font-semibold tabular-nums text-[var(--muted-foreground)]">
                          {i + 1}
                        </span>
                        <PlayCircle className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.title}</span>
                        {c.duration_minutes > 0 && (
                          <span className="shrink-0 text-xs tabular-nums text-[var(--muted-foreground)]">
                            {formatDuration(c.duration_minutes)}
                          </span>
                        )}
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] p-5">
            <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--g12)]">Deviens membre du Club</h3>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
              Ce programme et tous les autres sont inclus dans l'abonnement.
            </p>
            <button
              type="button"
              onClick={openJoinOffer}
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--club-accent)] px-4 text-[14px] font-medium text-white transition hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              Rejoindre Le Club
            </button>
          </div>
          <div className="rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] p-5">
            <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--g12)]">Ce qui est inclus</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <PlayCircle className="h-4 w-4 text-[var(--g12)]" />
                {chapters.length} leçons vidéo
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[var(--g12)]" />
                {formatDuration(totalMinutes)} de contenu
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-[var(--g12)]" />
                Suivi de ta progression
              </li>
              <li className="flex items-center gap-3">
                <Star className="h-4 w-4 text-[var(--g12)]" />
                Certificat à la fin
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
