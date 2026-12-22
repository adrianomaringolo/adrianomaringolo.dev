'use client'

import { LanguageToggle } from '@/components/language-toggle'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// Street numbers: the menu is the list of addresses along the street, top to bottom.
const navItems = [
  { key: 'process', href: '#como-funciona', n: '100' },
  { key: 'packages', href: '#pacotes', n: '200' },
  { key: 'work', href: '#projetos', n: '300' },
  { key: 'faq', href: '#perguntas', n: '400' },
  { key: 'contact', href: '#contato', n: '500' },
] as const

export function Header() {
  const { t } = useLocale()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight * 5.4)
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-10">
        <a href="#top" className="flex items-baseline gap-2 text-[15px] font-extrabold tracking-tight whitespace-nowrap">
          Adriano Maringolo
          <span className="hidden font-semibold text-chalk-soft sm:inline">/ websites</span>
        </a>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <LanguageToggle />
          <a
            href="#contato"
            className="rounded-xl bg-saffron px-3.5 py-2 text-sm font-extrabold whitespace-nowrap text-enamel transition-[transform,background-color] duration-200 ease-out-expo hover:bg-[oklch(0.88_0.17_82)] active:scale-[0.97] sm:px-4"
          >
            {t('nav.cta')}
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
              className="group flex items-baseline gap-5 py-5 hover:text-saffron"
            >
              <span className="sign-type w-14 text-lg text-saffron sm:text-2xl">{item.n}</span>
              <span className="sign-type text-[clamp(1.5rem,5vw,3rem)] leading-none">{t(`nav.${item.key}`)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
    </>
  )
}
