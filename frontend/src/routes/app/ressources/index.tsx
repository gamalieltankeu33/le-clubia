import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Lock, Search, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { RESOURCE_TYPE_LABELS, RESOURCE_TYPE_VISUAL } from '@/lib/resource-helpers'
import type { Resource } from '@/lib/database.types'
import {
  useIsChallengeUser,
  useIsGuestFormationUser,
  useIsTrialUser,
} from '@/components/shared/premium-lock'
import { Page } from '@/components/club/page'
import { HERO } from '@/data/landing'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/app/ressources/')({
  component: GuidesPage,
})

async function fetchGuides(): Promise<Resource[]> {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Resource[]
}

function GuidesPage() {
  const isGuest = useIsGuestFormationUser()
  const isTrial = useIsTrialUser()
  const isChallenge = useIsChallengeUser()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<string | null>(null)

  const query = useQuery({ queryKey: ['member-resources'], queryFn: fetchGuides, staleTime: 5 * 60 * 1000 })
  const guides = query.data ?? []
  const categories = useMemo(
    () => Array.from(new Set(guides.map((g) => g.category).filter(Boolean))).sort(),
    [guides],
  )
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return guides.filter((g) => {
      if (category && g.category !== category) return false
      return !s || `${g.title} ${g.description ?? ''}`.toLowerCase().includes(s)
    })
  }, [guides, q, category])

  const isLocked = (g: Resource) =>
    Boolean((g.is_premium && (isGuest || isTrial)) || (isChallenge && !g.is_challenge_allowed))

  return (
    <Page>
      <header className="py-6 text-center sm:py-10">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">Guides IA</h1>
        <RotatingTool />
        <p className="mx-auto mt-4 max-w-md text-[var(--muted-foreground)]">
          Des guides pratiques, pas à pas, pour utiliser l'IA tout de suite.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Rechercher un guide</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un guide"
            className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--card)] pl-10 pr-4 text-sm outline-none transition focus:border-[var(--club-accent)]"
          />
        </label>
        {categories.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:ml-auto">
            <Chip active={!category} onClick={() => setCategory(null)}>
              Tous
            </Chip>
            {categories.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
                {c}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {!query.isLoading && (
        <p className="mt-5 text-sm text-[var(--muted-foreground)]">
          {filtered.length} guide{filtered.length > 1 ? 's' : ''}
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {query.isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
              <div className="aspect-video animate-pulse bg-[var(--club-raised)]" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--club-raised)]" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-[var(--club-raised)]" />
              </div>
            </div>
          ))}
        {filtered.map((g) => (
          <GuideCard key={g.id} guide={g} locked={isLocked(g)} />
        ))}
      </div>

      {query.isError && (
        <p className="mt-10 text-center text-[var(--muted-foreground)]">
          Impossible de charger les guides.{' '}
          <button type="button" onClick={() => query.refetch()} className="font-semibold text-[var(--club-accent)]">
            Réessayer
          </button>
        </p>
      )}
      {!query.isLoading && !query.isError && filtered.length === 0 && (
        <div className="mt-12 text-center">
          <p className="font-semibold">{guides.length ? 'Aucun guide ne correspond.' : 'Les premiers guides arrivent bientôt.'}</p>
          {guides.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQ('')
                setCategory(null)
              }}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--club-accent)]"
            >
              <X className="h-4 w-4" /> Effacer la recherche
            </button>
          )}
        </div>
      )}
    </Page>
  )
}

/** Pastille animée : un outil IA après l'autre, avec son logo. */
function RotatingTool() {
  const words = HERO.rotatingWords
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce || words.length < 2) return
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2200)
    return () => clearInterval(t)
  }, [reduce, words.length])
  const w = words[i]

  return (
    <div className="mt-4 flex justify-center">
      <span className="inline-flex h-14 min-w-[220px] items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 sm:h-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={w.tool}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="inline-flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1.5">
              <img src={w.logo} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{w.tool}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  )
}

function GuideCard({ guide, locked }: { guide: Resource; locked: boolean }) {
  const visual = RESOURCE_TYPE_VISUAL[guide.resource_type]
  const Icon = visual.icon
  return (
    <Link
      to="/app/ressources/$id"
      params={{ id: guide.id }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition hover:-translate-y-0.5 hover:border-[var(--muted-foreground)]/40"
    >
      <div className="relative aspect-video overflow-hidden bg-[var(--club-raised)]">
        {guide.thumbnail_url ? (
          <img src={guide.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Icon className="h-10 w-10 text-[var(--muted-foreground)]/60" />
          </div>
        )}
        {locked && (
          <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
            <Lock className="h-4 w-4" aria-label="Réservé aux membres" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-snug tracking-tight">{guide.title}</h3>
        <div className="mt-auto flex items-center gap-2 pt-3 text-[13px] text-[var(--muted-foreground)]">
          <Icon className="h-3.5 w-3.5" />
          {RESOURCE_TYPE_LABELS[guide.resource_type]}
          {guide.category && <span>· {guide.category}</span>}
          <ArrowUpRight className="ml-auto h-4 w-4 transition group-hover:text-[var(--foreground)]" />
        </div>
      </div>
    </Link>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
        active
          ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
          : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
      )}
    >
      {children}
    </button>
  )
}
