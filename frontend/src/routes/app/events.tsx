import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarDays, CalendarPlus, Lock, PlayCircle, Radio, Video, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Database, EventType } from '@/lib/database.types'
import { cn } from '@/lib/utils'
import { VideoEmbed } from '@/components/shared/video-embed'
import { useIsGuestFormationUser } from '@/components/shared/premium-lock'
import { Page } from '@/components/club/page'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

type Event = Database['public']['Tables']['events']['Row']

/** Ce que voit un compte gratuit : pas de lien de connexion ni de replay. */
interface EventPreview {
  id: string
  title: string
  description: string | null
  type: EventType
  speaker_name: string | null
  starts_at: string
  duration_minutes: number
  cover_image_url: string | null
  has_replay: boolean
  meet_url?: string | null
  replay_url?: string | null
}

type Tab = 'upcoming' | 'past' | 'replays'

export const Route = createFileRoute('/app/events')({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: search.tab === 'past' || search.tab === 'replays' ? (search.tab as Tab) : undefined,
  }),
  component: EventsPage,
})

const TYPE_LABELS: Record<EventType, string> = {
  coaching: 'Coaching live',
  masterclass: 'Masterclass',
  qa: 'Q&A',
  other: 'Événement',
}

async function fetchUpcomingEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('is_published', true)
    .gte('starts_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()) // tolérance 30 min en cours
    .order('starts_at', { ascending: true })
    .limit(30)
  if (error) throw error
  return (data ?? []) as Event[]
}

async function fetchPastEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('is_published', true)
    .lt('starts_at', new Date(Date.now() - 30 * 60 * 1000).toISOString())
    .order('starts_at', { ascending: false })
    .limit(40)
  if (error) throw error
  return (data ?? []) as Event[]
}

function isLiveNow(starts_at: string, duration_minutes: number): boolean {
  const start = new Date(starts_at).getTime()
  const end = start + duration_minutes * 60 * 1000
  const now = Date.now()
  // 5 min avant le début → 30 min après la fin "officielle" → on considère live
  return now >= start - 5 * 60 * 1000 && now < end + 30 * 60 * 1000
}

