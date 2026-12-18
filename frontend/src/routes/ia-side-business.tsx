import { createFileRoute } from '@tanstack/react-router'
import { IaSideBusinessPage } from '@/components/ia-side-business/ia-side-business-page'

// Accompagnement individuel 6 mois « IA Side Business » : présentation et réservation de l'appel découverte.
export const Route = createFileRoute('/ia-side-business')({
  component: IaSideBusinessPage,
})
