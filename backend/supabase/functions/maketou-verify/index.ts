// Le Club IA — Edge Function "maketou-verify"
//
// Vérifie le statut d'un panier Maketou et active la subscription
// si le paiement est complété. Appelée par le frontend au retour
// `?payment=success` (PaymentSuccessHandler).
//
// Doc Maketou : https://api.maketou.net
//   GET /api/v1/stores/cart/{cartId}
//   Auth : Bearer {MAKETOU_API_KEY}
//   Réponse 200 : { id, status, paymentId, customerInfo, meta, ... }
//   Statuts : waiting_payment | completed | abandoned | payment_failed
//
// Variables d'env requises :
//   MAKETOU_API_KEY
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY (auto)

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { getCorsHeaders, handleCorsPreflight } from '../_shared/cors.ts'
import { applyCart, fetchCart } from '../_shared/maketou.ts'

interface VerifyBody {
  userId?: string
  cartId?: string | null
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

  const apiKey = Deno.env.get('MAKETOU_API_KEY')
  if (!apiKey) {
    console.error('[maketou-verify] MAKETOU_API_KEY manquante')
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
    // body vide accepté → on retrouvera le cartId en DB
  }

  if (body.userId && body.userId !== user.id) {
    return json({ error: 'Utilisateur non autorisé.' }, 403)
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  })

  // -------- 3. Récupère le cartId à vérifier ----------------------------
  let cartId = body.cartId || null

  if (!cartId) {
    // Pas de cartId explicite → on prend la dernière sub incomplete
    // de l'user avec un maketou_cart_id non null.
    const { data: pending, error: pendingErr } = await adminClient
      .from('subscriptions')
      .select('id, maketou_cart_id, plan_id')
      .eq('user_id', user.id)
      .eq('status', 'incomplete')
      .not('maketou_cart_id', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (pendingErr) {
      console.error('[maketou-verify] lookup pending sub KO', pendingErr)
    }
    if (!pending?.maketou_cart_id) {
      return json({ status: 'unknown', message: 'Aucun paiement en attente trouvé.' })
    }
    cartId = pending.maketou_cart_id
  }

  // -------- 4. Lit le panier chez Maketou -------------------------------
  const res = await fetchCart(apiKey, cartId!)
  if (!res.ok) {
    if (res.status === 404) return json({ status: 'unknown', message: res.message })
    if (res.status === 429) return json({ status: 'pending', cartId })
    return json({ error: res.message }, res.status)
  }
  const cart = res.cart

  // -------- 5. Sécurité : le panier doit appartenir à l'utilisateur -----
  // Empêche un user A de "réclamer" le panier d'un user B.
  const metaUserId = cart.meta && typeof cart.meta === 'object' ? cart.meta.userId : null
  if (!metaUserId || metaUserId !== user.id) {
    console.warn(`[maketou-verify] cart ${cartId} meta.userId=${metaUserId} ≠ user=${user.id}`)
    return json({ error: 'Panier non rattaché à ton compte.' }, 403)
  }

  // -------- 6. Active (idempotent) selon le statut ----------------------
  const result = await applyCart(adminClient, cart)
  if (result.status === 'error') return json({ error: result.message }, 500)
  return json({ ...result, cartId })
})


