import { createFileRoute, redirect } from '@tanstack/react-router'

// Ancienne page profil : remplacée par /app/compte.
export const Route = createFileRoute('/app/profil')({
  beforeLoad: () => {
    throw redirect({ to: '/app/compte', search: { tab: undefined } })
  },
})
