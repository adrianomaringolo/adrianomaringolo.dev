import { DemoProvider } from '@/hooks/use-demo'
import { LocaleProvider } from '@/hooks/use-locale'
import type { Locale } from '@/lib/i18n'
import { buildJsonLd } from '@/lib/seo'
import { Bungee, Figtree } from 'next/font/google'
import type React from 'react'

// Figtree reads; Bungee only letters the signboards (and the signs painted into the 3D street).
const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
})

const bungee = Bungee({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bungee',
  display: 'swap',
})

// Each locale has its own URL and root layout (app/(pt) and app/(en)/en), so
// the server-rendered HTML, <html lang> and metadata already match the
// language: nothing is swapped client-side for crawlers to miss.
export function SiteDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${figtree.variable} ${bungee.variable} font-sans antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(locale)) }}
        />
        <LocaleProvider locale={locale}>
          <DemoProvider>{children}</DemoProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
