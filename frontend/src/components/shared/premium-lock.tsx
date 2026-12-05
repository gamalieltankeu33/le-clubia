import { Link } from '@tanstack/react-router'
import { ArrowLeft, Crown, Lock, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { openJoinOffer } from '@/components/club/join-offer-dialog'

/**
 * Helper unique : true ssi l'utilisateur courant est sur Plan Découverte
 * (sub active avec plan_id='trial'). Tout le reste du code passe par ce
 * hook pour éviter de répéter la condition à 4 endroits.
 */
export function useIsTrialUser(): boolean {
  return useAuthStore((s) => s.subscription?.plan_id === 'trial')
}

/**
 * Helper unique : true ssi l'utilisateur courant est sur l'offre IA Business Challenge
 * (sub active avec plan_id='challenge_ia_business').
 */
export function useIsChallengeUser(): boolean {
  return useAuthStore((s) => s.subscription?.plan_id === 'challenge_ia_business')
}

/**
 * Helper unique : true ssi l'utilisateur a un compte gratuit, sans abonnement
 * actif (inscrit sans payer, abonnement expiré, ou invité sur une formation).
 * Il voit tout le catalogue, ouvre les formations gratuites et celles où il a
 * été invité ; le reste du Club est verrouillé.
 */
export function useIsGuestFormationUser(): boolean {
  const isMember = useAuthStore((s) => s.isMember)()
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  return !isAdmin && !isMember
}

/** Alias lisible de useIsGuestFormationUser. */
export const useIsFreeAccount = useIsGuestFormationUser

/**
 * Badge "Mon Accès" affiché pour signaler qu'une formation est débloquée via invitation.
 */
export function GuestFormationUnlockedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800',
        className,
      )}
    >
      <Sparkles className="h-3 w-3 text-emerald-600" />
      Mon Accès
    </span>
  )
}

/**
 * Petit badge "Premium" affiché sur les cartes (formations/ressources)
 * pour les utilisateurs en trial. Volontairement discret mais lisible :
 * un cadenas suffit à signaler que le clic ne donnera pas accès au contenu.
 */
export function PremiumLockBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800',
        className,
      )}
    >
      <Lock className="h-3 w-3" />
      Premium
    </span>
  )
}

/**
 * Badge "Club IA" affiché pour signaler aux utilisateurs du Challenge que la formation/ressource est réservée aux membres du Club.
 */
export function ChallengeLockBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-purple-800',
        className,
      )}
    >
      <Lock className="h-3 w-3" />
      Club IA
    </span>
  )
}

/**
 * Écran "upgrade requis" affiché à la place du contenu quand un utilisateur
 * trial accède au détail d'une formation/ressource verrouillée.
 *
 * @param backTo — chemin où le bouton "retour" doit ramener.
 * @param itemKind — "formation" ou "ressource" pour le wording.
 */
export function PremiumLockedScreen({
  backTo,
  itemKind,
}: {
  backTo: string
  itemKind: 'formation' | 'ressource'
}) {
  const article = itemKind === 'formation' ? 'cette formation' : 'cette ressource'

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Button asChild variant="outline" size="sm">
        <Link to={backTo}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
      </Button>

      <div className="mt-8 overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Crown className="h-8 w-8" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
          Contenu réservé au Plan 3 mois
        </h1>

        <p className="mx-auto mt-3 max-w-md text-[var(--muted-foreground)]">
          {article === 'cette formation' ? 'Cette formation fait' : 'Cette ressource fait'}{' '}
          partie du programme avancé du Club, inclus dans le
          <strong className="text-[var(--foreground)]"> Plan 3 mois</strong>.
        </p>

        <div className="mx-auto mt-8 max-w-xs">
          <PlanTeaser title="Plan 3 mois" price="100 €" sub="~33 €/mois, tout le Club inclus" recommended />
        </div>

        <Button asChild className="mt-7 w-full sm:w-auto">
          <button type="button" onClick={openJoinOffer}>
            <Sparkles className="h-4 w-4" />
            Passer au Plan 3 mois
          </button>
        </Button>

        <p className="mt-4 text-xs text-[var(--muted-foreground)]">
          Tu gardes ton compte, ta progression et toute la communauté.
          Seuls les contenus avancés s'ajoutent.
        </p>
      </div>
    </div>
  )
}

function PlanTeaser({
  title,
  price,
  sub,
  recommended,
}: {
  title: string
  price: string
  sub: string
  recommended: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-4 text-left',
        recommended
          ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/15'
          : 'border-[var(--border)]',
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          {title}
        </p>
        {recommended && (
          <span className="rounded-full bg-[var(--primary)]/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--primary)]">
            Recommandé
          </span>
        )}
      </div>
      <p className="mt-1 font-display text-2xl font-semibold tracking-tight">
        {price}
      </p>
      <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{sub}</p>
    </div>
  )
}

