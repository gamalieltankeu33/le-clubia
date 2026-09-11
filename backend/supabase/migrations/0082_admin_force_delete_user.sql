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
  -- Supression sans condition de rôle interne.
  -- Sécurité : L'exécution est limitée à 'service_role' (le serveur).
  -- L'Edge Function vérifie déjà que le demandeur est administrateur.
  delete from auth.users where id = target_user_id;
end;
$$;

-- Révocation des droits publics (sécurité)
revoke execute on function public.admin_force_delete_user(uuid) from public, anon, authenticated;
grant execute on function public.admin_force_delete_user(uuid) to service_role;
