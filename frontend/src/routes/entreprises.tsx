import { createFileRoute } from '@tanstack/react-router'
import { EntreprisesPage } from '@/components/entreprises/entreprises-page'

// Page « Le Club IA pour les entreprises » : offres et réservation du diagnostic IA offert.
export const Route = createFileRoute('/entreprises')({
  component: EntreprisesPage,
})
