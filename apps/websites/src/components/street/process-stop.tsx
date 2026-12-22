'use client'

import { useDemo, slugify } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { mapBuild, readStreetScroll } from './scene-state'

type Step = { title: string; description: string }

export function ProcessStop() {
  const { t, raw } = useLocale()
  const { displayName, segment } = useDemo()
  const steps = raw<Step[]>('stage.steps') ?? []
  const [build, setBuild] = useState(0)

  useEffect(() => {
    const update = () => setBuild(readStreetScroll().build)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const index = Math.min(5, Math.max(0, Math.round(build)))
  const current = steps[index]
  const pkg = segment.package
  const url = `${slugify(displayName)}.com.br`
  const works = Math.min(1, Math.max(0, (mapBuild(build) - 1.1) / 1.6))
  const plan = Math.min(1, Math.max(0, (build - 1.4) / 1.1))

  return (
    <section id="como-funciona" aria-labelledby="process-heading" className="relative z-10 h-[700svh]">
      <div className="sticky top-0 flex h-svh items-end px-4 pt-24 pb-5 sm:px-6 lg:items-center lg:px-10 lg:pb-0">
        <div className="mx-auto w-full max-w-7xl">
          <div className="enamel w-full p-5 sm:p-7 lg:max-w-[27rem]">
            <h2 id="process-heading" className="sign-type text-[clamp(1.15rem,2.2vw,1.55rem)] text-saffron">
              {t('stage.headline')}
            </h2>

            <ol aria-label={t('street.stepsLabel')} className="mt-4 flex gap-1.5">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  aria-current={i === index ? 'step' : undefined}
                  className={cn(
                    'h-1.5 flex-1 rounded-full transition-colors duration-300',
                    i < index ? 'bg-saffron' : i === index ? 'bg-chalk' : 'bg-chalk/20',
                  )}
                />
              ))}
            </ol>

            {current && (
              <div key={index} className="step-in mt-5">
                <p className="text-sm font-bold text-chalk-soft">
                  {index + 1} / {steps.length}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold tracking-[-0.02em]">{current.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-chalk-soft">{current.description}</p>

                {index === 0 && (
                  <dl className="mt-4 divide-y divide-chalk/15 rounded-xl bg-ground-2 px-4 text-sm">
                    <Row label={t('stage.brief.business')} value={displayName} />
                    <Row label={t('stage.brief.audience')} value={segment.audience} />
                    <Row label={t('stage.brief.goal')} value={segment.goal} />
                  </dl>
                )}

                {index === 1 && (
                  <dl className="mt-4 divide-y divide-chalk/15 rounded-xl bg-ground-2 px-4 text-sm">
                    <Row label={t('stage.proposal.scope')} value={t(`packages.scopeShort.${pkg}`)} />
                    <Row label={t('stage.proposal.deadline')} value={t(`packages.deadlineShort.${pkg}`)} />
                    <Row label={t('stage.proposal.value')} value={t('stage.proposal.valueText')} />
                    <Row label={t('stage.proposal.care')} value={t('stage.proposal.careText')} />
                    <div className="flex items-center gap-2 py-3 font-extrabold text-mint">
                      <Check className="h-4 w-4" />
                      {t('stage.proposal.approved')}
                    </div>
                  </dl>
                )}

                {index === 2 && (
                  <ul className="mt-4 space-y-2 rounded-xl bg-ground-2 p-4 text-sm">
                    {(['map', 'proto', 'approve'] as const).map((k, i) => {
                      const done = plan > 0.18 + i * 0.3
                      return (
                        <li key={k} className={cn('flex items-center gap-3 font-bold transition-colors duration-300', done ? 'text-chalk' : 'text-chalk-soft')}>
                          <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300', done ? 'border-mint bg-mint text-enamel' : 'border-chalk/30')}>
                            {done && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          {t(`stage.planning.${k}`)}
                        </li>
                      )
                    })}
                  </ul>
                )}

                {index === 3 && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm font-bold text-chalk-soft">
                      <span>{t('street.progress')}</span>
                      <span className="tabular">{Math.round(works * 100)}%</span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-chalk/15">
                      <div className="h-full rounded-full bg-saffron" style={{ width: `${works * 100}%` }} />
                    </div>
                  </div>
                )}

                {index === 4 && (
                  <div className="mt-4 rounded-xl bg-ground-2 p-4">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-mint">
                      <Check className="h-4 w-4" />
                      {t('stage.launched')}
                    </p>
                    <p className="mt-1 break-all font-extrabold text-chalk">{url}</p>
                    <p className="mt-1 text-sm text-chalk-soft">{t('stage.launchedDetail')}</p>
                  </div>
                )}

                {index === 5 && (
                  <div className="mt-4 space-y-4">
                    <p className="break-all font-extrabold text-saffron">{url}</p>
                    <p className="text-sm leading-relaxed text-chalk-soft">{t('stage.closing')}</p>
                    <a
                      href="#contato"
                      className="group inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-[15px] font-extrabold text-enamel transition-[transform] duration-200 ease-out-expo active:scale-[0.98]"
                    >
                      {t('stage.closingCta')}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="shrink-0 text-chalk-soft">{label}</dt>
      <dd className="text-right font-bold">{value}</dd>
    </div>
  )
}
