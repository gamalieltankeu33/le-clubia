// Le Club IA — logique Maketou partagée (checkout, verify, webhook).
//
// Doc : https://docs-api.maketou.com
//   GET /api/v1/stores/cart/{cartId} → { id, status, meta, ... }
//   Statuts : waiting_payment | completed | abandoned | payment_failed
//   On n'active l'accès QUE sur `completed`, et une seule fois par panier.

// deno-lint-ignore-file no-explicit-any
import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

export const MAKETOU_BASE_URL = 'https://api.maketou.net'

/** Formules vendues via Maketou, et l'identifiant public du produit associé. */
export type MaketouPlanId = 'trial' | 'trimestrial'

export const MAKETOU_PRODUCTS: Record<MaketouPlanId, string> = {
  // Plan 1 mois
  trial: '4469613f-2713-4e1b-82c1-b3e1ad74fd16',
  // Plan 3 mois
  trimestrial: 'e10c647c-68d7-4912-9095-f7f202686abc',
}

export const PLAN_MONTHS: Record<MaketouPlanId, number> = { trial: 1, trimestrial: 3 }

export function isMaketouPlan(v: unknown): v is MaketouPlanId {
  return v === 'trial' || v === 'trimestrial'
}

export interface MaketouCart {
  id: string
  status: 'waiting_payment' | 'completed' | 'abandoned' | 'payment_failed'
  paymentId?: string
  meta?: Record<string, unknown> | null
}

export type FetchCartResult =
  | { ok: true; cart: MaketouCart }
  | { ok: false; status: number; message: string }

/** Lit un panier chez Maketou (source de vérité du paiement). */
export async function fetchCart(apiKey: string, cartId: string): Promise<FetchCartResult> {
  let resp: Response
  try {
    resp = await fetch(`${MAKETOU_BASE_URL}/api/v1/stores/cart/${encodeURIComponent(cartId)}`, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
    })
  } catch (e) {
    console.error('[maketou] fetch cart KO', e)
    return { ok: false, status: 502, message: 'Service de paiement injoignable.' }
  }
  if (resp.status === 404) return { ok: false, status: 404, message: 'Panier introuvable.' }
  if (resp.status === 429) {
    return { ok: false, status: 429, message: 'Trop de vérifications, réessaie dans un instant.' }
  }
  if (!resp.ok) {
    console.error(`[maketou] cart status=${resp.status} body=${await resp.text()}`)
    return { ok: false, status: 502, message: 'Erreur lors de la vérification.' }
  }
  try {
    return { ok: true, cart: (await resp.json()) as MaketouCart }
  } catch {
    return { ok: false, status: 502, message: 'Réponse paiement invalide.' }
  }
}

export type ApplyResult =
  | { status: 'activated'; planId: string }
  | { status: 'pending' }
  | { status: 'failed'; maketouStatus: string }
  | { status: 'error'; message: string }

/**
 * Répercute le statut d'un panier sur l'abonnement de son propriétaire
 * (`meta.userId`, posé par maketou-checkout). Idempotent : un panier déjà
 * activé n'est jamais ré-activé (les dates ne bougent pas), même si le
 * webhook et la page de retour arrivent en même temps.
 */
export async function applyCart(admin: SupabaseClient, cart: MaketouCart): Promise<ApplyResult> {
  const meta = (cart.meta ?? {}) as Record<string, unknown>
  const userId = typeof meta.userId === 'string' ? meta.userId : null
  if (!userId) return { status: 'error', message: 'Panier sans utilisateur.' }

  const planId = isMaketouPlan(meta.planId) ? meta.planId : 'trial'

  const { data: sub } = await admin
    .from('subscriptions')
    .select('id, status')
    .eq('maketou_cart_id', cart.id)
    .eq('user_id', userId)
    .maybeSingle()

  if (cart.status === 'completed') {
    if (sub?.status === 'active') return { status: 'activated', planId }

    const { data: plan } = await admin
      .from('pricing_plans')
      .select('duration_months')
      .eq('id', planId)
      .maybeSingle()
    const months = plan?.duration_months ?? PLAN_MONTHS[planId]

    const start = new Date()
    const end = new Date(start)
    end.setMonth(end.getMonth() + months)

    const values = {
      status: 'active',
      plan_id: planId,
      current_period_start: start.toISOString(),
      current_period_end: end.toISOString(),
    }

    // `.neq('status','active')` : si deux appels arrivent ensemble, un seul
    // fait la mise à jour ; l'autre ne touche à rien.
    const { error } = sub?.id
      ? await admin.from('subscriptions').update(values).eq('id', sub.id).neq('status', 'active')
      : await admin
          .from('subscriptions')
          .insert({ ...values, user_id: userId, plan: 'member', maketou_cart_id: cart.id })

    if (error) {
      console.error('[maketou] activation KO', error)
      return { status: 'error', message: "Impossible d'activer ton abonnement." }
    }
    return { status: 'activated', planId }
  }

  if (cart.status === 'waiting_payment') return { status: 'pending' }

  // payment_failed / abandoned. Un `payment_failed` peut encore passer en
  // `completed` plus tard : la ligne reste rattachée au panier.
  if (sub?.id && sub.status !== 'active') {
    await admin.from('subscriptions').update({ status: 'unpaid' }).eq('id', sub.id)
  }
  return { status: 'failed', maketouStatus: cart.status }
}
