'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

const INSTAGRAM_URL = 'https://www.instagram.com/adrianomaringolo.dev/'
const tones = ['var(--tomato)', 'var(--mint)', 'var(--pink)', 'var(--cyan)']

// Real covers of posts already published, grouped by the topics listed in instagram.topics.
const covers: { n: string; alt: string }[][] = [
  [
    { n: '13', alt: 'Post "Quanto custa fazer um site?"' },
    { n: '41', alt: 'Post "Wix ou site sob medida?"' },
    { n: '30', alt: 'Post "Um botão de WhatsApp vale mais que dez animações"' },
  ],
  [
    { n: '48', alt: 'Post "O que é desenvolvimento de software?"' },
    { n: '49', alt: 'Post "Como a gente cria software, por dentro"' },
    { n: '50', alt: 'Post "O que é código?"' },
  ],
  [
    { n: '14', alt: 'Post "Seu site é uma casa. A rede social, um aluguel"' },
    { n: '18', alt: 'Post "O que é presença digital?"' },
    { n: '56', alt: 'Post "Instagram é vitrine. Seu site é a loja."' },
  ],
  [
    { n: '37', alt: 'Post "O ChatGPT recomenda o seu negócio?"' },
    { n: '04', alt: 'Post "IA para humanos"' },
    { n: '32', alt: 'Post "A IA constrói. Quem decide é você"' },
  ],
]

export function InstagramSection() {
  const { t, tList } = useLocale()
  const topics = tList('instagram.topics')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [front, setFront] = useState(0)

  useEffect(() => setFront(0), [active])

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
            className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl border-4 border-cream shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]"
            style={{ background: tones[active % tones.length] }}
            aria-live="polite"
          >
            <div key={active} className="step-in relative h-[84%] w-[60%]">
              {(covers[active] ?? []).map((cover, i, all) => {
                const pos = (i - front + all.length) % all.length
                const fan = [
                  { x: 0, r: 0, z: 3 },
                  { x: 30, r: 6, z: 2 },
                  { x: -30, r: -6, z: 1 },
                ][pos]
                return (
                  <button
                    key={cover.n}
                    type="button"
                    onClick={() => {
                      setFront(i)
                      setPaused(true)
                    }}
                    aria-label={cover.alt}
                    className="absolute inset-0 overflow-hidden rounded-xl border-2 border-cream bg-cream shadow-[0_18px_36px_-14px_oklch(0.04_0.05_275)] transition-transform duration-500 ease-out-expo hover:-translate-y-1"
                    style={{ transform: `translateX(${fan.x}%) rotate(${fan.r}deg)`, zIndex: fan.z }}
                  >
                    <img src={`/instagram/post-${cover.n}.webp`} alt={cover.alt} loading="lazy" className="h-full w-full object-cover" />
                  </button>
                )
              })}
            </div>
            <span className="sign-type absolute bottom-3 left-3 rounded-lg bg-enamel px-3 py-1.5 text-sm text-saffron">
              {topics[active]}
            </span>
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
