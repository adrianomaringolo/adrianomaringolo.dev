'use client'

import { useDemo } from '@/hooks/use-demo'
import { useLocale } from '@/hooks/use-locale'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'
import { segmentAccent, setSceneInput } from './scene-state'
import { StreetFallback } from './street-fallback'

const StreetScene = dynamic(() => import('./street-scene'), { ssr: false })

// Mounts the WebGL street behind the hero and the build stage, keeps its signs in sync with
// what the visitor typed, and falls back to a flat illustration when WebGL is not an option.
export function Street() {
  const { t, tList } = useLocale()
  const { name, segmentKey } = useDemo()
  const [fallback, setFallback] = useState(false)
  const onFallback = useCallback(() => setFallback(true), [])

  useEffect(() => {
    setSceneInput({
      name,
      accent: segmentAccent[segmentKey] ?? '#38d9a0',
      placeholder: t('street.placeholder'),
      open: t('street.open'),
      shops: tList('street.shops'),
      plan: t('street.plan'),
      stamp: t('street.stamp'),
    })
  }, [name, segmentKey, t, tList])

  return (
    <div className="street-canvas" role="img" aria-label={t('street.streetLabel')}>
      {fallback ? <StreetFallback /> : <StreetScene onFallback={onFallback} />}
      <div className="tilt-top" aria-hidden />
      <div className="tilt-bottom" aria-hidden />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[oklch(0.16_0.07_275/0.88)] to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[oklch(0.16_0.07_275/0.7)] to-transparent"
      />
    </div>
  )
}
