'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'

const accents = ['var(--saffron)', 'var(--mint)', 'var(--cyan)', 'var(--violet)']

// Each layer is a drawn slab: a few skeleton shapes that hint at what lives there.
function Skeleton({ level }: { level: number }) {
  const bar = 'h-1.5 rounded-full bg-current opacity-60'
  if (level === 0)
    return (
      <div className="flex w-full items-center gap-3">
        <div className="h-8 w-10 rounded bg-current opacity-30" />
        <div className="flex-1 space-y-1.5">
          <div className={`${bar} w-3/4`} />
          <div className={`${bar} w-1/2`} />
        </div>
      </div>
    )
  if (level === 1)
    return (
      <div className="flex w-full items-center gap-3">
        <div className="flex-1 space-y-1.5">
          <div className="h-2.5 rounded bg-current opacity-30" />
          <div className="h-2.5 rounded bg-current opacity-30" />
        </div>
        <div className="grid h-7 w-7 place-items-center rounded-full bg-current opacity-70" />
      </div>
    )
  if (level === 2)
    return (
      <div className="flex w-full items-center justify-between gap-2">
        {['w-5', 'w-5', 'w-5'].map((w, i) => (
          <div key={i} className="flex flex-1 items-center gap-2">
            <div className={`h-6 ${w} rounded-md border-2 border-current opacity-70`} />
            {i < 2 && <div className="h-0.5 flex-1 bg-current opacity-40" />}
          </div>
        ))}
      </div>
    )
  return (
    <div className="grid w-full grid-cols-4 gap-1.5">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="h-3 rounded-sm bg-current" style={{ opacity: i % 3 === 0 ? 0.7 : 0.28 }} />
      ))}
    </div>
  )
}

export function AudienceSection() {
  const { t, tList, raw } = useLocale()
  const { setSelectedPackage } = useDemo()
  const [level, setLevel] = useState(0)

  const layers = raw<{ name: string; hint: string }[]>('audience.layers') ?? []
  const key = level <= 1 ? 'local' : 'company'
  const pkg = key === 'company' ? 'webapp' : null
  const href = key === 'company' ? '#contato' : '#pacotes'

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

        <div data-reveal className="mt-12 grid items-start gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          {/* Layer stack: click a slab or drag the slider; everything up to the level is lit */}
          <div>
            <ol className="relative space-y-3" aria-label={t('audience.sliderLabel')}>
              {layers.map((layer, i) => {
                const lit = i <= level
                return (
                  <li key={layer.name} style={{ marginLeft: `${(3 - i) * 0.9}rem` }}>
                    <button
                      type="button"
                      onClick={() => setLevel(i)}
                      aria-pressed={i === level}
                      aria-label={t('audience.layerAria').replace('{n}', String(i + 1)).replace('{name}', layer.name)}
                      className="group flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron"
                      style={{
                        borderColor: lit ? accents[i] : 'var(--line)',
                        color: lit ? accents[i] : 'var(--chalk-soft)',
                        background: lit ? 'color-mix(in oklab, var(--ground-2) 80%, currentColor 8%)' : 'var(--ground-2)',
                        opacity: lit ? 1 : 0.5,
                        transform: i === level ? 'translateX(0.6rem)' : 'none',
                        boxShadow: i === level ? '0 0 0 4px color-mix(in oklab, currentColor 18%, transparent)' : 'none',
                      }}
                    >
                      <span className="sign-type w-6 shrink-0 text-xl">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-extrabold text-chalk">{layer.name}</span>
                        <span className="mt-0.5 block text-sm text-chalk-soft">{layer.hint}</span>
                      </span>
                      <span className="hidden w-28 shrink-0 overflow-hidden sm:block">
                        <Skeleton level={i} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>

            <div className="mt-8 px-1">
              <div className="flex items-center justify-between text-sm font-extrabold text-chalk">
                <span>{t('audience.from')}</span>
                <span>{t('audience.to')}</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                aria-label={t('audience.sliderLabel')}
                aria-valuetext={layers[level]?.name}
                className="mt-2 h-2 w-full cursor-pointer accent-[var(--saffron)]"
              />
              <p className="mt-2 text-sm text-chalk-soft">{t('audience.sliderLabel')}</p>
            </div>
          </div>

          {/* Detail card swaps between the two audiences at the midpoint */}
          <article key={key} className="step-in">
            <div className="awning" style={{ ['--awn' as string]: key === 'local' ? 'var(--saffron)' : 'var(--violet)' }} aria-hidden />
            <div className="enamel-cream rounded-t-none p-6 sm:p-8" aria-live="polite">
              <h3 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.025em]">
                {t(`audience.${key}.title`)}
              </h3>
              <p className="mt-3 max-w-[52ch] leading-relaxed text-cream-soft">{t(`audience.${key}.body`)}</p>
              <ul className="mt-5 divide-y divide-cream-ink/15 border-y border-cream-ink/15">
                {tList(`audience.${key}.points`).map((point) => (
                  <li key={point} className="flex items-center gap-3 py-3 text-[15px] font-semibold">
                    <Check className="h-4 w-4 shrink-0 text-[oklch(0.5_0.14_160)]" />
                    {point}
                  </li>
                ))}
              </ul>
              <a
                href={href}
                onClick={() => pkg && setSelectedPackage(pkg)}
                className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-extrabold underline decoration-cream-ink/30 hover:decoration-cream-ink"
              >
                {t(`audience.${key}.cta`)}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
