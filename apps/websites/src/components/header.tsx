'use client'

import { LanguageToggle } from '@/components/language-toggle'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'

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

  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight * 5.4)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
        solid ? 'border-b border-line bg-ground-2/90 backdrop-blur-md' : 'border-b border-transparent',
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

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className="group flex items-baseline gap-1.5 text-sm font-bold text-chalk/90 hover:text-chalk"
            >
              <span className="tabular rounded bg-chalk/10 px-1.5 py-0.5 text-[11px] font-extrabold text-saffron group-hover:bg-saffron group-hover:text-enamel">
                {item.n}
              </span>
              {t(`nav.${item.key}`)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <LanguageToggle />
          <a
            href="#contato"
            className="rounded-xl bg-saffron px-3.5 py-2 text-sm font-extrabold whitespace-nowrap text-enamel transition-[transform,background-color] duration-200 ease-out-expo hover:bg-[oklch(0.88_0.17_82)] active:scale-[0.97] sm:px-4"
          >
            {t('nav.cta')}
          </a>
        </div>
      </div>
    </header>
  )
}
