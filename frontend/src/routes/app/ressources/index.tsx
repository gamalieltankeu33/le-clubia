import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Lock, Search, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { RESOURCE_TYPE_LABELS, RESOURCE_TYPE_VISUAL } from '@/lib/resource-helpers'
import type { Resource } from '@/lib/database.types'
import {
  useIsChallengeUser,
  useIsGuestFormationUser,
  useIsTrialUser,
} from '@/components/shared/premium-lock'
import { chipClass, heroTitle, Page, searchField } from '@/components/club/page'
import { HERO } from '@/data/landing'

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
      <header className="flex flex-col items-center pb-8 pt-4 text-center lg:pb-10 lg:pt-8">
        <h1 className={heroTitle}>Guides IA du Club</h1>
        <RotatingTool />
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block w-full md:max-w-[356px]">
          <span className="sr-only">Rechercher un guide</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--g9)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un guide"
            className={searchField}
          />
        </label>
        {categories.length > 1 && (
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:ml-auto">
            <button type="button" aria-pressed={!category} onClick={() => setCategory(null)} className={chipClass(!category)}>
              Tous
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(category === c ? null : c)}
                className={chipClass(category === c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-5 gap-y-8">
        {query.isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-video animate-pulse rounded-[12px] bg-[var(--g3)]" />
              <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-[var(--g3)]" />
              <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[var(--g3)]" />
            </div>
          ))}
        {filtered.map((g) => (
          <GuideCard key={g.id} guide={g} locked={isLocked(g)} />
        ))}
      </div>

      {query.isError && (
        <p className="mt-10 text-center text-[14px] text-[var(--g11)]">
          Impossible de charger les guides.{' '}
          <button type="button" onClick={() => query.refetch()} className="font-medium text-[var(--g12)] underline underline-offset-4">
            Réessayer
          </button>
        </p>
      )}
      {!query.isLoading && !query.isError && filtered.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-[16px] font-semibold text-[var(--g12)]">
            {guides.length ? 'Aucun guide ne correspond.' : 'Les premiers guides arrivent bientôt.'}
          </p>
          {guides.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQ('')
                setCategory(null)
              }}
              className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-[var(--g11)] hover:text-[var(--g12)]"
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
    <div className="mt-2 flex justify-center">
      <span className="inline-flex h-[58px] items-center overflow-hidden rounded-[14px] bg-[var(--ga3)] px-3 lg:h-[72px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={w.tool}
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -28, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="inline-flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#fff] p-1.5 lg:h-11 lg:w-11">
              <img src={w.logo} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="text-[clamp(30px,6vw,48px)] font-semibold leading-none tracking-[-0.03em] text-[var(--g12)] lg:text-[56px]">
              {w.tool}
            </span>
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
    <Link to="/app/ressources/$id" params={{ id: guide.id }} className="group block min-w-0">
      <div className="relative aspect-video overflow-hidden rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]">
        {guide.thumbnail_url ? (
          <img
            src={guide.thumbnail_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Icon className="h-9 w-9 text-[var(--g8)]" />
          </div>
        )}
        {locked && (
          <span className="absolute left-3 top-3 flex items-center rounded-[4px] border border-white/10 bg-[#171717] p-2 text-white">
            <Lock className="h-4 w-4" aria-label="Réservé aux membres" />
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-[16px] font-medium leading-[22px] tracking-[-0.01em] text-[var(--g12)]">
        {guide.title}
      </h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--g11)]">
        <Icon className="h-3.5 w-3.5" />
        {RESOURCE_TYPE_LABELS[guide.resource_type]}
        {guide.category && <span>· {guide.category}</span>}
      </p>
    </Link>
  )
}

