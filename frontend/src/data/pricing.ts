// ─────────────────────────────────────────────────────────────────────
// Prix affichés sur la landing.
//
// SEUL endroit à modifier pour changer les prix : la landing, l'encadré
// prix et les boutons « Commencer » lisent tous ce fichier.
//
// ⚠️ Ces montants sont uniquement AFFICHÉS. Le montant réellement encaissé
// est celui de l'offre configurée côté paiement (Chariow / Supabase).
// Garder les deux alignés avant la mise en ligne.
// ─────────────────────────────────────────────────────────────────────

/** Parité fixe du franc CFA : 1 € = 655,957 FCFA. */
export const EUR_TO_FCFA = 655.957

export const PRICING = {
  /** Prix d'entrée affiché : « à partir de 25 € ». */
  fromPrice: 25,
  currency: '€',
  /** Le prix d'entrée est mensuel. */
  fromPriceNote: 'par mois',
  /** Moyens de paiement Mobile Money affichés sous les boutons. */
  mobileMoney: ['Orange Money', 'Wave', 'MTN', 'Moov'] as const,
} as const

/** 25 → « 25 € » */
export function formatEur(amount: number): string {
  return `${amount.toLocaleString('fr-FR')}\u00A0€`
}

/** Équivalent FCFA arrondi à la centaine : 25 € → « 16 400 FCFA ». */
export function eurToFcfaLabel(amount: number): string {
  const fcfa = Math.round((amount * EUR_TO_FCFA) / 100) * 100
  return `${fcfa.toLocaleString('fr-FR').replace(/\s/g, '\u202F')}\u00A0FCFA`
}

/** Libellé court pour les boutons : « à partir de 25 €/mois ». */
export const FROM_PRICE_LABEL = `à partir de ${formatEur(PRICING.fromPrice)}/mois`
