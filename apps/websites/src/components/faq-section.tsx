'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowRight, Plus } from 'lucide-react'
import { useId, useState } from 'react'

type FaqItem = { key: string; question: string; answer?: string }
type Reason = { title: string; description: string }

export function FaqSection() {
  const { t, raw, tList } = useLocale()
  const items = raw<FaqItem[]>('faq.items') ?? []
  const reasons = raw<Reason[]>('why.reasons') ?? []
  const channels = tList('why.nodes')
  const [open, setOpen] = useState<string | null>('why')
  const baseId = useId()

  // FAQPage structured data: the page promises AEO/GEO, so it practices it.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer ?? reasons.map((r) => `${r.title}. ${r.description}`).join(' '),
      },
    })),
  }

  return (
    <section
      id="perguntas"
      aria-labelledby="faq-heading"
      className="relative z-10 bg-[oklch(0.17_0.07_272)] px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="faq-heading" data-reveal className="sign-type max-w-[12ch] text-[clamp(1.7rem,4vw,3.2rem)] leading-[1.06] text-balance">
            {t('faq.headline')}
          </h2>
          <p className="mt-6 text-chalk-soft">{t('faq.more')}</p>
          <a
            href="#contato"
            className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-extrabold underline decoration-chalk/30 hover:decoration-saffron"
          >
            {t('faq.moreCta')}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <ul className="divide-y-2 divide-line border-y-2 border-line">
          {items.map((item) => {
            const isOpen = open === item.key
            const panelId = `${baseId}-${item.key}`
            return (
              <li key={item.key}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : item.key)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.05rem] font-extrabold tracking-tight sm:text-lg"
                  >
                    {item.question}
                    <span
                      aria-hidden
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-[background-color,transform] duration-300 ease-out-expo',
                        isOpen ? 'rotate-45 bg-saffron text-enamel' : 'bg-chalk/10',
                      )}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  inert={!isOpen}
                  className={cn(
                    'grid transition-[grid-template-rows] duration-500 ease-out-expo',
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pb-6">
                      {item.answer ? (
                        <p className="max-w-[62ch] leading-relaxed text-chalk-soft">{item.answer}</p>
                      ) : (
                        <div>
                          <ul className="grid gap-5 sm:grid-cols-3">
                            {reasons.map((reason) => (
                              <li key={reason.title}>
                                <p className="font-extrabold text-saffron">{reason.title}</p>
                                <p className="mt-1.5 text-[15px] leading-relaxed text-chalk-soft">{reason.description}</p>
                              </li>
                            ))}
                          </ul>
                          <ul className="mt-6 flex flex-wrap gap-2" aria-label={t('why.diagramLabel')}>
                            <li className="rounded-lg bg-saffron px-3 py-1.5 text-sm font-extrabold text-enamel">{t('why.center')}</li>
                            {channels.map((channel) => (
                              <li key={channel} className="rounded-lg border-2 border-chalk/20 px-3 py-1.5 text-sm font-bold">
                                {channel}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
