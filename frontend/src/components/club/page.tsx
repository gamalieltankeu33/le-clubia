import { cn } from '@/lib/utils'

/** Conteneur standard d'une page de l'espace membre. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-4 pb-10 pt-6 lg:px-6 lg:pt-8', className)}>{children}</div>
}

/** Grand titre de page, centré (Guides, Événements…). */
export function PageHero({
  title,
  subtitle,
  children,
  className,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn('flex flex-col items-center py-8 text-center lg:py-12', className)}>
      <h1 className={heroTitle}>{title}</h1>
      {children}
      {subtitle && <p className="mt-4 max-w-[602px] text-[16px] font-medium leading-6 tracking-[-0.01em] text-[var(--g11)] md:text-[17px]">{subtitle}</p>}
    </header>
  )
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
        <h2 className={sectionTitle}>{title}</h2>
        {subtitle && <p className="mt-2 text-[15px] text-[var(--g11)]">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/** Titre principal d'une page héro (64 px, graisse 500, serré). */
export const heroTitle =
  'max-w-[980px] text-balance text-[clamp(34px,7.4vw,52px)] font-medium leading-[0.95] tracking-[-0.03em] text-[var(--g12)] lg:text-[64px]'

/** Grand titre de section (jusqu'à 58 px, graisse 600). */
export const sectionTitleLarge =
  'text-balance text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-[var(--g12)] min-[761px]:text-[clamp(42px,4vw,58px)]'

/** Titre de section courant (24 px). */
export const sectionTitle = 'text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[var(--g12)] sm:text-[24px]'

/** Bouton d'action principal : couleur du Club, coins 10 px. */
export const primaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[var(--club-accent)] px-4 text-[14px] font-medium tracking-[-0.004em] text-white transition-colors hover:brightness-110 disabled:opacity-60'

/** Grand bouton d'appel (héros, fin de page). */
export const primaryButtonLarge =
  'inline-flex h-12 items-center justify-center gap-2 rounded-[12px] bg-[var(--club-accent)] px-5 text-[18px] font-medium tracking-[-0.012em] text-white transition-colors hover:brightness-110 disabled:opacity-60'

/** Bouton neutre plein (gris le plus contrasté). */
export const solidButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-[var(--g12)] px-3 text-[14px] font-medium tracking-[-0.004em] text-[var(--g1)] transition-opacity hover:opacity-90 disabled:opacity-60'

/** Bouton secondaire : contour fin, fond carte. */
export const secondaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[var(--ga5)] bg-[var(--g2)] px-4 text-[14px] font-medium tracking-[-0.004em] text-[var(--g12)] transition-colors hover:bg-[var(--g3)] disabled:opacity-60'

/** Champ de recherche : 40 px, coins 10 px, fond gris 3. */
export const searchField =
  'h-10 w-full rounded-[10px] border border-[var(--ga5)] bg-[var(--g3)] pl-9 pr-3 text-[14px] tracking-[-0.008em] text-[var(--g12)] outline-none transition placeholder:text-[var(--g9)] focus:border-[var(--ga6)]'

/** Pastille de filtre. */
export function chipClass(active: boolean) {
  return cn(
    'h-8 shrink-0 rounded-[8px] border px-3 text-[13px] font-medium transition-colors',
    active
      ? 'border-[var(--ga6)] bg-[var(--ga4)] text-[var(--g12)]'
      : 'border-[var(--ga5)] bg-transparent text-[var(--g11)] hover:bg-[var(--ga3)] hover:text-[var(--g12)]',
  )
}

/** Carte de base : fond gris 2, contour translucide, coins 12 px. */
export const cardFrame = 'rounded-[12px] border border-[var(--ga5)] bg-[var(--g2)]'
