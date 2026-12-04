import { supabase } from './supabase'

/** Formules vendues via Maketou (voir backend/supabase/functions/_shared/maketou.ts). */
export type MaketouPlanId = 'trial' | 'trimestrial'

export const MAKETOU_PLAN_IDS: readonly MaketouPlanId[] = ['trial', 'trimestrial']

export const MAKETOU_PLAN_LABELS: Record<MaketouPlanId, string> = {
  trial: 'Plan 1 mois',
  trimestrial: 'Plan 3 mois',
}

export function isMaketouPlan(v: unknown): v is MaketouPlanId {
  return v === 'trial' || v === 'trimestrial'
}

/** Page où Maketou renvoie le client après paiement (il y ajoute le cartId). */
export const PAYMENT_RETURN_PATH = '/paiement'

interface CheckoutParams {
  planId: MaketouPlanId
  email: string
  firstName?: string
  lastName?: string
}

/** Crée le panier côté serveur (la clé API ne quitte jamais le backend) et renvoie l'URL de paiement. */
export async function createMaketouCheckout(params: CheckoutParams): Promise<{ id: string; url: string }> {
  const { data, error } = await supabase.functions.invoke('maketou-checkout', {
    body: { ...params, redirectURL: `${window.location.origin}${PAYMENT_RETURN_PATH}` },
  })
  if (error) throw new Error(await readError(error, "Impossible d'initier le paiement."))
  if (data?.error) throw new Error(data.error)
  return data as { id: string; url: string }
}

export type VerifyStatus = 'activated' | 'pending' | 'failed' | 'unknown'

/** Vérifie le panier chez Maketou et active l'accès si le paiement est confirmé. */
export async function verifyMaketouPayment(cartId: string | null): Promise<VerifyStatus> {
  const { data, error } = await supabase.functions.invoke('maketou-verify', { body: { cartId } })
  if (error) throw new Error(await readError(error, 'Erreur lors de la vérification du paiement.'))
  const s = data?.status
  return s === 'activated' || s === 'pending' || s === 'failed' ? s : 'unknown'
}

// Les fonctions renvoient { error: "message lisible" } : on le remonte tel quel.
async function readError(error: unknown, fallback: string): Promise<string> {
  try {
    const ctx = (error as { context?: Response }).context
    const body = ctx ? await ctx.json() : null
    if (body?.error) return String(body.error)
  } catch {
    /* corps illisible */
  }
  return fallback
}
