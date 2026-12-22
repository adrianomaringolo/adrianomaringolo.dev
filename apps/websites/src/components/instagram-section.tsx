'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

const INSTAGRAM_URL = 'https://www.instagram.com/adrianomaringolo.dev/'
const tones = ['var(--tomato)', 'var(--mint)', 'var(--pink)', 'var(--cyan)']

export function InstagramSection() {
  const { t, tList } = useLocale()
  const topics = tList('instagram.topics')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  // The feed tile advances on its own until the visitor touches it; off for reduced motion.
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setActive((a) => (a + 1) % Math.max(topics.length, 1)), 3200)
    return () => clearInterval(id)
  }, [paused, topics.length])

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-heading"
      className="relative z-10 bg-[oklch(0.14_0.06_272)] px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div data-reveal>
          <p className="text-sm font-extrabold text-saffron">@adrianomaringolo.dev</p>
          <h2 id="instagram-heading" className="sign-type mt-4 text-[clamp(1.5rem,3.4vw,2.6rem)] leading-[1.08] text-balance">
            {t('instagram.headline')}
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-chalk-soft">{t('instagram.subline')}</p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-9 inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-[15px] font-extrabold text-enamel transition-transform duration-200 ease-out-expo active:scale-[0.98]"
          >
            {t('instagram.cta')}
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div data-reveal onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div
            key={active}
            className="step-in sign-type grid aspect-square place-items-center rounded-2xl border-4 border-cream p-8 text-center text-[clamp(1.6rem,4vw,2.8rem)] leading-tight text-enamel shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]"
            style={{ background: tones[active % tones.length] }}
            aria-live="polite"
          >
            {topics[active]}
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {topics.map((topic, i) => (
              <li key={topic}>
                <button
                  type="button"
                  onClick={() => {
                    setActive(i)
                    setPaused(true)
                  }}
                  aria-pressed={i === active}
                  className={cn(
                    'rounded-lg border-2 px-3.5 py-1.5 text-sm font-bold transition-colors',
                    i === active ? 'border-saffron bg-saffron text-enamel' : 'border-chalk/20 hover:border-chalk/60',
                  )}
                >
                  {topic}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
