// src/components/sections/Section4Why.tsx
'use client'

import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { Crab } from '@/components/creatures/Crab'
import { Section3To4CurvedExtension, S3ToS4CurveVariant } from '@/components/home-prototypes/Section3To4CurvedExtension'
import { Section4TopWaveBorder } from '@/components/home-prototypes/Section4TopWaveBorder'

interface FlipCardProps {
  icon: React.ReactNode
  title: string
  hook: string
  label: string
  description: string
  isPhone?: boolean
  isFlipped: boolean
  onToggle: () => void
}

function FlipCard({ icon, title, hook, label, description, isPhone = false, isFlipped, onToggle }: FlipCardProps) {
  const t = useTranslations('s4')
  const [hovered, setHovered] = useState(false)

  // Rotate card either on desktop hover (state managed) or touch click
  const isRotated = hovered || isFlipped

  return (
    <div
      className={`flip-card ${isRotated ? 'is-flipped' : ''}`}
      tabIndex={0}
      role="button"
      aria-expanded={isRotated}
      aria-label={`${title}. ${isRotated ? description : hook}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          if (hovered) setHovered(false)
        }
      }}
    >
      <div className="flip-card__inner">
        {/* Front Face */}
        <div className="flip-card__face flip-card__face--front">
          <span className="flip-card__icon">
            {icon}
          </span>
          <h3 className="flip-card__title">
            {title}
          </h3>
          <p className="flip-card__hook">
            {hook}
          </p>
          <span className="flip-card__cta">
            {t('cta')}
          </span>
        </div>

        {/* Back Face */}
        <div className="flip-card__face flip-card__face--back">
          <span className="flip-card__label">
            {label}
          </span>
          <p className="flip-card__desc">
            {description}
          </p>
        </div>
      </div>
      <div className="flip-card__overlay" aria-hidden="true" />
    </div>
  )
}

const CoinIcon = () => (
  <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
    <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2"/>
    <path d="M24 14v20M29 18.5c0-2.5-2.5-4.5-5.5-4.5S18 15.7 18 18.2c0 5 11 3.4 11 8.4 0 2.6-2.7 4.4-6 4.4s-6-1.9-6-4.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)

const HandsIcon = () => (
  <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
    <path d="M6 24l8-8 8 4 6-4 8 6-6 6-8-4-6 4-10-4z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M14 28l6 6 6-4M28 26l4 4-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const CompassIcon = () => (
  <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
    <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2"/>
    <path d="M30 18l-8 6-4 8 8-6 4-8z" fill="currentColor"/>
  </svg>
)

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1] as const } },
}

interface Section4WhyProps {
  variant?: S3ToS4CurveVariant
  contentVariant?: string
}

export function Section4Why({ variant, contentVariant }: Section4WhyProps = {}) {
  const t = useTranslations('s4')
  const [isPhone, setIsPhone] = useState(false)
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null)

  const [windowWidth, setWindowWidth] = useState(1440)

  const sectionRef = useRef<HTMLElement>(null)
  const [containerWidth, setContainerWidth] = useState(1440)
  // SSR renders with a 1440px guess; hide the wave/sunset geometry until the real width is measured
  const [isMeasured, setIsMeasured] = useState(false)

  useLayoutEffect(() => {
    const w = sectionRef.current?.offsetWidth
    if (w && w > 0) setContainerWidth(w)
    setIsMeasured(true)
  }, [])

  useEffect(() => {
    const checkSize = () => {
      setIsPhone(window.innerWidth < 768)
      setWindowWidth(window.innerWidth)
    }
    checkSize()
    window.addEventListener('resize', checkSize)

    const el = sectionRef.current
    if (!el || typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', checkSize)
    }
    const observer = new ResizeObserver(() => {
      const w = el.offsetWidth
      if (w > 0) {
        setContainerWidth(w)
      }
    })
    observer.observe(el)
    return () => {
      window.removeEventListener('resize', checkSize)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.flip-card')) {
        setActiveCardIndex(null)
      }
    }

    const handleFocusChange = () => {
      const active = document.activeElement as HTMLElement
      if (!active?.closest('.flip-card')) {
        setActiveCardIndex(null)
      }
    }

    document.addEventListener('click', handleOutsideClick)
    document.addEventListener('focusin', handleFocusChange)
    return () => {
      document.removeEventListener('click', handleOutsideClick)
      document.removeEventListener('focusin', handleFocusChange)
    }
  }, [])

  const isSupportedWave = Boolean(variant && ['home-3', 'home-4', 'home-5', 'home-6', 'home-7', 'home-8', 'home-9', 'home-10', 'home-11', 'home-12', 'home-13'].includes(variant))

  const hLeft = Math.min(188, Math.max(64, 0.13 * containerWidth))
  const hRight = Math.min(150, Math.max(52, 0.105 * containerWidth))
  const hTotal = hLeft + hRight
  const splitX = containerWidth < 768 ? 0.317 : 0.447
  const lx = (x: number) => ((-0.14 + x * (splitX + 0.14)) * containerWidth).toFixed(2)
  const ly = (y: number) => (y * hLeft).toFixed(2)

  return (
    <section
      ref={sectionRef}
      className="promise" 
      aria-labelledby="promise-heading" 
      style={{ 
        position: 'relative', 
        zIndex: 20, 
        overflow: isSupportedWave ? 'visible' : 'hidden' 
      }}
    >
      {/* ClipPath unificado 1:1 para el fondo marino (sincronizado con la animación de la ola) */}
      {isSupportedWave && (() => {
        const dotX = ((splitX + 0.003) * containerWidth).toFixed(2)
        const dotY = hLeft.toFixed(2)
        // After the join point the sky continues upward under the cream right panel (z-30) to avoid a sharp cusp/hairline
        const clipTail = `L ${dotX},0 L 10000,0 L 10000,10000 L 0,10000 Z`
        // Follows the TOP edge of the cream wave in Section4TopWaveBorder so the sky tucks fully underneath it (no dark gap), ending at the red dot
        const clipA = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(-0.030)} ${lx(0.52)},${ly(0.528)} ${lx(0.75)},${ly(0.235)} C ${lx(0.88)},${ly(0.128)} ${lx(0.95)},${ly(0.654)} ${dotX},${dotY} ${clipTail}`
        const clipB = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(0.060)} ${lx(0.52)},${ly(0.420)} ${lx(0.75)},${ly(0.280)} C ${lx(0.88)},${ly(0.200)} ${lx(0.95)},${ly(0.600)} ${dotX},${dotY} ${clipTail}`
        const clipC = `M ${lx(0)},${ly(0.290)} C ${lx(0.28)},${ly(0.159)} ${lx(0.52)},${ly(0.339)} ${lx(0.75)},${ly(0.325)} C ${lx(0.88)},${ly(0.281)} ${lx(0.95)},${ly(0.555)} ${dotX},${dotY} ${clipTail}`

        return (
          <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
            <defs>
              <clipPath id="s4-sunset-clip" clipPathUnits="userSpaceOnUse">
                <path d={clipB}>
                  <animate
                    attributeName="d"
                    dur="5.2s"
                    repeatCount="indefinite"
                    values={`${clipB};${clipA};${clipC};${clipB}`}
                    keyTimes="0;0.35;0.7;1"
                    calcMode="spline"
                    keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
                  />
                </path>
              </clipPath>
            </defs>
          </svg>
        )
      })()}

      {/* ========================================================================= */}
      {/* CONFIGURACIÓN Y ESTRATEGIAS DE ALINEACIÓN CONTINUA DE IMAGEN ENTRE S3 Y S4  */}
      {/* Home 3: Base continua pura (ancho 100vw, top 0, ola a -188px de Sección 4) */}
      {/* Home 4: Ampliación moderada (+10%) centrada para zoom equilibrado         */}
      {/* Home 5: Ampliación media (+20%) con anclaje superior (muestra más horizonte)*/}
      {/* Home 6: Ampliación pronunciada (+30%) con encaje continuo perfecto        */}
      {/* Home 7: Zoom dinámico panorámico (+15%) compensado en altura               */}
      {/* Home 8: Extensión continua unificada con origen calculado en la ola       */}
      {/* ========================================================================= */}
      {(() => {
        // Altura aproximada de la ola que sobresale por encima de la Sección 4
        // En desktop: 188px; en mobile: 116px - usamos un offset estándar de 188px
        const strategies: Record<string, {
          scale: number
          waveTop: string
          waveX: string
          waveY: string
          containerY: string
          objectPosition: string
          shadowMode: 'base' | 'no-top-gradient' | 'negative-overlap' | 'flat-tone' | 'pure-clean'
        }> = {
          'home-3': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '0%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 35%',
            shadowMode: 'base',
          },
          'home-4': {
            // Home 8 previa copiada a Home 4 (fusión pura y limpia)
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-5': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-6': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-7': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-8': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-9': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-10': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-11': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-12': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
          'home-13': {
            scale: 1.0,
            waveTop: '0px',
            waveX: '5.7%',
            waveY: '0%',
            containerY: '0%',
            objectPosition: 'center 55%',
            shadowMode: 'pure-clean',
          },
        }

        const currentStrategy = (variant && strategies[variant]) || strategies['home-3']

        const waveConfig = {
          sizeClass: 'w-[58.7%] h-[clamp(64px,13vw,188px)]',
          leftClass: 'left-[-14%]',
          clipId: 's4-wave-clip-form4',
        }

        return (
          <>
            {/* ========================================================================= */}
            {/* FONDO MARINO UNIFICADO EN UNA SOLA CAPA (SIN DUPLICADOS NI CORTES)        */}
            {/* ========================================================================= */}
            <div
              className="absolute left-0 right-0 bottom-0 z-0 pointer-events-none select-none overflow-hidden"
              style={{
                top: isSupportedWave ? `-${hLeft}px` : '0px',
                clipPath: isSupportedWave ? 'url(#s4-sunset-clip)' : undefined,
                WebkitClipPath: isSupportedWave ? 'url(#s4-sunset-clip)' : undefined,
                visibility: isSupportedWave && !isMeasured ? 'hidden' : undefined,
              }}
            >
              <Image
                src="/images/ai/cta-sunset.webp"
                alt="Getxo Bela Eskola Comunidad"
                fill
                quality={85}
                sizes="100vw"
                style={{
                  objectFit: 'cover',
                  objectPosition: currentStrategy.objectPosition,
                }}
              />
              {/* Capa de degradado azul marino adaptada según shadowMode */}
              {currentStrategy.shadowMode === 'no-top-gradient' ? (
                <div 
                  className="absolute inset-0"
                  style={{ 
                    background: 'linear-gradient(to bottom, rgba(0, 27, 58, 0) 0%, rgba(11, 61, 99, 0.4) 40%, rgba(0, 27, 58, 0.8) 100%)',
                  }} 
                />
              ) : currentStrategy.shadowMode === 'flat-tone' ? (
                <div 
                  className="absolute inset-0"
                  style={{ 
                    background: 'rgba(0, 27, 58, 0.35)',
                  }} 
                />
              ) : currentStrategy.shadowMode === 'pure-clean' ? (
                <div 
                  className="absolute inset-0"
                  style={{ 
                    background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 27, 58, 0.7) 100%)',
                  }} 
                />
              ) : (
                <>
                  <div 
                    className="absolute inset-0"
                    style={{ 
                      background: 'radial-gradient(circle at center, rgba(0, 27, 58, 0.2) 0%, rgba(0, 27, 58, 0.88) 100%)',
                    }} 
                  />
                  <div 
                    className="absolute inset-0"
                    style={{ 
                      background: 'linear-gradient(to bottom, rgba(0, 27, 58, 0.35) 0%, rgba(11, 61, 99, 0.7) 50%, rgba(0, 27, 58, 0.85) 100%)',
                    }} 
                  />
                </>
              )}
            </div>

            {/* La ola izquierda ahora forma parte del fondo marino unificado superior */}

            {/* SVG unificado (ola izquierda animada + extensión derecha estática) en coordenadas 1:1 */}
            {isSupportedWave && variant && (
              <div
                className="absolute left-0 w-full z-30 pointer-events-none select-none overflow-visible"
                style={{
                  top: `-${hLeft}px`,
                  height: `${hTotal}px`,
                  visibility: isMeasured ? undefined : 'hidden',
                }}
                aria-hidden="true"
              >
                <Section4TopWaveBorder
                  variant={contentVariant || variant}
                  width={containerWidth}
                  hLeft={hLeft}
                  hRight={hRight}
                />
              </div>
            )}
          </>
        )
      })()}

      {/* Prolongación curva de la zona beige de la Sección 3 en el cuadrante superior derecho de la Sección 4 (a la mitad de entrada, limpia sin línea amarilla) */}
      {variant && <Section3To4CurvedExtension variant={variant} width="55.3%" />}


      <div 
        className="promise__inner" 
        style={{ 
          position: 'relative', 
          zIndex: 50,
          transform: 'none',
          transition: 'transform 0.4s ease'
        }}
      >
        {t('eyebrow') ? (
          <>
            <p className="promise__eyebrow" style={{ color: 'rgba(255, 255, 255, 0.95)', textShadow: '0 2px 8px rgba(13,33,55,0.7)' }}>{t('title')}</p>
            <h2 id="promise-heading" className="promise__title" style={{ color: 'white', textShadow: '0 2px 14px rgba(13,33,55,0.85)' }}>{t('eyebrow')}</h2>
          </>
        ) : (
          <h2 id="promise-heading" className="promise__title" style={{ color: 'white', textShadow: '0 2px 14px rgba(13,33,55,0.85)' }}>{t('title')}</h2>
        )}

        <motion.div
          className="promise__grid !grid !grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.div variants={item} className="promise__item">
            <FlipCard
              icon={<CoinIcon />}
              title={t('pillar1.title')}
              hook={t('pillar1.body')}
              label={t('pillar1.backTitle')}
              description={t('pillar1.backBody')}
              isPhone={isPhone}
              isFlipped={activeCardIndex === 0}
              onToggle={() => setActiveCardIndex(activeCardIndex === 0 ? null : 0)}
            />
          </motion.div>

          <motion.div variants={item} className="promise__item">
            <FlipCard
              icon={<HandsIcon />}
              title={t('pillar2.title')}
              hook={t('pillar2.body')}
              label={t('pillar2.backTitle')}
              description={t('pillar2.backBody')}
              isPhone={isPhone}
              isFlipped={activeCardIndex === 1}
              onToggle={() => setActiveCardIndex(activeCardIndex === 1 ? null : 1)}
            />
          </motion.div>

          <motion.div variants={item} className="promise__item">
            <FlipCard
              icon={<CompassIcon />}
              title={t('pillar3.title')}
              hook={t('pillar3.body')}
              label={t('pillar3.backTitle')}
              description={t('pillar3.backBody')}
              isPhone={isPhone}
              isFlipped={activeCardIndex === 2}
              onToggle={() => setActiveCardIndex(activeCardIndex === 2 ? null : 2)}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Cangrejo — criatura de la esquina */}
      <Crab
        style={{ position: 'absolute', bottom: '5%', right: isPhone ? '25%' : '10%', zIndex: 5 }}
        enterDelay={1.0}
      />
    </section>
  )
}
