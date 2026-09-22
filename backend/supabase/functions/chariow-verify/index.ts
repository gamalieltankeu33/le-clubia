// Le Club IA — Edge Function "chariow-verify"
//
// Vérifie le statut d'une transaction Chariow et active la subscription
// si le paiement est complété. Appelée par le frontend au retour
// `?payment=success` (PaymentSuccessHandler).
//
// Doc Chariow : https://chariow.dev
//   GET https://api.chariow.com/v1/sales/{transactionId}
//   Auth : Bearer {CHARIOW_API_KEY}
//   Réponse 200 : { message: "success", data: { id, status, payment: { status, transaction_id }, custom_metadata, ... } }
//   Statuts de vente : pending | completed | failed | abandoned | settled
//
// Variables d'env requises :
//   CHARIOW_API_KEY
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY (auto)

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { getCorsHeaders, handleCorsPreflight } from '../_shared/cors.ts'

const CHARIOW_BASE_URL = 'https://api.chariow.com/v1'

interface VerifyBody {
  userId?: string
  cartId?: string | null // On garde cartId dans le JSON pour correspondre à l'appel front
}

interface ChariowSale {
  id: string
  status: 'pending' | 'completed' | 'failed' | 'abandoned' | 'settled'
  custom_metadata?: Record<string, unknown>
}

interface ChariowVerifyResponse {
  message: string
  data: ChariowSale
}

