import { Link } from '@tanstack/react-router'
import { ArrowRight, Lock } from 'lucide-react'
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

const LEVEL_DOTS: Record<string, number> = { debutant: 1, intermediaire: 2, avance: 3 }

/** Carte d'un programme, sur le modèle de l'exemple : couverture 16:9,
 *  cadenas carré, titre 20 px, description, pied avec leçons, durée,
 *  niveau en points et flèche. */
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
  const dots = LEVEL_DOTS[program.level as string] ?? 0

  return (
    <Link
      to="/app/formations/$slug"
      params={{ slug: program.slug }}
      className={cn('group block h-full min-w-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--g8)]', className)}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] transition-colors group-hover:bg-[var(--g3)]">
        <div className="relative border-b border-[var(--ga5)]">
          <CoverImage src={program.cover_image_url} alt={program.title} />
          {locked && (
            <span className="absolute left-3 top-3 flex items-center rounded-[4px] border border-white/10 bg-[#171717] p-2 text-white">
              <Lock className="h-4 w-4" aria-label="Réservé aux membres" />
            </span>
          )}
          {started && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/30">
              <div className="h-full bg-[var(--club-accent)]" style={{ width: `${Math.min(100, percent)}%` }} />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="line-clamp-2 text-[20px] font-semibold leading-[26px] text-[var(--g12)]">{program.title}</h3>
          {program.description && (
            <p className="line-clamp-2 text-[14px] leading-[22.4px] text-[var(--g11)]">{program.description}</p>
          )}
        </div>
        <div className="flex items-stretch border-t border-[var(--ga5)] text-[12px] leading-[16.8px] text-[var(--g11)]">
          <span className="flex-1 px-2 py-2.5 pl-4">
            {program.chapter_count} leçon{program.chapter_count > 1 ? 's' : ''}
            {started && <span className="text-[var(--g12)]"> · {percent} %</span>}
          </span>
          {program.duration_minutes > 0 && (
            <span className="px-2 py-2.5">{formatDuration(program.duration_minutes)}</span>
          )}
          {dots > 0 && (
            <span className="flex items-center gap-1 px-2" aria-label={`Niveau ${dots} sur 3`}>
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={cn('h-[5px] w-[5px] rounded-full', i <= dots ? 'bg-[var(--g12)]' : 'bg-[var(--g8)]')}
                />
              ))}
            </span>
          )}
          <span className="flex items-center border-l border-[var(--ga5)] px-3 text-[var(--g11)] transition-colors group-hover:text-[var(--g12)]">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/** Squelette de chargement d'une carte. */
export function ProgramCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]">
      <div className="aspect-video animate-pulse bg-[var(--g3)]" />
      <div className="space-y-2 p-4">
        <div className="h-5 w-3/5 animate-pulse rounded bg-[var(--g3)]" />
        <div className="h-3.5 w-full animate-pulse rounded bg-[var(--g3)]" />
        <div className="h-3.5 w-4/5 animate-pulse rounded bg-[var(--g3)]" />
      </div>
      <div className="h-10 border-t border-[var(--ga5)]" />
    </div>
  )
}
