import { createFileRoute, redirect } from '@tanstack/react-router'

// L'ancienne offre pour les entreprises est retirée : la page renvoie vers l'accompagnement IA Side Business.
export const Route = createFileRoute('/entreprises')({
  beforeLoad: () => {
    throw redirect({ to: '/ia-side-business', replace: true })
  },
})
