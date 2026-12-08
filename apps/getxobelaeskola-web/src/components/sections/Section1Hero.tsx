// src/components/sections/Section1Hero.tsx
'use client'

import { useRef, useContext, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations, useLocale } from 'next-intl'
import { Seagull } from '@/components/creatures/Seagull'
import { Fish } from '@/components/creatures/Fish'
import { GlowButton } from '@/components/ui/GlowButton'
import { SectionEyebrow } from '@/components/ui/SectionEyebrow'
import { ScrollContext } from '@/components/layout/ScrollEngine'
import { BlobCard } from '@/components/blobs/BlobCard'
import { BLOB_PATHS } from '@/data/blobPaths'
import { AnimatedText } from '@/components/ui/AnimatedText'

// Variantes de animación de entrada
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] as const },
  },
}

const BLOB_POSITIONS = [
  { left: '60%', top: '35%' },
  { left: '74%', top: '22%' },
  { left: '78%', top: '58%' },
  { left: '68%', top: '75%' },
  { left: '88%', top: '50%' },
]

interface Section1HeroProps {
  blobsElevated?: boolean | number
  blobsVariant?: string
}

export function Section1Hero({ blobsElevated = false, blobsVariant }: Section1HeroProps) {
  const t = useTranslations('s1')
  const locale = useLocale()
  const scrollCtx = useContext(ScrollContext)
  
  const [tierraLoaded, setTierraLoaded] = useState(false)
  const [nubesLoaded, setNubesLoaded] = useState(false)
  const [barcoLoaded, setBarcoLoaded] = useState(false)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isTabletPortrait, setIsTabletPortrait] = useState(false)
  const [isTabletLandscape, setIsTabletLandscape] = useState(false)
  const [isPhone, setIsPhone] = useState(false)
  const [isLandscape, setIsLandscape] = useState(false)
  const [viewportScale, setViewportScale] = useState(1)

  const [mounted, setMounted] = useState(false)

  // El LCP (el velero y el texto del hero) solo debe esperar a que cargue el barco
  const allHeroAssetsLoaded = barcoLoaded

  useEffect(() => {
    setMounted(true)
    const checkMobile = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const landscapeMode = w > h
      
      const effW = Math.min(w, h)
      const isTabletSize = (effW >= 600 && effW <= 1024)
      
      setIsMobile(w < 768)
      setIsTabletPortrait(isTabletSize && !landscapeMode)
      setIsTabletLandscape(isTabletSize && landscapeMode)
      setIsPhone(effW < 600 && !landscapeMode)
      setIsLandscape(landscapeMode)

      if (landscapeMode) {
        if (h < 500) {
          setViewportScale(Math.max(0.48, h / 620))
        } else if (h < 750) {
          setViewportScale(Math.max(0.65, h / 780))
        } else if (h < 1200) {
          setViewportScale(Math.max(0.72, h / 1100))
        } else {
          setViewportScale(1)
        }
      } else {
        setViewportScale(1)
      }
    }
    checkMobile()
    window.addEventListener('resize', checkMobile, { passive: true })
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const [aspect, setAspect] = useState({ width: 0, height: 0, left: 0, top: 0 })

  useEffect(() => {
    const updateSize = () => {
      if (!heroRef.current) return
      const containerW = heroRef.current.clientWidth
      const containerH = heroRef.current.clientHeight

      const imgW = 1920
      const imgH = 1072
      const imgRatio = imgW / imgH
      const bleedLeft = 364
      const bleedRight = 234
      const bleedTop = 78
      const bleedBottom = 78
      const canvasW = containerW + bleedLeft + bleedRight
      const canvasH = containerH + bleedTop + bleedBottom
      const canvasRatio = canvasW / canvasH

      let actualW = 0
      let actualH = 0
      let left = 0
      let top = 0

      if (canvasRatio > imgRatio) {
        actualW = canvasW
        actualH = canvasW / imgRatio
        top = (canvasH - actualH) / 2
      } else {
        actualH = canvasH
        actualW = canvasH * imgRatio
        // Shift factor for centering alignment: smooth transition for iPad/Tablet screens
        let shiftFactor = 0.5
        if (containerW <= 1024 && containerW >= 600) {
          // Smooth fluid scaling between tablet and desktop aspect ratios
          const progress = (containerW - 600) / (1024 - 600)
          shiftFactor = 0.65 - (progress * 0.15)
        } else if (containerW < 600) {
          shiftFactor = 0.72
        }
        left = (canvasW - actualW) * shiftFactor
        top = (canvasH - actualH) / 2
      }

      setAspect({ width: actualW, height: actualH, left: left - bleedLeft, top: top - bleedTop })
    }

    updateSize()
    
    // Add timeouts to correct layout timing shifts on load
    const t1 = setTimeout(updateSize, 100)
    const t2 = setTimeout(updateSize, 500)
    
    window.addEventListener('resize', updateSize)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('resize', updateSize)
    }
  }, [])

  const tierraRef = useRef<HTMLImageElement>(null)
  const nubesRef = useRef<HTMLImageElement>(null)
  const boatRef = useRef<HTMLImageElement>(null)

  // Comprobar si las imágenes ya están en caché y cargadas en el montaje
  useEffect(() => {
    if (tierraRef.current && tierraRef.current.complete) {
      setTierraLoaded(true)
    }
    if (nubesRef.current && nubesRef.current.complete) {
      setNubesLoaded(true)
    }
    if (boatRef.current && boatRef.current.complete) {
      setBarcoLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (isMobile) {
      setVideoLoaded(true)
      return
    }
    // Fallback timer for desktop to reveal content if video takes too long to load
    const timer = setTimeout(() => {
      setVideoLoaded(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [isMobile])
  
  // Parallax Setup
  const heroRef = useRef<HTMLDivElement>(null)
  const boatContainerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress: localHeroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
    layoutEffect: false,
  } as any)

  const activeScroll = scrollCtx ? scrollCtx.scrollYProgress : localHeroScroll

  // 3 capas de parallax con velocidades distintas
  // Si hay ScrollContext (V2), la animación ocurre al transicionar entre sección 1 y 2 (0.0 a 0.20)
  const layer1Y = useTransform(
    activeScroll,
    scrollCtx ? [0, 0.20, 1] : [0, 1],
    scrollCtx ? ['0%', '15%', '15%'] : ['0%', '15%']
  )
  const layer2Y = useTransform(
    activeScroll,
    scrollCtx ? [0, 0.20, 1] : [0, 1],
    scrollCtx ? ['0%', '25%', '25%'] : ['0%', '25%']
  )
  const layer3Y = useTransform(
    activeScroll,
    scrollCtx ? [0, 0.20, 1] : [0, 1],
    scrollCtx ? ['0%', '25%', '25%'] : ['0%', '25%']
  )

  const isCustomBlobsVariant = !blobsVariant || blobsVariant === 'home-12' || blobsVariant === 'home-1' || blobsVariant === 'home-2' || blobsVariant === 'home-3' || blobsVariant === 'home-4'

  const CARDS = isCustomBlobsVariant ? [
    {
      title: t('blob_cursos'),
      subtitle: '',
      color: '#2EC4B6',
      videoSrc: '/videos/cursos_optimized.webm',
      imageSrc: '/images/cursos_thumb.webp',
      paths: BLOB_PATHS.cursos,
      href: `/${locale}/servicios/cursos`,
    },
    {
      title: t('blob_club'),
      subtitle: '',
      color: '#F4A623',
      videoSrc: '/videos/club_optimized.webm',
      imageSrc: '/images/club_thumb.webp',
      paths: BLOB_PATHS.clubSocias,
      href: `/${locale}/club/socias`,
    },
    {
      title: t('blob_equipos'),
      subtitle: '',
      color: '#1D6FA4',
      videoSrc: '/videos/equipos_optimized.webm',
      imageSrc: '/images/equipos_thumb.webp',
      paths: BLOB_PATHS.equipos,
      href: `/${locale}/servicios/equipos`,
    },
    {
      title: (
        <span className="block leading-[1.15]">
          <span className="block">{t('blob_udalekuak')}</span>
          <span className="block text-[0.88em] font-medium tracking-normal opacity-90">{t('blob_udalekuak_sub')}</span>
        </span>
      ),
      subtitle: '',
      color: '#8B5CF6',
      videoSrc: '/videos/udalekuak_optimized.webm',
      imageSrc: '/images/udalekuak_thumb.webp',
      paths: BLOB_PATHS.udalekuak,
      href: `/${locale}/servicios/udalekuak`,
    },
    {
      title: t('blob_entidades'),
      subtitle: '',
      color: '#0A0A0A',
      videoSrc: '/videos/entidades_optimized.webm',
      imageSrc: '/images/entidades_thumb.webp',
      paths: BLOB_PATHS.entidades,
      href: `/${locale}/servicios/centros-escolares`,
    },
  ] : [
    {
      title: t('card_cursos_title'),
      subtitle: t('card_cursos_subtitle'),
      color: '#2EC4B6',
      videoSrc: '/videos/cursos_optimized.webm',
      imageSrc: '/images/cursos_thumb.webp',
      paths: BLOB_PATHS.cursos,
      href: `/${locale}/servicios/cursos`,
    },
    {
      title: t('card_club_title'),
      subtitle: t('card_club_subtitle'),
      color: '#F4A623',
      videoSrc: '/videos/club_optimized.webm',
      imageSrc: '/images/club_thumb.webp',
      paths: BLOB_PATHS.clubSocias,
      href: `/${locale}/club/socias`,
    },
    {
      title: t('card_equipos_title'),
      subtitle: t('card_equipos_subtitle'),
      color: '#1D6FA4',
      videoSrc: '/videos/equipos_optimized.webm',
      imageSrc: '/images/equipos_thumb.webp',
      paths: BLOB_PATHS.equipos,
      href: `/${locale}/servicios/equipos`,
    },
    {
      title: t('card_udalekuak_title'),
      subtitle: t('card_udalekuak_subtitle'),
      color: '#8B5CF6',
      videoSrc: '/videos/udalekuak_optimized.webm',
      imageSrc: '/images/udalekuak_thumb.webp',
      paths: BLOB_PATHS.udalekuak,
      href: `/${locale}/servicios/udalekuak`,
    },
    {
      title: t('card_entidades_title'),
      subtitle: t('card_entidades_subtitle'),
      color: '#0A0A0A',
      videoSrc: '/videos/entidades_optimized.webm',
      imageSrc: '/images/entidades_thumb.webp',
      paths: BLOB_PATHS.entidades,
      href: `/${locale}/servicios/team-building`,
    },
  ]

  return (
    <section
      ref={heroRef}
      style={{
        gridArea: 's1',
        position: 'relative',
        width: '100%',
        maxWidth: '1920px',
        minWidth: '320px',
        margin: '0 auto',
        minHeight: '100dvh',
        overflow: 'hidden',
        clipPath: 'inset(0)',
        WebkitClipPath: 'inset(0)',
        isolation: 'isolate',
        contain: 'paint layout',
        transform: 'translateZ(0)',
        WebkitTransform: 'translateZ(0)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '0px',
        boxSizing: 'border-box',
        backgroundColor: '#0D2137',
      }}
    >
      {/* Capa 1: Cielo y Video de Nubes (Fondo) */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          top: 0,
          y: layer1Y,
          width: '100%',
          height: '100%',
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            backgroundImage: 'url("/images/home/parallax/cielo%20extendido%20v2.webp?v=3")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <img
            ref={nubesRef}
            src="/images/home/parallax/cielo%20extendido%20v2.webp?v=3"
            alt="Cielo Abra de Getxo"
            fetchPriority="high"
            decoding="sync"
            onLoad={() => setNubesLoaded(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 1,
            }}
          />

          {/* Step 2: Video de nubes */}
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onCanPlay={() => setVideoLoaded(true)}
            onLoadedData={(e) => { e.currentTarget.play().catch(() => {}) }}
            style={{
              position: 'absolute',
              top: '0%',
              left: 0,
              width: '100%',
              height: '75%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 2,
              opacity: 0.85,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
              transform: 'translate3d(0,0,0)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)',
            }}
          >
            <source src="/images/home/parallax/Fluffy_clouds_drifting_across_sky_202606160528.mp4" type="video/mp4" />
          </video>
        </div>
      </motion.div>

      {/* Capa 2: Costa,ภูเขา และทะเล */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          top: 0,
          y: layer2Y,
          width: '100%',
          height: '100%',
          zIndex: 2,
        }}
      >
        <div
          className="hero-tierra-layer"
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            backgroundImage: 'url("/images/home/parallax/tierra.webp?v=5")',
            backgroundSize: 'cover',
            backgroundPosition: 'bottom center',
          }}
        >
          <img
            ref={tierraRef}
            src="/images/home/parallax/tierra.webp?v=5"
            alt="Costa y mar del Abra de Getxo"
            fetchPriority="high"
            decoding="sync"
            onLoad={() => setTierraLoaded(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'bottom center',
            }}
          />
        </div>
      </motion.div>

      {/* Capa 3: Velero */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          top: 0,
          y: layer3Y,
          width: '100%',
          height: '100%',
          zIndex: 3,
        }}
      >
        <motion.div
          style={{ width: '100%', height: '100%', position: 'relative' }}
          animate={{
            y: [0, 18, 0, -18, 0],
            x: [0, -5, 0, 5, 0],
            rotate: [0, 0.5, 0, -0.5, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {aspect.width > 0 && (
            <div
              className="hero-boat-layer"
              style={{
                position: 'absolute',
                left: `${aspect.left}px`,
                top: `${aspect.top}px`,
                width: `${aspect.width}px`,
                height: `${aspect.height}px`,
                transform: 'translateX(0px)',
                transformOrigin: 'top center',
              }}
            >
              <picture>
                {/* AVIF Sources */}
                <source
                  type="image/avif"
                  srcSet="/images/home/parallax/velero_mobile_v2.avif?v=2 768w, /images/home/parallax/velero_desktop_v2.avif?v=2 1920w"
                  sizes="(max-width: 768px) 768px, 1920px"
                />
                {/* WebP Sources */}
                <source
                  type="image/webp"
                  srcSet="/images/home/parallax/velero_mobile_v2.webp?v=2 768w, /images/home/parallax/velero_desktop_v2.webp?v=2 1920w"
                  sizes="(max-width: 768px) 768px, 1920px"
                />
                <img
                  ref={boatRef}
                  src="/images/home/parallax/velero_desktop_v2.webp?v=2"
                  alt="Velero navegando en Getxo"
                  fetchPriority="high"
                  decoding="sync"
                  onLoad={() => setBarcoLoaded(true)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                  }}
                />
              </picture>
              <SailboatAccesoButton />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Overlay gradiente oscuro */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(13,33,55,0.1) 0%, rgba(13,33,55,0.7) 100%)',
          zIndex: 4,
          pointerEvents: 'none',
        }}
      />

      {/* Contenido principal — Título, Subtítulo y CTA */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={mounted ? 'visible' : 'hidden'}
        className="hero-text-container"
        style={{
          position: 'relative',
          zIndex: 10,
          textAlign: 'left',
          padding: isPhone ? '0 1.2rem' : '0 clamp(1rem, 4vw, 4rem)',
          width: '100%',
          maxWidth: 'min(1800px, 94vw)',
          margin: '0 auto',
          color: 'var(--white)',
          y: layer3Y,
        }}
      >
        <style jsx global>{`
          .hero-text-container {
            margin-top: -10vh !important;
          }
          @media (min-width: 1024px) {
            .hero-tierra-layer {
              transform: translateY(20%);
            }
            .hero-boat-layer {
              translate: 0 5%;
            }
          }
          .hero-video-blobs-container {
            bottom: calc(clamp(4px, 1vh, 12px) + env(safe-area-inset-bottom, 0px)) !important;
          }
          @media (max-width: 600px) {
            .hero-text-container {
              margin-top: -24vh !important;
            }
            .hero-video-blobs-container {
              bottom: calc(clamp(4px, 1vh, 12px) - 3vh + env(safe-area-inset-bottom, 0px)) !important;
            }
          }
        `}</style>
        <div className={isLandscape ? "flex flex-row items-center justify-between gap-4 w-full" : "flex flex-col text-left"}>
          <div className="flex flex-col text-left">
            {/* Eyebrow — ubicación */}
            <div
              style={{
                display: 'inline-flex',
                justifyContent: 'flex-start',
                marginBottom: isLandscape ? '0.1rem' : isPhone ? '0.1rem' : '0.5rem',
                marginTop: '0px',
              }}
            >
              <SectionEyebrow text={t('eyebrow')} color="var(--ocean-light)" fontSize={(isPhone || isLandscape) ? '0.77rem' : 'clamp(0.9rem, 1.2vw, 1.6rem)'} />
            </div>

            {/* Logo / Nombre de la escuela */}
            <div style={{ marginBottom: isLandscape ? '0.1rem' : isPhone ? '0.1rem' : '0.75rem' }}>
              <LogoGBE isPhone={isPhone || isLandscape} />
            </div>
    
            {/* Título principal */}
            <h1
              style={{
                fontSize: isLandscape ? 'clamp(1.2rem, 3.8vw, 2.2rem)' : isPhone ? 'clamp(1.15rem, 4.2vw, 1.6rem)' : 'clamp(2.25rem, 4.5vw, 5.5rem)',
                fontWeight: 700,
                lineHeight: (isPhone || isLandscape) ? 1.06 : 1.05,
                color: 'var(--white)',
                marginBottom: isLandscape ? '0.1rem' : isPhone ? '0.15rem' : '0.85rem',
                textAlign: 'left',
              }}
            >
              {t('title').split('|').map((part, index) => {
                return (
                  <span key={index} style={{ display: 'block', whiteSpace: 'nowrap' }}>
                    <AnimatedText
                      text={part.trim()}
                      effect="falling"
                      delay={0.6 + index * 0.45}
                    />
                  </span>
                );
              })}
            </h1>
    
            {/* Subtítulo */}
            <div
              style={{
                display: 'flex',
                alignItems: 'stretch',
                gap: (isPhone || isLandscape) ? '6px' : 'clamp(12px, 1.2vw, 24px)',
                maxWidth: 'min(1600px, 92vw)',
                margin: isLandscape ? '0 0 0.15rem' : isPhone ? '0 0 0.25rem' : '0 0 1.25rem',
                textAlign: 'left',
              }}
            >
              {/* Línea vertical color granate del logotipo */}
              <motion.div
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 90, damping: 13, delay: 1.4 }}
                style={{
                  width: (isPhone || isLandscape) ? '3px' : 'clamp(4px, 0.4vw, 8px)',
                  backgroundColor: '#A91D22', // Granate del logo
                  transformOrigin: 'top',
                  flexShrink: 0,
                }}
              />
              <div
                style={{
                  fontSize: isLandscape ? 'clamp(0.75rem, 2vw, 0.9rem)' : isPhone ? 'clamp(0.75rem, 2.8vw, 0.88rem)' : 'clamp(1.1rem, 1.8vw, 2.2rem)',
                  fontWeight: 400,
                  lineHeight: (isPhone || isLandscape) ? 1.15 : 1.35,
                  color: 'rgba(255,255,255,0.92)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <AnimatedText
                  text={t('subtitle')}
                  effect="falling"
                  delay={1.5}
                />
              </div>
            </div>

            {/* CTA con atracción magnética — ซ่อนเฉพาะมือถือขนาดเล็กแนวนอน (Landscape เช่น 586x320px) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 12, delay: 2.6 }}
              className={(isLandscape && viewportScale < 0.65) ? "hidden" : "mt-4 md:mt-6"}
            >
              <GlowButton href="#" color="garnet" size="md">
                {t('cta')}
              </GlowButton>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <div
        className={`hero-video-blobs-container ${blobsElevated ? 'blobs-elevated' : ''}`}
        style={{
          position: 'absolute',
          bottom: 'var(--hero-blobs-bottom, calc(clamp(4px, 1vh, 12px) + env(safe-area-inset-bottom, 0px)))',
          left: '50%',
          transform: blobsElevated ? 'translate(-50%, -7vh)' : 'translateX(-50%)',
          width: '100%',
          maxWidth: '1280px',
          padding: '0 16px',
          zIndex: 15,
        }}
      >
        <AnimatePresence>
          {mounted && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="hero-blobs-grid"
              style={{
                width: '100%',
                transformOrigin: 'center bottom',
              }}
            >
              {CARDS.map((card, idx) => (
                <BlobCard key={typeof card.title === 'string' ? card.title : idx} {...card} index={idx} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Criaturas animadas — pasan detrás del contenido */}
      <Seagull
        style={{
          position: 'absolute',
          top: isPhone ? '12%' : '12%',
          right: isPhone ? '43%' : '-10%',
          zIndex: 2, // Detrás del barco (zIndex 3) y delante del cielo (zIndex 1)
          transform: 'none',
          width: isPhone ? 'clamp(32px, 10vw, 48px)' : 'clamp(44px, 4.5vw, 90px)',
        }}
        enterDelay={1.5}
        direction="left"
      />
    </section>
  )
}

// ── Componente interno: logo GBE (Reducido ~18% conservando estilo e identidad) ───────────────────────────────
function LogoGBE({ isPhone }: { isPhone?: boolean }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isPhone ? '8px' : 'clamp(11px, 0.88vw, 26px)',
        maxWidth: '100%',
      }}
    >
      <motion.svg 
        style={{ 
          width: isPhone ? "24px" : "clamp(32px, 2.5vw, 64px)",
          height: isPhone ? "24px" : "clamp(32px, 2.5vw, 64px)",
          flexShrink: 0 
        }} 
        viewBox="0 0 36 36" 
        fill="none" 
        aria-hidden="true"
        initial={{ y: -60, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.3 }}
      >
        <path d="M18 4 L4 28 L18 26 Z" fill="white" opacity="0.9" />
        <path d="M18 8 L32 28 L18 26 Z" fill="white" opacity="0.5" />
        <line x1="4" y1="30" x2="32" y2="30" stroke="white" strokeWidth="2" />
      </motion.svg>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <AnimatedText
          text="Getxo Bela Eskola"
          effect="falling"
          delay={0.35}
          style={{
            fontSize: isPhone ? '0.96rem' : 'clamp(1.1rem, 1.8vw, 2.8rem)',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'white',
            whiteSpace: 'nowrap',
          }}
        />
      </div>
    </div>
  )
}



