import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { Page, primaryButton } from '@/components/club/page'
import { WHATSAPP_URL } from '@/components/layout/nav-items'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/app/contact')({
  component: ContactPage,
})

const TOPICS = [
  'Une question sur un programme',
  'Paiement ou abonnement',
  'Un problème technique',
  'Une idée de programme ou de guide',
  'Autre chose',
] as const

const STATUS_LABELS: Record<string, string> = {
  nouveau: 'Envoyé',
  en_cours: 'En cours',
  traite: 'Répondu',
}

interface SupportRequest {
  id: string
  topic: string
  message: string
  status: string
  created_at: string
}

// Table ajoutée en migration 0088, absente des types générés.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supportTable = () => (supabase as any).from('support_requests')

function ContactPage() {
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const [topic, setTopic] = useState<string>(TOPICS[0])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const history = useQuery({
    queryKey: ['support-requests', user?.id],
    queryFn: async (): Promise<SupportRequest[]> => {
      const { data, error } = await supportTable()
        .select('id, topic, message, status, created_at')
        .order('created_at', { ascending: false })
        .limit(10)
      if (error) throw error
      return (data ?? []) as unknown as SupportRequest[]
    },
    enabled: Boolean(user),
  })

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!user || sending) return
    const text = message.trim()
    if (text.length < 5) {
      toast.error('Écris quelques mots de plus pour qu’on puisse t’aider.')
      return
    }
    setSending(true)
    const { error } = await supportTable().insert({ user_id: user.id, email: user.email ?? null, topic, message: text.slice(0, 4000) })
    setSending(false)
    if (error) {
      toast.error("Ton message n'est pas parti. Réessaie dans un instant.")
      return
    }
    setMessage('')
    setSent(true)
    void qc.invalidateQueries({ queryKey: ['support-requests', user.id] })
  }

  return (
    <Page className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Dis-nous ce dont tu as besoin</h1>
      <p className="mt-2 text-[var(--muted-foreground)]">
        Une question, un souci, une idée : l'équipe te répond par e-mail ou sur WhatsApp.
      </p>

      {sent ? (
        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--club-accent)]" />
          <p className="mt-3 font-display text-xl font-bold">Message envoyé</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">On revient vers toi rapidement.</p>
          <button type="button" onClick={() => setSent(false)} className="mt-5 text-sm font-semibold text-[var(--club-accent)]">
            Écrire un autre message
          </button>
        </div>
      ) : (
        <form onSubmit={send} className="mt-8 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
          <fieldset>
            <legend className="text-sm font-semibold">C'est à propos de…</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={topic === t}
                  onClick={() => setTopic(t)}
                  className={cn(
                    'rounded-full border px-4 py-2 text-sm transition-colors',
                    topic === t
                      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
                      : 'border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="contact-message" className="text-sm font-semibold">
              Ton message
            </label>
            <textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              maxLength={4000}
              placeholder="Explique-nous ce dont tu as besoin…"
              className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-[var(--club-accent)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={sending} className={primaryButton}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Envoyer
            </button>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
              Ou écris-nous sur WhatsApp
            </a>
          </div>
        </form>
      )}

      {(history.data?.length ?? 0) > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Tes messages</h2>
          <ul className="mt-3 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            {history.data!.map((r) => (
              <li key={r.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">{r.topic}</p>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                      r.status === 'traite'
                        ? 'bg-emerald-500/15 text-emerald-600'
                        : 'bg-[var(--club-raised)] text-[var(--muted-foreground)]',
                    )}
                  >
                    {STATUS_LABELS[r.status] ?? r.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--muted-foreground)]">{r.message}</p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  )
}
