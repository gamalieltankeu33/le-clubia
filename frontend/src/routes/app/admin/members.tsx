import { useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import {
  BadgeCheck,
  Loader2,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { Profile, Subscription } from '@/lib/database.types'
import { InitialsAvatar } from '@/components/initials-avatar'
import { cn } from '@/lib/utils'
import { useConfirm } from '@/hooks/use-confirm'

export const Route = createFileRoute('/app/admin/members')({
  component: AdminMembersPage,
})

interface MemberRow extends Profile {
  posts_count: number
  comments_count: number
  subscription_status: Subscription['status'] | null
  /** Plan effectif de l'abonnement le plus récent (null si pas de sub). */
  plan_id: string | null
  /** ID de l'abonnement le plus récent (pour update manuel). */
  subscription_id: string | null
  /** Fin de la période courante de l'abonnement, si présente. */
  current_period_end: string | null
}

// Cap pour borner la mémoire/temps de réponse à grande échelle.
// On charge les N membres les plus récents, puis on ne compte les
// posts/commentaires/abos QUE pour ceux-ci (scopés via .in()), au lieu
// de rapatrier toute la base (OOM/timeout garanti au-delà de quelques
// milliers de membres). Une vraie pagination serveur viendra ensuite.
const MEMBERS_PAGE_SIZE = 1000

async function fetchMembers(): Promise<MemberRow[]> {
  const profilesRes = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(MEMBERS_PAGE_SIZE)
  if (profilesRes.error) throw profilesRes.error

  const memberIds = (profilesRes.data ?? []).map((p) => (p as Profile).id)
  if (memberIds.length === 0) return []

  // Compteurs + abos scopés aux seuls membres chargés.
  const [postsRes, commentsRes, subsRes] = await Promise.all([
    supabase.from('posts').select('user_id').in('user_id', memberIds),
    supabase.from('post_comments').select('user_id').in('user_id', memberIds),
    supabase
      .from('subscriptions')
      .select('id, user_id, status, plan_id, current_period_end, created_at')
      .in('user_id', memberIds)
      .order('created_at', { ascending: false }),
  ])
  const postsByUser = new Map<string, number>()
  for (const p of postsRes.data ?? []) {
    postsByUser.set(
      p.user_id as string,
      (postsByUser.get(p.user_id as string) ?? 0) + 1,
    )
  }
  const commentsByUser = new Map<string, number>()
  for (const c of commentsRes.data ?? []) {
    commentsByUser.set(
      c.user_id as string,
      (commentsByUser.get(c.user_id as string) ?? 0) + 1,
    )
  }
  // Plus récent abonnement par user (les rows sont déjà order DESC).
  const latestSubByUser = new Map<
    string,
    {
      status: Subscription['status']
      plan_id: string | null
      subscription_id: string
      current_period_end: string | null
    }
  >()
  for (const s of subsRes.data ?? []) {
    const uid = s.user_id as string
    if (!latestSubByUser.has(uid)) {
      latestSubByUser.set(uid, {
        status: s.status as Subscription['status'],
        plan_id: (s.plan_id as string | null) ?? null,
        subscription_id: s.id as string,
        current_period_end: (s.current_period_end as string | null) ?? null,
      })
    }
  }
  return (profilesRes.data ?? []).map((p) => {
    const sub = latestSubByUser.get((p as Profile).id) ?? null
    return {
      ...(p as Profile),
      posts_count: postsByUser.get((p as Profile).id) ?? 0,
      comments_count: commentsByUser.get((p as Profile).id) ?? 0,
      subscription_status: sub?.status ?? null,
      plan_id: sub?.plan_id ?? null,
      subscription_id: sub?.subscription_id ?? null,
      current_period_end: sub?.current_period_end ?? null,
    }
  })
}

type Filter =
  | 'all'
  | 'active_sub'
  | 'verified'
  | 'admin'
  | 'plan_premium'
  | 'plan_annual'
  | 'plan_semestrial'
  | 'plan_legacy'
type SortKey = 'created_at' | 'last_active_at' | 'name'

const PLAN_LABELS: Record<string, string> = {
  annual: '12 mois',
  semestrial: '6 mois',
  trimestrial: '3 mois',
  legacy_annual: 'Legacy 79k',
  trial: 'Essai 1 mois',
  challenge_ia_business: 'AI Business Sprint',
}

const PLAN_DURATION_MONTHS: Record<string, number> = {
  annual: 12,
  semestrial: 6,
  trimestrial: 3,
  legacy_annual: 12,
  trial: 1,
  challenge_ia_business: 1,
}

type ActivatePlanId =
  | 'annual'
  | 'semestrial'
  | 'trimestrial'
  | 'legacy_annual'
  | 'trial'
  | 'challenge_ia_business'

function AdminMembersPage() {
  const queryClient = useQueryClient()
  const myUserId = useAuthStore((s) => s.user?.id)
  const { confirm, ConfirmDialog } = useConfirm()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('created_at')
  const [activatingMember, setActivatingMember] = useState<MemberRow | null>(
    null,
  )
  const [isAddingMember, setIsAddingMember] = useState(false)

  const query = useQuery({
    queryKey: ['admin-members'],
    queryFn: fetchMembers,
    staleTime: 60_000,
  })

  const verifiedMutation = useMutation({
    mutationFn: async ({
      id,
      is_verified,
    }: {
      id: string
      is_verified: boolean
    }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified })
        .eq('id', id)
      if (error) throw error
    },
    onMutate: async ({ id, is_verified }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-members'] })
      const prev = queryClient.getQueryData<MemberRow[]>(['admin-members'])
      if (prev) {
        queryClient.setQueryData<MemberRow[]>(
          ['admin-members'],
          prev.map((m) => (m.id === id ? { ...m, is_verified } : m)),
        )
      }
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['admin-members'], ctx.prev)
      }
      toast.error('Modification impossible.')
    },
    onSuccess: (_data, vars) => {
      toast.success(vars.is_verified ? 'Membre certifié.' : 'Certification retirée.')
    },
  })

  const adminMutation = useMutation({
    mutationFn: async ({
      id,
      role,
    }: {
      id: string
      role: 'admin' | 'member'
    }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', id)
      if (error) throw error
    },
    onMutate: async ({ id, role }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-members'] })
      const prev = queryClient.getQueryData<MemberRow[]>(['admin-members'])
      if (prev) {
        queryClient.setQueryData<MemberRow[]>(
          ['admin-members'],
          prev.map((m) => (m.id === id ? { ...m, role } : m)),
        )
      }
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['admin-members'], ctx.prev)
      }
      toast.error('Modification impossible.')
    },
    onSuccess: (_data, vars) => {
      toast.success(
        vars.role === 'admin' ? 'Promu administrateur.' : 'Statut admin retiré.',
      )
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })

  // Activation manuelle d'un abonnement.
  // Politique :
  //   - Si le membre a déjà une subscription : on UPDATE (statut → active,
  //     plan_id, period_start = now, period_end = now + duration).
  //   - Sinon on INSERT une nouvelle subscription complète.
  //   - duration_months est déduit du plan_id côté front (PLAN_DURATION_MONTHS)
  //     pour éviter un round-trip ; le serveur garde l'autorité sur les prix
  //     via pricing_plans.
  const activateMutation = useMutation({
    mutationFn: async (input: {
      member: MemberRow
      planId: ActivatePlanId
    }) => {
      // Plan Découverte : on délègue à l'edge function `admin-activate-trial`
      // qui upsert la sub, seed le suivi nurture (stage=1) et déclenche
      // l'email de bienvenue + la séquence J+7/J+21/J+27/J+30 via cron.
      if (input.planId === 'trial') {
        const { data, error } = await supabase.functions.invoke(
          'admin-activate-trial',
          { body: { email: input.member.email } },
        )
        if (error) {
          type Ctx = { context?: { json?: () => Promise<{ error?: string }> } }
          let msg = error.message
          try {
            const ctx = error as unknown as Ctx
            const body = await ctx.context?.json?.()
            if (body?.error) msg = body.error
          } catch {
            /* ignore */
          }
          throw new Error(msg)
        }
        return data as { ok: boolean; email_sent: boolean }
      }

      const months = PLAN_DURATION_MONTHS[input.planId] ?? 12
      const start = new Date()
      const end = new Date(start)
      end.setMonth(end.getMonth() + months)

      const payload = {
        plan_id: input.planId,
        status: 'active' as const,
        current_period_start: start.toISOString(),
        current_period_end: end.toISOString(),
      }

      if (input.member.subscription_id) {
        const { error } = await supabase
          .from('subscriptions')
          .update(payload)
          .eq('id', input.member.subscription_id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('subscriptions').insert({
          user_id: input.member.id,
          ...payload,
        })
        if (error) throw error
      }
      return null
    },
    onSuccess: (data, vars) => {
      if (vars.planId === 'trial') {
        const sent =
          data && typeof data === 'object' && 'email_sent' in data
            ? (data as { email_sent: boolean }).email_sent
            : false
        toast.success(
          sent
            ? 'Plan Découverte activé — email de bienvenue envoyé.'
            : 'Plan Découverte activé (envoi email échoué — voir logs).',
          { duration: 7000 },
        )
      } else {
        toast.success(
          `Abonnement activé : ${PLAN_LABELS[vars.planId] ?? vars.planId}.`,
        )
      }
      queryClient.invalidateQueries({ queryKey: ['admin-members'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      setActivatingMember(null)
    },
    onError: (err) => {
      console.error('[admin-members] activate error:', err)
      const msg = err instanceof Error ? err.message : 'Activation impossible.'
      toast.error(msg)
    },
  })

  // Création manuelle d'un membre via admin-create-member.
  // L'invité reçoit un magic link Supabase pour définir son mdp et se
  // connecter. Sa subscription est activée pour la durée du plan choisi.
  const createMemberMutation = useMutation({
    mutationFn: async (input: {
      email: string
      plan_id: 'semestrial' | 'trimestrial'
      first_name?: string
      last_name?: string
    }) => {
      const { data, error } = await supabase.functions.invoke(
        'admin-create-member',
        { body: input },
      )
      if (error) {
        type Ctx = { context?: { json?: () => Promise<{ error?: string }> } }
        let msg = error.message
        try {
          const ctx = error as unknown as Ctx
          const body = await ctx.context?.json?.()
          if (body?.error) msg = body.error
        } catch {
          /* ignore */
        }
        throw new Error(msg)
      }
      if (!data?.ok) throw new Error(data?.error ?? 'Création impossible.')
      return data
    },
    onSuccess: (_data, vars) => {
      toast.success(
        `Invitation envoyée à ${vars.email}. Plan ${PLAN_LABELS[vars.plan_id] ?? vars.plan_id} activé.`,
      )
      queryClient.invalidateQueries({ queryKey: ['admin-members'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      setIsAddingMember(false)
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      console.error('[admin-members] create error:', err)
      toast.error(msg)
    },
  })

  // Suppression admin d'un autre membre via admin-delete-member.
  // La cascade ON DELETE Postgres nettoie tout (profile, subs, posts,
  // comments, etc.) — voir delete-my-account pour le détail.
  const deleteMemberMutation = useMutation({
    mutationFn: async (member: MemberRow) => {
      const { data, error } = await supabase.functions.invoke(
        'admin-delete-member',
        { body: { user_id: member.id } },
      )
      if (error) {
        type Ctx = { context?: { json?: () => Promise<{ error?: string }> } }
        let msg = error.message
        try {
          const ctx = error as unknown as Ctx
          const body = await ctx.context?.json?.()
          if (body?.error) msg = body.error
        } catch {
          /* ignore */
        }
        throw new Error(msg)
      }
      if (!data?.ok) throw new Error(data?.error ?? 'Suppression impossible.')
      return data
    },
    onSuccess: (_data, member) => {
      toast.success(`${member.email} supprimé.`)
      queryClient.invalidateQueries({ queryKey: ['admin-members'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.'
      console.error('[admin-members] delete error:', err)
      toast.error(msg)
    },
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = (query.data ?? []).filter((m) => {
      const name =
        [m.first_name, m.last_name].filter(Boolean).join(' ') + ' ' + m.email
      if (q && !name.toLowerCase().includes(q)) return false
      if (filter === 'active_sub') {
        if (
          m.subscription_status !== 'active' &&
          m.subscription_status !== 'trialing'
        )
          return false
      }
      if (filter === 'verified' && !m.is_verified) return false
      if (filter === 'admin' && m.role !== 'admin') return false
      if (filter === 'plan_premium' && m.plan_id !== 'annual') return false
      if (filter === 'plan_annual' && m.plan_id !== 'semestrial') return false
      if (filter === 'plan_semestrial' && m.plan_id !== 'trimestrial') return false
      if (filter === 'plan_legacy' && m.plan_id !== 'legacy_annual') return false
      return true
    })
    list = [...list].sort((a, b) => {
      if (sortKey === 'name') {
        const an = (a.first_name ?? a.email).toLowerCase()
        const bn = (b.first_name ?? b.email).toLowerCase()
        return an.localeCompare(bn)
      }
      if (sortKey === 'last_active_at') {
        const at = a.last_active_at ? new Date(a.last_active_at).getTime() : 0
        const bt = b.last_active_at ? new Date(b.last_active_at).getTime() : 0
        return bt - at
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    })
    return list
  }, [query.data, search, filter, sortKey])

  async function handleToggleAdmin(member: MemberRow) {
    if (member.id === myUserId && member.role === 'admin') {
      toast.error('Tu ne peux pas te démettre toi-même.')
      return
    }
    const promoting = member.role !== 'admin'
    if (promoting) {
      const fullName =
        [member.first_name, member.last_name].filter(Boolean).join(' ') ||
        member.email
      const ok = await confirm({
        title: 'Promouvoir ce membre administrateur ?',
        contentPreview: fullName,
        description:
          'Ce membre aura accès à toutes les fonctions admin : gestion du contenu, des membres, des abonnements et des paramètres de la plateforme.',
        confirmLabel: 'Promouvoir',
        variant: 'default',
        icon: Shield,
      })
      if (!ok) return
    }
    adminMutation.mutate({
      id: member.id,
      role: promoting ? 'admin' : 'member',
    })
  }

  async function handleDeleteMember(member: MemberRow) {
    if (member.id === myUserId) {
      toast.error('Tu ne peux pas supprimer ton propre compte ici.')
      return
    }
    const fullName =
      [member.first_name, member.last_name].filter(Boolean).join(' ') ||
      member.email
    const ok = await confirm({
      title: 'Supprimer ce membre ?',
      contentPreview: fullName,
      description:
        "Action IRRÉVERSIBLE. Le compte, son abonnement, ses posts, ses commentaires et ses fichiers seront supprimés définitivement.",
      confirmLabel: 'Supprimer',
      variant: 'destructive',
      icon: Trash2,
    })
    if (!ok) return
    deleteMemberMutation.mutate(member)
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Users className="h-5 w-5" />
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Gestion des membres
            </h1>
          </div>
          <Button
            type="button"
            onClick={() => setIsAddingMember(true)}
            className="shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            Ajouter un membre
          </Button>
        </div>
        <p className="mt-3 max-w-2xl text-[var(--muted-foreground)]">
          Recherche, certifie, gère les rôles, ajoute ou supprime les membres du Club.
        </p>
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[260px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <Input
            type="search"
            placeholder="Rechercher par nom ou email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', 'Tous'],
              ['active_sub', 'Abonnement actif'],
              ['plan_premium', 'Plan Premium (12 mois)'],
              ['plan_annual', 'Plan Master (6 mois)'],
              ['plan_semestrial', 'Plan Progress (3 mois)'],
              ['plan_legacy', 'Legacy 79k'],
              ['verified', 'Certifiés'],
              ['admin', 'Admins'],
            ] as Array<[Filter, string]>
          ).map(([key, label]) => {
            const active = filter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs transition-colors',
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted-foreground)]',
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value as SortKey)}
          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
        >
          <option value="created_at">Tri : Inscription</option>
          <option value="last_active_at">Tri : Dernière activité</option>
          <option value="name">Tri : Nom</option>
        </select>
        {(search || filter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('')
              setFilter('all')
            }}
          >
            <X className="h-3.5 w-3.5" />
            Réinitialiser
          </Button>
        )}
      </div>

      <div className="mt-8">
        {query.isLoading ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
            Chargement…
          </div>
        ) : query.isError ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
            Impossible de charger les membres.
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
            <p className="text-sm text-[var(--muted-foreground)]">
              {(query.data?.length ?? 0) === 0
                ? "Pas encore de membre dans le Club."
                : 'Aucun résultat.'}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--background)] text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-3 py-3 text-left font-medium">Membre</th>
                    <th className="px-3 py-3 text-left font-medium">Dates</th>
                    <th className="px-3 py-3 text-left font-medium">
                      Abonnement
                    </th>
                    <th className="px-3 py-3 text-left font-medium">Plan</th>
                    <th className="px-3 py-3 text-center font-medium">
                      Activité
                    </th>
                    <th className="px-3 py-3 text-center font-medium">
                      Certifié
                    </th>
                    <th className="px-3 py-3 text-center font-medium">
                      Admin
                    </th>
                    <th className="px-3 py-3 text-center font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => {
                    const fullName =
                      [m.first_name, m.last_name].filter(Boolean).join(' ') ||
                      'Sans nom'
                    const isMe = m.id === myUserId
                    return (
                      <tr
                        key={m.id}
                        className="group border-b border-[var(--border)] last:border-0 hover:bg-[var(--secondary)]/30"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <InitialsAvatar
                              firstName={m.first_name}
                              lastName={m.last_name}
                              email={m.email}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {fullName}
                                {isMe && (
                                  <span className="ml-2 rounded-full bg-[var(--secondary)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                                    Toi
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-[var(--muted-foreground)]">
                                {m.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-[var(--muted-foreground)]">
                          <div className="leading-tight">
                            <span className="block">
                              Inscrit{' '}
                              {formatDistanceToNow(new Date(m.created_at), {
                                addSuffix: true,
                                locale: fr,
                              })}
                            </span>
                            <span className="block opacity-70">
                              Actif{' '}
                              {m.last_active_at
                                ? formatDistanceToNow(
                                    new Date(m.last_active_at),
                                    { addSuffix: true, locale: fr },
                                  )
                                : 'jamais'}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <SubChip status={m.subscription_status} />
                        </td>
                        <td className="px-3 py-3">
                          <PlanCell
                            planId={m.plan_id}
                            onActivate={() => setActivatingMember(m)}
                            disabled={activateMutation.isPending}
                          />
                        </td>
                        <td className="px-3 py-3 text-center text-xs text-[var(--muted-foreground)] tabular-nums">
                          <span className="font-medium text-[var(--foreground)]">
                            {m.posts_count}
                          </span>
                          <span className="opacity-50"> posts · </span>
                          <span className="font-medium text-[var(--foreground)]">
                            {m.comments_count}
                          </span>
                          <span className="opacity-50"> coms</span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <ToggleIcon
                            on={m.is_verified}
                            onClick={() =>
                              verifiedMutation.mutate({
                                id: m.id,
                                is_verified: !m.is_verified,
                              })
                            }
                            disabled={verifiedMutation.isPending}
                            ariaLabel="Toggle certifié"
                            iconOn={BadgeCheck}
                            iconOff={BadgeCheck}
                            onClassName="bg-[var(--accent)]/15 text-[var(--accent)]"
                            offClassName="bg-[var(--secondary)] text-[var(--muted-foreground)]"
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <ToggleIcon
                            on={m.role === 'admin'}
                            onClick={() => handleToggleAdmin(m)}
                            disabled={adminMutation.isPending}
                            ariaLabel="Toggle admin"
                            iconOn={Shield}
                            iconOff={Shield}
                            onClassName="bg-[var(--primary)]/10 text-[var(--primary)]"
                            offClassName="bg-[var(--secondary)] text-[var(--muted-foreground)]"
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteMember(m)}
                            disabled={isMe || deleteMemberMutation.isPending}
                            aria-label="Supprimer ce membre"
                            title={
                              isMe
                                ? 'Tu ne peux pas te supprimer ici.'
                                : 'Supprimer ce membre'
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--secondary)] text-[var(--muted-foreground)] transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[var(--secondary)] disabled:hover:text-[var(--muted-foreground)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog />
      <ActivateSubscriptionDialog
        member={activatingMember}
        onClose={() => setActivatingMember(null)}
        onConfirm={(planId) => {
          if (activatingMember) {
            activateMutation.mutate({
              member: activatingMember,
              planId,
            })
          }
        }}
        submitting={activateMutation.isPending}
      />
      <AddMemberDialog
        open={isAddingMember}
        onClose={() => setIsAddingMember(false)}
        onConfirm={(input) => createMemberMutation.mutate(input)}
        submitting={createMemberMutation.isPending}
      />
    </div>
  )
}

function PlanCell({
  planId,
  onActivate,
  disabled,
}: {
  planId: string | null
  onActivate: () => void
  disabled: boolean
}) {
  if (!planId) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onActivate}
        disabled={disabled}
      >
        Activer
      </Button>
    )
  }
  const tone =
    planId === 'semestrial'
      ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
      : planId === 'trimestrial'
        ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
        : planId === 'trial'
          ? 'bg-blue-100 text-blue-800'
          : 'bg-amber-100 text-amber-800'
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
          tone,
        )}
      >
        {PLAN_LABELS[planId] ?? planId}
      </span>
      <button
        type="button"
        onClick={onActivate}
        disabled={disabled}
        className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:underline disabled:opacity-50"
      >
        Modifier
      </button>
    </div>
  )
}

