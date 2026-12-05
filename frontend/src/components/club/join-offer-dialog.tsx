import { useEffect, useMemo, useState } from 'react'
import { create } from 'zustand'
import { useQuery } from '@tanstack/react-query'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Loader2, Lock, X } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { fetchActivePricingPlans } from '@/lib/pricing-queries'
import { MAKETOU_PLAN_IDS, createMaketouCheckout, type MaketouPlanId } from '@/lib/maketou'
import { WELCOME_OFFER, discountedPrice, formatEuro, isOfferActive } from '@/lib/offer'
import { primaryButtonLarge } from '@/components/club/page'
import { cn } from '@/lib/utils'

// Prix de secours si la base ne répond pas (mêmes valeurs que la table pricing_plans).
const FALLBACK: Record<MaketouPlanId, { price: number; months: number }> = {
  trial: { price: 30, months: 1 },
  trimestrial: { price: 100, months: 3 },
}

const PLAN_NAMES: Record<MaketouPlanId, string> = { trial: '1 mois', trimestrial: '3 mois' }

// Grain léger posé sur la carte citron.
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const LIME =
  'radial-gradient(80% 65% at 85% 0%, #ECFF6E 0%, rgba(236,255,110,0) 75%), radial-gradient(90% 90% at 0% 100%, #4D5A12 0%, rgba(77,90,18,0) 70%), linear-gradient(#D4F048 0%, #ADC838 45%, #7F9326 100%)'

const useJoinOfferStore = create<{ open: boolean; setOpen: (v: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}))

/** Ouvre le pop-up « Rejoindre » depuis n'importe quel bouton de l'espace membre. */
export function openJoinOffer() {
  useJoinOfferStore.getState().setOpen(true)
}

/**
 * Pop-up « Rejoindre Le Club » : choix de la formule, prix barré pendant
 * l'offre, compte à rebours. « Continuer » ouvre directement le paiement
 * Maketou ; après paiement, Maketou renvoie sur /paiement, qui active
 * l'accès puis ouvre l'onboarding (ou l'accueil).
 * Monté une seule fois, dans AppShell.
 */
