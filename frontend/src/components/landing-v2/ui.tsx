import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LINKS } from '@/data/landing'
import { PRICING } from '@/data/pricing'

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 sm:px-8', className)}>{children}</div>
}

export function SectionTitle({
  children,
  className,
  id,
}: {
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return (
    <h2 id={id} className={cn('lv-h text-[2.1rem] leading-[1.05] text-balance sm:text-5xl lg:text-[3.5rem]', className)}>
      {children}
    </h2>
  )
}

/** En-tête de section : titre à gauche, texte d'introduction à droite (empilés sur mobile). */
export function SectionHeader({
  title,
  intro,
  id,
  className,
}: {
  title: React.ReactNode
  intro?: React.ReactNode
  id?: string
  className?: string
}) {
  return (
    <div className={cn('lv-reveal grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16', className)}>
      <SectionTitle id={id}>{title}</SectionTitle>
      {intro && <p className="max-w-md text-[17px] leading-relaxed text-[var(--lv-muted)] lg:pb-2">{intro}</p>}
    </div>
  )
}

/**
 * Bouton « Commencer gratuitement » : crée un compte gratuit (catalogue
 * visible, formations gratuites ouvertes). `withPrice` est conservé pour
 * les appels existants mais n'affiche plus le prix.
 * - `accent` : bleu en relief (hero, prix, dernier appel)
 * - `dark`   : noir en relief (barre de navigation)
 * - `light`  : blanc en relief (sur fond sombre)
 */
export function CtaButton({
  variant = 'accent',
  size = 'lg',
  className,
}: {
  variant?: 'accent' | 'dark' | 'light'
  withPrice?: boolean
  size?: 'sm' | 'lg'
  className?: string
}) {
  return (
    <Link
      to={LINKS.start}
      className={cn(
        'lv-btn group shrink-0',
        variant === 'accent' && 'lv-btn-accent',
        variant === 'dark' && 'lv-btn-dark',
        variant === 'light' && 'lv-btn-light',
        size === 'lg' ? 'min-h-14 px-7 text-[17px]' : 'min-h-10 px-4 text-sm',
        className,
      )}
    >
      Commencer gratuitement
      {size === 'lg' && <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />}
    </Link>
  )
}

export function PaymentNote({ className }: { className?: string }) {
  return (
    <p className={cn('text-sm text-[var(--lv-muted)]', className)}>
      Paiement Mobile Money · {PRICING.mobileMoney.join(', ')}
    </p>
  )
}

/** Pastilles des moyens de paiement. [À REMPLIR : remplacer par les logos officiels] */
export function PaymentPills({ className }: { className?: string }) {
  const colors: Record<string, string> = {
    'Orange Money': '#FF7900',
    Wave: '#1DC8F2',
    MTN: '#FFCB05',
    Moov: '#0066B3',
  }
  return (
    <ul className={cn('flex flex-wrap justify-center gap-2', className)} aria-label="Moyens de paiement">
      {[...PRICING.mobileMoney, 'Carte bancaire'].map((m) => (
        <li
          key={m}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--lv-line)] bg-white px-2.5 py-1.5 text-xs font-medium"
        >
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: colors[m] ?? '#a3a3a3' }} />
          {m}
        </li>
      ))}
    </ul>
  )
}

/** Petit libellé en capitales, au-dessus des titres de carte. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('text-[11px] font-semibold tracking-[0.14em] text-[var(--lv-muted)] uppercase', className)}>
      {children}
    </p>
  )
}

/** Emplacement visible d'un contenu encore manquant. */
export function Todo({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-md border border-dashed border-amber-400 bg-amber-50 px-2 py-0.5 text-amber-900',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Affiche le texte tel quel, ou dans un cadre « à remplir » s'il contient [À REMPLIR. */
export function MaybeTodo({ text, className }: { text: string; className?: string }) {
  if (text.includes('[À REMPLIR')) return <Todo className={className}>{text}</Todo>
  return <span className={className}>{text}</span>
}
