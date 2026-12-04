import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { queryClient } from '@/lib/query-client'
import type { Profile, Subscription } from '@/lib/database.types'
import { setSentryUser } from '@/lib/sentry'
import { useNotificationsStore } from './notifications-store'
import { useCoachStore } from './coach-store'

/**
 * Cleanup complet à exécuter au logout (clic explicite OU SIGNED_OUT
 * cross-tab / token expiré). Vide TOUTES les sources de données du user
 * courant pour empêcher toute fuite vers un user qui se reconnecterait
 * juste après sur le même navigateur. RLS protège déjà côté DB, mais
 * sans ce cleanup les caches et stores satellites afficheraient ~500ms
 * les anciennes données avant de re-fetcher.
 *
 * Ordre :
 *   1. cancelQueries → stoppe les requêtes en cours (évite les toasts
 *      "Erreur réseau" malvenus pendant la déconnexion).
 *   2. queryClient.clear() → vide tous les caches React Query.
 *   3. notifications-store.reset() → vide les notifs + ferme les
 *      channels Realtime.
 *   4. coach-store.reset() → vide les conversations Coach IA.
 */
function clearAuthSideEffects() {
  void queryClient.cancelQueries()
  queryClient.clear()
  useNotificationsStore.getState().reset()
  useCoachStore.getState().reset()
  setSentryUser(null)
}

interface AuthState {
  user: User | null
  profile: Profile | null
  subscription: Subscription | null
  enrolledFormationIds: string[]
  isLoading: boolean
  isInitialized: boolean

  // actions
  initialize: () => Promise<void>
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  /** Envoie l'email de réinitialisation Supabase (lien valide ~1h). */
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>
  /** Met à jour le mot de passe de l'utilisateur (session recovery active). */
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshUserData: () => Promise<void>

  // computed selectors (helpers, called as functions)
  isAuthenticated: () => boolean
  isMember: () => boolean
  isAdmin: () => boolean
  hasFormationAccess: () => boolean
}

async function fetchProfileAndSubscription(_userId: string): Promise<{
  profile: Profile | null
  subscription: Subscription | null
}> {
  // 1 RPC consolidée au lieu de 2 queries parallèles : économise 1
  // round-trip réseau + 1 preflight CORS sur le hot path d'auth.
  // La RPC lit auth.uid() côté serveur, donc on n'a plus besoin de
  // passer userId — on garde le paramètre pour ne pas casser les
  // call sites (il est juste ignoré).
  // Voir migration rpc_get_my_app_bootstrap.
  // @ts-expect-error - get_my_app_bootstrap est une RPC custom non typée dans Database['public']['Functions']
  const { data, error } = await supabase.rpc('get_my_app_bootstrap')
  if (error) {
    console.warn('[auth-store] get_my_app_bootstrap error:', error)
    return { profile: null, subscription: null }
  }
  const obj = data as
    | { profile?: Profile | null; subscription?: Subscription | null }
    | null
  return {
    profile: obj?.profile ?? null,
    subscription: obj?.subscription ?? null,
  }
}

