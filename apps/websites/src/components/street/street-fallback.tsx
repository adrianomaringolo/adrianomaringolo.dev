'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import { segmentAccent } from './scene-state'

const SHOPS = [
  { w: 150, h: 230, wall: '#e9b86a', awn: '#ff5a36' },
  { w: 150, h: 280, wall: '#bfe6da', awn: '#38d9a0' },
  { w: 150, h: 200, wall: '#f3b4cd', awn: '#ff7eb6' },
  null,
  { w: 150, h: 250, wall: '#8b98e6', awn: '#4fd1ff' },
  { w: 150, h: 215, wall: '#efd6a0', awn: '#6b5bd6' },
  { w: 150, h: 265, wall: '#e0906f', awn: '#ffbe2e' },
]

// Flat stand-in for the WebGL street: phones that cannot afford it, and visitors who opted out of motion.
export function StreetFallback() {
  const { t } = useLocale()
  const { displayName, name, segmentKey } = useDemo()
  const accent = segmentAccent[segmentKey] ?? '#38d9a0'
  const label = name.trim() ? displayName : t('street.placeholder')
  let x = 20

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#12154f] via-[#3b2f8f] to-[#9a5fb4]">
      <svg viewBox="0 0 1100 520" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect x="0" y="470" width="1100" height="50" fill="#1a1b49" />
        <rect x="0" y="450" width="1100" height="20" fill="#7d7cc2" />
        {SHOPS.map((shop, i) => {
          const px = x
          x += 154
          if (!shop) {
            return (
              <g key={i}>
                <rect x={px} y={430} width={150} height={20} fill="#8c6f5a" />
                <rect x={px + 12} y={250} width={126} height={52} rx={8} fill="#0b0e2e" />
                <rect x={px + 28} y={302} width={6} height={150} fill="#2b2c6e" />
                <rect x={px + 116} y={302} width={6} height={150} fill="#2b2c6e" />
                <rect x={px - 2} y={410} width={154} height={40} fill="#ffbe2e" opacity="0.9" />
              </g>
            )
          }
          const top = 450 - shop.h
          return (
            <g key={i}>
              <rect x={px} y={top} width={shop.w} height={shop.h} fill={shop.wall} />
              {[0, 1, 2].map((c) => (
                <rect key={c} x={px + 18 + c * 42} y={top + 28} width={26} height={36} fill={(i + c) % 2 ? '#ffcf70' : '#1c2150'} />
              ))}
              <rect x={px + 12} y={400} width={126} height={50} fill="#ffcf6b" />
              <rect x={px - 4} y={388} width={158} height={14} fill={shop.awn} />
            </g>
          )
        })}
      </svg>
      <div
        className="sign-type absolute left-1/2 top-[44%] max-w-[88vw] -translate-x-1/2 truncate rounded-lg bg-enamel px-4 py-2 text-[clamp(1rem,3vw,1.8rem)]"
        style={{ color: name.trim() ? accent : '#ffbe2e' }}
      >
        {label}
      </div>
    </div>
  )
}
