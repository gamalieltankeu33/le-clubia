import { cn } from '@/lib/utils'

/** Conteneur standard d'une page de l'espace membre. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-4 py-6 sm:px-6 lg:px-8 lg:py-8', className)}>{children}</div>
}

/** Titre de section, avec action facultative à droite. */
export function SectionTitle({
  title,
  subtitle,
  action,
  className,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-[var(--muted-foreground)] sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/** Bouton principal de l'espace membre (lien ou bouton). */
export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--club-accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60'

export const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--club-raised)] disabled:opacity-60'