async function fetchUserEnrollments(userId: string): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from('formation_enrollments')
      .select('formation_id')
      .eq('user_id', userId)
    if (error) {
      console.warn('[auth-store] fetchUserEnrollments error:', error)
      return []
    }
    return (data ?? []).map((e) => e.formation_id)
  } catch (err) {
    console.warn('[auth-store] fetchUserEnrollments exception:', err)
    return []
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  subscription: null,
  enrolledFormationIds: [],
  isLoading: false,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return
    set({ isLoading: true })

    // Marque l'app comme initialisée une seule fois (idempotent).
    const markReady = () => {
      if (!get().isInitialized) {
        set({ isLoading: false, isInitialized: true })
      }
    }

    // ── 1. Listener AVANT tout await ───────────────────────────────────
    // Enregistré en premier (synchrone) pour ne rater aucun event émis
    // pendant le detectSessionInUrl du flow de récupération de mot de
    // passe (PASSWORD_RECOVERY / SIGNED_IN). C'est aussi ce listener qui
    // hydratera le user si getSession() était lent.
    //
    // ⚠️ DEADLOCK supabase-js : ce callback est invoqué PENDANT que le
    // verrou d'auth interne est tenu (ex. à l'intérieur de
    // signInWithPassword / signUp). Tout appel Supabase qui réclame ce
    // verrou — et supabase.rpc() en a besoin pour lire le token via
    // getSession() — provoque une attente circulaire : signInWithPassword
    // attend la fin du callback, qui attend la RPC, qui attend le verrou
    // tenu par signInWithPassword. Conséquence observée : au login d'un
    // nouveau membre (connexion fraîche), le spinner tourne à l'infini.
    // Fix (reco officielle Supabase) : on met le user à jour de façon
    // synchrone (aucun verrou requis) et on DÉFÈRE l'appel RPC hors du
    // callback via setTimeout(…, 0), une fois le verrou relâché.
    supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'SIGNED_OUT') {
        clearAuthSideEffects()
        set({ user: null, profile: null, subscription: null })
        return
      }
      if (!newSession) {
        if (!get().user) {
          set({ user: null, profile: null, subscription: null })
        }
        return
      }
      if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED' ||
        event === 'INITIAL_SESSION' ||
        event === 'PASSWORD_RECOVERY'
      ) {
        // user dispo immédiatement (pas de verrou nécessaire).
        set({ user: newSession.user })
        // Sentry connaît maintenant l'identité → quand ce user plantera,
        // on saura qui c'est dans le rapport d'erreur.
        setSentryUser({ id: newSession.user.id, email: newSession.user.email })

        // TOKEN_REFRESHED ne renouvelle QUE le JWT — le profil et la
        // subscription vivent en DB et n'ont pas changé. On évite le
        // refetch ici pour ne pas déclencher le bug "kick out après ~60min
        // de lecture vidéo" : pendant une longue session, l'auto-refresh
        // du token arrive nécessairement, et si la RPC bootstrap échoue
        // transitoirement (race, blip réseau, server hiccup), la valeur
        // {null, null} renvoyée écrasait la subscription valide →
        // useRequireAuth voyait active=false → redirection brutale vers
        // /checkout au milieu de la lecture.
        if (event === 'TOKEN_REFRESHED') {
          return
        }

        // profil + abonnement + inscriptions : déférés HORS du verrou pour éviter le
        // deadlock (cf. note ci-dessus).
        setTimeout(async () => {
          try {
            const [bootstrap, enrollments] = await Promise.all([
              fetchProfileAndSubscription(newSession.user.id),
              fetchUserEnrollments(newSession.user.id),
            ])
            const { profile, subscription } = bootstrap
            // Garde-fou défense-en-profondeur : si la RPC a échoué et
            // renvoyé null, on garde l'état précédent plutôt que d'écraser
            // une identité valide. Seul SIGNED_OUT doit pouvoir vider
            // profile/subscription.
            const updates: Partial<{
              profile: Profile | null
              subscription: Subscription | null
              enrolledFormationIds: string[]
            }> = { enrolledFormationIds: enrollments }
            if (profile) updates.profile = profile
            if (subscription) updates.subscription = subscription
            set(updates)
          } catch {
            /* on garde au moins le user hydraté */
          }
          markReady()
        }, 0)
      }
    })

    // ── 2. Failsafe absolu ─────────────────────────────────────────────
    // Timeout de 1s pour garantir l'affichage immédiat même si Supabase RPC ralentit.
    const failsafe = window.setTimeout(markReady, 1000)

    // ── 3. Hydratation locale (rapide) ─────────────────────────────────
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      const user = session?.user ?? null
      if (user) {
        const [bootstrap, enrollments] = await Promise.all([
          fetchProfileAndSubscription(user.id),
          fetchUserEnrollments(user.id),
        ])
        set({
          user,
          profile: bootstrap.profile,
          subscription: bootstrap.subscription,
          enrolledFormationIds: enrollments,
        })
      }
    } catch (e) {
      console.error('[auth] initialize: échec hydratation initiale', e)
    } finally {
      window.clearTimeout(failsafe)
      markReady()
    }
  },

  signUp: async (email, password) => {
    set({ isLoading: true })
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      set({ isLoading: false })
      return { error: humanizeAuthError(error.message) }
    }
    if (data.user) {
      // Le trigger handle_new_user crée la ligne profiles. On la lit.
      const [bootstrap, enrollments] = await Promise.all([
        fetchProfileAndSubscription(data.user.id),
        fetchUserEnrollments(data.user.id),
      ])
      set({
        user: data.user,
        profile: bootstrap.profile,
        subscription: bootstrap.subscription,
        enrolledFormationIds: enrollments,
        isLoading: false,
      })

      // Best-effort : envoie l'email "Finalise ton inscription".
      void supabase.functions
        .invoke('send-signup-email', { body: {} })
        .catch((err) => {
          console.warn('[signUp] send-signup-email failed', err)
        })
    } else {
      set({ isLoading: false })
    }
    return { error: null }
  },

  signIn: async (email, password) => {
    set({ isLoading: true })
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      set({ isLoading: false })
      return { error: humanizeAuthError(error.message) }
    }
    if (data.user) {
      const [bootstrap, enrollments] = await Promise.all([
        fetchProfileAndSubscription(data.user.id),
        fetchUserEnrollments(data.user.id),
      ])
      set({
        user: data.user,
        profile: bootstrap.profile,
        subscription: bootstrap.subscription,
        enrolledFormationIds: enrollments,
        isLoading: false,
      })
    } else {
      set({ isLoading: false })
    }
    return { error: null }
  },

  requestPasswordReset: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) return { error: humanizeAuthError(error.message) }
    return { error: null }
  },

  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: humanizeAuthError(error.message) }
    return { error: null }
  },

  signOut: async () => {
    set({ isLoading: true })
    clearAuthSideEffects()
    await supabase.auth.signOut()
    set({
      user: null,
      profile: null,
      subscription: null,
      enrolledFormationIds: [],
      isLoading: false,
    })
  },

  refreshUserData: async () => {
    const user = get().user
    if (!user) return
    const [bootstrap, enrollments] = await Promise.all([
      fetchProfileAndSubscription(user.id),
      fetchUserEnrollments(user.id),
    ])
    set({
      profile: bootstrap.profile,
      subscription: bootstrap.subscription,
      enrolledFormationIds: enrollments,
    })
  },

  isAuthenticated: () => get().user !== null,
  isMember: () => {
    const sub = get().subscription
    if (!sub) return false
    if (sub.status !== 'active' && sub.status !== 'trialing') return false
    if (
      sub.current_period_end &&
      new Date(sub.current_period_end) < new Date()
    ) {
      return false
    }
    return true
  },
  isAdmin: () => get().profile?.role === 'admin',
  hasFormationAccess: () => get().enrolledFormationIds.length > 0,
}))

function humanizeAuthError(msg: string): string {
  const m = msg.toLowerCase()
  if (m.includes('invalid login') || m.includes('invalid credentials')) {
    return 'Email ou mot de passe incorrect.'
  }
  if (m.includes('user already registered') || m.includes('already exists')) {
    return 'Un compte existe déjà avec cet email.'
  }
  if (m.includes('password') && m.includes('characters')) {
    return 'Le mot de passe doit contenir au moins 8 caractères.'
  }
  if (m.includes('email') && m.includes('valid')) {
    return 'Adresse email invalide.'
  }
  if (m.includes('rate limit')) {
    return 'Trop de tentatives. Réessaie dans quelques minutes.'
  }
  return msg
}
