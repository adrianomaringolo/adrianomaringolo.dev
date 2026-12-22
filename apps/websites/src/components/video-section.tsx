'use client'

import { useLocale } from '@/hooks/use-locale'
import { ArrowRight, Play } from 'lucide-react'
import { useRef, useState } from 'react'

export function VideoSection() {
  const { t, locale } = useLocale()
  const base = locale === 'en-US' ? 'casa-propria-en' : 'casa-propria'
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  function start() {
    setStarted(true)
    const v = ref.current
    if (v) {
      v.controls = true
      void v.play()
    }
  }

  return (
    <section
      id="casa-propria"
      aria-labelledby="video-heading"
      className="relative z-10 bg-[oklch(0.17_0.07_275)] px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <h2 id="video-heading" data-reveal className="sign-type text-[clamp(1.7rem,4vw,3.2rem)] leading-[1.06]">
          {t('video.headline')}
        </h2>
        <p data-reveal className="mt-4 max-w-[60ch] text-lg text-chalk-soft">
          {t('video.subline')}
        </p>

        <div data-reveal className="mt-10">
          <div className="awning" style={{ ['--awn' as string]: 'var(--saffron)' }} aria-hidden />
          <div className="relative overflow-hidden rounded-b-2xl bg-enamel p-2.5 shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
              <video
                key={base}
                ref={ref}
                preload="none"
                playsInline
                poster={`/video/${base}-poster.webp`}
                className="h-full w-full"
                aria-label={t('video.headline')}
              >
                <source src={`/video/${base}-hd.mp4`} type="video/mp4" media="(min-width: 1100px)" />
                <source src={`/video/${base}-web.mp4`} type="video/mp4" />
                <track kind="captions" />
              </video>
              {!started && (
                <button
                  type="button"
                  onClick={start}
                  aria-label={t('video.play')}
                  className="group absolute inset-0 flex items-center justify-center bg-enamel/20 transition-colors hover:bg-enamel/5"
                >
                  <span className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-cream bg-saffron text-enamel shadow-[0_18px_40px_-12px_oklch(0.04_0.05_275)] transition-transform duration-300 ease-out-expo group-hover:scale-110 group-active:scale-95 sm:h-28 sm:w-28">
                    <Play className="ml-1.5 h-10 w-10 fill-current sm:h-12 sm:w-12" />
                  </span>
                </button>
              )}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-semibold text-chalk-soft">{t('video.note')}</p>
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-2xl border-4 border-cream bg-saffron px-7 py-4 text-lg font-extrabold text-enamel transition-transform duration-300 ease-out-expo hover:-translate-y-0.5 active:scale-[0.98]"
            >
              {t('video.cta')}
              <ArrowRight className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