function downloadIcs(event: Event) {
  const start = new Date(event.starts_at)
  const end = new Date(start.getTime() + event.duration_minutes * 60 * 1000)
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Leclub.ia//Events//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@leclub-ia.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.description ?? '')}`,
    event.meet_url ? `URL:${event.meet_url}` : '',
    `LOCATION:${escapeIcs(event.meet_url ?? 'En ligne')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${event.title.replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function escapeIcs(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}


async function fetchPreview(): Promise<EventPreview[]> {
  // @ts-expect-error - RPC custom non typée dans Database['public']['Functions']
  const { data, error } = await supabase.rpc('get_events_preview')
  if (error) throw error
  return (data ?? []) as EventPreview[]
}

const CUTOFF_MS = 30 * 60 * 1000

function EventsPage() {
  const isGuest = useIsGuestFormationUser()
  const { tab: initialTab } = Route.useSearch()
  const [tab, setTab] = useState<Tab>(initialTab ?? 'upcoming')
  const [replayEvent, setReplayEvent] = useState<Event | null>(null)

  const upcomingQuery = useQuery({
    queryKey: ['member-events-upcoming'],
    queryFn: fetchUpcomingEvents,
    enabled: !isGuest,
    staleTime: 60_000,
  })
  const pastQuery = useQuery({
    queryKey: ['member-events-past'],
    queryFn: fetchPastEvents,
    enabled: !isGuest,
    staleTime: 5 * 60_000,
  })
  const previewQuery = useQuery({
    queryKey: ['events-preview'],
    queryFn: fetchPreview,
    enabled: isGuest,
    staleTime: 5 * 60_000,
  })

  const { upcoming, past, loading } = useMemo(() => {
    if (isGuest) {
      const all = previewQuery.data ?? []
      const cutoff = Date.now() - CUTOFF_MS
      return {
        upcoming: all.filter((e) => new Date(e.starts_at).getTime() >= cutoff).reverse(),
        past: all.filter((e) => new Date(e.starts_at).getTime() < cutoff),
        loading: previewQuery.isLoading,
      }
    }
    const withReplay = (e: Event): EventPreview => ({ ...e, has_replay: Boolean(e.replay_url) })
    return {
      upcoming: (upcomingQuery.data ?? []).map(withReplay),
      past: (pastQuery.data ?? []).map(withReplay),
      loading: upcomingQuery.isLoading || pastQuery.isLoading,
    }
  }, [isGuest, previewQuery.data, previewQuery.isLoading, upcomingQuery.data, upcomingQuery.isLoading, pastQuery.data, pastQuery.isLoading])

  const list = tab === 'upcoming' ? upcoming : tab === 'past' ? past : past.filter((e) => e.has_replay)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'upcoming', label: 'À venir' },
    { id: 'past', label: 'Passés' },
    { id: 'replays', label: 'Replays' },
  ]

  return (
    <Page>
      <h1 className="text-[40px] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--g12)] sm:text-[56px]">Événements</h1>
      <p className="mt-2 max-w-[56ch] text-[15px] leading-[1.45] text-[var(--g11)] sm:text-[16px]">
        Lives, masterclasses et sessions de questions avec l'équipe du Club.
      </p>

      <div
        role="tablist"
        aria-label="Événements"
        className="mt-6 inline-grid w-fit grid-flow-col rounded-[6px] bg-[var(--ga3)] p-0.5 shadow-[inset_0_0_0_1px_var(--ga2)]"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'h-7 rounded-[4px] px-3 text-[14px] font-medium tracking-[-0.004em] transition-colors',
              tab === t.id
                ? 'bg-[var(--g5)] text-[var(--g12)] shadow-sm'
                : 'text-[var(--g11)] hover:text-[var(--g12)]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5">
        {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)] p-2.5">
              <div className="aspect-square animate-pulse rounded-[12px] bg-[var(--g3)]" />
              <div className="mx-1.5 mt-3 h-4 w-3/4 animate-pulse rounded bg-[var(--g3)]" />
              <div className="mx-1.5 mb-2 mt-2 h-3 w-1/2 animate-pulse rounded bg-[var(--g3)]" />
            </div>
          ))}
        {!loading &&
          list.map((ev) => (
            <EventTile
              key={ev.id}
              event={ev}
              locked={isGuest}
              onWatch={() => setReplayEvent(ev as unknown as Event)}
            />
          ))}
      </div>

      {!loading && list.length === 0 && (
        <div className="mt-6 flex flex-col items-center rounded-[12px] border border-[var(--ga5)] px-6 py-16 text-center">
          {tab === 'upcoming' ? (
            <CalendarDays className="h-7 w-7 text-[var(--g9)]" />
          ) : (
            <Video className="h-7 w-7 text-[var(--g9)]" />
          )}
          <p className="mt-3 text-[16px] font-semibold text-[var(--g12)]">
            {tab === 'upcoming' ? 'Aucun événement prévu pour le moment' : tab === 'past' ? 'Aucun événement passé' : 'Aucun replay pour le moment'}
          </p>
          <p className="mt-1 text-[14px] text-[var(--g11)]">
            {tab === 'upcoming' ? 'Les prochains lives seront annoncés ici.' : 'Les replays arrivent juste après chaque live.'}
          </p>
        </div>
      )}

      <AnimatePresence>
        {replayEvent && <ReplayModal event={replayEvent} onClose={() => setReplayEvent(null)} />}
      </AnimatePresence>
    </Page>
  )
}

function relativeDay(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((startOf(d) - startOf(today)) / 86_400_000)
  if (diff === 0) return "Aujourd'hui"
  if (diff === 1) return 'Demain'
  if (diff > 1 && diff < 7) return `Dans ${diff} jours`
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function EventTile({ event, locked, onWatch }: { event: EventPreview; locked: boolean; onWatch: () => void }) {
  const start = new Date(event.starts_at)
  const isPast = start.getTime() < Date.now() - CUTOFF_MS
  const live = !isPast && isLiveNow(event.starts_at, event.duration_minutes)

  const action = 'flex h-10 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-medium tracking-[-0.004em] transition-colors'

  return (
    <article className="flex flex-col rounded-[18px] border border-[var(--ga5)] bg-[var(--g2)] p-2.5">
      <div className="relative aspect-square overflow-hidden rounded-[12px] bg-gradient-to-br from-[#0F1E4D] to-[#2563EB]">
        {event.cover_image_url && (
          <img src={event.cover_image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <span
          className={cn(
            'absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold backdrop-blur-[8px]',
            live ? 'bg-red-600 text-white' : 'bg-white/85 text-black',
          )}
        >
          {live && <Radio className="h-3 w-3" />}
          {live ? 'En direct' : isPast ? start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : relativeDay(event.starts_at)}
        </span>
      </div>
      <div className="mx-1.5 flex flex-1 flex-col">
        <p className="mt-3 flex items-center gap-1.5 text-[13px] text-[var(--g11)]">
          <span>En ligne</span>
          <span aria-hidden>·</span>
          <span>{TYPE_LABELS[event.type] ?? 'Événement'}</span>
        </p>
        <h3 className="mt-1 line-clamp-2 text-[17px] font-semibold leading-[1.3] text-[var(--g12)]">{event.title}</h3>
        <p className="mt-1.5 text-[13px] text-[var(--g11)]">
          <span className="font-medium capitalize text-[var(--g12)]">
            {start.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })},
          </span>{' '}
          {start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {event.duration_minutes} min
        </p>

        <div className="mb-1 mt-auto pt-4">
          {locked ? (
            <button type="button" onClick={openJoinOffer} className={cn(action, 'border border-[var(--ga5)] text-[var(--g12)] hover:bg-[var(--ga3)]')}>
              <Lock className="h-4 w-4" />
              Réservé aux membres
            </button>
          ) : isPast ? (
            event.has_replay ? (
              <button type="button" onClick={onWatch} className={cn(action, 'bg-[var(--g12)] text-[var(--g1)] hover:opacity-90')}>
                <PlayCircle className="h-4 w-4" />
                Voir le replay
              </button>
            ) : (
              <p className="py-2 text-center text-[13px] text-[var(--g11)]">Replay bientôt disponible</p>
            )
          ) : live && event.meet_url ? (
            <a
              href={event.meet_url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(action, 'bg-red-600 text-white hover:brightness-110')}
            >
              <Radio className="h-4 w-4" />
              Rejoindre maintenant
            </a>
          ) : (
            <button
              type="button"
              onClick={() => downloadIcs(event as unknown as Event)}
              className={cn(action, 'border border-[var(--ga5)] text-[var(--g12)] hover:bg-[var(--ga3)]')}
            >
              <CalendarPlus className="h-4 w-4" />
              Ajouter à mon agenda
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function ReplayModal({
  event,
  onClose,
}: {
  event: Event
  onClose: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Replay : ${event.title}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-[var(--card)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--primary)]">
              {TYPE_LABELS[event.type]} · Replay
            </p>
            <h3 className="mt-1 truncate font-display text-lg font-semibold tracking-tight">
              {event.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <VideoEmbed url={event.replay_url ?? ''} title={event.title} />
          {event.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--muted-foreground)]">
              {event.description}
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

