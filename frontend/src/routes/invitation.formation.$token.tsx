import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Sparkles,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand-logo'
import { PasswordStrengthMeter } from '@/components/password-strength-meter'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { validatePassword } from '@/lib/password-validator'
import { formatDuration, LEVEL_LABELS } from '@/lib/formation-helpers'
import type { FormationInvitePreview } from '@/lib/database.types'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/invitation/formation/$token')({
  component: FormationInvitePage,
})

function FormationInvitePage() {
  const { token } = Route.useParams()
  const navigate = useNavigate()

  const isInitialized = useAuthStore((s) => s.isInitialized)
  const user = useAuthStore((s) => s.user)
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const signOut = useAuthStore((s) => s.signOut)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)
  const enrolledFormationIds = useAuthStore((s) => s.enrolledFormationIds)

  // Fetch public formation preview using invite token
  const inviteQuery = useQuery({
    queryKey: ['formation-invite-preview', token],
    queryFn: async () => {
      // @ts-expect-error - RPC custom non typée
      const { data, error } = await supabase.rpc('get_formation_by_invite_token', {
        p_token: token,
      })
      if (error) throw error
      return (data ?? null) as FormationInvitePreview | null
    },
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
  })

  const formation = inviteQuery.data

  // Form states
  const [tab, setTab] = useState<'signup' | 'login'>('signup')
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Si l'utilisateur est déjà inscrit à cette formation spécifique, le prévenir et lui proposer d'aller direct au cours
  const isAlreadyEnrolled = Boolean(formation?.id && enrolledFormationIds.includes(formation.id))

  // Claim invite helper
  async function claimInviteAndRedirect(formationSlug: string) {
    // @ts-expect-error - RPC custom non typée
    const { data, error } = await supabase.rpc('claim_formation_invite', {
      p_token: token,
      p_first_name: firstName.trim() || null,
    })

    if (error) {
      throw error
    }

    // Refresh auth store to populate enrolled formations & updated profile
    await refreshUserData()

    const targetSlug = (data as { formation_slug?: string })?.formation_slug || formationSlug
    toast.success('Accès activé avec succès ! Bienvenue dans votre formation.', {
      duration: 4000,
    })
    navigate({
      to: '/app/formations/$slug',
      params: { slug: targetSlug },
    })
  }

  // Handle submit for logged-in user
  async function handleClaimLoggedIn() {
    if (!formation) return
    setIsSubmitting(true)
    try {
      await claimInviteAndRedirect(formation.slug)
    } catch (err: unknown) {
      console.error(err)
      toast.error((err as Error)?.message || 'Impossible d\'activer cette formation.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle auth form submit (signup or login)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formation || isSubmitting) return

    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error('Renseigne une adresse email valide.')
      return
    }

    if (!password) {
      toast.error('Renseigne ton mot de passe.')
      return
    }

    if (tab === 'signup') {
      const v = validatePassword(password)
      if (!v.isValid && v.blockingError) {
        toast.error(`Mot de passe : ${v.blockingError}`)
        return
      }
    }

    setIsSubmitting(true)

    try {
      if (tab === 'signup') {
        const { error: signUpError } = await signUp(trimmedEmail, password)
        if (signUpError) {
          toast.error(signUpError)
          setIsSubmitting(false)
          return
        }
      } else {
        const { error: signInError } = await signIn(trimmedEmail, password)
        if (signInError) {
          toast.error(signInError)
          setIsSubmitting(false)
          return
        }
      }

      // Dès que la session est initialisée, on réclame l'accès à la formation
      await claimInviteAndRedirect(formation.slug)
    } catch (err: unknown) {
      console.error('Erreur activation invitation:', err)
      toast.error((err as Error)?.message || 'Une erreur est survenue lors de l\'activation.')
      setIsSubmitting(false)
    }
  }

  if (inviteQuery.isLoading || !isInitialized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#0a0d14] via-[#0d111a] to-[#0a0d14] p-6 text-white">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--or)]" />
        <p className="mt-4 text-sm text-neutral-400">Vérification de votre invitation…</p>
      </div>
    )
  }

  if (inviteQuery.isError || !formation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#0a0d14] via-[#0d111a] to-[#0a0d14] p-6 text-white text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400 ring-1 ring-red-500/20">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold">Lien d'invitation introuvable ou expiré</h1>
        <p className="mt-3 max-w-md text-sm text-neutral-400">
          Ce lien d'invitation n'est plus actif ou la formation a été déplacée. Veuillez contacter le fondateur ou l'administrateur du Club IA pour recevoir un lien à jour.
        </p>
        <Button asChild variant="outline" className="mt-8 border-neutral-700 bg-neutral-900/50 hover:bg-neutral-800 text-white">
          <Link to="/">Retour à l'accueil</Link>
        </Button>
      </div>
    )
  }

  const pwdValidation = tab === 'signup' && password.length > 0 ? validatePassword(password) : null

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#07090e] via-[#0b0f19] to-[#07090e] text-white">
      {/* Top Navbar */}
      <header className="border-b border-white/5 bg-black/30 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="inline-flex transition-transform hover:scale-[1.02]">
            <BrandLogo size="sm" variant="primary" asLink={false} />
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--or)]/30 bg-[var(--or)]/10 px-3 py-1 text-xs font-semibold text-[var(--or)]">
              <Sparkles className="h-3 w-3" />
              Accès Privé Invité
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-10 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Column: Formation Presentation */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 flex flex-col gap-6"
          >
            {/* Tag Badge */}
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Invitation offerte par le fondateur</span>
            </div>

            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-white leading-tight">
                {formation.title}
              </h1>
              {formation.description && (
                <p className="mt-4 text-base text-neutral-300 leading-relaxed max-w-2xl">
                  {formation.description}
                </p>
              )}
            </div>

            {/* Badges Info */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-neutral-200">
                <BookOpen className="h-3.5 w-3.5 text-[var(--primary)]" />
                {formation.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-neutral-200">
                <Layers className="h-3.5 w-3.5 text-neutral-400" />
                {LEVEL_LABELS[formation.level]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-neutral-200">
                <Clock className="h-3.5 w-3.5 text-neutral-400" />
                {formatDuration(formation.duration_minutes)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-neutral-200">
                <GraduationCap className="h-3.5 w-3.5 text-neutral-400" />
                {formation.total_chapters} chapitre{formation.total_chapters > 1 ? 's' : ''}
              </span>
            </div>

            {/* Cover Image Preview */}
            {formation.cover_image_url && (
              <div className="relative mt-2 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/50 shadow-2xl group aspect-video">
                <img
                  src={formation.cover_image_url}
                  alt={formation.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-neutral-300">
                  <span className="font-medium flex items-center gap-1.5 text-white">
                    <Sparkles className="h-4 w-4 text-[var(--or)]" />
                    Programme vidéo complet
                  </span>
                  <span>Haute Définition</span>
                </div>
              </div>
            )}

            {/* What you get */}
            <div className="mt-4 rounded-2xl border border-white/5 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-sm">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
                Ce qui est inclus dans votre accès :
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-neutral-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Accès complet et illimité à l'intégralité des chapitres de cette formation</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Suivi automatique de votre progression et reprise de lecture multi-écrans</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Ressources, guides téléchargeables et liens d'outils inclus dans le cours</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Right Column: Activation & Sign up Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-3xl border border-white/10 bg-gradient-to-b from-[#131926]/90 via-[#0e1420]/95 to-[#0b0f19] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full border border-[var(--or)]/40 bg-[var(--or)]/15 px-4 py-1 text-xs font-semibold text-[var(--or)] backdrop-blur-md shadow-lg shadow-[var(--or)]/10">
                Accès direct garanti
              </div>

              {/* Cas où l'utilisateur est déjà connecté */}
              {user ? (
                <div className="text-center pt-2">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] ring-1 ring-[var(--primary)]/30">
                    <User className="h-7 w-7" />
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    Activer sur votre compte
                  </h3>

                  <p className="mt-2 text-sm text-neutral-300">
                    Vous êtes actuellement connecté avec l'adresse :
                  </p>
                  <p className="mt-1 font-semibold text-white break-all bg-white/5 rounded-xl py-2 px-3 border border-white/5 text-sm">
                    {user.email}
                  </p>

                  {isAlreadyEnrolled ? (
                    <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                      <p className="font-medium">Vous avez déjà accès à cette formation !</p>
                      <Button
                        asChild
                        className="mt-3.5 w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium"
                      >
                        <Link to="/app/formations/$slug" params={{ slug: formation.slug }}>
                          Accéder directement à mon cours
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-3">
                      <Button
                        onClick={handleClaimLoggedIn}
                        disabled={isSubmitting}
                        className="w-full bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold py-5 text-base shadow-lg shadow-[var(--primary)]/20"
                      >
                        {isSubmitting ? (
                          <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        ) : (
                          <Sparkles className="h-5 w-5 mr-2 text-[var(--or)]" />
                        )}
                        Débloquer mon accès à la formation
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          await signOut()
                        }}
                        className="text-xs text-neutral-400 hover:text-white"
                      >
                        <LogOut className="h-3.5 w-3.5 mr-1.5" />
                        Se connecter avec une autre adresse email
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                /* Cas où l'utilisateur n'est pas connecté : Formulaire d'inscription / connexion */
                <div className="pt-2">
                  <div className="text-center">
                    <h3 className="font-display text-2xl font-bold text-white">
                      Débloquez votre accès
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-400">
                      Entrez votre email pour accéder immédiatement à cette formation.
                    </p>
                  </div>

                  {/* Tabs Signup / Login */}
                  <div className="mt-6 grid grid-cols-2 rounded-xl bg-white/5 p-1 border border-white/5">
                    <button
                      type="button"
                      onClick={() => setTab('signup')}
                      className={cn(
                        'rounded-lg py-2 text-xs font-semibold transition-all',
                        tab === 'signup'
                          ? 'bg-white/10 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-neutral-200',
                      )}
                    >
                      Créer un compte
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('login')}
                      className={cn(
                        'rounded-lg py-2 text-xs font-semibold transition-all',
                        tab === 'login'
                          ? 'bg-white/10 text-white shadow-sm'
                          : 'text-neutral-400 hover:text-neutral-200',
                      )}
                    >
                      J'ai déjà un compte
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {tab === 'signup' && (
                      <div className="space-y-1.5">
                        <Label htmlFor="first-name" className="text-xs font-medium text-neutral-300">
                          Prénom <span className="text-neutral-500">(optionnel)</span>
                        </Label>
                        <Input
                          id="first-name"
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Alex"
                          className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500 focus-visible:ring-[var(--primary)]"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs font-medium text-neutral-300">
                        Adresse email <span className="text-red-400">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ton.email@exemple.com"
                        className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500 focus-visible:ring-[var(--primary)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="password" className="text-xs font-medium text-neutral-300">
                        Mot de passe <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={tab === 'signup' ? 'Au moins 8 caractères' : 'Ton mot de passe'}
                          className="bg-white/5 border-white/10 pr-10 text-white placeholder:text-neutral-500 focus-visible:ring-[var(--primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      {tab === 'signup' && pwdValidation && (
                        <div className="mt-2">
                          <PasswordStrengthMeter validation={pwdValidation} />
                        </div>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-2 w-full bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold py-5 text-sm sm:text-base shadow-lg shadow-[var(--primary)]/20 transition-all active:scale-[0.99]"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-2 text-[var(--or)]" />
                      )}
                      {tab === 'signup'
                        ? 'Créer mon compte & Démarrer la formation'
                        : 'Se connecter & Accéder à la formation'}
                    </Button>
                  </form>

                  <p className="mt-4 text-center text-[11px] text-neutral-400">
                    En validant, vous accédez directement à cette formation au sein de la plateforme Le Club IA.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
