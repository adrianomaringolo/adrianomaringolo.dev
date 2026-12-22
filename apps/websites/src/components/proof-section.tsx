'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'

type ProofItem = { key: string; title: string; kind: string; description: string; url: string; mobile?: boolean }

const awnings = ['var(--mint)', 'var(--pink)', 'var(--cyan)']

export function ProofSection() {
  const { t, raw } = useLocale()
  const items = raw<ProofItem[]>('proof.items') ?? []
  const [idx, setIdx] = useState(0)
  const [mobile, setMobile] = useState(false)
  const item = items[idx]
  const showMobile = mobile && item?.mobile !== false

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

        {item && (
          <div data-reveal className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              <div className="mb-5 flex flex-wrap items-center gap-2" role="tablist">
                {items.map((it, i) => (
                  <button
                    key={it.key}
                    type="button"
                    role="tab"
                    aria-selected={i === idx}
                    onClick={() => setIdx(i)}
                    className={cn(
                      'rounded-lg border-2 px-3.5 py-1.5 text-sm font-bold transition-colors',
                      i === idx ? 'border-saffron bg-saffron text-enamel' : 'border-chalk/20 hover:border-chalk/60',
                    )}
                  >
                    {it.title}
                  </button>
                ))}
                {item.mobile !== false && <span className="ml-auto inline-flex rounded-lg border-2 border-chalk/20 p-0.5 text-sm font-bold">
                  {[false, true].map((m) => (
                    <button
                      key={String(m)}
                      type="button"
                      aria-pressed={mobile === m}
                      onClick={() => setMobile(m)}
                      className={cn('rounded-md px-3 py-1', mobile === m ? 'bg-chalk text-enamel' : 'text-chalk-soft')}
                    >
                      {m ? t('proof.mobile') : t('proof.desktop')}
                    </button>
                  ))}
                </span>}
              </div>
              <div className="awning" style={{ ['--awn' as string]: awnings[idx % awnings.length] }} aria-hidden />
              <div className="overflow-hidden rounded-b-xl bg-enamel p-2.5 shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]">
                <div className="px-2 pb-2">
                  <span className="truncate text-[12px] font-bold text-chalk-soft">{item.url.replace('https://', '')}</span>
                </div>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <img
                    key={`${item.key}-${showMobile}`}
                    src={`/projects/${item.key}${showMobile ? '-m' : ''}.webp`}
                    alt={t('proof.screenshotAlt').replace('{title}', item.title)}
                    className={cn(
                      'step-in mx-auto w-full rounded-md transition-transform duration-700 ease-out-expo group-hover:scale-[1.015]',
                      showMobile ? 'h-auto max-h-[70vh] w-auto max-w-full' : 'h-auto',
                    )}
                  />
                </a>
              </div>
            </div>

            <div key={item.key} className="step-in lg:col-span-4 lg:pt-14">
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
          </div>
        )}

        <a
          href="https://adrianomaringolo.dev/projects"
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-16 flex items-center justify-between gap-6 rounded-3xl border-4 border-cream bg-saffron px-7 py-8 text-enamel shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)] transition-transform duration-300 ease-out-expo hover:-translate-y-1 active:scale-[0.99] sm:px-12 sm:py-12"
        >
          <span className="sign-type text-[clamp(1.3rem,3.4vw,2.6rem)] leading-tight text-balance">{t('proof.bigCta')}</span>
          <ArrowUpRight className="h-9 w-9 shrink-0 transition-transform duration-300 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1 sm:h-14 sm:w-14" />
        </a>
      </div>
    </section>
  )
}
