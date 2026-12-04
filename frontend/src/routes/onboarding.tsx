import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand-logo'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { nextRouteAfterAuth } from '@/lib/auth-redirect'
import { sanitizeName } from '@/lib/sanitize-profile'
import { cn } from '@/lib/utils'
import confetti from 'canvas-confetti'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

const INTERESTS = [
  'Automatisation',
  'Création de contenu IA',
  'Vidéo IA',
  'Développement IA',
  'Prompt engineering',
  'Outils IA',
  'Business IA',
  'Veille IA',
  'Produits digitaux',
  'Créer un SaaS',
  'Monétisation',
] as const

// Questionnaire léger : les réponses vont dans profiles (ai_level,
// learning_goal, heard_from) pour que le back-office analyse les besoins.
const AI_LEVELS = [
  'Je débute complètement',
  "J'utilise ChatGPT de temps en temps",
  "J'utilise l'IA chaque semaine",
  "L'IA fait partie de mon travail",
] as const

const LEARNING_GOALS = [
  'Gagner du temps au travail',
  'Lancer un business avec l\'IA',
  'Créer du contenu',
  'Trouver un emploi ou changer de métier',
  'Proposer mes services en freelance',
  'Comprendre et rester à jour',
] as const

const HEARD_FROM = [
  'Instagram',
  'TikTok',
  'YouTube',
  'Facebook',
  'WhatsApp',
  'LinkedIn',
  'Un ami ou un collègue',
  'Recherche Google',
  'Autre',
] as const

type Step = 1 | 2 | 3 | 4 | 5
const LAST_STEP: Step = 5