function ActivateSubscriptionDialog({
  member,
  onClose,
  onConfirm,
  submitting,
}: {
  member: MemberRow | null
  onClose: () => void
  onConfirm: (planId: ActivatePlanId) => void
  submitting: boolean
}) {
  // Pré-sélection : 1) plan actuel s'il existe, 2) plan désiré au signup,
  // 3) semestrial par défaut (plan recommandé).
  const [selectedPlanId, setSelectedPlanId] = useState<ActivatePlanId>('semestrial')

  useEffect(() => {
    if (!member) return
    if (
      member.plan_id === 'annual' ||
      member.plan_id === 'semestrial' ||
      member.plan_id === 'trimestrial' ||
      member.plan_id === 'legacy_annual' ||
      member.plan_id === 'trial' ||
      member.plan_id === 'challenge_ia_business'
    ) {
      setSelectedPlanId(member.plan_id)
      return
    }
    if (
      member.desired_plan_id === 'annual' ||
      member.desired_plan_id === 'semestrial' ||
      member.desired_plan_id === 'trimestrial'
    ) {
      setSelectedPlanId(member.desired_plan_id)
      return
    }
    setSelectedPlanId('semestrial')
  }, [member])

  // Échap + body lock
  useEffect(() => {
    if (!member) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [member, submitting, onClose])

  if (!member) return null

  const fullName =
    [member.first_name, member.last_name].filter(Boolean).join(' ') ||
    member.email

  const months = PLAN_DURATION_MONTHS[selectedPlanId]
  const computedEnd = new Date()
  computedEnd.setMonth(computedEnd.getMonth() + months)

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
        onClick={submitting ? undefined : onClose}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-[61] flex items-end justify-center sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Activer un abonnement"
      >
        <div className="pointer-events-auto flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl sm:rounded-2xl">
          <div className="flex shrink-0 items-start justify-between border-b border-[var(--border)] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Activer un abonnement
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {fullName}
              </p>
            </div>
            {!submitting && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 space-y-3">
            {member.desired_plan_id && (
              <p className="rounded-lg bg-[var(--primary)]/10 px-3 py-2 text-xs text-[var(--primary)]">
                Le membre a indiqué vouloir le plan{' '}
                <strong>
                  {PLAN_LABELS[member.desired_plan_id] ??
                    member.desired_plan_id}
                </strong>{' '}
                à l'inscription.
              </p>
            )}

            <PlanRadio
              id="annual"
              label="Premium — 230 €"
              hint="12 mois · ~19 €/mois 🏆 Meilleur tarif"
              checked={selectedPlanId === 'annual'}
              onChange={() => setSelectedPlanId('annual')}
              disabled={submitting}
            />
            <PlanRadio
              id="semestrial"
              label="Semestriel — 150 €"
              hint="6 mois · ~25 €/mois ⭐ Recommandé"
              checked={selectedPlanId === 'semestrial'}
              onChange={() => setSelectedPlanId('semestrial')}
              disabled={submitting}
            />
            <PlanRadio
              id="trimestrial"
              label="Trimestriel — 100 €"
              hint="3 mois · ~33 €/mois"
              checked={selectedPlanId === 'trimestrial'}
              onChange={() => setSelectedPlanId('trimestrial')}
              disabled={submitting}
            />
            <PlanRadio
              id="legacy_annual"
              label="Legacy 79 000 FCFA / an"
              hint="Réservé aux early adopters historiques (FCFA)"
              checked={selectedPlanId === 'legacy_annual'}
              onChange={() => setSelectedPlanId('legacy_annual')}
              disabled={submitting}
            />
            <PlanRadio
              id="trial"
              label="Essai 1 mois — 30 €"
              hint="Plan Découverte · email de bienvenue + relances J+7 / J+21 / J+27 / J+30"
              checked={selectedPlanId === 'trial'}
              onChange={() => setSelectedPlanId('trial')}
              disabled={submitting}
            />
            <PlanRadio
              id="challenge_ia_business"
              label="AI Business Sprint (1 mois)"
              hint="Accès restreint à la formation AI Business Sprint & prompts (Communauté déverrouillée)"
              checked={selectedPlanId === 'challenge_ia_business'}
              onChange={() => setSelectedPlanId('challenge_ia_business')}
              disabled={submitting}
            />

            <p className="pt-2 text-xs text-[var(--muted-foreground)]">
              {selectedPlanId === 'trial' ? (
                <>Fin de l'essai&nbsp;: </>
              ) : (
                <>Renouvellement calculé&nbsp;: </>
              )}
              <strong>
                {computedEnd.toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </strong>
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--background)] px-5 py-3">
            <Button
              variant="ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Annuler
            </Button>
            <Button
              onClick={() => onConfirm(selectedPlanId)}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Activation…
                </>
              ) : (
                'Activer'
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

function PlanRadio({
  id,
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  id: string
  label: string
  hint: string
  checked: boolean
  onChange: () => void
  disabled: boolean
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors',
        checked
          ? 'border-[var(--primary)] bg-[var(--primary)]/5'
          : 'border-[var(--border)] hover:bg-[var(--secondary)]/40',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <input
        type="radio"
        name="activate-plan"
        value={id}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="mt-1 h-4 w-4 cursor-pointer accent-[var(--primary)]"
      />
      <span className="flex-1">
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-xs text-[var(--muted-foreground)]">
          {hint}
        </span>
      </span>
    </label>
  )
}

function SubChip({ status }: { status: Subscription['status'] | null }) {
  if (!status) {
    return (
      <span className="rounded-full bg-[var(--secondary)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        Aucun
      </span>
    )
  }
  const map: Record<Subscription['status'], { bg: string; fg: string }> = {
    active: { bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    trialing: { bg: 'bg-blue-100', fg: 'text-blue-700' },
    past_due: { bg: 'bg-orange-100', fg: 'text-orange-700' },
    canceled: { bg: 'bg-[var(--secondary)]', fg: 'text-[var(--muted-foreground)]' },
    incomplete: { bg: 'bg-orange-100', fg: 'text-orange-700' },
    unpaid: { bg: 'bg-red-100', fg: 'text-red-700' },
  }
  const styles = map[status]
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
        styles.bg,
        styles.fg,
      )}
    >
      {status}
    </span>
  )
}

