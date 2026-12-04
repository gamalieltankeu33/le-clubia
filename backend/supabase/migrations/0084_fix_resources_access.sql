-- =====================================================================
-- Le Club IA — Migration 0084 : Rendre les ressources visibles pour tous les membres
--
-- Problème identifié :
--   1. Les ressources créées depuis l'admin étaient par défaut enregistrées
--      avec is_published = false (mode brouillon). Seul l'administrateur
--      pouvait donc les voir, tandis que les abonnés voyaient "Bibliothèque en construction".
--   2. La policy RLS sur public.resources exigeait strictement `is_active_member()`.
--      Si un membre de la communauté a un profil validé mais dont la date de fin
--      d'abonnement a un décalage ou n'a pas de ligne `subscriptions` synchronisée,
--      la base refusait tout affichage de ressource (0 résultat).
--   3. La policy du bucket storage `resource-files` bloquait le téléchargement
--      des PDF attachés pour les membres dans le même cas.
--
-- Actions de cette migration :
--   1. Passer les ressources existantes en is_published = true.
--   2. Mettre à jour la politique RLS SELECT sur public.resources :
--      autorise les admins, les abonnés actifs, ainsi que tout profil membre connecté.
--   3. Mettre à jour la politique RLS sur le bucket storage `resource-files`
--      pour garantir le téléchargement immédiat des PDF et fiches pratiques.
--   4. Assurer les droits GRANT SELECT à authenticated et recharger le cache PostgREST.
-- =====================================================================

-- 1. Publication des ressources existantes
update public.resources
  set is_published = true
  where is_published is distinct from true;

-- 2. Nettoyage et recréation des politiques RLS sur public.resources
alter table public.resources enable row level security;

drop policy if exists "resources admin all" on public.resources;
drop policy if exists "resources select members" on public.resources;
drop policy if exists "resources select published members" on public.resources;
drop policy if exists "resources_select_access" on public.resources;

-- Admin : accès complet en lecture/écriture
create policy "resources admin all" on public.resources
  as permissive for all to public
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

-- Membres : lecture de toutes les ressources publiées
create policy "resources_select_access" on public.resources
  as permissive for select to public
  using (
    public.is_admin((select auth.uid()))
    or (
      is_published = true
      and (
        public.is_active_member((select auth.uid()))
        or exists (
          select 1 from public.profiles p
          where p.id = (select auth.uid())
            and p.role = 'member'
        )
      )
    )
  );

-- Garantir les droits de lecture sur la table
grant select on public.resources to authenticated;

-- 3. Mise à jour de la politique sur le bucket de stockage `resource-files` (PDFs, prompts, templates)
drop policy if exists "resource-files members read" on storage.objects;
drop policy if exists "resource-files authenticated read" on storage.objects;
drop policy if exists "resource-files_read_access" on storage.objects;

create policy "resource-files_read_access" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'resource-files'
    and (
      public.is_admin((select auth.uid()))
      or public.is_active_member((select auth.uid()))
      or exists (
        select 1 from public.profiles p
        where p.id = (select auth.uid())
          and p.role in ('member', 'admin')
      )
    )
  );

-- 4. Recharger le schéma PostgREST
notify pgrst, 'reload schema';
