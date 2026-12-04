-- =====================================================================
-- Le Club IA — Migration 0085 : formules vendues via Maketou
--
-- Le paiement passe par Maketou avec deux formules :
--   'trial'       → Plan 1 mois  (produit Maketou 4469613f-…)
--   'trimestrial' → Plan 3 mois  (produit Maketou e10c647c-…)
--
-- maketou-checkout refuse un plan dont is_active = false : on active les
-- deux. Les autres plans ne sont pas modifiés (les abonnés existants
-- gardent leur plan ; /abonnement n'affiche plus que ces deux formules).
--
-- Idempotente.
-- =====================================================================

update public.pricing_plans
set is_active = true, duration_months = 1
where id = 'trial';

update public.pricing_plans
set is_active = true, duration_months = 3
where id = 'trimestrial';

