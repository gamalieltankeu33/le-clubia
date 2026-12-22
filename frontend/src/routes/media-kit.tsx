import { createFileRoute } from '@tanstack/react-router'
import { MediaKitPage } from '@/components/media-kit/media-kit-page'

// Media kit de Gamaliel, à envoyer aux marques (anglais par défaut, ?lang=fr pour le français).
export const Route = createFileRoute('/media-kit')({
  component: MediaKitPage,
})
