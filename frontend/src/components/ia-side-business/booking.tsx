import { useEffect, useRef, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { LINKS } from '@/data/landing'
import { BOOKING } from '@/data/ia-side-business'

/**
 * Agenda Calendly intégré (iframe, aucun script tiers chargé).
 * Les questions de qualification sont posées par Calendly, dans le formulaire
 * du rendez-vous « Appel découverte ».
 */
function calendlyEmbedUrl(dark: boolean) {
  const params = new URLSearchParams({
    embed_domain: window.location.hostname,
    embed_type: 'Inline',
    hide_gdpr_banner: '1',
    // Le titre et la description sont déjà sur la page : l'agenda montre directement les dates.
    hide_event_type_details: '1',
    hide_landing_page_details: '1',
    primary_color: dark ? '3b82f6' : '2563eb',
    ...(dark ? { background_color: '1b1b1b', text_color: 'ededed' } : {}),
  })
  return `${BOOKING.calendlyLink.replace(/\/+$/, '')}?${params.toString()}`
}

const whatsappUrl = `${LINKS.whatsappContactFallback.replace(/\/+$/, '')}?text=${encodeURIComponent(
  'Bonjour, je souhaite réserver un appel découverte pour l’accompagnement IA Side Business.',
)}`

const MIN_HEIGHT = 620

/** Réservation de l’appel découverte : l'agenda Calendly, ou WhatsApp tant que le lien n'est pas renseigné. */
export function Booking({ dark }: { dark: boolean }) {
  const [loaded, setLoaded] = useState(false)
  const [height, setHeight] = useState(MIN_HEIGHT)
  const frame = useRef<HTMLIFrameElement>(null)

  // Calendly envoie la hauteur de son contenu : l'agenda s'agrandit (formulaire) sans barre de défilement.
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== 'https://calendly.com' || e.source !== frame.current?.contentWindow) return
      const data = e.data as { event?: string; payload?: { height?: string } } | null
      if (data?.event !== 'calendly.page_height') return
      const h = parseInt(data.payload?.height ?? '', 10)
      if (Number.isFinite(h)) setHeight(Math.max(MIN_HEIGHT, h))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  if (BOOKING.calendlyLink.trim()) {
    return (
      <div className="relative">
        {/* Connexions préparées dès l'ouverture de la page */}
        <link rel="preconnect" href="https://calendly.com" />
        <link rel="preconnect" href="https://assets.calendly.com" crossOrigin="" />
        {!loaded && (
          <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[var(--lv-muted)]">
            <span className="size-8 animate-spin rounded-full border-[3px] border-[var(--lv-line)] border-t-[var(--lv-accent)]" />
            <span className="text-sm">Chargement des créneaux…</span>
          </div>
        )}
        <iframe
          ref={frame}
          title="Agenda de réservation de l’appel découverte"
          src={calendlyEmbedUrl(dark)}
          onLoad={() => setLoaded(true)}
          style={{ height }}
          className={`w-full rounded-2xl transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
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
