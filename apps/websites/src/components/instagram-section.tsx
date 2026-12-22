'use client'

import { useLocale } from '@/hooks/use-locale'
import { ArrowUpRight } from 'lucide-react'

const INSTAGRAM_URL = 'https://www.instagram.com/adrianomaringolo.dev/'

export function InstagramSection() {
  const { t, tList } = useLocale()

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
          <ul className="mt-7 flex flex-wrap gap-2">
            {tList('instagram.topics').map((topic) => (
              <li key={topic} className="rounded-lg border-2 border-chalk/20 px-3.5 py-1.5 text-sm font-bold">
                {topic}
              </li>
            ))}
          </ul>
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
        <div data-reveal className="overflow-hidden rounded-2xl border-4 border-cream shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)] lg:rotate-[1.5deg]">
          <img src="/images/instagram-feed.webp" alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </div>
      </div>
    </section>
  )
}
