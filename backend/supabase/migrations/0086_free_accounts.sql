-- =====================================================================
-- Le Club IA — Migration 0086 : comptes gratuits et catalogue verrouillé
--
-- 1. formations.is_free : formation ouverte à tout compte connecté.
-- 2. can_open_formation(uid, formation_id) : règle d'accès unique.
-- 3. SÉCURITÉ : l'inscription à une formation (formation_enrollments)
--    donne accès aux vidéos depuis la migration 0083. Jusqu'ici n'importe
--    quel compte pouvait s'y inscrire lui-même par l'API, donc ouvrir
--    toutes les formations sans payer. L'inscription directe est désormais
--    limitée aux formations que le compte peut déjà ouvrir. Les invitations
--    passent toujours par claim_formation_invite (security definer).
-- 4. Formations gratuites lisibles (fiche + chapitres) par tout compte.
-- 5. get_formation_outline(slug) : plan d'une formation (titres, durées)
--    SANS vidéo ni ressources, pour l'aperçu verrouillé.
-- 6. get_formations_with_progress() renvoie aussi is_free.
--
-- Idempotente.
-- =====================================================================

-- 1. Colonne is_free ------------------------------------------------------
alter table public.formations
  add column if not exists is_free boolean not null default false;

comment on column public.formations.is_free is
  'Formation ouverte à tout compte connecté, même sans abonnement.';

-- 2. Règle d'accès ----------------------------------------------------------
-- Vrai si le compte peut ouvrir la formation par son statut (gratuit,
-- abonnement, admin), hors invitation. Mêmes règles que la RLS existante :
-- Plan 1 mois → pas de formation premium ; Challenge → formations autorisées.
create or replace function public.can_open_formation(uid uuid, fid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_admin(uid) or exists (
    select 1 from public.formations f
    where f.id = fid
      and f.is_published
      and (
        f.is_free
        or (
          public.is_active_member(uid)
          and (not f.is_premium or not public.is_trial_user(uid))
          and (not public.is_challenge_user(uid) or f.is_challenge_allowed)
        )
      )
  );
$$;

revoke all on function public.can_open_formation(uuid, uuid) from public;
grant execute on function public.can_open_formation(uuid, uuid) to authenticated;

-- 3. Inscription directe : seulement à une formation déjà ouverte ------------
drop policy if exists "insert_enrollments_policy" on public.formation_enrollments;
create policy "insert_enrollments_policy" on public.formation_enrollments
  as permissive for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and public.can_open_formation((select auth.uid()), formation_id)
  );

-- 4. Formations gratuites lisibles par tout compte connecté ------------------
drop policy if exists "formations_select_free" on public.formations;
create policy "formations_select_free" on public.formations
  as permissive for select to authenticated
  using (is_published and is_free);

drop policy if exists "chapters_select_free" on public.formation_chapters;
create policy "chapters_select_free" on public.formation_chapters
  as permissive for select to authenticated
  using (
    exists (
      select 1 from public.formations f
      where f.id = formation_chapters.formation_id and f.is_published and f.is_free
    )
  );

-- 5. Plan d'une formation (aperçu verrouillé) --------------------------------
create or replace function public.get_formation_outline(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'formation', jsonb_build_object(
      'id', f.id,
      'slug', f.slug,
      'title', f.title,
      'description', f.description,
      'category', f.category,
      'cover_image_url', f.cover_image_url,
      'level', f.level,
      'duration_minutes', f.duration_minutes,
      'is_premium', f.is_premium,
      'is_free', f.is_free,
      'is_challenge_allowed', f.is_challenge_allowed,
      'base_participants_count', f.base_participants_count
    ),
    'chapters', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'order_index', c.order_index,
        'title', c.title,
        'duration_minutes', c.duration_minutes
      ) order by c.order_index)
      from public.formation_chapters c
      where c.formation_id = f.id
    ), '[]'::jsonb)
  )
  from public.formations f
  where f.is_published
    and (f.slug = p_slug or f.id::text = p_slug)
  limit 1;
$$;

revoke all on function public.get_formation_outline(text) from public;
grant execute on function public.get_formation_outline(text) to authenticated;

-- 6. Catalogue : ajoute is_free ----------------------------------------------
drop function if exists public.get_formations_with_progress();
create function public.get_formations_with_progress()
returns table (
  id                 uuid,
  slug               text,
  title              text,
  description        text,
  category           text,
  cover_image_url    text,
  level              public.formation_level,
  duration_minutes   integer,
  is_published       boolean,
  is_premium         boolean,
  created_at         timestamptz,
  updated_at         timestamptz,
  total_chapters     integer,
  completed_chapters integer,
  progress_percent   integer,
  has_started        boolean,
  is_enrolled        boolean,
  participants_count integer,
  is_challenge_allowed boolean,
  invite_token       text,
  is_free            boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    f.id,
    f.slug,
    f.title,
    f.description,
    f.category,
    f.cover_image_url,
    f.level,
    f.duration_minutes,
    f.is_published,
    f.is_premium,
    f.created_at,
    f.updated_at,
    coalesce(c.total, 0)::integer       as total_chapters,
    coalesce(p.completed, 0)::integer   as completed_chapters,
    case
      when coalesce(c.total, 0) = 0 then 0
      else round(coalesce(p.sum_progress, 0)::numeric / c.total::numeric)::integer
    end                                 as progress_percent,
    coalesce(p.has_started, false)      as has_started,
    coalesce(e.is_enrolled, false)      as is_enrolled,
    (f.base_participants_count + coalesce(ec.enroll_count, 0))::integer as participants_count,
    coalesce(f.is_challenge_allowed, false) as is_challenge_allowed,
    case
      when public.is_admin(auth.uid()) then f.invite_token
      else null
    end                                 as invite_token,
    f.is_free
  from public.formations f
  left join (
    select formation_id, count(*) as total
    from public.formation_chapters
    group by formation_id
  ) c on c.formation_id = f.id
  left join (
    select
      formation_id,
      sum(progress_percent)                    as sum_progress,
      count(*) filter (where completed = true) as completed,
      bool_or(progress_percent > 0)            as has_started
    from public.user_formation_progress
    where user_id = auth.uid()
    group by formation_id
  ) p on p.formation_id = f.id
  left join (
    select formation_id, true as is_enrolled
    from public.formation_enrollments
    where user_id = auth.uid()
  ) e on e.formation_id = f.id
  left join (
    select formation_id, count(*) as enroll_count
    from public.formation_enrollments
    group by formation_id
  ) ec on ec.formation_id = f.id
  where f.is_published = true
     or public.is_admin(auth.uid())
  order by f.created_at desc;
$$;

grant execute on function public.get_formations_with_progress() to authenticated;
