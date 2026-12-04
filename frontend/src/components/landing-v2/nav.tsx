import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { BRAND, LINKS, SHOW_TESTIMONIALS, whatsappHref } from '@/data/landing'
import { CtaButton } from './ui'

const NAV_LINKS = [
  { label: 'Programme', href: '#programme' },
  ...(SHOW_TESTIMONIALS ? [{ label: 'Résultats', href: '#resultats' }] : []),
  { label: 'FAQ', href: '#faq' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-white/90 backdrop-blur transition-colors ${
        scrolled || open ? 'border-[var(--lv-line)]' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-4 sm:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label={`${BRAND.name} — haut de page`}>
          <img src="/brand/mark.png" alt="" width={36} height={36} className="size-8 shrink-0 sm:size-9" />
          <span className="min-w-0 leading-tight">
            <span className="block lv-h text-[17px] leading-none">{BRAND.name}</span>
            <span className="block truncate text-[10.5px] text-[var(--lv-muted)] sm:text-[11px]">{BRAND.tagline}</span>
          </span>
        </a>

        <nav aria-label="Navigation principale" className="ml-auto hidden items-center gap-7 text-[15px] font-medium md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-[var(--lv-accent)]">
              {l.label}
            </a>
          ))}
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--lv-accent)]">
            WhatsApp
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-6">
          <Link to={LINKS.login} className="hidden px-2 text-[15px] font-medium hover:text-[var(--lv-accent)] md:inline">
            Se connecter
          </Link>
          <CtaButton size="sm" variant="dark" />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-stone-100 md:hidden"
            aria-expanded={open}
            aria-controls="lv-mobile-menu"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="lv-mobile-menu" aria-label="Menu mobile" className="border-t border-[var(--lv-line)] bg-white md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-5 py-2 text-lg font-medium">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block py-3" onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="block py-3">
                WhatsApp
              </a>
            </li>
            <li>
              <Link to={LINKS.login} className="block py-3 text-[var(--lv-muted)]">
                Se connecter
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