// ── Componente interno: botón de Acceso flotando en el velero ─────────────────
function SailboatAccesoButton() {
  const locale = useLocale()
  const [showButton, setShowButton] = useState(true)

  // Dictionary matching Navbar labels for Acceso Socias (split into two lines)
  const labels: Record<string, { top: string; bottom: string }> = {
    es: { top: 'ACCESO', bottom: 'SOCIAS' },
    eu: { top: 'BAZKIDEEN', bottom: 'SARBIDEA' },
    en: { top: 'MEMBERS', bottom: 'ACCESS' },
    fr: { top: 'ACCÈS', bottom: 'MEMBRES' }
  }
  const label = labels[locale] || labels.es

  useEffect(() => {
    const handleScroll = () => {
      setShowButton(window.scrollY < 250)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <>
      {showButton && (
        <motion.div
          style={{
            position: 'absolute',
            left: '85.23%',
            top: '66.40%',
            translate: '-50% -50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
            zIndex: 50,
          }}
          className="scale-75 sm:scale-90 md:scale-100"
        >
          <Link
            href={`/${locale}/auth/login`}
            prefetch={false}
            className="transition-premium cursor-pointer text-center select-none"
            style={{ 
              fontWeight: 950,
              whiteSpace: 'nowrap',
              border: 'none',
              background: 'rgba(0, 0, 0, 0.001)',
              padding: locale === 'eu' ? 'clamp(6px, 1vw, 16px) clamp(12px, 2vw, 34px)' : 'clamp(8px, 1.2vw, 20px) clamp(16px, 2.5vw, 44px)',
              display: 'inline-block'
            }}
          >
            <motion.div
              style={{
                fontSize: locale === 'eu' ? 'clamp(10px, 1.2vw, 18px)' : 'clamp(11px, 1.5vw, 22px)'
              }}
              className="flex flex-col items-center justify-center leading-[0.85] font-black tracking-[0.12em] text-center"
              animate={{
                color: ['#ffffff', '#ff0000', '#ffffff'],
                textShadow: [
                  '0 0 4px rgba(255,255,255,0.4)',
                  '0 0 15px rgba(255,0,0,0.8), 0 0 30px rgba(255,0,0,0.6)',
                  '0 0 4px rgba(255,255,255,0.4)'
                ]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <span>{label.top}</span>
              <span>{label.bottom}</span>
            </motion.div>
          </Link>
        </motion.div>
      )}
    </>
  )
}
