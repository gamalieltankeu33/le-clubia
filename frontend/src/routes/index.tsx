import { createFileRoute } from '@tanstack/react-router'
import { LandingPage } from '@/components/landing-v2/landing-page'

// Nouvelle landing (parcours de 90 jours). L'ancienne landing reste dans
// src/components/landing/ : elle n'est plus affichée mais n'a pas été supprimée.
export const Route = createFileRoute('/')({
  component: LandingPage,
})
