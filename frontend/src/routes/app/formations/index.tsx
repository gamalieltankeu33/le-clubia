import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Search, X } from 'lucide-react'
import { useCatalog } from '@/lib/catalog'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { ProgramCard, ProgramCardSkeleton, useProgramLocked } from '@/components/club/program-card'
import { Page, primaryButton } from '@/components/club/page'
import { cn } from '@/lib/utils'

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
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Programmes</h1>
          <p className="mt-1 text-[var(--muted-foreground)]">
            {catalog.isLoading
              ? 'Chargement…'
              : `${programs.length} programmes, ${programs.reduce((n, p) => n + p.chapter_count, 0)} leçons.`}
          </p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Rechercher un programme</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un programme"
            className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--card)] pl-10 pr-4 text-sm outline-none transition focus:border-[var(--club-accent)]"
          />
        </label>
      </div>

      {categories.length > 1 && (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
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

      {isFree && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="text-sm">
            <span className="font-semibold">Les programmes sont réservés aux membres.</span>{' '}
            <span className="text-[var(--muted-foreground)]">Ouvre-en un pour voir son contenu.</span>
          </p>
          <Link to="/abonnement" className={cn(primaryButton, 'shrink-0 py-2.5')}>
            Rejoindre Le Club <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {catalog.isLoading &&
          Array.from({ length: 6 }).map((_, i) => <ProgramCardSkeleton key={i} />)}
        {!catalog.isLoading &&
          filtered.map((p) => <ProgramCard key={p.id} program={p} locked={isLocked(p)} />)}
      </div>

      {catalog.isError && (
        <p className="mt-10 text-center text-[var(--muted-foreground)]">
          Impossible de charger les programmes.{' '}
          <button type="button" onClick={() => catalog.refetch()} className="font-semibold text-[var(--club-accent)]">
            Réessayer
          </button>
        </p>
      )}
      {!catalog.isLoading && !catalog.isError && filtered.length === 0 && (
        <div className="mt-12 text-center">
          <p className="font-semibold">Aucun programme ne correspond.</p>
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
        </div>
      )}
    </Page>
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
