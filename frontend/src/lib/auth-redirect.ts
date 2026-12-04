import type { Profile, Subscription } from './database.types'
import { isMaketouPlan } from './maketou'

/**
 * Aiguillage post-authentification.
 *
 * Principe : le paiement (Maketou) vient AVANT l'onboarding. Juste après
 * le paiement, la page /paiement envoie le nouveau membre sur /onboarding,
 * qui lui explique comment tout fonctionne.
 *
 * Règles :
 *   1. Membre actif (ou admin)
 *      a. onboarding pas fini → /onboarding
 *      b. onboarding fini     → /app/communaute
 *   2. Invité avec accès à une formation → onboarding puis /app/formations
 *   3. Non-membre
 *      a. formule déjà choisie (desired_plan_id) → /checkout
 *      b. sinon                                   → /abonnement (choix 1 mois / 3 mois)
 *
 * Retourne `null` uniquement si le profile n'est pas encore chargé
 * (cas anormal — le caller renvoie l'utilisateur sur la landing).
 */
export function nextRouteAfterAuth(
  profile: Profile | null,
  subscription: Subscription | null,
  hasFormationAccess = false,
): string | null {
  if (!profile) return null

  const isAdmin = profile.role === 'admin'
  const isActive =
    (subscription?.status === 'active' || subscription?.status === 'trialing') &&
    (!subscription?.current_period_end ||
      new Date(subscription.current_period_end) > new Date())

  // 1. Membre actif / admin
  if (isActive || isAdmin) {
    return profile.onboarding_completed ? '/app/communaute' : '/onboarding'
  }

  // 2. Invité avec accès spécifique à une ou plusieurs formations
  if (hasFormationAccess) {
    return profile.onboarding_completed ? '/app/formations' : '/onboarding'
  }

  // 3. Non-membre : choix de la formule puis paiement
  return isMaketouPlan(profile.desired_plan_id) ? '/checkout' : '/abonnement'
}