serve(async (req: Request) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const cors = getCorsHeaders(req)
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const apiKey = Deno.env.get('CHARIOW_API_KEY')
  if (!apiKey) {
    console.error('[chariow-verify] CHARIOW_API_KEY manquante')
    return json({ error: 'Service indisponible.' }, 503)
  }

  // -------- 1. Auth user ------------------------------------------------
  const authHeader = req.headers.get('Authorization') || ''
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return json({ error: 'Authentification requise.' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })
  const { data: userData, error: userError } = await userClient.auth.getUser()
  if (userError || !userData.user) {
    return json({ error: 'Session invalide.' }, 401)
  }
  const user = userData.user

  // -------- 2. Parse body ------------------------------------------------
  let body: VerifyBody = {}
  try {
    body = await req.json()
  } catch {
    // body vide accepté → on retrouvera le transaction_id en DB
  }

  if (body.userId && body.userId !== user.id) {
    return json({ error: 'Utilisateur non autorisé.' }, 403)
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  })

  // -------- 3. Récupère la transaction à vérifier -----------------------
  let transactionId = body.cartId || null
  let pendingSubId: string | null = null

  if (!transactionId) {
    // Pas de transactionId explicite → on prend la dernière sub incomplete
    // de l'user avec un chariow_transaction_id non null.
    const { data: pending, error: pendingErr } = await adminClient
      .from('subscriptions')
      .select('id, chariow_transaction_id, plan_id')
      .eq('user_id', user.id)
      .eq('status', 'incomplete')
      .not('chariow_transaction_id', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (pendingErr) {
      console.error('[chariow-verify] lookup pending sub KO', pendingErr)
    }
    if (!pending?.chariow_transaction_id) {
      return json({ status: 'unknown', message: 'Aucun paiement en attente trouvé.' })
    }
    transactionId = pending.chariow_transaction_id
    pendingSubId = pending.id
  }

  // -------- 4. GET sale status sur Chariow ------------------------------
  let chariowResp: Response
  try {
    chariowResp = await fetch(`${CHARIOW_BASE_URL}/sales/${transactionId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    })
  } catch (e) {
    console.error('[chariow-verify] fetch Chariow KO', e)
    return json({ error: 'Service de paiement injoignable.' }, 502)
  }

  if (chariowResp.status === 404) {
    return json({ status: 'unknown', message: 'Transaction introuvable.' })
  }
  if (!chariowResp.ok) {
    const text = await chariowResp.text()
    console.error(`[chariow-verify] Chariow status=${chariowResp.status} body=${text}`)
    return json({ error: 'Erreur lors de la vérification.' }, 502)
  }

  let verifyRes: ChariowVerifyResponse
  try {
    verifyRes = (await chariowResp.json()) as ChariowVerifyResponse
  } catch (e) {
    console.error('[chariow-verify] réponse Chariow non-JSON', e)
    return json({ error: 'Réponse paiement invalide.' }, 502)
  }

  const sale = verifyRes.data
  if (!sale || !sale.status) {
    console.error('[chariow-verify] réponse Chariow vide ou incomplète', verifyRes)
    return json({ error: 'Réponse paiement incomplète.' }, 502)
  }

  // -------- 5. Sécurité : custom_metadata.userId doit matcher -----------
  const metaUserId = sale.custom_metadata && typeof sale.custom_metadata === 'object' 
    ? (sale.custom_metadata as any).userId 
    : null

  if (!metaUserId || metaUserId !== user.id) {
    console.warn(
      `[chariow-verify] sale ${transactionId} custom_metadata.userId=${metaUserId} ne matche pas user=${user.id}`,
    )
    return json({ error: 'Panier non rattaché à ton compte.' }, 403)
  }

  const metaPlanId = sale.custom_metadata ? (sale.custom_metadata as any).planId : undefined

  // -------- 6. Branchement selon status ---------------------------------
  if (sale.status === 'completed' || sale.status === 'settled') {
    // Récupère la durée + prix + display_name du plan
    const planId = metaPlanId || 'semestrial'
    const { data: plan } = await adminClient
      .from('pricing_plans')
      .select('display_name, price_xof, duration_months')
      .eq('id', planId)
      .maybeSingle()

    const durationMonths =
      plan?.duration_months ??
      (planId === 'trial' ? 1 : planId === 'trimestrial' ? 3 : planId === 'semestrial' ? 6 : 12)

    const periodStart = new Date()
    const periodEnd = new Date(periodStart)
    periodEnd.setMonth(periodEnd.getMonth() + durationMonths)

    // Si on a une sub `incomplete` correspondante → on la passe `active`.
    if (!pendingSubId) {
      const { data: matched } = await adminClient
        .from('subscriptions')
        .select('id')
        .eq('chariow_transaction_id', transactionId)
        .eq('user_id', user.id)
        .maybeSingle()
      pendingSubId = matched?.id ?? null
    }

    if (pendingSubId) {
      const { error: updErr } = await adminClient
        .from('subscriptions')
        .update({
          status: 'active',
          plan_id: planId,
          current_period_start: periodStart.toISOString(),
          current_period_end: periodEnd.toISOString(),
        })
        .eq('id', pendingSubId)
      if (updErr) {
        console.error('[chariow-verify] update subscription KO', updErr)
        return json({ error: "Impossible d'activer ton abonnement." }, 500)
      }
    } else {
      // Aucune sub pré-créée trouvée → on en crée une directement
      const { error: insErr } = await adminClient.from('subscriptions').insert({
        user_id: user.id,
        plan: 'member',
        plan_id: planId,
        status: 'active',
        chariow_transaction_id: transactionId,
        current_period_start: periodStart.toISOString(),
        current_period_end: periodEnd.toISOString(),
      })
      if (insErr) {
        console.error('[chariow-verify] insert subscription KO', insErr)
        return json({ error: "Impossible d'activer ton abonnement." }, 500)
      }
    }

    // -------- 7. Email de bienvenue (envoi DIRECT Resend) ---------------
    // (Désactivé - API Resend supprimée)

    return json({ status: 'activated', cartId: transactionId, planId })
  }

  if (sale.status === 'pending') {
    return json({ status: 'pending', cartId: transactionId })
  }

  // failed / abandoned
  if (!pendingSubId) {
    const { data: matched } = await adminClient
      .from('subscriptions')
      .select('id')
      .eq('chariow_transaction_id', transactionId)
      .eq('user_id', user.id)
      .maybeSingle()
    pendingSubId = matched?.id ?? null
  }

  if (pendingSubId) {
    await adminClient
      .from('subscriptions')
      .update({ status: 'unpaid' })
      .eq('id', pendingSubId)
  }
  return json({ status: 'failed', cartId: transactionId, chariowStatus: sale.status })
})