function ToggleIcon({
  on,
  onClick,
  disabled,
  ariaLabel,
  iconOn: IconOn,
  iconOff: IconOff,
  onClassName,
  offClassName,
}: {
  on: boolean
  onClick: () => void
  disabled?: boolean
  ariaLabel: string
  iconOn: typeof BadgeCheck
  iconOff: typeof BadgeCheck
  onClassName: string
  offClassName: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={on}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50',
        on ? onClassName : offClassName,
      )}
    >
      {disabled ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : on ? (
        <IconOn className="h-4 w-4" />
      ) : (
        <IconOff className="h-4 w-4 opacity-40" />
      )}
    </button>
  )
}

// =====================================================================
// AddMemberDialog — création manuelle d'un compte membre par l'admin
// =====================================================================
// L'admin saisit email + plan + nom optionnel. Au submit, on appelle
// admin-create-member qui crée le user (invité), envoie un magic link
// Supabase et active la subscription pour la durée du plan.
function AddMemberDialog({
  open,
  onClose,
  onConfirm,
  submitting,
}: {
  open: boolean
  onClose: () => void
  onConfirm: (input: {
    email: string
    plan_id: 'annual' | 'semestrial' | 'trimestrial' | 'challenge_ia_business'
    first_name?: string
    last_name?: string
  }) => void
  submitting: boolean
}) {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [planId, setPlanId] = useState<'annual' | 'semestrial' | 'trimestrial' | 'challenge_ia_business'>('semestrial')

  // Reset form à chaque ouverture
  useEffect(() => {
    if (open) {
      setEmail('')
      setFirstName('')
      setLastName('')
      setPlanId('semestrial')
    }
  }, [open])

  // Échap + body lock
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, submitting, onClose])

  if (!open) return null

  const trimmedEmail = email.trim().toLowerCase()
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    onConfirm({
      email: trimmedEmail,
      plan_id: planId,
      first_name: firstName.trim() || undefined,
      last_name: lastName.trim() || undefined,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={() => {
        if (!submitting) onClose()
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-[var(--card)] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="border-b border-[var(--border)] px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                <UserPlus className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Ajouter un membre
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  L'invité recevra un email pour définir son mot de passe.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="add-member-email"
                className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <Input
                id="add-member-email"
                type="email"
                autoComplete="off"
                placeholder="invite@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="add-member-first"
                  className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]"
                >
                  Prénom
                </label>
                <Input
                  id="add-member-first"
                  type="text"
                  autoComplete="off"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={submitting}
                />
              </div>
              <div>
                <label
                  htmlFor="add-member-last"
                  className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]"
                >
                  Nom
                </label>
                <Input
                  id="add-member-last"
                  type="text"
                  autoComplete="off"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 block text-xs font-medium text-[var(--muted-foreground)]">
                Plan à activer
              </legend>
              <div className="space-y-2">
                <PlanRadio
                  id="add-semestrial"
                  label="Semestriel — 150 €"
                  hint="6 mois · ~25 €/mois ⭐ Recommandé"
                  checked={planId === 'semestrial'}
                  onChange={() => setPlanId('semestrial')}
                  disabled={submitting}
                />
                <PlanRadio
                  id="add-trimestrial"
                  label="Trimestriel — 100 €"
                  hint="3 mois · ~33 €/mois"
                  checked={planId === 'trimestrial'}
                  onChange={() => setPlanId('trimestrial')}
                  disabled={submitting}
                />
                <PlanRadio
                  id="add-challenge"
                  label="AI Business Sprint (1 mois)"
                  hint="Accès restreint à la formation AI Business Sprint & prompts"
                  checked={planId === 'challenge_ia_business'}
                  onChange={() => setPlanId('challenge_ia_business')}
                  disabled={submitting}
                />
              </div>
            </fieldset>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--background)] px-6 py-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={!isValid || submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Envoi…
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Inviter
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
