'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { cn } from '@/lib/utils'
import {
  ArrowRight,
  Check,
  Contact,
  Gauge,
  Megaphone,
  MessageSquareText,
  Newspaper,
  Palette,
  Plus,
  Search,
  Server,
  Smartphone,
  Sparkles,
  Target,
  Video,
  type LucideIcon,
} from 'lucide-react'

const packageKeys = ['site', 'landing', 'webapp'] as const

// Each package is its own shopfront: its own awning colour and height, like buildings on a street.
const shopStyle = {
  site: { awning: 'var(--tomato)', offset: 'md:mt-0' },
  landing: { awning: 'var(--saffron)', offset: 'md:mt-14' },
  webapp: { awning: 'var(--violet)', offset: 'md:mt-6' },
} as const

type Item = { key: string; title: string; description: string }

const addonIcons: Record<string, LucideIcon> = { blog: Newspaper, crm: Contact, launch: Megaphone, tracking: Target, video: Video, brand: Palette }
const includedIcons: Record<string, LucideIcon> = {
  responsive: Smartphone,
  seo: Search,
  aeo: MessageSquareText,
  geo: Sparkles,
  performance: Gauge,
  hosting: Server,
}

export function PackagesSection() {
  const { t, tList, raw } = useLocale()
  const included = raw<Item[]>('packages.included.items') ?? []
  const addons = raw<Item[]>('packages.addons.items') ?? []
  const { segment, selectedPackage, setSelectedPackage, selectedAddons, toggleAddon } = useDemo()

  return (
    <section
      id="pacotes"
      aria-labelledby="packages-heading"
      className="relative z-10 bg-[oklch(0.17_0.07_272)] px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
          <h2
            id="packages-heading"
            data-reveal
            className="sign-type max-w-[18ch] text-[clamp(1.7rem,4vw,3.2rem)] leading-[1.06] text-balance"
          >
            {t('packages.headline')}
          </h2>
          <p data-reveal className="max-w-[46ch] text-lg leading-relaxed text-chalk-soft lg:justify-self-end">
            {t('packages.subline')}
          </p>
        </div>

        <div className="mt-16 grid items-start gap-10 md:grid-cols-3 md:gap-6">
          {packageKeys.map((key) => {
            const matched = selectedPackage ? selectedPackage === key : segment.package === key
            const style = shopStyle[key]
            return (
              <article key={key} data-reveal className={cn('relative', style.offset)}>
                {/* roof line + sign */}
                <div className="enamel rounded-b-none px-5 py-4 text-center">
                  <h3 className="sign-type text-[clamp(1.05rem,1.7vw,1.35rem)] text-saffron">{t(`packages.${key}.name`)}</h3>
                </div>
                <div className="awning" style={{ ['--awn' as string]: style.awning }} aria-hidden />
                <div
                  className={cn(
                    'enamel-cream flex flex-col rounded-t-none p-6 sm:p-7',
                    matched && 'outline-[3px] outline-offset-4 outline-saffron',
                  )}
                  style={matched ? { outlineStyle: 'solid' } : undefined}
                >
                  <p className="min-h-[3.2em] text-[15px] leading-snug text-cream-soft">{t(`packages.${key}.tagline`)}</p>
                  <p className="tabular mt-5 text-[1.85rem] leading-none font-extrabold tracking-[-0.03em]">
                    {t(`packages.${key}.price`)}
                  </p>
                  <p className="mt-2 text-[15px] font-semibold text-cream-soft">{t(`packages.${key}.maintenance`)}</p>

                  <ul className="mt-6 flex-1 space-y-3">
                    {tList(`packages.${key}.features`).map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-[15px] leading-snug font-semibold">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.5_0.14_160)]" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    aria-pressed={selectedPackage === key}
                    onClick={() => setSelectedPackage(selectedPackage === key ? '' : key)}
                    className={cn(
                      'mt-6 rounded-xl border-2 px-5 py-2.5 text-[15px] font-extrabold transition-colors',
                      selectedPackage === key
                        ? 'border-cream-ink bg-cream-ink text-cream'
                        : 'border-cream-ink/25 text-cream-ink hover:border-cream-ink',
                    )}
                  >
                    {selectedPackage === key ? t('packages.summary.selected') : t('packages.summary.select')}
                  </button>
                  <a
                    href="#contato"
                    onClick={() => setSelectedPackage(key)}
                    className={cn(
                      'group mt-3 inline-flex items-center justify-between gap-2 rounded-xl px-5 py-3 text-[15px] font-extrabold transition-[background-color,transform] duration-200 ease-out-expo active:scale-[0.98]',
                      matched
                        ? 'bg-enamel text-saffron'
                        : 'bg-cream-ink/10 text-cream-ink hover:bg-cream-ink hover:text-cream',
                    )}
                  >
                    {t(`packages.${key}.cta`)}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>

        <div data-reveal className="mt-14 rounded-2xl border-2 border-line bg-ground p-6 sm:p-8">
          <h3 className="text-lg font-extrabold">{t('packages.included.title')}</h3>
          <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {included.map((item) => {
              const Icon = includedIcons[item.key] ?? Check
              return (
                <li key={item.key} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-saffron text-enamel">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-extrabold">{item.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-chalk-soft">{item.description}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-6 space-y-1 text-sm text-chalk-soft">
          <p>{t('packages.disclaimer')}</p>
          <p>{t('packages.domainNote')}</p>
        </div>

        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="sign-type text-[clamp(1.2rem,2.4vw,1.8rem)]">{t('packages.addons.title')}</h3>
            <p className="max-w-[44ch] text-chalk-soft">{t('packages.addons.subline')}</p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((addon) => {
              const Icon = addonIcons[addon.key] ?? Plus
              const added = selectedAddons.includes(addon.key)
              return (
                <li key={addon.key} className="flex flex-col rounded-2xl border-2 border-line bg-ground p-5">
                  <Icon className="h-6 w-6 text-saffron" strokeWidth={2} />
                  <p className="mt-4 text-lg font-extrabold tracking-tight">{addon.title}</p>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-chalk-soft">{addon.description}</p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-chalk-soft">{t('packages.addons.price')}</span>
                    <button
                      type="button"
                      aria-pressed={added}
                      onClick={() => toggleAddon(addon.key)}
                      className="inline-flex items-center gap-1.5 text-[15px] font-extrabold underline decoration-chalk/30 hover:decoration-saffron"
                    >
                      {added ? <Check className="h-4 w-4 text-mint" /> : <Plus className="h-4 w-4" />}
                      {added ? t('packages.addons.added') : t('packages.addons.cta')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div data-reveal className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border-2 border-saffron/60 bg-ground p-5 sm:p-6" aria-live="polite">
          <div>
            <p className="text-sm font-extrabold text-saffron">{t('packages.summary.title')}</p>
            {selectedPackage ? (
              <p className="mt-1 text-lg font-extrabold">
                {t(`packages.${selectedPackage}.name`)}
                {selectedAddons.length > 0 && (
                  <span className="font-semibold text-chalk-soft">
                    {' + '}
                    {addons.filter((a) => selectedAddons.includes(a.key)).map((a) => a.title).join(', ')}
                  </span>
                )}
              </p>
            ) : (
              <p className="mt-1 text-chalk-soft">{t('packages.summary.empty')}</p>
            )}
          </div>
          <a
            href="#contato"
            className="inline-flex items-center gap-2 rounded-xl bg-saffron px-5 py-3 text-[15px] font-extrabold text-enamel transition-transform duration-200 ease-out-expo active:scale-[0.98]"
          >
            {t('packages.summary.cta')}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
