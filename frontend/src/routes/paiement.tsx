import { useCallback, useEffect, useRef, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { CheckCircle2, Clock, Loader2, RefreshCw, XCircle } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { useAuthStore } from '@/stores/auth-store'
import { verifyMaketouPayment } from '@/lib/maketou'

// Page de retour Maketou : vérifie le paiement, active l'accès, puis envoie
// le nouveau membre directement sur l'onboarding.
export const Route = createFileRoute('/paiement')({
  component: PaymentReturnPage,
})

type Phase = 'checking' | 'success' | 'waiting' | 'failed' | 'error'

const RETRY_EVERY_MS = 4000
const MAX_TRIES = 15 // ≈ 1 minute : le Mobile Money confirme parfois avec du retard.

function readCartId(): string | null {
  const p = new URLSearchParams(window.location.search)
  return p.get('cartId') || p.get('cart_id') || p.get('cart') || null
}

function PaymentReturnPage() {
  const navigate = useNavigate()
  const isInitialized = useAuthStore((s) => s.isInitialized)
  const user = useAuthStore((s) => s.user)
  const refreshUserData = useAuthStore((s) => s.refreshUserData)

  const [phase, setPhase] = useState<Phase>('checking')
  const [message, setMessage] = useState('')
  const cartId = useRef<string | null>(readCartId())
  const started = useRef(false)
  const cancelled = useRef(false)

  const goInside = useCallback(async () => {
    setPhase('success')
    confetti({ particleCount: 140, spread: 70, origin: { y: 0.6 }, colors: ['#2563eb', '#60a5fa', '#1e3a8a'] })
    await refreshUserData()
    const { profile } = useAuthStore.getState()
    // Onboarding pas encore fait → il démarre tout de suite.
    setTimeout(() => navigate({ to: profile?.onboarding_completed ? '/app/communaute' : '/onboarding' }), 1200)
  }, [navigate, refreshUserData])

  const check = useCallback(async () => {
    setPhase('checking')
    for (let i = 0; i < MAX_TRIES && !cancelled.current; i++) {
      let status
      try {
        status = await verifyMaketouPayment(cartId.current)
      } catch (e) {
        setMessage(e instanceof Error ? e.message : '')
        setPhase('error')
        return
      }

      if (status === 'activated') return goInside()
      if (status === 'failed') return setPhase('failed')
      if (status === 'unknown') {
        // Le webhook a peut-être déjà activé l'accès.
        await refreshUserData()
        if (useAuthStore.getState().isMember()) return goInside()
        return setPhase('failed')
      }
      // pending : on patiente puis on revérifie.
      await new Promise((r) => setTimeout(r, RETRY_EVERY_MS))
    }
    if (!cancelled.current) setPhase('waiting')
  }, [goInside, refreshUserData])

  useEffect(() => {
    if (!isInitialized) return
    if (!user) {
      navigate({ to: '/auth' })
      return
    }
    if (started.current) return
    started.current = true
    // Retire le cartId de la barre d'adresse (il reste en mémoire).
    window.history.replaceState({}, '', window.location.pathname)
    void check()
  }, [isInitialized, user, navigate, check])

  useEffect(
    () => () => {
      cancelled.current = true
    },
    [],
  )

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-12">
      <div className="w-full max-w-lg">
        <div className="flex justify-center">
          <BrandLogo size="md" variant="primary" />
        </div>

        <div
          className="mt-10 rounded-3xl border border-[var(--border)] bg-white p-8 text-center shadow-xl shadow-black/5"
          aria-live="polite"
        >
          {phase === 'checking' && (
            <State icon={<Loader2 className="h-7 w-7 animate-spin" />} title="Vérification de ton paiement…">
              Ne ferme pas cette page, ça prend quelques secondes.
            </State>
          )}

          {phase === 'success' && (
            <State icon={<CheckCircle2 className="h-7 w-7" />} title="Paiement confirmé !">
              Ton accès au Club IA est activé. On t'emmène découvrir comment tout fonctionne.
            </State>
          )}

          {phase === 'waiting' && (
            <State icon={<Clock className="h-7 w-7" />} title="Paiement en cours de confirmation">
              Ton opérateur Mobile Money n'a pas encore confirmé. Dès que c'est fait, ton accès s'active
              automatiquement.
              <Button onClick={() => void check()} className="mt-8 h-12 w-full rounded-2xl">
                <RefreshCw className="mr-2 h-4 w-4" />
                Vérifier à nouveau
              </Button>
            </State>
          )}

          {phase === 'failed' && (
            <State icon={<XCircle className="h-7 w-7" />} title="Le paiement n'a pas abouti" tone="error">
              Aucun montant n'a été validé. Tu peux relancer le paiement quand tu veux.
              <Button asChild className="mt-8 h-12 w-full rounded-2xl">
                <Link to="/abonnement">Réessayer le paiement</Link>
              </Button>
            </State>
          )}

          {phase === 'error' && (
            <State icon={<XCircle className="h-7 w-7" />} title="Vérification impossible" tone="error">
              {message || 'Une erreur est survenue pendant la vérification.'} Si tu as payé, ton accès
              s'activera automatiquement d'ici quelques minutes.
              <Button onClick={() => void check()} className="mt-8 h-12 w-full rounded-2xl">
                <RefreshCw className="mr-2 h-4 w-4" />
                Réessayer
              </Button>
            </State>
          )}
        </div>
      </div>
    </div>
  )
}

function State({
  icon,
  title,
  tone = 'default',
  children,
}: {
  icon: React.ReactNode
  title: string
  tone?: 'default' | 'error'
  children: React.ReactNode
}) {
  return (
    <>
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
          tone === 'error' ? 'bg-red-50 text-red-600' : 'bg-[var(--primary)]/10 text-[var(--primary)]'
        }`}
      >
        {icon}
      </div>
      <h1 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <div className="mt-3 text-[var(--muted-foreground)]">{children}</div>
    </>
  )
}
