import { createTranslator, type Locale } from '@/lib/i18n'
import { ogSize } from '@/lib/seo'
import { ImageResponse } from 'next/og'

// Same world as the page: blue-hour sky, enamel signboard, saffron windows (hex,
// since the OG renderer doesn't parse oklch).
export function renderOgImage(locale: Locale) {
  const { t } = createTranslator(locale)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px',
        background: 'linear-gradient(180deg, #12154f 0%, #3b2f8f 60%, #9a5fb4 100%)',
        color: '#fff4dc',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: '#ffbe2e', display: 'flex' }} />
        {t('hero.availability')}
      </div>
      <div style={{ display: 'flex', fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: '-2.5px', maxWidth: 1000 }}>
        {t('hero.headline')}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid rgba(255,244,220,0.35)',
          paddingTop: 28,
          fontSize: 28,
        }}
      >
        <span style={{ fontWeight: 600 }}>Adriano Maringolo</span>
        <span style={{ fontFamily: 'monospace', color: '#ffd98a' }}>websites.adrianomaringolo.dev</span>
      </div>
    </div>,
    { ...ogSize },
  )
}