/**
 * Écran affiché à un utilisateur du IA Business Challenge lorsqu'il tente d'accéder
 * à une formation ou ressource réservée aux membres complets du Club IA.
 */
export function ChallengeLockedScreen({
  backTo,
  itemKind,
}: {
  backTo: string
  itemKind: 'formation' | 'ressource'
}) {
  const article = itemKind === 'formation' ? 'Cette formation est réservée' : 'Cette ressource est réservée'

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Button asChild variant="outline" size="sm">
        <Link to={backTo}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
      </Button>

      <div className="mt-8 overflow-hidden rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
          <Crown className="h-8 w-8" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
          Réservé aux membres du Club IA
        </h1>

        <p className="mx-auto mt-3 max-w-md text-[var(--muted-foreground)]">
          {article} aux membres complets du Club IA.{' '}
          Votre accès actuel <strong className="text-[var(--foreground)]">AI Business Sprint</strong> vous donne accès exclusivement à la formation AI Business Sprint, aux ressources prompts associées et à la communauté d'entraide.
        </p>

        <div className="mt-8 rounded-2xl border border-purple-100 bg-white p-6 text-left shadow-sm">
          <h3 className="font-display font-semibold text-purple-900">
            Envie de débloquer tout le Club IA ?
          </h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Accédez à l'ensemble du catalogue de formations IA, à tous nos outils avancés, aux ateliers en direct et à toute la communauté d'entrepreneurs.
          </p>
        </div>

        <Button asChild className="mt-7 w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white">
          <button type="button" onClick={openJoinOffer}>
            <Sparkles className="h-4 w-4" />
            Rejoindre le Club IA complet
          </button>
        </Button>
      </div>
    </div>
  )
}

/**
 * Écran affiché lorsqu'un compte gratuit ouvre une formation réservée aux
 * membres (sert de repli quand le plan de la formation est introuvable).
 */
export function GuestFormationLockedScreen({
  backTo = '/app/formations',
  formationTitle,
}: {
  backTo?: string
  formationTitle?: string
}) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Button asChild variant="outline" size="sm">
        <Link to={backTo}>
          <ArrowLeft className="h-4 w-4" />
          Retour aux formations
        </Link>
      </Button>

      <div className="mt-8 overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/60 via-white to-indigo-50/40 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <Lock className="h-8 w-8" />
        </div>

        <h1 className="mt-5 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
          Formation réservée aux membres du Club
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm text-[var(--muted-foreground)]">
          {formationTitle ? `« ${formationTitle} »` : 'Cette formation'} fait partie du catalogue des membres du Club IA.
          Ton compte gratuit ouvre les formations offertes.
        </p>

        <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 text-left shadow-sm">
          <h3 className="font-display font-semibold text-blue-950">
            Rejoins le Club IA pour tout débloquer
          </h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)] leading-relaxed">
            Toutes les formations, les ateliers en direct, le Coach IA et la communauté d'entrepreneurs.
          </p>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/app/formations">
              Voir les formations
            </Link>
          </Button>
          <Button asChild className="w-full sm:w-auto bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white">
            <button type="button" onClick={openJoinOffer}>
              <Sparkles className="h-4 w-4" />
              Débloquer tout le Club
            </button>
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * Écran affiché lorsqu'un compte gratuit ouvre une section réservée aux
 * membres (Communauté, Coach, Événements, etc.).
 */
export function ClubMemberLockedScreen({
  featureName,
  backTo = '/app/formations',
}: {
  featureName: string
  backTo?: string
}) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Button asChild variant="outline" size="sm">
        <Link to={backTo}>
          <ArrowLeft className="h-4 w-4" />
          Retour aux formations
        </Link>
      </Button>

      <div className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-amber-50/30 via-white to-blue-50/30 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
          <Crown className="h-8 w-8" />
        </div>

        <h1 className="mt-5 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
          Accès réservé aux membres du Club IA
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm text-[var(--muted-foreground)]">
          L'accès à {featureName} est réservé aux membres du Club IA.
          Ton compte gratuit ouvre les formations offertes et le plan de tout le catalogue.
        </p>

        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-white p-6 text-left shadow-sm">
          <h3 className="font-display font-semibold text-[var(--foreground)]">
            Ce que tu débloques en rejoignant le Club
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[var(--muted-foreground)]">
            <li className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              Accès illimité à l'ensemble du catalogue de formations
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              Échanges et réseau au sein de la communauté d'entrepreneurs
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              Sessions masterclasses hebdomadaires et questions en direct
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
              Coach IA personnalisé disponible 24/7
            </li>
          </ul>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/app/formations">
              Voir les formations
            </Link>
          </Button>
          <Button asChild className="w-full sm:w-auto bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white">
            <button type="button" onClick={openJoinOffer}>
              <Sparkles className="h-4 w-4" />
              Débloquer tout le Club
            </button>
          </Button>
        </div>
      </div>
    </div>
  )
}

