-- =====================================================================
-- Le Club IA — Migration 0082 : RPC for forced admin deletion
--
-- Explication :
--   Le service GoTrue de Supabase renvoie parfois une erreur opaque
--   "Database error deleting user" lors de la suppression d'un membre.
--   Pour contourner ce blocage, on crée une fonction RPC en base qui
--   supprime l'utilisateur de force (en bypassant RLS) depuis auth.users.
--   Le "ON DELETE CASCADE" configuré sur les tables s'assure du nettoyage.
-- =====================================================================

create or replace function public.admin_force_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  -- Vérification stricte : seul un admin ou le service_role peut exécuter ceci
  if not public.is_admin(auth.uid()) and current_role != 'service_role' then
    raise exception 'Accès refusé. Privilèges administrateur requis.' using errcode = '42501';
  end if;

  -- Suppression forcée dans auth.users
  -- Cette action va déclencher tous les ON DELETE CASCADE.
  delete from auth.users where id = target_user_id;

  -- Si l'utilisateur n'existe pas, la commande au-dessus a simplement affecté 0 ligne.
end;
$$;

-- Révocation des droits publics (sécurité)
revoke execute on function public.admin_force_delete_user(uuid) from public, anon, authenticated;
grant execute on function public.admin_force_delete_user(uuid) to service_role;
grant execute on function public.admin_force_delete_user(uuid) to authenticated;