export function JoinOfferDialog() {
  const open = useJoinOfferStore((s) => s.open)
  const onOpenChange = useJoinOfferStore((s) => s.setOpen)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const [selected, setSelected] = useState<MaketouPlanId>(WELCOME_OFFER.planId)
  const [saving, setSaving] = useState(false)
  const remaining = useCountdown(open)
  const offerOn = remaining > 0

  const { data } = useQuery({
    queryKey: ['abonnement-pricing-plans'],
    queryFn: fetchActivePricingPlans,
    staleTime: 5 * 60_000,
    enabled: open,
  })

  const plans = useMemo(
    () =>
      MAKETOU_PLAN_IDS.map((id) => {
        const row = data?.find((p) => p.id === id)
        return { id, price: row?.price_xof ?? FALLBACK[id].price, months: row?.duration_months ?? FALLBACK[id].months }
      }),
    [data],
  )

  async function goToPayment() {
    if (!user?.email || saving) return
    setSaving(true)
    try {
      // Garde la formule choisie sur le profil (utilisée par la suite du parcours).
      await supabase.from('profiles').update({ desired_plan_id: selected }).eq('id', user.id)
      const { url } = await createMaketouCheckout({
        planId: selected,
        email: user.email,
        firstName: profile?.first_name || '',
        lastName: profile?.last_name || '',
      })
      window.location.href = url
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible d'ouvrir le paiement. Réessaie.")
      setSaving(false)
    }
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[464px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[24px] border border-[var(--ga5)] bg-[var(--g2)] p-6 text-[var(--g12)] shadow-[0_24px_80px_rgba(0,0,0,0.35)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-8"
        >
          <DialogPrimitive.Close
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[var(--g11)] transition hover:bg-[var(--ga3)] hover:text-[var(--g12)]"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>

          <DialogPrimitive.Title className="pr-8 text-[28px] font-semibold leading-[1.25] tracking-[-0.02em]">
            Rejoins Le Club IA
            <br />
            et sa communauté
          </DialogPrimitive.Title>
          <p className="mt-1.5 text-[16px] leading-[26px] text-[var(--g11)]">Apprends l'IA et construis de vrais projets.</p>

          <p className="mt-6 text-[16px] font-medium">Choisis ta formule</p>
          <div role="radiogroup" aria-label="Formule" className="mt-3 flex flex-col gap-3">
            {plans.map((plan) => {
              const isSel = plan.id === selected
              const promo = offerOn && plan.id === WELCOME_OFFER.planId
              const per = plan.months === 1 ? 'mois' : `${plan.months} mois`
              if (isSel) {
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked
                    className="relative overflow-hidden rounded-[24px] px-4 pb-5 pt-3 text-left shadow-[0_0_44px_rgba(205,255,64,0.38)]"
                    style={{ backgroundImage: LIME }}
                  >
                    <span aria-hidden className="absolute inset-0 opacity-35 mix-blend-overlay" style={{ backgroundImage: NOISE }} />
                    <span className="relative block text-[40px] font-medium leading-[48px] tracking-[-1px] text-[#090A0A]">
                      {PLAN_NAMES[plan.id]}
                    </span>
                    <span className="relative mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      {promo ? (
                        <>
                          <s className="text-[36px] font-medium leading-9 text-[rgba(240,255,170,0.55)] decoration-[rgba(240,255,170,0.55)]">
                            <span className="sr-only">Prix normal </span>
                            {formatEuro(plan.price)}
                          </s>
                          <span className="text-[36px] font-medium leading-9 text-white">
                            <span className="sr-only">Ton prix </span>
                            {formatEuro(discountedPrice(plan.price))}
                          </span>
                          <span className="text-[16px] font-medium tracking-[-0.008em] text-white/90">le premier mois</span>
                        </>
                      ) : (
                        <>
                          <span className="text-[36px] font-medium leading-9 text-white">{formatEuro(plan.price)}</span>
                          <span className="text-[16px] font-medium tracking-[-0.008em] text-white/90">/ {per}</span>
                        </>
                      )}
                    </span>
                  </button>
                )
              }
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={false}
                  onClick={() => setSelected(plan.id)}
                  className="flex items-center gap-4 rounded-[8px] border border-[var(--ga5)] px-4 py-3 text-left transition-colors hover:bg-[var(--ga3)]"
                >
                  <span className="h-5 w-5 shrink-0 rounded-full border border-[var(--ga7)] bg-[var(--ga3)]" />
                  <span className="flex flex-1 items-center justify-between gap-3">
                    <span className="text-[16px] font-medium">{PLAN_NAMES[plan.id]}</span>
                    <span className="text-[16px]">
                      {promo ? (
                        <>
                          <s className="mr-1.5 text-[var(--g9)]">{formatEuro(plan.price)}</s>
                          {formatEuro(discountedPrice(plan.price))}
                          <span className="text-[12px] text-[var(--g11)]"> le 1er mois</span>
                        </>
                      ) : (
                        <>
                          {formatEuro(plan.price)}
                          <span className="text-[12px] text-[var(--g11)]"> / {per}</span>
                        </>
                      )}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {offerOn && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="text-[14px] text-[var(--g11)]">Ton offre se termine dans</span>
              <Countdown ms={remaining} />
            </div>
          )}

          <button type="button" onClick={goToPayment} disabled={saving} className={cn(primaryButtonLarge, 'mt-6 w-full')}>
            {saving && <Loader2 className="h-5 w-5 animate-spin" />}
            {saving ? 'Ouverture du paiement…' : 'Continuer'}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-[var(--g11)]">
            <Lock className="h-3.5 w-3.5" />
            Paiement sécurisé via Maketou
          </p>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Millisecondes restantes avant la fin de l'offre (0 si terminée). */
export function useCountdown(enabled = true): number {
  const end = new Date(WELCOME_OFFER.endsAt).getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled || !isOfferActive()) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [enabled])
  return Math.max(0, end - now)
}

/** Compteur « 08h 44m 05s » (avec les jours s'il reste plus de 24 h). */
export function Countdown({ ms, className }: { ms: number; className?: string }) {
  const s = Math.floor(ms / 1000)
  const parts: [number, string][] = [
    [Math.floor(s / 86400), 'j'],
    [Math.floor((s % 86400) / 3600), 'h'],
    [Math.floor((s % 3600) / 60), 'm'],
    [s % 60, 's'],
  ]
  const shown = parts[0][0] > 0 ? parts : parts.slice(1)
  return (
    <div className={cn('flex h-8 items-stretch overflow-hidden rounded-[10px] bg-[var(--g3)]', className)} role="timer">
      {shown.map(([v, unit], i) => (
        <span
          key={unit}
          className={cn(
            'flex items-center px-2 text-[14px] font-medium leading-5 tabular-nums text-[var(--g12)]',
            i > 0 && 'border-l border-[var(--ga4)]',
          )}
        >
          {String(v).padStart(2, '0')}
          <span className="text-[var(--g11)]">{unit}</span>
        </span>
      ))}
    </div>
  )
}
