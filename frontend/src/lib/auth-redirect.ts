import type { Profile, Subscription } from './database.types'
import { isMaketouPlan } from './maketou'

/**
 * Aiguillage post-authentification.
 *
 * Tout compte connecté peut entrer dans l'espace membre : un compte gratuit
 * voit le catalogue complet (verrouillé) et ouvre les formations gratuites.
 *
 * Règles :
 *   1. Membre actif (ou admin)
 *      a. onboarding pas fini → /onboarding
 *      b. onboarding fini     → /app/dashboard
 *   2. Compte gratuit (ou invité sur une formation)
 *      a. formule choisie sur la landing et onboarding pas fait → /checkout
 *         (il voulait payer : on le laisse finir ; /paiement le renvoie
 *         ensuite sur l'onboarding)
 *      b. onboarding pas fini → /onboarding
 *      c. sinon               → /app/dashboard (accueil de présentation)
 *
 * Retourne `null` uniquement si le profile n'est pas encore chargé
 * (cas anormal — le caller renvoie l'utilisateur sur la landing).
 */
export function nextRouteAfterAuth(
  profile: Profile | null,
  subscription: Subscription | null,
  _hasFormationAccess = false,
): string | null {
  if (!profile) return null

  const isAdmin = profile.role === 'admin'
  const isActive =
    (subscription?.status === 'active' || subscription?.status === 'trialing') &&
    (!subscription?.current_period_end ||
      new Date(subscription.current_period_end) > new Date())

  // 1. Membre actif / admin
  if (isActive || isAdmin) {
    return profile.onboarding_completed ? '/app/dashboard' : '/onboarding'
  }

  // 2. Compte gratuit
  if (!profile.onboarding_completed) {
    return isMaketouPlan(profile.desired_plan_id) ? '/checkout' : '/onboarding'
  }
  return '/app/dashboard'
}
