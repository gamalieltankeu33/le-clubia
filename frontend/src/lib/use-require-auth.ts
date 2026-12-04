import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'

interface RequireAuthOptions {
  /** Si true, redirige vers /onboarding si l'utilisateur ne l'a pas complété. */
  requireOnboarded?: boolean
  /** Si true, redirige vers /abonnement (choix de formule + paiement) si l'utilisateur n'est pas membre actif. */
  requireMember?: boolean
  /** Si true, redirige vers /app/dashboard si l'utilisateur n'est pas admin. */
  requireAdmin?: boolean
}

/**
 * Hook de garde de route. À appeler en haut d'un composant de page.
 * - Pas authentifié → /auth
 * - requireOnboarded + onboarding pas fini → /onboarding
 * - requireMember + abo pas actif → /abonnement
 * - requireAdmin + pas admin → /app/dashboard
 *
 * Retourne `true` quand l'utilisateur a passé toutes les conditions (sinon
 * une redirection est en cours, le composant peut afficher null).
 */
export function useRequireAuth(opts: RequireAuthOptions = {}): boolean {
  const navigate = useNavigate()
  const isInitialized = useAuthStore((s) => s.isInitialized)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const subscription = useAuthStore((s) => s.subscription)
  const enrolledFormationIds = useAuthStore((s) => s.enrolledFormationIds)

  useEffect(() => {
    if (!isInitialized) return

    if (!user) {
      navigate({ to: '/auth' })
      return
    }
    if (opts.requireOnboarded && !profile?.onboarding_completed) {
      navigate({ to: '/onboarding' })
      return
    }
    if (opts.requireMember) {
      const isAdmin = profile?.role === 'admin'
      const active =
        subscription?.status === 'active' || subscription?.status === 'trialing'
      const hasFormationAccess = (enrolledFormationIds?.length ?? 0) > 0
      if (!active && !isAdmin && !hasFormationAccess) {
        navigate({ to: '/abonnement' })
        return
      }
    }
    if (opts.requireAdmin && profile?.role !== 'admin') {
      // Toast d'erreur uniquement quand un user CONNECTÉ tente d'accéder
      // à une route admin sans en avoir le rôle. Pour le cas !user, on
      // a déjà redirect vers /auth ligne 35 (sans toast — c'est juste
      // une redirection de session, pas un refus d'accès).
      toast.error('Accès réservé aux administrateurs.')
      navigate({ to: '/app/dashboard' })
    }
  }, [
    isInitialized,
    user,
    profile,
    subscription,
    enrolledFormationIds,
    navigate,
    opts.requireOnboarded,
    opts.requireMember,
    opts.requireAdmin,
  ])

  if (!isInitialized || !user) return false
  if (opts.requireOnboarded && !profile?.onboarding_completed) return false
  if (opts.requireMember) {
    const isAdmin = profile?.role === 'admin'
    const active =
      subscription?.status === 'active' || subscription?.status === 'trialing'
    const hasFormationAccess = (enrolledFormationIds?.length ?? 0) > 0
    const isPaymentReturn =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('payment') === 'success'
    if (!active && !isAdmin && !hasFormationAccess && !isPaymentReturn) return false
  }
  if (opts.requireAdmin && profile?.role !== 'admin') return false
  return true
}
