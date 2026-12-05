import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Clock, Lock, PlayCircle } from 'lucide-react'
import { formatDuration } from '@/lib/formation-helpers'
import {
  useIsChallengeUser,
  useIsGuestFormationUser,
  useIsTrialUser,
} from '@/components/shared/premium-lock'
import { useAuthStore } from '@/stores/auth-store'
import { CoverImage } from '@/components/formations/cover-image'
import type { FormationCardData } from '@/components/formations/formation-card'
import { cn } from '@/lib/utils'

/** Le compte peut-il ouvrir ce programme ? (mêmes règles que la base). */
export function useProgramLocked() {
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isTrial = useIsTrialUser()
  const isChallenge = useIsChallengeUser()
  const isGuest = useIsGuestFormationUser()
  const enrolled = useAuthStore((s) => s.enrolledFormationIds)
  return (f: FormationCardData) => {
    if (isAdmin) return false
    if (isGuest) return !(f.is_enrolled || enrolled.includes(f.id))
    if (f.is_premium && isTrial) return true
    if (isChallenge && !f.is_challenge_allowed) return true
    return false
  }
}

/** Carte d'un programme : couverture, cadenas, leçons et durée, progression. */
export function ProgramCard({
  program,
  locked,
  className,
}: {
  program: FormationCardData
  locked: boolean
  className?: string
}) {
  const percent = program.progress_percent ?? 0
  const started = !locked && (program.has_started || percent > 0)

  return (
    <Link
      to="/app/formations/$slug"
      params={{ slug: program.slug }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition hover:-translate-y-0.5 hover:border-[var(--muted-foreground)]/40',
        className,
      )}
    >
      <div className="relative">
        <CoverImage src={program.cover_image_url} alt={program.title} />
        {locked && (
          <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
            <Lock className="h-4 w-4" aria-label="Réservé aux membres" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-[var(--muted-foreground)]">{program.category}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-[17px] font-semibold leading-snug tracking-tight">
          {program.title}
        </h3>
        {program.description && (
          <p className="mt-1.5 line-clamp-1 text-sm text-[var(--muted-foreground)]">{program.description}</p>
        )}
        <div className="mt-auto flex items-center gap-3 pt-4 text-[13px] text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1">
            <PlayCircle className="h-3.5 w-3.5" />
            {program.chapter_count} leçon{program.chapter_count > 1 ? 's' : ''}
          </span>
          {program.duration_minutes > 0 && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(program.duration_minutes)}
            </span>
          )}
          <ArrowUpRight className="ml-auto h-4 w-4 transition group-hover:text-[var(--foreground)]" />
        </div>
        {started && (
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--club-raised)]">
              <div className="h-full rounded-full bg-[var(--club-accent)]" style={{ width: `${Math.min(100, percent)}%` }} />
            </div>
            <span className="text-xs font-semibold tabular-nums">{percent}%</span>
          </div>
        )}
      </div>
    </Link>
  )
}

/** Squelette de chargement d'une carte. */
export function ProgramCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
      <div className="aspect-video animate-pulse bg-[var(--club-raised)]" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-[var(--club-raised)]" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--club-raised)]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--club-raised)]" />
      </div>
    </div>
  )
}
