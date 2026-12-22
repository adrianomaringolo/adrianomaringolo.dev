'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'

type ProofItem = { key: string; title: string; kind: string; description: string; url: string }

const awnings = ['var(--mint)', 'var(--pink)', 'var(--cyan)']

export function ProofSection() {
  const { t, raw } = useLocale()
  const items = raw<ProofItem[]>('proof.items') ?? []

  return (
    <section
      id="projetos"
      aria-labelledby="proof-heading"
      className="relative z-10 bg-[oklch(0.155_0.065_272)] px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="proof-heading" data-reveal className="sign-type text-[clamp(1.7rem,4vw,3.2rem)] leading-[1.06]">
              {t('proof.headline')}
            </h2>
            <p className="mt-4 text-lg text-chalk-soft">{t('proof.subline')}</p>
          </div>
          <a
            href="https://adrianomaringolo.dev/projects"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[15px] font-extrabold underline decoration-chalk/30 hover:decoration-saffron"
          >
            {t('proof.cta')}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-16 space-y-24">
          {items.map((item, i) => (
            <article key={item.key} data-reveal className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn('group relative block lg:col-span-8', i % 2 === 1 && 'lg:order-2 lg:col-start-5')}
              >
                <div className="awning" style={{ ['--awn' as string]: awnings[i % awnings.length] }} aria-hidden />
                <div className="overflow-hidden rounded-b-xl bg-enamel p-2.5 shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]">
                  <div className="flex items-center gap-3 px-2 pb-2">
                    <span className="truncate text-[12px] font-bold text-chalk-soft">{item.url.replace('https://', '')}</span>
                  </div>
                  <img
                    src={`/projects/${item.key}.webp`}
                    alt={t('proof.screenshotAlt').replace('{title}', item.title)}
                    loading="lazy"
                    className="aspect-[2/1] w-full rounded-md object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.015]"
                  />
                </div>
                <div
                  className={cn(
                    'absolute -bottom-8 w-[22%] min-w-[92px] overflow-hidden rounded-[1.1rem] border-4 border-cream bg-cream shadow-[0_18px_40px_-12px_oklch(0.04_0.05_275)]',
                    i % 2 === 1 ? '-left-3 lg:-left-6' : '-right-3 lg:-right-6',
                  )}
                >
                  <img src={`/projects/${item.key}-m.webp`} alt="" loading="lazy" className="aspect-[9/16] w-full rounded-[0.8rem] object-cover object-top" />
                </div>
              </a>

              <div className={cn('lg:col-span-4', i % 2 === 1 && 'lg:order-1 lg:col-start-1 lg:row-start-1')}>
                <p className="text-sm font-bold text-saffron">{item.kind}</p>
                <h3 className="mt-2 text-[1.85rem] leading-tight font-extrabold tracking-[-0.025em]">{item.title}</h3>
                <p className="mt-4 max-w-[46ch] leading-relaxed text-chalk-soft">{item.description}</p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-1 text-[15px] font-extrabold underline decoration-chalk/30 hover:decoration-saffron"
                >
                  {t('proof.visit')}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
