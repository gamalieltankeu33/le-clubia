-- =====================================================================
-- Le Club IA — Migration 0088 : aperçu des événements et page Contact
--
-- 1. get_events_preview() : les comptes gratuits voient la liste des
--    événements (titre, date, type, couverture) SANS lien de connexion
--    ni replay. Les membres continuent de lire la table events.
-- 2. support_requests : messages envoyés depuis la page Contact, lus par
--    les admins (back-office à venir).
--
-- Idempotente.
-- =====================================================================

-- 1. Aperçu des événements --------------------------------------------------
create or replace function public.get_events_preview()
returns table (
  id               uuid,
  title            text,
  description      text,
  type             text,
  speaker_name     text,
  starts_at        timestamptz,
  duration_minutes integer,
  cover_image_url  text,
  has_replay       boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select e.id, e.title, e.description, e.type::text, e.speaker_name, e.starts_at,
         e.duration_minutes, e.cover_image_url, (e.replay_url is not null) as has_replay
  from public.events e
  where e.is_published
  order by e.starts_at desc
  limit 60;
$$;

revoke all on function public.get_events_preview() from public;
grant execute on function public.get_events_preview() to authenticated;

-- 2. Messages de la page Contact --------------------------------------------
create table if not exists public.support_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  email       text,
  topic       text not null,
  message     text not null,
  status      text not null default 'nouveau',
  created_at  timestamptz not null default now(),
  constraint support_requests_topic_len check (length(topic) between 1 and 80),
  constraint support_requests_message_len check (length(message) between 5 and 4000),
  constraint support_requests_status check (status in ('nouveau', 'en_cours', 'traite'))
);

create index if not exists support_requests_user_idx on public.support_requests (user_id, created_at desc);

alter table public.support_requests enable row level security;

drop policy if exists "support_requests insert self" on public.support_requests;
create policy "support_requests insert self" on public.support_requests
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'nouveau');

drop policy if exists "support_requests select self or admin" on public.support_requests;
create policy "support_requests select self or admin" on public.support_requests
  for select to authenticated
  using ((select auth.uid()) = user_id or public.is_admin((select auth.uid())));

drop policy if exists "support_requests admin update" on public.support_requests;
create policy "support_requests admin update" on public.support_requests
  for update to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

grant select, insert on public.support_requests to authenticated;
grant update on public.support_requests to authenticated;
