import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Check, Loader2, LogOut, Monitor, Moon, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useIsFreeAccount } from '@/components/shared/premium-lock'
import { AvatarUploader } from '@/components/profile/avatar-uploader'
import { MfaSection } from '@/components/profile/mfa-section'
import { fetchActivePricingPlans, formatXof } from '@/lib/pricing-queries'
import { MAKETOU_PLAN_IDS } from '@/lib/maketou'
import { AI_LEVELS, LEARNING_GOALS } from '@/lib/questionnaire'
import { sanitizeName } from '@/lib/sanitize-profile'
import { useClubThemePref, type ClubThemePref } from '@/lib/club-theme'
import { Page, primaryButton, secondaryButton } from '@/components/club/page'
import { cn } from '@/lib/utils'

type Tab = 'profil' | 'abonnement' | 'parametres'

export const Route = createFileRoute('/app/compte')({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: search.tab === 'abonnement' || search.tab === 'parametres' ? (search.tab as Tab) : undefined,
  }),
  component: AccountPage,
})

function AccountPage() {
  const { tab = 'profil' } = Route.useSearch()
  const navigate = useNavigate()
  const tabs: { id: Tab; label: string }[] = [
    { id: 'profil', label: 'Profil' },
    { id: 'abonnement', label: 'Abonnement' },
    { id: 'parametres', label: 'Paramètres' },
  ]

  return (
    <Page className="max-w-3xl">
      <h1 className="text-[40px] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--g12)] sm:text-[48px]">Mon compte</h1>
      <div
        role="tablist"
        aria-label="Mon compte"
        className="mt-6 inline-grid w-fit grid-flow-col rounded-[6px] bg-[var(--ga3)] p-0.5 shadow-[inset_0_0_0_1px_var(--ga2)]"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => navigate({ to: '/app/compte', search: { tab: t.id === 'profil' ? undefined : t.id }, replace: true })}
            className={cn(
              'h-7 rounded-[4px] px-3 text-[14px] font-medium tracking-[-0.004em] transition-colors',
              tab === t.id ? 'bg-[var(--g5)] text-[var(--g12)] shadow-sm' : 'text-[var(--g11)] hover:text-[var(--g12)]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-8">
        {tab === 'profil' && <ProfileTab />}
        {tab === 'abonnement' && <PlanTab />}
        {tab === 'parametres' && <SettingsTab />}
      </div>
    </Page>
  )
}

/* ------------------------------ Profil ------------------------------ */

function ProfileTab() {
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    whatsapp_number: '',
    country: '',
    ai_level: '',
    learning_goal: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm({
      first_name: profile.first_name ?? '',
      last_name: profile.last_name ?? '',
      whatsapp_number: profile.whatsapp_number ?? '',
      country: profile.country ?? '',
      ai_level: profile.ai_level ?? '',
      learning_goal: profile.learning_goal ?? '',
    })
  }, [profile])

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!user || saving) return
    const first = sanitizeName(form.first_name)
    const last = sanitizeName(form.last_name)
    if (!first || !last) {
      toast.error('Prénom et nom doivent contenir au moins une lettre.')
      return
    }
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        first_name: first,
        last_name: last,
        whatsapp_number: form.whatsapp_number.trim() || null,
        country: form.country.trim() || null,
        ai_level: form.ai_level || null,
        learning_goal: form.learning_goal || null,
      })
      .eq('id', user.id)
    setSaving(false)
    if (error) {
      toast.error("Impossible d'enregistrer. Réessaie.")
      return
    }
    await refreshUserData()
    toast.success('Profil enregistré')
  }

  return (
    <form onSubmit={save} className="space-y-8">
      <Section title="Photo">
        <AvatarUploader />
      </Section>

      <Section title="Informations personnelles">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Prénom" value={form.first_name} onChange={set('first_name')} autoComplete="given-name" />
          <Field label="Nom" value={form.last_name} onChange={set('last_name')} autoComplete="family-name" />
        </div>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">Ton nom apparaît sur tes certificats.</p>
        <div className="mt-4">
          <label className="text-sm font-semibold">E-mail</label>
          <input
            value={user?.email ?? ''}
            readOnly
            className="mt-1.5 h-11 w-full cursor-not-allowed rounded-[10px] border border-[var(--ga5)] bg-[var(--ga3)] px-4 text-sm text-[var(--muted-foreground)]"
          />
          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
            Sert à te connecter. Pour le changer, écris-nous depuis la page Contact.
          </p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Numéro WhatsApp"
            value={form.whatsapp_number}
            onChange={set('whatsapp_number')}
            placeholder="+225 07 00 00 00 00"
            type="tel"
            autoComplete="tel"
          />
          <Field label="Pays" value={form.country} onChange={set('country')} placeholder="Côte d'Ivoire" autoComplete="country-name" />
        </div>
      </Section>

      <Section title="Ton parcours">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Ton niveau avec l'IA" value={form.ai_level} onChange={set('ai_level')} options={AI_LEVELS} />
          <Select label="Ton objectif" value={form.learning_goal} onChange={set('learning_goal')} options={LEARNING_GOALS} />
        </div>
      </Section>

      <button type="submit" disabled={saving} className={primaryButton}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        Enregistrer
      </button>
    </form>
  )
}

