'use client'

import React from 'react'

export type WaveBorderVariant = 'home-1' | 'home-2' | 'home-3' | 'home-4' | string

interface Section4TopWaveBorderProps {
  variant?: WaveBorderVariant
  width?: number
  hLeft?: number
  hRight?: number
}

export function Section4TopWaveBorder({
  variant = 'home-1',
  width = 1440,
  hLeft = 187.2,
  hRight = 150,
}: Section4TopWaveBorderProps) {
  const isTargetVariant = ['home-1', 'home-2', 'home-3', 'home-4', 'home-12'].includes(variant) || !variant
  if (!isTargetVariant) {
    return null
  }

  const hTotal = hLeft + hRight
  const lx = (x: number) => ((-0.14 + x * 0.587) * width).toFixed(2)
  const ly = (y: number) => (y * hLeft).toFixed(2)
  const rx = (x: number) => ((0.447 + (x / 600) * 0.553) * width).toFixed(2)
  const ry = (y: number) => (hLeft + (y / 150) * hRight).toFixed(2)

  const dotX = (Number(rx(0)) + 6).toFixed(2)
  const dotY = (Number(ry(16)) - 0.18 * hTotal).toFixed(2)

  // Ganador Home 1 / home-12: animación 5.2s con punto de unión fijo en el punto rojo
  const pathA = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(-0.030)} ${lx(0.52)},${ly(0.528)} ${lx(0.75)},${ly(0.235)} C ${lx(0.88)},${ly(0.128)} ${lx(0.95)},${ly(0.654)} ${dotX},${dotY} L ${dotX},${dotY} C ${lx(0.95)},${ly(0.754)} ${lx(0.88)},${ly(0.365)} ${lx(0.75)},${ly(0.463)} C ${lx(0.52)},${ly(0.702)} ${lx(0.28)},${ly(0.207)} ${lx(0)},${ly(0.500)} Z`
  const pathB = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(0.060)} ${lx(0.52)},${ly(0.420)} ${lx(0.75)},${ly(0.280)} C ${lx(0.88)},${ly(0.200)} ${lx(0.95)},${ly(0.600)} ${dotX},${dotY} L ${dotX},${dotY} C ${lx(0.95)},${ly(0.718)} ${lx(0.88)},${ly(0.410)} ${lx(0.75)},${ly(0.490)} C ${lx(0.52)},${ly(0.630)} ${lx(0.28)},${ly(0.270)} ${lx(0)},${ly(0.500)} Z`
  const pathC = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(0.159)} ${lx(0.52)},${ly(0.339)} ${lx(0.75)},${ly(0.325)} C ${lx(0.88)},${ly(0.281)} ${lx(0.95)},${ly(0.555)} ${dotX},${dotY} L ${dotX},${dotY} C ${lx(0.95)},${ly(0.681)} ${lx(0.88)},${ly(0.464)} ${lx(0.75)},${ly(0.517)} C ${lx(0.52)},${ly(0.576)} ${lx(0.28)},${ly(0.342)} ${lx(0)},${ly(0.500)} Z`
  const duration = '5.2s'

  const rightStaticPath = `M ${rx(0)},0 L ${rx(0)},${ry(0)} C ${rx(25)},${ry(58)} ${rx(105)},${ry(112)} ${rx(230)},${ry(92)} C ${rx(330)},${ry(72)} ${rx(450)},${ry(118)} ${rx(600)},${ry(54)} L ${rx(600)},0 Z`

  return (
    <div className="w-full h-full pointer-events-none select-none overflow-visible" aria-hidden="true">
      <svg
        viewBox={`0 0 ${width} ${hTotal}`}
        preserveAspectRatio="none"
        className="w-full h-full block overflow-visible"
      >
        <path d={pathB} fill="#F6F2EC">
          <animate
            attributeName="d"
            dur={duration}
            repeatCount="indefinite"
            values={`${pathB};${pathA};${pathC};${pathB}`}
            keyTimes="0;0.35;0.7;1"
            calcMode="spline"
            keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
          />
        </path>
        <path d={rightStaticPath} fill="#F6F2EC" />
        <circle cx={(Number(rx(0)) + 6).toFixed(2)} cy={(Number(ry(16)) - 0.18 * hTotal).toFixed(2)} r={6} fill="#EF4444" />
      </svg>
    </div>
  )
}
