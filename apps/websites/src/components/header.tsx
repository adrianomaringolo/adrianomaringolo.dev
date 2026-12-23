'use client'

import { LanguageToggle } from '@/components/language-toggle'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// Menu entries, in page order.
const navItems = [
  { key: 'process', href: '#como-funciona' },
  { key: 'packages', href: '#pacotes' },
  { key: 'work', href: '#projetos' },
  { key: 'faq', href: '#perguntas' },
  { key: 'contact', href: '#contato' },
] as const

export function Header() {
  const { t } = useLocale()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight * 7.4)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // Close on Escape and lock page scroll while the menu is open.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <>
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
        solid || open ? 'border-b border-line bg-ground-2/95 backdrop-blur-md' : 'border-b border-transparent',
      )}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:rounded-md focus:bg-saffron focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-enamel"
      >
        {t('common.skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3.5 sm:gap-6 sm:px-6 lg:px-10">
        <a href="#top" className="flex items-baseline gap-2 text-sm font-extrabold tracking-tight whitespace-nowrap sm:text-[15px]">
          Adriano Maringolo
          <span className="hidden font-semibold text-chalk-soft sm:inline">/ websites</span>
        </a>

        <div className="flex items-center gap-2 sm:gap-4">
          <LanguageToggle />
          <a
            href="#contato"
            className="rounded-xl bg-saffron px-3 py-2 text-[13px] font-extrabold sm:text-sm whitespace-nowrap text-enamel transition-[transform,background-color] duration-200 ease-out-expo hover:bg-[oklch(0.88_0.17_82)] active:scale-[0.97] sm:px-4"
          >
            <span className="sm:hidden">{t('nav.ctaShort')}</span>
            <span className="hidden sm:inline">{t('nav.cta')}</span>
          </a>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t('nav.close') : t('nav.open')}
            className="grid h-10 w-10 place-items-center rounded-xl border-2 border-chalk/25 text-chalk transition-colors hover:border-saffron hover:text-saffron focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

    </header>
    <nav
      id="site-menu"
      aria-label="Main navigation"
      hidden={!open}
      className="step-in fixed inset-x-0 top-16 z-40 bottom-0 overflow-y-auto border-t border-line bg-ground-2/98 backdrop-blur-md"
    >
      <ul className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        {navItems.map((item) => (
          <li key={item.key} className="border-b border-line">
            <a
              href={item.href}
              onClick={() => setOpen(false)}
              className="group flex items-baseline py-5 hover:text-saffron"
            >
              <span className="sign-type text-[clamp(1.5rem,5vw,3rem)] leading-none">{t(`nav.${item.key}`)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
    </>
  )
}
