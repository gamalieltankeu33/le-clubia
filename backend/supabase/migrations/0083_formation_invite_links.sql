-- =====================================================================
-- Le Club IA — Migration 0083 : Liens d'invitation par formation
--
-- Objectifs :
--   1. Ajouter la colonne `invite_token` sur public.formations pour permettre
--      au fondateur / administrateur de copier un lien d'accès unique par formation.
--   2. Permettre à un invité qui reçoit ce lien de créer un compte et d'avoir
--      accès UNIQUEMENT à cette formation (sans abonnement global au Club).
--   3. RPC get_formation_by_invite_token(token) pour prévisualiser la formation.
--   4. RPC claim_formation_invite(token, first_name) pour s'inscrire / activer
--      l'accès et compléter automatiquement l'onboarding pour aller direct au cours.
--   5. RPC regenerate_formation_invite_token(formation_id) réservée à l'admin.
--   6. Mettre à jour les politiques RLS sur formations, formation_chapters
--      et user_formation_progress pour les membres inscrits via lien invité.
--   7. Mettre à jour get_formations_with_progress() pour renvoyer invite_token
--      uniquement aux administrateurs.
-- =====================================================================

-- 1. Ajout de la colonne invite_token sur formations
alter table public.formations
  add column if not exists invite_token text unique default encode(gen_random_bytes(16), 'hex');

-- Initialisation des tokens pour les formations existantes qui n'en ont pas
update public.formations
  set invite_token = encode(gen_random_bytes(16), 'hex')
  where invite_token is null;

alter table public.formations
  alter column invite_token set not null;

create index if not exists idx_formations_invite_token on public.formations(invite_token);

comment on column public.formations.invite_token is
  'Jeton unique d''invitation permettant au fondateur de donner accès à cette formation spécifique.';

-- 2. Mise à jour de la politique SELECT sur public.formations
-- Un utilisateur inscrit via formation_enrollments doit pouvoir lire sa formation même sans abonnement actif.
drop policy if exists "formations select members" on public.formations;
drop policy if exists "formations select published members" on public.formations;
drop policy if exists "formations_select_access" on public.formations;

create policy "formations_select_access" on public.formations
  as permissive for select to public
  using (
    is_admin((select auth.uid()))
    or (
      is_published and (
        is_active_member((select auth.uid()))
        or exists (
          select 1 from public.formation_enrollments fe
          where fe.user_id = (select auth.uid()) and fe.formation_id = formations.id
        )
      )
    )
  );

-- 3. Mise à jour de la politique SELECT sur public.formation_chapters
-- Un invité inscrit à la formation doit pouvoir lire les chapitres de celle-ci.
drop policy if exists "chapters select members" on public.formation_chapters;
drop policy if exists "chapters_select_access" on public.formation_chapters;

create policy "chapters_select_access" on public.formation_chapters
  as permissive for select to public
  using (
    public.is_admin((select auth.uid())) or (
      -- Membre expressément inscrit à cette formation (accès invité / offert)
      exists (
        select 1 from public.formation_enrollments fe
        where fe.user_id = (select auth.uid()) and fe.formation_id = formation_chapters.formation_id
      )
      or (
        public.is_active_member((select auth.uid()))
        and exists (
          select 1 from public.formations f
          where f.id = formation_id
            and f.is_published
            and (
              not f.is_premium
              or not public.is_trial_user((select auth.uid()))
            )
            and (
              not public.is_challenge_user((select auth.uid()))
              or f.is_challenge_allowed
            )
        )
      )
    )
  );

-- 4. Mise à jour de la politique INSERT/UPDATE sur public.user_formation_progress
-- Un membre invité doit pouvoir enregistrer sa progression sur sa formation.
drop policy if exists "progress insert self" on public.user_formation_progress;
drop policy if exists "progress_insert_access" on public.user_formation_progress;

