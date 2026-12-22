'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { segmentAccent } from './scene-state'

const tabColors: Record<string, string> = {
  saude: 'var(--mint)',
  alimentacao: 'var(--saffron)',
  comercio: 'var(--pink)',
  startup: 'var(--violet)',
  portfolio: 'var(--cyan)',
}

export function HeroStop() {
  const { t } = useLocale()
  const { name, setName, segments, segmentKey, setSegmentKey, segment } = useDemo()

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative z-10 flex h-svh min-h-[640px] flex-col px-4 pt-24 pb-6 sm:px-6 lg:px-10"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <div className="hero-rise enamel-cream max-w-[34rem] p-5 sm:p-7" style={{ animationDelay: '60ms' }}>
          <p className="flex items-center gap-2.5 text-sm font-bold text-cream-soft">
            <span aria-hidden className="bulb inline-block h-2.5 w-2.5 rounded-full bg-tomato" />
            {t('hero.availability')}
          </p>
          <h1
            id="hero-heading"
            className="mt-3 text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance"
          >
            {t('hero.headline')}
          </h1>
          <p className="mt-3 hidden sm:block max-w-[44ch] text-[15px] leading-relaxed text-cream-soft sm:text-base">
            {t('hero.subline')}
          </p>
        </div>

        <div className="mt-auto">
          <div
            className="hero-rise enamel mx-auto w-full max-w-5xl p-4 sm:p-6"
            style={{ animationDelay: '220ms' }}
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_auto] lg:items-end">
              <div>
                <label htmlFor="business-name" className="text-sm font-bold text-chalk-soft">
                  {t('hero.builderLabel')}
                </label>
                <input
                  id="business-name"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 26))}
                  placeholder={segment.defaultName}
                  autoComplete="off"
                  spellCheck={false}
                  className="sign-type mt-2 w-full rounded-xl border-2 border-chalk/25 bg-ground-2 px-4 py-3 text-[clamp(1.1rem,2.4vw,1.7rem)] text-chalk outline-none transition-colors placeholder:text-chalk/35 focus:border-saffron"
                  style={{ caretColor: segmentAccent[segmentKey] }}
                />
                <div role="group" aria-label={t('hero.segmentLabel')} className="mt-3 flex flex-wrap gap-2">
                  {segments.map((s) => {
                    const on = s.key === segmentKey
                    return (
                      <button
                        key={s.key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSegmentKey(s.key)}
                        className={cn(
                          'rounded-lg border-2 px-3.5 py-2 text-sm font-bold transition-[background-color,color,transform] duration-200 ease-out-expo active:scale-[0.97]',
                          on
                            ? 'border-transparent text-enamel'
                            : 'border-chalk/20 text-chalk hover:border-chalk/60',
                        )}
                        style={on ? { backgroundColor: tabColors[s.key] } : undefined}
                      >
                        {s.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:flex-col lg:items-stretch">
                <a
                  href="#contato"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-saffron px-6 py-3.5 text-base font-extrabold text-enamel transition-[transform,background-color] duration-200 ease-out-expo hover:bg-[oklch(0.88_0.17_82)] active:scale-[0.98]"
                >
                  {t('hero.ctaPrimary')}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                </a>
                <a
                  href="#pacotes"
                  className="text-center text-[15px] font-bold text-chalk underline decoration-chalk/35 hover:decoration-saffron"
                >
                  {t('hero.ctaSecondary')}
                </a>
              </div>
            </div>
          </div>
          <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-chalk-soft">
            {t('hero.scrollHint')}
            <ArrowDown className="h-4 w-4" />
          </p>
        </div>
      </div>
    </section>
  )
}