function OnboardingPage() {
  const navigate = useNavigate()
  const isInitialized = useAuthStore((s) => s.isInitialized)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)

  const [step, setStep] = useState<Step>(1)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [country, setCountry] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [aiLevel, setAiLevel] = useState('')
  const [learningGoal, setLearningGoal] = useState('')
  const [heardFrom, setHeardFrom] = useState('')
  const [heardFromOther, setHeardFromOther] = useState('')
  const [saving, setSaving] = useState(false)

  // Auth guard + skip si onboarding déjà fini
  useEffect(() => {
    if (!isInitialized) return
    if (!user) {
      navigate({ to: '/auth' })
      return
    }
    if (profile?.onboarding_completed) {
      navigate({ to: '/app/dashboard' })
    }
  }, [isInitialized, user, profile, navigate])

  useEffect(() => {
    if (profile) {
      if (profile.first_name) setFirstName(profile.first_name)
      if (profile.last_name) setLastName(profile.last_name)
      if (profile.whatsapp_number) setWhatsappNumber(profile.whatsapp_number)
      if (profile.country) setCountry(profile.country)
      if (profile.interests?.length) setInterests(profile.interests)
      if (profile.ai_level) setAiLevel(profile.ai_level)
      if (profile.learning_goal) setLearningGoal(profile.learning_goal)
      if (profile.heard_from) {
        if ((HEARD_FROM as readonly string[]).includes(profile.heard_from)) setHeardFrom(profile.heard_from)
        else {
          setHeardFrom('Autre')
          setHeardFromOther(profile.heard_from.replace(/^Autre\s*:\s*/, ''))
        }
      }
    }
  }, [profile])

  // Déclenche les confettis au passage à la dernière étape
  useEffect(() => {
    if (step === LAST_STEP) {
      const duration = 3 * 1000
      const animationEnd = Date.now() + duration
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min

      const interval: any = setInterval(function () {
        const timeLeft = animationEnd - Date.now()

        if (timeLeft <= 0) {
          return clearInterval(interval)
        }

        const particleCount = 50 * (timeLeft / duration)
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        })
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        })
      }, 250)

      return () => clearInterval(interval)
    }
  }, [step])

  if (!isInitialized || !user) return null

  function toggleInterest(label: string) {
    setInterests((prev) =>
      prev.includes(label)
        ? prev.filter((i) => i !== label)
        : [...prev, label],
    )
  }

  function handleNext() {
    if (step === 1) {
      if (!firstName.trim() || !lastName.trim() || !whatsappNumber.trim() || !country.trim()) {
        toast.error('Merci de renseigner tous les champs obligatoires.')
        return
      }
      setStep(2)
      return
    }
    if (step === 2) {
      if (interests.length === 0) {
        toast.error('Sélectionne au moins un centre d\'intérêt.')
        return
      }
      setStep(3)
      return
    }
    if (step === 3) {
      if (!aiLevel || !learningGoal || !heardFrom) {
        toast.error('Réponds aux trois questions pour continuer.')
        return
      }
      if (heardFrom === 'Autre' && !heardFromOther.trim()) {
        toast.error('Dis-nous en quelques mots où tu as entendu parler du Club.')
        return
      }
      setStep(4)
      return
    }
    if (step === 4) {
      setStep(5)
      return
    }
  }

  function handleBack() {
    setStep((s) => (s > 1 ? ((s - 1) as Step) : s))
  }

  async function handleFinish() {
    if (!user || saving) return
    setSaving(true)

    const cleanFirst = sanitizeName(firstName)
    const cleanLast = sanitizeName(lastName)
    if (!cleanFirst || !cleanLast) {
      toast.error('Prénom et nom doivent contenir au moins une lettre valide.')
      setSaving(false)
      return
    }

    const payload = {
      id: user.id,
      email: user.email ?? '',
      first_name: cleanFirst,
      last_name: cleanLast,
      whatsapp_number: whatsappNumber.trim() || null,
      country: country.trim() || null,
      interests,
      ai_level: aiLevel || null,
      learning_goal: learningGoal || null,
      heard_from:
        heardFrom === 'Autre' ? `Autre : ${heardFromOther.trim().slice(0, 100)}` : heardFrom || null,
      onboarding_completed: true,
    }

    const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' })

    if (error) {
      console.error('Onboarding save error:', error)
      toast.error(error.message || 'Impossible de sauvegarder ton profil. Réessaie.')
      setSaving(false)
      return
    }

    await refreshUserData()
    const { profile: p, subscription: s } = useAuthStore.getState()
    const target = nextRouteAfterAuth(p, s) || '/en-attente-validation'
    navigate({ to: target })
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-5 sm:px-6">
          <BrandLogo size="sm" variant="primary" className="sm:hidden" />
          <BrandLogo
            size="md"
            variant="primary"
            className="hidden sm:block"
          />
          <StepIndicator step={step} />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-6 sm:py-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <StepWrap key="step1">
                <StepHeader
                  title="Faisons connaissance"
                  subtitle="Ton prénom et ton nom apparaîtront sur ton profil et tes posts."
                />
                <div className="mt-8 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Prénom</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Camille"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Nom</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Rousseau"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber">Numéro WhatsApp</Label>
                    <Input
                      id="whatsappNumber"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Pays</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Ex: France, Cameroun, Canada..."
                    />
                  </div>
                </div>
                <NavButtons
                  onBack={null}
                  onNext={handleNext}
                  nextLabel="Continuer"
                />
              </StepWrap>
            )}

            {step === 2 && (
              <StepWrap key="step2">
                <StepHeader
                  title="Qu'est-ce qui te branche en IA ?"
                  subtitle="Sélectionne tout ce qui t'intéresse — ça nous aide à personnaliser ton expérience."
                />
                <div className="mt-8 flex flex-wrap gap-2">
                  {INTERESTS.map((label) => {
                    const selected = interests.includes(label)
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleInterest(label)}
                        className={cn(
                          'flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors',
                          selected
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                            : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--muted-foreground)]',
                        )}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                        {label}
                      </button>
                    )
                  })}
                </div>
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  nextLabel="Continuer"
                />
              </StepWrap>
            )}

            {step === 3 && (
              <StepWrap key="step3">
                <StepHeader
                  title="Dis-nous où tu en es"
                  subtitle="Trois questions rapides pour te proposer les bons programmes."
                />
                <div className="mt-8 space-y-7">
                  <ChoiceGroup
                    label="Ton niveau avec l'IA"
                    options={AI_LEVELS}
                    value={aiLevel}
                    onChange={setAiLevel}
                  />
                  <ChoiceGroup
                    label="Ce que tu veux en tirer d'abord"
                    options={LEARNING_GOALS}
                    value={learningGoal}
                    onChange={setLearningGoal}
                  />
                  <div>
                    <ChoiceGroup
                      label="Comment as-tu connu Le Club IA ?"
                      options={HEARD_FROM}
                      value={heardFrom}
                      onChange={setHeardFrom}
                    />
                    {heardFrom === 'Autre' && (
                      <Input
                        className="mt-3"
                        value={heardFromOther}
                        onChange={(e) => setHeardFromOther(e.target.value)}
                        placeholder="Par exemple : un podcast, un événement…"
                        maxLength={100}
                        autoFocus
                      />
                    )}
                  </div>
                </div>
                <NavButtons onBack={handleBack} onNext={handleNext} nextLabel="Continuer" />
              </StepWrap>
            )}

            {step === 4 && (
              <StepWrap key="step4">
                <StepHeader
                  title="Vidéo d'introduction"
                  subtitle="Attention, cette vidéo est importante. Suis cette vidéo pour comprendre exactement comment utiliser le club IA."
                />
                <div className="mt-8 aspect-video w-full overflow-hidden rounded-xl border border-[var(--border)] shadow-sm">
                  <iframe
                    width="100%"
                    height="100%"
                    src="https://www.youtube.com/embed/cd0oc4a0wb8"
                    title="Introduction Club IA"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  nextLabel="J'ai terminé la vidéo"
                />
              </StepWrap>
            )}

            {step === 5 && (
              <StepWrap key="step5">
                <div className="text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)]/15 text-[var(--accent)]">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
                    Bienvenue dans Le Club, {firstName}&nbsp;!
                  </h1>
                  <p className="mx-auto mt-4 max-w-md text-[var(--muted-foreground)]">
                    Tu fais maintenant partie d'une communauté francophone de
                    passionnés. Découvre formations, posts, actualités et
                    ressources — tout est prêt pour toi.
                  </p>
                </div>
                <div className="mt-10 flex justify-center">
                  <Button size="lg" onClick={handleFinish} disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Préparation…
                      </>
                    ) : (
                      <>
                        Entrer dans Le Club
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </StepWrap>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

function StepIndicator({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            'h-1.5 rounded-full transition-all',
            n === step
              ? 'w-8 bg-[var(--primary)]'
              : n < step
                ? 'w-4 bg-[var(--primary)]'
                : 'w-4 bg-[var(--border)]',
          )}
        />
      ))}
    </div>
  )
}

function StepWrap({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function StepHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
        {subtitle}
      </p>
    </div>
  )
}

function NavButtons({
  onBack,
  onNext,
  nextLabel,
}: {
  onBack: (() => void) | null
  onNext: () => void
  nextLabel: string
}) {
  return (
    <div className="mt-10 flex items-center justify-between">
      {onBack ? (
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
      ) : (
        <span />
      )}
      <Button size="lg" onClick={onNext}>
        {nextLabel}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  )
}

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly string[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((opt) => {
          const selected = value === opt
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(opt)}
              className={cn(
                'flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors',
                selected
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--muted-foreground)]',
              )}
            >
              {selected && <Check className="h-3.5 w-3.5" />}
              {opt}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
