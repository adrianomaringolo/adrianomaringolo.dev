'use client'

import { useLocale } from '@/hooks/use-locale'
import { localePaths } from '@/lib/seo'
import { cn } from '@/lib/utils'

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale()
  const other = locale === 'pt-BR' ? 'en-US' : 'pt-BR'

  // A real link to the other language's URL (crawlable, hreflang-tagged);
  // the click handler also remembers the choice for later visits.
  return (
    <a
      href={localePaths[other]}
      hrefLang={other}
      onClick={(e) => {
        e.preventDefault()
        setLocale(other)
      }}
      aria-label={t('common.changeLanguage')}
      className="flex h-8 items-center rounded-lg border-2 border-chalk/25 px-1 text-[11px] font-extrabold tracking-wide"
    >
      {(['pt-BR', 'en-US'] as const).map((l) => (
        <span
          key={l}
          className={cn('rounded px-2 py-0.5 transition-colors', locale === l ? 'bg-chalk text-enamel' : 'text-chalk-soft')}
        >
          {l === 'pt-BR' ? 'PT' : 'EN'}
        </span>
      ))}
    </a>
  )
}
