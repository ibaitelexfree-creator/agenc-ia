// src/hooks/useParallaxLayers.ts
'use client'

import { useScroll, useTransform, MotionValue } from 'framer-motion'
import { RefObject } from 'react'

type ParallaxLayer = {
  speed: number    // 0 = estático, 1 = mueve igual que el scroll, -1 = inverso
}

export function useParallaxLayers(
  containerRef: RefObject<HTMLElement>,
  layers: ParallaxLayer[]
): MotionValue<string>[] {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
    layoutEffect: false,
  } as any)

  const t0 = useTransform(scrollYProgress, [0, 1], ['0%', `${-(layers[0]?.speed ?? 0) * 40}%`])
  const t1 = useTransform(scrollYProgress, [0, 1], ['0%', `${-(layers[1]?.speed ?? 0) * 40}%`])
  const t2 = useTransform(scrollYProgress, [0, 1], ['0%', `${-(layers[2]?.speed ?? 0) * 40}%`])
  const t3 = useTransform(scrollYProgress, [0, 1], ['0%', `${-(layers[3]?.speed ?? 0) * 40}%`])

  return [t0, t1, t2, t3].slice(0, layers.length)
}