create policy "progress_insert_access" on public.user_formation_progress
  as permissive for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      is_active_member((select auth.uid()))
      or is_admin((select auth.uid()))
      or exists (
        select 1 from public.formation_enrollments fe
        where fe.user_id = (select auth.uid()) and fe.formation_id = user_formation_progress.formation_id
      )
    )
  );

drop policy if exists "progress update self" on public.user_formation_progress;
drop policy if exists "progress_update_access" on public.user_formation_progress;

create policy "progress_update_access" on public.user_formation_progress
  as permissive for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      is_active_member((select auth.uid()))
      or is_admin((select auth.uid()))
      or exists (
        select 1 from public.formation_enrollments fe
        where fe.user_id = (select auth.uid()) and fe.formation_id = user_formation_progress.formation_id
      )
    )
  );

-- 5. RPC publique : get_formation_by_invite_token
-- Permet à l'invité non connecté de voir la fiche de la formation avant d'entrer son email.
create or replace function public.get_formation_by_invite_token(p_token text)
returns json
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result json;
begin
  select json_build_object(
    'id', f.id,
    'slug', f.slug,
    'title', f.title,
    'description', f.description,
    'category', f.category,
    'cover_image_url', f.cover_image_url,
    'level', f.level,
    'duration_minutes', f.duration_minutes,
    'total_chapters', coalesce((select count(*)::int from public.formation_chapters c where c.formation_id = f.id), 0),
    'is_published', f.is_published
  ) into result
  from public.formations f
  where f.invite_token = p_token
  limit 1;

  return result;
end;
$$;

grant execute on function public.get_formation_by_invite_token(text) to anon, authenticated;

comment on function public.get_formation_by_invite_token(text) is
  'Retourne les détails publics d''une formation associée à un jeton d''invitation.';

-- 6. RPC authentifiée : claim_formation_invite
-- Inscrit l'utilisateur connecté à la formation et valide son onboarding.
create or replace function public.claim_formation_invite(p_token text, p_first_name text default null)
returns json
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_formation public.formations%rowtype;
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Vous devez être connecté pour activer cette formation.';
  end if;

  select * into v_formation
  from public.formations
  where invite_token = p_token;

  if not found then
    raise exception 'Lien d''invitation invalide ou expiré.';
  end if;

  -- Inscription dans formation_enrollments
  insert into public.formation_enrollments (user_id, formation_id)
  values (v_user_id, v_formation.id)
  on conflict (user_id, formation_id) do nothing;

  -- Complétion automatique de l'onboarding pour diriger l'invité direct vers son cours
  update public.profiles
  set
    onboarding_completed = true,
    first_name = coalesce(nullif(trim(p_first_name), ''), profiles.first_name)
  where id = v_user_id;

  return json_build_object(
    'success', true,
    'formation_id', v_formation.id,
    'formation_slug', v_formation.slug,
    'formation_title', v_formation.title
  );
end;
$$;

grant execute on function public.claim_formation_invite(text, text) to authenticated;

comment on function public.claim_formation_invite(text, text) is
  'Inscrit l''utilisateur authentifié à la formation liée au jeton d''invitation et débloque son accès.';

-- 7. RPC admin : regenerate_formation_invite_token
-- Permet au fondateur de réinitialiser le jeton si besoin.
create or replace function public.regenerate_formation_invite_token(p_formation_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_new_token text;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  v_new_token := encode(gen_random_bytes(16), 'hex');

  update public.formations
  set invite_token = v_new_token
  where id = p_formation_id;

  return v_new_token;
end;
$$;

grant execute on function public.regenerate_formation_invite_token(uuid) to authenticated;

comment on function public.regenerate_formation_invite_token(uuid) is
  'Régénère le jeton d''invitation d''une formation (réservé aux administrateurs).';

-- 8. Mise à jour de get_formations_with_progress pour inclure invite_token (uniquement pour admin)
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
  invite_token       text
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
    end                                 as invite_token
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
