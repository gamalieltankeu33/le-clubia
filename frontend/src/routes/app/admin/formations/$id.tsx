import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Copy, Link2, Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import type { Formation, FormationChapter } from '@/lib/database.types'
import { FormationForm } from '@/components/formations/formation-form'
import {
  copyFormationInviteLink,
  getFormationInviteUrl,
  regenerateFormationInviteToken,
} from '@/lib/formation-invite'
import { useConfirm } from '@/hooks/use-confirm'

export const Route = createFileRoute('/app/admin/formations/$id')({
  component: AdminFormationEditPage,
})

interface FormationData {
  formation: Formation
  chapters: FormationChapter[]
}

async function fetchFormationById(id: string): Promise<FormationData | null> {
  const { data: formation, error: fErr } = await supabase
    .from('formations')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (fErr) throw fErr
  if (!formation) return null

  const { data: chapters, error: cErr } = await supabase
    .from('formation_chapters')
    .select('*')
    .eq('formation_id', id)
    .order('order_index', { ascending: true })
  if (cErr) throw cErr

  return {
    formation: formation as Formation,
    chapters: (chapters ?? []) as FormationChapter[],
  }
}

function AdminFormationEditPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { confirm, ConfirmDialog } = useConfirm()
  const [isRegenerating, setIsRegenerating] = useState(false)

  const query = useQuery({
    queryKey: ['admin-formation', id],
    queryFn: () => fetchFormationById(id),
  })

  async function handleRegenerate() {
    const ok = await confirm({
      title: 'Régénérer le lien d\'accès ?',
      description:
        'L\'ancien lien d\'invitation ne fonctionnera plus. Les personnes qui se sont déjà inscrites avec conservent bien entendu leur accès.',
      confirmLabel: 'Régénérer le lien',
    })
    if (!ok) return

    setIsRegenerating(true)
    try {
      await regenerateFormationInviteToken(id)
      await query.refetch()
      toast.success('Nouveau lien d\'invitation généré !')
    } catch (err) {
      console.error(err)
      toast.error('Impossible de régénérer le lien.')
    } finally {
      setIsRegenerating(false)
    }
  }

  const inviteUrl = query.data?.formation?.invite_token
    ? getFormationInviteUrl(query.data.formation.invite_token)
    : ''

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:py-14">
      <Button variant="outline" size="sm" asChild>
        <Link to="/app/admin/formations">
          <ArrowLeft className="h-4 w-4" />
          Retour à la liste
        </Link>
      </Button>

      {query.isLoading ? (
        <p className="mt-10 text-sm text-[var(--muted-foreground)]">
          Chargement…
        </p>
      ) : query.isError || !query.data ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <p className="text-sm">Formation introuvable.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-2">
            <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Éditer : {query.data.formation.title}
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Modifie les informations, gère les chapitres ou bascule en brouillon.
            </p>
          </div>

          {/* Carte Lien d'invitation exclusif */}
          {query.data.formation.invite_token && (
            <div className="mt-8 rounded-2xl border border-[var(--primary)]/20 bg-gradient-to-r from-[var(--primary)]/5 via-[var(--card)] to-[var(--primary)]/5 p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-medium text-sm text-[var(--foreground)]">
                    <Link2 className="h-4 w-4 text-[var(--primary)]" />
                    <span>Lien d'accès invité exclusif</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)] max-w-xl">
                    Partage ce lien : la personne pourra créer un compte ou entrer son email et aura accès{' '}
                    <strong className="text-[var(--foreground)]">uniquement à cette formation</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    onClick={() =>
                      copyFormationInviteLink(
                        query.data.formation.invite_token,
                        query.data.formation.title,
                      )
                    }
                    className="gap-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copier le lien
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRegenerate}
                    disabled={isRegenerating}
                    title="Régénérer le lien d'invitation"
                    className="text-xs"
                  >
                    {isRegenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="mt-3">
                <Input
                  readOnly
                  value={inviteUrl}
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                  className="bg-[var(--card)] text-xs font-mono text-[var(--muted-foreground)] selection:bg-[var(--primary)] selection:text-white"
                />
              </div>
            </div>
          )}

          <div className="mt-10">
            <FormationForm
              initial={query.data}
              onSaved={() => {
                queryClient.invalidateQueries({
                  queryKey: ['admin-formations'],
                })
                queryClient.invalidateQueries({
                  queryKey: ['formations', 'catalog'],
                })
                queryClient.invalidateQueries({
                  queryKey: ['admin-formation', id],
                })
                queryClient.invalidateQueries({
                  queryKey: ['formation', query.data?.formation.slug],
                })
                navigate({ to: '/app/admin/formations' })
              }}
            />
          </div>

          <ConfirmDialog />
        </>
      )}
    </div>
  )
}
