// Le Club IA — Edge Function "maketou-webhook"
//
// Reçoit les notifications de panier Maketou (`completed`,
// `payment_failed`) et active l'abonnement, même si le client a fermé la
// page de paiement avant de revenir sur le site.
//
// Doc : https://docs-api.maketou.com/guides/webhooks
//
// Sécurité : on ne fait PAS confiance au contenu reçu. On n'en garde que
// l'identifiant du panier, puis on relit ce panier chez Maketou avec notre
// clé API : c'est cette réponse qui décide de l'activation. Une requête
// forgée ne peut donc rien activer qui n'ait pas été réellement payé.
//
// Appelée par Maketou sans JWT Supabase : à déployer avec
//   supabase functions deploy maketou-webhook --no-verify-jwt
//
// Variable d'env requise : MAKETOU_API_KEY

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
import { applyCart, fetchCart } from '../_shared/maketou.ts'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

serve(async (req: Request) => {
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)

  const apiKey = Deno.env.get('MAKETOU_API_KEY')
  if (!apiKey) {
    console.error('[maketou-webhook] MAKETOU_API_KEY manquante')
    // 5xx : Maketou réessaiera (2 fois).
    return reply({ error: 'unavailable' }, 503)
  }

  let cartId: unknown
  try {
    cartId = ((await req.json()) as { id?: unknown })?.id
  } catch {
    return reply({ error: 'invalid json' }, 400)
  }
  if (typeof cartId !== 'string' || !UUID.test(cartId)) {
    return reply({ error: 'invalid cart id' }, 400)
  }

  const res = await fetchCart(apiKey, cartId)
  if (!res.ok) {
    // Panier inconnu : rien à faire, on acquitte. Sinon 5xx pour un nouvel essai.
    return res.status === 404 ? reply({ ok: true, ignored: 'not_found' }) : reply({ error: res.message }, 502)
  }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  const result = await applyCart(admin, res.cart)
  if (result.status === 'error') {
    console.error(`[maketou-webhook] cart ${cartId}: ${result.message}`)
    return reply({ error: result.message }, 500)
  }
  console.log(`[maketou-webhook] cart ${cartId} → ${result.status}`)
  return reply({ ok: true, status: result.status })
})
