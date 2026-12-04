-- =====================================================================
-- Le Club IA — Migration 0087 : questionnaire d'inscription
--
-- 1. Rattrape la migration 0078 (WhatsApp et pays), jamais appliquée en
--    prod : l'onboarding perdait ces deux champs sans le dire.
-- 2. Ajoute les réponses du questionnaire d'inscription, lues plus tard
--    par le back-office pour analyser les besoins :
--      ai_level      → où en est la personne avec l'IA
--      learning_goal → ce qu'elle veut apprendre / obtenir
--      heard_from    → comment elle a connu le Club
-- 3. Aucun cours sans paiement : plus aucune formation gratuite.
--
-- Idempotente.
-- =====================================================================

alter table public.profiles
  add column if not exists whatsapp_number text,
  add column if not exists country text,
  add column if not exists ai_level text,
  add column if not exists learning_goal text,
  add column if not exists heard_from text;

-- Longueurs bornées (texte libre possible pour « Autre »).
alter table public.profiles drop constraint if exists profiles_questionnaire_len;
alter table public.profiles add constraint profiles_questionnaire_len check (
  coalesce(length(ai_level), 0) <= 60
  and coalesce(length(learning_goal), 0) <= 120
  and coalesce(length(heard_from), 0) <= 120
  and coalesce(length(whatsapp_number), 0) <= 30
  and coalesce(length(country), 0) <= 60
);

comment on column public.profiles.ai_level is 'Questionnaire : niveau déclaré en IA.';
comment on column public.profiles.learning_goal is 'Questionnaire : objectif principal.';
comment on column public.profiles.heard_from is 'Questionnaire : comment la personne a connu le Club.';

-- Aucun accès aux cours sans paiement.
update public.formations set is_free = false where is_free;
