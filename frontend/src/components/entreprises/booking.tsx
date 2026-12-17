import { MessageCircle } from 'lucide-react'
import { LINKS } from '@/data/landing'
import { BOOKING } from '@/data/entreprises'

/**
 * Agenda Calendly intégré (iframe, aucun script tiers chargé).
 * Les questions de qualification sont posées par Calendly, dans le formulaire
 * du rendez-vous « Diagnostic IA offert ».
 */
function calendlyEmbedUrl(dark: boolean) {
  const params = new URLSearchParams({
    embed_domain: window.location.hostname,
    embed_type: 'Inline',
    hide_gdpr_banner: '1',
    primary_color: dark ? '3b82f6' : '2563eb',
    ...(dark ? { background_color: '1b1b1b', text_color: 'ededed' } : {}),
  })
  return `${BOOKING.calendlyLink.replace(/\/+$/, '')}?${params.toString()}`
}

const whatsappUrl = `${LINKS.whatsappContactFallback.replace(/\/+$/, '')}?text=${encodeURIComponent(
  'Bonjour, je souhaite réserver un diagnostic IA offert pour mon entreprise.',
)}`

/** Réservation du diagnostic : l'agenda Calendly, ou WhatsApp tant que le lien n'est pas renseigné. */
export function Booking({ dark }: { dark: boolean }) {
  if (BOOKING.calendlyLink.trim()) {
    return (
      <iframe
        title="Agenda de réservation du diagnostic IA"
        src={calendlyEmbedUrl(dark)}
        className="h-[1050px] w-full rounded-2xl sm:h-[760px]"
        loading="lazy"
      />
    )
  }

  return (
    <div className="py-6 text-center">
      <MessageCircle aria-hidden className="mx-auto size-10 text-[var(--lv-accent)]" />
      <p className="lv-h mt-4 text-2xl">Réservez votre créneau sur WhatsApp</p>
      <p className="mx-auto mt-2 max-w-md text-[var(--lv-muted)]">
        Écrivez-nous : nous vous proposons un créneau pour votre appel de {BOOKING.duration}.
      </p>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="lv-btn lv-btn-accent mt-6 min-h-12 px-6"
      >
        Écrire sur WhatsApp
      </a>
    </div>
  )
}
