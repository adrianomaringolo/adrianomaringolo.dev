'use client'

import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

type ProofItem = { key: string; title: string; kind: string; description: string; url: string; mobile?: boolean }

const awnings = ['var(--mint)', 'var(--pink)', 'var(--cyan)']

export function ProofSection() {
  const { t, raw } = useLocale()
  const items = raw<ProofItem[]>('proof.items') ?? []
  const [idx, setIdx] = useState(0)
  const [mobile, setMobile] = useState(false)
  const item = items[idx]
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 })
  const [, force] = useState(0)

  const slideEls = () => Array.from(track.current?.querySelectorAll<HTMLElement>('[data-slide]') ?? [])
  const centerOf = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2

  const anim = useRef(0)
  const animating = useRef(false)
  const target = useRef(0)

  // Own easing instead of native smooth scroll: snap-mandatory fights the
  // browser's smooth scroll and the active slide flickers mid-way.
  function go(i: number, instant = false) {
    const n = Math.max(0, Math.min(items.length - 1, i))
    const el = slideEls()[n]
    const t = track.current
    if (!el || !t) return
    target.current = n
    setIdx(n)
    const from = t.scrollLeft
    const to = centerOf(el) - t.clientWidth / 2
    cancelAnimationFrame(anim.current)
    if (instant || Math.abs(to - from) < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      t.scrollLeft = to
      return
    }
    animating.current = true
    t.style.scrollSnapType = 'none'
    const dur = Math.min(900, 450 + Math.abs(to - from) * 0.25)
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur)
      const e = 1 - Math.pow(1 - p, 4)
      t.scrollLeft = from + (to - from) * e
      if (p < 1) anim.current = requestAnimationFrame(step)
      else {
        animating.current = false
        t.style.scrollSnapType = ''
      }
    }
    anim.current = requestAnimationFrame(step)
  }

  function onScroll() {
    const t = track.current
    if (!t || animating.current) return
    const mid = t.scrollLeft + t.clientWidth / 2
    let best = 0
    let dist = Infinity
    slideEls().forEach((el, i) => {
      const d = Math.abs(centerOf(el) - mid)
      if (d < dist) { dist = d; best = i }
    })
    target.current = best
    setIdx(best)
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    drag.current = { active: true, moved: false, x: e.clientX, left: track.current?.scrollLeft ?? 0 }
    force((n) => n + 1)
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d.active || !track.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5) d.moved = true
    track.current.scrollLeft = d.left - dx
  }
  function onPointerEnd() {
    if (!drag.current.active) return
    drag.current.active = false
    force((n) => n + 1)
    go(idx)
    setTimeout(() => { drag.current.moved = false }, 0)
  }

  // Switching desktop/mobile changes slide widths: re-center the active one.
  useEffect(() => {
    const el = slideEls()[idx]
    const t = track.current
    if (el && t) t.scrollLeft = centerOf(el) - t.clientWidth / 2
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile])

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
          <div data-reveal className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-sm font-bold text-chalk-soft" aria-live="polite">
                {idx + 1} / {items.length}
              </p>
              <div className="flex items-center gap-3">
                <span className="inline-flex rounded-lg border-2 border-chalk/20 p-0.5 text-sm font-bold">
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
                </span>
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-label={d < 0 ? t('proof.prev') : t('proof.next')}
                    onClick={() => go(target.current + d)}
                    disabled={idx + d < 0 || idx + d >= items.length}
                    className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-chalk/30 transition-colors hover:border-saffron hover:text-saffron disabled:opacity-30 disabled:hover:border-chalk/30 disabled:hover:text-chalk"
                  >
                    {d < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={track}
              role="region"
              aria-roledescription="carousel"
              aria-label={t('proof.headline')}
              tabIndex={0}
              onScroll={onScroll}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); go(target.current + 1) }
                if (e.key === 'ArrowLeft') { e.preventDefault(); go(target.current - 1) }
              }}
              onPointerDown={(e) => { cancelAnimationFrame(anim.current); animating.current = false; if (track.current) track.current.style.scrollSnapType = ''; onPointerDown(e) }}
              onTouchStart={() => { cancelAnimationFrame(anim.current); animating.current = false; if (track.current) track.current.style.scrollSnapType = '' }}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
              className={cn(
                'no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-[7.5vw] py-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron sm:-mx-6 lg:-mx-10 lg:gap-8 lg:px-[15vw]',
                drag.current.active ? 'cursor-grabbing' : 'cursor-grab snap-x snap-mandatory',
              )}
            >
              {items.map((it, i) => {
                const on = i === idx
                const m = mobile && it.mobile !== false
                return (
                  <div
                    key={it.key}
                    data-slide
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} / ${items.length}: ${it.title}`}
                    onClick={() => { if (!on && !drag.current.moved) go(i) }}
                    className={cn(
                      'shrink-0 snap-center transition-[opacity,transform] duration-500 ease-out-expo will-change-transform',
                      m ? 'w-[min(62vw,300px)]' : 'w-[85vw] max-w-[860px] lg:w-[70vw]',
                      on ? 'scale-100 opacity-100' : 'scale-[0.92] cursor-pointer opacity-45 hover:opacity-70',
                    )}
                  >
                    <div className="awning" style={{ ['--awn' as string]: awnings[i % awnings.length] }} aria-hidden />
                    <div className="overflow-hidden rounded-b-xl bg-enamel p-2.5 shadow-[0_28px_50px_-24px_oklch(0.04_0.05_275)]">
                      <div className="px-2 pb-2">
                        <span className="block truncate text-[12px] font-bold text-chalk-soft">{it.url.replace('https://', '')}</span>
                      </div>
                      <a
                        href={it.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={on ? 0 : -1}
                        draggable={false}
                        onClick={(e) => { if (!on || drag.current.moved) e.preventDefault() }}
                        className="group block"
                      >
                        <img
                          src={`/projects/${it.key}${m ? '-m' : ''}.webp`}
                          alt={t('proof.screenshotAlt').replace('{title}', it.title)}
                          draggable={false}
                          loading={i < 2 ? 'eager' : 'lazy'}
                          className="mx-auto h-auto w-full select-none rounded-md"
                        />
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex justify-center gap-2" role="tablist" aria-label={t('proof.headline')}>
              {items.map((it, i) => (
                <button
                  key={it.key}
                  type="button"
                  role="tab"
                  aria-selected={i === idx}
                  aria-label={it.title}
                  onClick={() => go(i)}
                  className={cn('h-2.5 rounded-full transition-all', i === idx ? 'w-8 bg-saffron' : 'w-2.5 bg-chalk/30 hover:bg-chalk/60')}
                />
              ))}
            </div>

            <div key={item.key} className="step-in mx-auto mt-8 max-w-2xl text-center">
              <p className="text-sm font-bold text-saffron">{item.kind}</p>
              <h3 className="mt-2 text-[1.85rem] leading-tight font-extrabold tracking-[-0.025em]">{item.title}</h3>
              <p className="mx-auto mt-4 max-w-[52ch] leading-relaxed text-chalk-soft">{item.description}</p>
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