/* ---------------------------- Abonnement ---------------------------- */

function PlanTab() {
  const user = useAuthStore((s) => s.user)
  const subscription = useAuthStore((s) => s.subscription)
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const isFree = useIsFreeAccount()
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)

  const plansQuery = useQuery({
    queryKey: ['abonnement-pricing-plans'],
    queryFn: fetchActivePricingPlans,
    staleTime: 5 * 60_000,
  })
  const plans = (plansQuery.data ?? []).filter((p) => (MAKETOU_PLAN_IDS as readonly string[]).includes(p.id))
  const current = (plansQuery.data ?? []).find((p) => p.id === subscription?.plan_id)

  async function choose(planId: string) {
    if (!user || busy) return
    setBusy(planId)
    const { error } = await supabase.from('profiles').update({ desired_plan_id: planId }).eq('id', user.id)
    if (error) {
      toast.error('Impossible de lancer le paiement. Réessaie.')
      setBusy(null)
      return
    }
    await refreshUserData()
    navigate({ to: '/checkout', search: { plan: planId } as never })
  }

  const endDate = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  return (
    <div className="space-y-8">
      <Section title="Ton accès">
        <div className="rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] p-5">
          <p className="text-sm text-[var(--muted-foreground)]">
            {isAdmin ? 'Compte administrateur' : isFree ? 'Tu es sur le compte gratuit.' : 'Tu es membre du Club.'}
          </p>
          <p className="mt-1 text-[24px] font-semibold tracking-[-0.02em]">
            {isAdmin ? 'Accès complet' : isFree ? 'Gratuit' : current?.display_name ?? 'Membre du Club'}
          </p>
          {!isFree && endDate && (
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">Accès jusqu'au {endDate}.</p>
          )}
          <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            {['Tous les programmes', 'Les lives et leurs replays', 'Un certificat par programme terminé', 'Les nouveaux programmes dès leur sortie'].map((b) => (
              <li key={b} className="flex items-center gap-2">
                <Check className={cn('h-4 w-4', isFree ? 'text-[var(--muted-foreground)]' : 'text-[var(--club-accent)]')} />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {!isAdmin && (
        <Section title={isFree ? 'Choisis ta formule' : 'Prolonger ton accès'}>
          {plansQuery.isLoading ? (
            <div className="h-40 animate-pulse rounded-[12px] bg-[var(--g3)]" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {plans.map((p) => {
                const monthly = p.duration_months > 1 ? Math.round(p.price_xof / p.duration_months) : null
                return (
                  <div key={p.id} className="flex flex-col rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)] p-5">
                    <p className="font-semibold">{p.display_name}</p>
                    <p className="mt-2 text-[32px] font-semibold tracking-[-0.03em]">
                      {formatXof(p.price_xof)}
                      <span className="text-base font-medium text-[var(--muted-foreground)]">
                        {' '}
                        / {p.duration_months} mois
                      </span>
                    </p>
                    {monthly && <p className="mt-1 text-sm text-[var(--muted-foreground)]">soit {formatXof(monthly)} par mois</p>}
                    <button
                      type="button"
                      onClick={() => void choose(p.id)}
                      disabled={busy !== null}
                      className={cn(p.duration_months > 1 ? primaryButton : secondaryButton, 'mt-5 w-full')}
                    >
                      {busy === p.id && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isFree ? 'Choisir' : 'Prolonger'}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">Paiement sécurisé par Mobile Money ou carte bancaire.</p>
        </Section>
      )}
    </div>
  )
}

/* ---------------------------- Paramètres ---------------------------- */

const THEME_OPTIONS: { value: ClubThemePref; label: string; Icon: typeof Sun }[] = [
  { value: 'system', label: 'Système', Icon: Monitor },
  { value: 'light', label: 'Clair', Icon: Sun },
  { value: 'dark', label: 'Sombre', Icon: Moon },
]

type EmailPref = 'email_pref_event_announce' | 'email_pref_event_reminders' | 'email_pref_weekly_recap' | 'email_pref_nurture'

const EMAIL_PREFS: { key: EmailPref; label: string; hint: string }[] = [
  { key: 'email_pref_event_announce', label: 'Nouveaux événements', hint: 'Quand un live ou une masterclass est annoncé.' },
  { key: 'email_pref_event_reminders', label: 'Rappels de live', hint: 'La veille et le jour du live.' },
  { key: 'email_pref_weekly_recap', label: 'Récapitulatif de la semaine', hint: 'Les nouveaux programmes et guides.' },
  { key: 'email_pref_nurture', label: 'Conseils et offres', hint: 'Des conseils pour progresser et nos offres.' },
]

function SettingsTab() {
  const { pref, setPref } = useClubThemePref()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const signOut = useAuthStore((s) => s.signOut)
  const navigate = useNavigate()
  const [pending, setPending] = useState<EmailPref | null>(null)

  async function toggle(key: EmailPref, value: boolean) {
    if (!user) return
    setPending(key)
    const { error } = await supabase.from('profiles').update({ [key]: value } as never).eq('id', user.id)
    setPending(null)
    if (error) {
      toast.error("Impossible d'enregistrer ce réglage.")
      return
    }
    await refreshUserData()
  }

  return (
    <div className="space-y-8">
      <Section title="Apparence">
        <div role="radiogroup" aria-label="Thème" className="grid grid-cols-3 gap-3">
          {THEME_OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={pref === value}
              onClick={() => setPref(value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-[12px] border p-4 text-[14px] font-medium transition-colors',
                pref === value
                  ? 'border-[var(--g8)] bg-[var(--ga4)] text-[var(--g12)]'
                  : 'border-[var(--ga5)] bg-[var(--g2)] text-[var(--g11)] hover:bg-[var(--g3)]',
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">« Système » suit le réglage de ton téléphone ou de ton ordinateur.</p>
      </Section>

      <Section title="E-mails">
        <div className="divide-y divide-[var(--ga5)] rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]">
          {EMAIL_PREFS.map(({ key, label, hint }) => {
            const checked = Boolean((profile as Record<string, unknown> | null)?.[key] ?? true)
            return (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-[var(--muted-foreground)]">{hint}</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={checked}
                  disabled={pending === key}
                  onChange={(e) => void toggle(key, e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--club-accent)]',
                    checked ? 'bg-[var(--club-accent)]' : 'bg-[var(--g6)]',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 h-5 w-5 rounded-full bg-[#fff] shadow transition-transform',
                      checked ? 'translate-x-[22px]' : 'translate-x-0.5',
                    )}
                  />
                </span>
              </label>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">Les codes de connexion et les reçus de paiement arrivent toujours.</p>
      </Section>

      <Section title="Sécurité">
        <MfaSection />
        <Link to="/forgot-password" className={cn(secondaryButton, 'mt-4')}>
          Changer mon mot de passe
        </Link>
      </Section>

      <button
        type="button"
        onClick={async () => {
          await signOut()
          navigate({ to: '/auth' })
        }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:underline"
      >
        <LogOut className="h-4 w-4" />
        Se déconnecter
      </button>
    </div>
  )
}

/* ------------------------------ Éléments ------------------------------ */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-[13px] font-medium text-[var(--g11)]">{title}</h2>
      {children}
    </section>
  )
}

function Field({
  label,
  value,
  onChange,
  ...rest
}: { label: string; value: string; onChange: (v: string) => void } & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
>) {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-11 w-full rounded-[10px] border border-[var(--ga5)] bg-[var(--g3)] px-4 text-sm outline-none transition focus:border-[var(--ga6)]"
        {...rest}
      />
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: readonly string[]
}) {
  const id = `s-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-11 w-full rounded-[10px] border border-[var(--ga5)] bg-[var(--g3)] px-3 text-sm outline-none transition focus:border-[var(--ga6)]"
      >
        <option value="">Choisir…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  )
}
