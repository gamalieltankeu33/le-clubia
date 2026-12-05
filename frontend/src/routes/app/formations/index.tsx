import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Search, X } from 'lucide-react'
import { useCatalog } from '@/lib/catalog'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { ProgramCard, ProgramCardSkeleton, useProgramLocked } from '@/components/club/program-card'
import { chipClass, Page, primaryButton, searchField } from '@/components/club/page'
import { cn } from '@/lib/utils'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

export const Route = createFileRoute('/app/formations/')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === 'string' ? search.category : undefined,
    filter: typeof search.filter === 'string' ? search.filter : undefined,
  }),
  component: ProgramsPage,
})

function ProgramsPage() {
  const { category: paramCategory } = Route.useSearch()
  const catalog = useCatalog()
  const isLocked = useProgramLocked()
  const isFree = useIsFreeAccount()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<string | null>(paramCategory ?? null)

  const programs = catalog.data ?? []
  const categories = useMemo(
    () => Array.from(new Set(programs.map((p) => p.category).filter(Boolean))).sort(),
    [programs],
  )

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return programs.filter((p) => {
      if (category && p.category !== category) return false
      if (!s) return true
      return p.title.toLowerCase().includes(s) || (p.description ?? '').toLowerCase().includes(s)
    })
  }, [programs, q, category])

  return (
    <Page>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block w-full md:max-w-[356px]">
          <span className="sr-only">Rechercher un programme</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--g9)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un programme"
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

      {isFree && (
        <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] leading-[21px]">
            <span className="font-semibold text-[var(--g12)]">Les programmes sont réservés aux membres.</span>{' '}
            <span className="text-[var(--g11)]">Ouvre-en un pour voir ce qu'il contient.</span>
          </p>
          <button type="button" onClick={openJoinOffer} className={cn(primaryButton, 'shrink-0')}>
            Rejoindre Le Club <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
        {catalog.isLoading &&
          Array.from({ length: 6 }).map((_, i) => <ProgramCardSkeleton key={i} />)}
        {!catalog.isLoading &&
          filtered.map((p) => <ProgramCard key={p.id} program={p} locked={isLocked(p)} />)}
      </div>

      {catalog.isError && (
        <p className="mt-10 text-center text-[14px] text-[var(--g11)]">
          Impossible de charger les programmes.{' '}
          <button type="button" onClick={() => catalog.refetch()} className="font-medium text-[var(--g12)] underline underline-offset-4">
            Réessayer
          </button>
        </p>
      )}
      {!catalog.isLoading && !catalog.isError && filtered.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-[16px] font-semibold text-[var(--g12)]">Aucun programme ne correspond.</p>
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
        </div>
      )}
    </Page>
  )
}
