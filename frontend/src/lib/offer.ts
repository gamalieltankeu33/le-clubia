import type { MaketouPlanId } from './maketou'

/**
 * Offre de bienvenue affichée aux comptes gratuits (bandeau du haut + pop-up).
 *
 * IMPORTANT : le prix réduit affiché doit être celui réellement payé sur
 * Maketou. Avant d'activer ou de prolonger l'offre, régler le même prix
 * (ou le code promo) sur le produit Maketou correspondant.
 */
export const WELCOME_OFFER = {
  /** Réduction en pourcentage, appliquée au premier mois seulement. */
  percent: 20,
  /** Formule concernée par la réduction. */
  planId: 'trial' as MaketouPlanId,
  /** Fin réelle de l'offre (heure de Paris). Après cette date, plus de prix barré ni de compteur. */
  endsAt: '2026-12-12T23:59:59+01:00',
}

/** L'offre est-elle encore valable à cet instant ? */
export function isOfferActive(now = Date.now()): boolean {
  return now < new Date(WELCOME_OFFER.endsAt).getTime()
}

/** Prix réduit, arrondi au centime. */
export function discountedPrice(price: number): number {
  return Math.round(price * (100 - WELCOME_OFFER.percent)) / 100
}

/** « 24 € », « 24,50 € ». */
export function formatEuro(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0
  return `${amount.toLocaleString('fr-FR', { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 })} €`
}
