'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { ArrowRight, Check } from 'lucide-react'

const panels = [
  { key: 'local', image: '/images/audience-local.webp', href: '#pacotes', pkg: null, awning: 'var(--saffron)' },
  { key: 'company', image: '/images/audience-company.webp', href: '#contato', pkg: 'webapp', awning: 'var(--violet)' },
] as const

export function AudienceSection() {
  const { t, tList } = useLocale()
  const { setSelectedPackage } = useDemo()

  return (
    <section
      aria-labelledby="audience-heading"
      className="relative z-10 bg-ground px-4 pt-6 pb-24 sm:px-6 lg:px-10 lg:pb-32"
    >
      <div className="awning absolute inset-x-0 top-0" style={{ ['--awn' as string]: 'var(--tomato)' }} aria-hidden />
      <div className="mx-auto max-w-7xl pt-20">
        <h2
          id="audience-heading"
          data-reveal
          className="sign-type max-w-[20ch] text-[clamp(1.7rem,4vw,3.2rem)] leading-[1.06] text-balance"
        >
          {t('audience.headline')}
        </h2>

        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-8">
          {panels.map((panel, i) => (
            <article key={panel.key} data-reveal className={i === 1 ? 'md:mt-16' : ''}>
              <div className="awning" style={{ ['--awn' as string]: panel.awning }} aria-hidden />
              <div className="enamel-cream rounded-t-none p-6 sm:p-8">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-ground-2">
                  <img
                    src={panel.image}
                    alt={t(`audience.${panel.key}.imageAlt`)}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-6 text-[1.7rem] leading-tight font-extrabold tracking-[-0.025em]">
                  {t(`audience.${panel.key}.title`)}
                </h3>
                <p className="mt-3 max-w-[52ch] leading-relaxed text-cream-soft">{t(`audience.${panel.key}.body`)}</p>
                <ul className="mt-5 divide-y divide-cream-ink/15 border-y border-cream-ink/15">
                  {tList(`audience.${panel.key}.points`).map((point) => (
                    <li key={point} className="flex items-center gap-3 py-3 text-[15px] font-semibold">
                      <Check className="h-4 w-4 shrink-0 text-[oklch(0.5_0.14_160)]" />
                      {point}
                    </li>
                  ))}
                </ul>
                <a
                  href={panel.href}
                  onClick={() => panel.pkg && setSelectedPackage(panel.pkg)}
                  className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-extrabold underline decoration-cream-ink/30 hover:decoration-cream-ink"
                >
                  {t(`audience.${panel.key}.cta`)}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
