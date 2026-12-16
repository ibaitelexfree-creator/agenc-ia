'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { X } from 'lucide-react'
import { GlowButton } from '@/components/ui/GlowButton'
import { useScrollLock } from '@/hooks/useScrollLock'

interface Section3CurvedProps {
  variant: 'home-1' | 'home-2' | 'home-3' | 'home-4' | 'home-5' | 'home-6' | 'home-7' | 'home-8' | 'home-9'
}

export function Section3Curved({ variant }: Section3CurvedProps) {
  const _t = useTranslations('s3_adapts_new')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Defer video source loading until near viewport
  useEffect(() => {
    const video = videoRef.current
    if (!video || shouldLoadVideo) return

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true)
          loadObserver.disconnect()
        }
      },
      { rootMargin: '250px', threshold: 0.01 }
    )
    loadObserver.observe(video)

    return () => loadObserver.disconnect()
  }, [shouldLoadVideo])

  // Auto-play and keep playing video with iOS/Android mobile fallback
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.muted = true
    video.defaultMuted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('autoplay', '')
    video.setAttribute('loop', '')

    if (!shouldLoadVideo) return

    const playVideo = () => {
      if (video && video.paused) {
        const promise = video.play()
        if (promise !== undefined) {
          promise.catch(() => {})
        }
      }
    }

    video.load()
    playVideo()

    const handleInteraction = () => {
      playVideo()
    }

    const handlePlaying = () => {
      window.removeEventListener('touchstart', handleInteraction)
      window.removeEventListener('scroll', handleInteraction)
    }

    video.addEventListener('playing', handlePlaying)
    window.addEventListener('touchstart', handleInteraction, { passive: true })
    window.addEventListener('scroll', handleInteraction, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          playVideo()
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(video)

    return () => {
      observer.disconnect()
      video.removeEventListener('playing', handlePlaying)
      window.removeEventListener('touchstart', handleInteraction)
      window.removeEventListener('scroll', handleInteraction)
    }
  }, [shouldLoadVideo])

  useScrollLock(modalRef, isModalOpen)

  // Auto-close modal when scrolling outer page
  useEffect(() => {
    if (!isModalOpen) return
    const initialScrollY = window.scrollY
    const handleScroll = () => {
      if (Math.abs(window.scrollY - initialScrollY) > 15) {
        setIsModalOpen(false)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isModalOpen])

  const sectionRef = useRef<HTMLElement>(null)
  // Repulsión física interactiva de cada burbuja
  const [bubbleOffsets, setBubbleOffsets] = useState([
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ])

  // Coordenadas base estimadas en porcentaje de la zona beige derecha (5 a 8)
  // Burbuja 5: cx 25%, cy 10%
  // Burbuja 6: cx 75%, cy 25%
  // Burbuja 7: cx 35%, cy 93%
  // Burbuja 8: cx 80%, cy 80%
  useEffect(() => {
    if (variant !== 'home-3' && variant !== 'home-4' && variant !== 'home-5' && variant !== 'home-6' && variant !== 'home-7' && variant !== 'home-8' && variant !== 'home-9') return

    const basePositions = [
      { xPct: 0.54, yPct: 0.14, radius: 50 }, // Burbuja 5
      { xPct: 0.78, yPct: 0.82, radius: 65 }, // Burbuja 6
      { xPct: 0.75, yPct: 0.46, radius: 50 }, // Burbuja 7
      { xPct: 0.45, yPct: 0.81, radius: 52 }, // Burbuja 8
    ]

    const reducedMotionQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null

    let animFrame: number | null = null
    let isVisible = false
    let targetOffsets = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]
    let currentOffsets = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]
    const velocities = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]
    const smoothedTargets = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]

    const hasPendingMotion = () =>
      targetOffsets.some((t, i) =>
        Math.abs(t.x) > 0.01 ||
        Math.abs(t.y) > 0.01 ||
        Math.abs(currentOffsets[i].x) > 0.05 ||
        Math.abs(currentOffsets[i].y) > 0.05 ||
        Math.abs(velocities[i].x) > 0.01 ||
        Math.abs(velocities[i].y) > 0.01
      )

    const stopLoop = () => {
      if (animFrame !== null) {
        cancelAnimationFrame(animFrame)
        animFrame = null
      }
    }

    const startLoop = () => {
      if (animFrame !== null) return
      if (!isVisible || document.hidden || reducedMotionQuery?.matches) return
      animFrame = requestAnimationFrame(updatePhysics)
    }

    const handlePointerMove = (clientX: number, clientY: number) => {
      if (reducedMotionQuery?.matches) return
      const section = sectionRef.current
      if (!section) return

      const beigeZone = section.querySelector('.home-bubble-masked-zone') as HTMLElement
      if (!beigeZone) return

      const rect = beigeZone.getBoundingClientRect()

      // Si el cursor no está sobre la zona beige donde están las burbujas, no repeler
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        targetOffsets = [
          { x: 0, y: 0 },
          { x: 0, y: 0 },
          { x: 0, y: 0 },
          { x: 0, y: 0 },
        ]
        if (hasPendingMotion()) startLoop()
        return
      }

      const mouseX = clientX - rect.left
      const mouseY = clientY - rect.top

      const repelDist = 135 // Distancia de influencia precisa para evitar falsas repulsiones

      targetOffsets = basePositions.map((bubble) => {
        const bubbleX = rect.width * bubble.xPct
        const bubbleY = rect.height * bubble.yPct
        const dx = bubbleX - mouseX
        const dy = bubbleY - mouseY
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < repelDist && dist > 0) {
          // Fuerza de empuje suave y natural
          const force = (1 - dist / repelDist) * 60
          const angle = Math.atan2(dy, dx)
          return {
            x: Math.cos(angle) * force,
            y: Math.sin(angle) * force,
          }
        }
        return { x: 0, y: 0 }
      })

      if (hasPendingMotion()) {
        startLoop()
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY)
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    const onPointerLeave = () => {
      targetOffsets = [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ]
      if (hasPendingMotion()) {
        startLoop()
      }
    }

    // Bucle de física con resorte amortiguado y fluido viscoso (repulsión gradual y suave)
    const updatePhysics = () => {
      if (!isVisible || document.hidden || reducedMotionQuery?.matches) {
        animFrame = null
        return
      }

      let changed = false
      let anyTargetNonZero = false
      const stiffness = 0.038 // Muelle más suave y gradual
      const damping = 0.88   // Mayor viscosidad / amortiguación para un movimiento suave sin brusquedad

      const newOffsets = currentOffsets.map((curr, i) => {
        const rawTarget = targetOffsets[i]
        const smoothTarget = smoothedTargets[i]
        const vel = velocities[i]

        if (Math.abs(rawTarget.x) > 0.01 || Math.abs(rawTarget.y) > 0.01) {
          anyTargetNonZero = true
        }

        // Suavizar la entrada del objetivo para que la aceleración sea lenta y progresiva
        smoothTarget.x += (rawTarget.x - smoothTarget.x) * 0.08
        smoothTarget.y += (rawTarget.y - smoothTarget.y) * 0.08

        // Fuerza del resorte F = -k * (x - smoothTarget)
        const fx = (smoothTarget.x - curr.x) * stiffness
        const fy = (smoothTarget.y - curr.y) * stiffness

        // Actualizar velocidad con amortiguación
        vel.x = (vel.x + fx) * damping
        vel.y = (vel.y + fy) * damping

        const nextX = curr.x + vel.x
        const nextY = curr.y + vel.y

        if (Math.abs(vel.x) > 0.01 || Math.abs(vel.y) > 0.01 || Math.abs(rawTarget.x - curr.x) > 0.05 || Math.abs(rawTarget.y - curr.y) > 0.05) {
          changed = true
        }

        return { x: nextX, y: nextY }
      })

      if (changed) {
        currentOffsets = newOffsets
        setBubbleOffsets([...newOffsets])
      }

      if (changed || anyTargetNonZero) {
        animFrame = requestAnimationFrame(updatePhysics)
      } else {
        animFrame = null
      }
    }

    const syncVisibility = () => {
      if (!isVisible || document.hidden || reducedMotionQuery?.matches) {
        stopLoop()
      } else if (hasPendingMotion()) {
        startLoop()
      }
    }

    const sectionEl = sectionRef.current
    let observer: IntersectionObserver | null = null
    if (sectionEl) {
      sectionEl.addEventListener('mousemove', onMouseMove, { passive: true })
      sectionEl.addEventListener('touchmove', onTouchMove, { passive: true })
      sectionEl.addEventListener('mouseleave', onPointerLeave)
      sectionEl.addEventListener('touchend', onPointerLeave)

      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          ([entry]) => {
            isVisible = Boolean(entry?.isIntersecting)
            syncVisibility()
          },
          { threshold: 0.01 }
        )
        observer.observe(sectionEl)
      } else {
        isVisible = true
      }
    }

    document.addEventListener('visibilitychange', syncVisibility)
    reducedMotionQuery?.addEventListener?.('change', syncVisibility)

    return () => {
      if (sectionEl) {
        sectionEl.removeEventListener('mousemove', onMouseMove)
        sectionEl.removeEventListener('touchmove', onTouchMove)
        sectionEl.removeEventListener('mouseleave', onPointerLeave)
        sectionEl.removeEventListener('touchend', onPointerLeave)
      }
      observer?.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      reducedMotionQuery?.removeEventListener?.('change', syncVisibility)
      stopLoop()
    }
  }, [variant])

  // Scroll progress para la sección 3 completa
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  })

  // Progreso de entrada de la sección (en home-3, home-4, home-5, home-6, home-7, home-8 y home-9 arranca de inmediato con el scroll para no perder golpes de desplazamiento)
  const enterProgress = useTransform(
    scrollYProgress,
    (variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-6' || variant === 'home-7' || variant === 'home-8' || variant === 'home-9') ? [0.0, 0.22] : [0.15, 0.45],
    [0, 1]
  )

  // Hook responsivo para detectar móvil y pantallas estrechas (<400px)
  const [isMobile, setIsMobile] = useState(false)
  const [isNarrowMobile, setIsNarrowMobile] = useState(false)
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      setIsNarrowMobile(window.innerWidth < 400)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // En Desktop el ancho beige se expande con el scroll.
  const desktopBeigeWidth = useTransform(
    enterProgress,
    [0, 1],
    (variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-6' || variant === 'home-7' || variant === 'home-8' || variant === 'home-9') ? ['43.3%', '55.3%'] : ['27.3%', '55.3%']
  )
  const beigeWidth = isMobile ? '68.3%' : desktopBeigeWidth

  // En Móvil: TODA la pieza sólida beige (curva invertida ya anclada + rectángulo) se desplaza unida desde la derecha hacia la izquierda
  // S3 sale desde la derecha (de +100% a 0)
  const mobileSlideX = useTransform(enterProgress, [0, 1], ['100%', '0%'])

  // Opacidad del texto para que sea siempre visible y fluido en móvil y desktop
  const textOpacity = useTransform(enterProgress, [0, 0.4], [0.9, 1])
  const textTranslateY = useTransform(enterProgress, [0, 0.4], [10, 0])

  // Desplazamiento lateral para Home 1 (Slide-in desde la derecha) en Desktop
  const slideX = useTransform(enterProgress, [0, 1], [80, 0])
  const blurFilter = useTransform(enterProgress, [0, 1], ['blur(8px)', 'blur(0px)'])

  // Despliegue vertical para Home 2 (Unfold / scaleY)
  const unfoldScaleY = useTransform(enterProgress, [0, 1], [0.55, 1])
  const unfoldOpacity = useTransform(enterProgress, [0, 0.5], [0.4, 1])

  return (
    <section ref={sectionRef} className={`relative w-full overflow-hidden bg-[#F6F2EC] text-[#0D2137] ${variant === 'home-5' || variant === 'home-6' ? 'min-h-[70vh] sm:min-h-[75vh] md:min-h-[88vh]' : 'min-h-0 sm:min-h-[85vh] md:min-h-screen'} -mt-[1px] flex flex-col justify-stretch items-stretch`}>
      {/* Inversión total de la composición: Vídeo Izquierda, Beige Derecha */}
      <div className={`relative w-full h-full flex-1 ${variant === 'home-5' || variant === 'home-6' ? 'min-h-[70vh] sm:min-h-[75vh] md:min-h-[88vh]' : 'min-h-0 sm:min-h-[85vh] md:min-h-screen'} flex flex-col md:flex-row items-stretch`}>
        
        {/* ===================== VÍDEO DE FONDO ===================== */}
        {variant !== 'home-1' && variant !== 'home-2' ? (
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-[#0D2137]">
            <video
              ref={videoRef}
              src={shouldLoadVideo ? '/videos/sea-video-s3.mp4' : undefined}
              poster="/videos/sea-video-s3-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="none"
              onLoadedData={(e) => { e.currentTarget.play().catch(() => {}) }}
              className="w-full h-full object-cover select-none pointer-events-none scale-105 filter brightness-[0.92] contrast-[1.05]"
            />
          </div>
        ) : (
          <div className="relative lg:absolute lg:left-0 lg:top-0 lg:bottom-0 w-full lg:w-[75%] h-[48vh] lg:h-full z-0 overflow-hidden bg-[#0D2137]">
            <video
              ref={videoRef}
              src={shouldLoadVideo ? '/videos/sea-video-s3.mp4' : undefined}
              poster="/videos/sea-video-s3-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="none"
              onLoadedData={(e) => { e.currentTarget.play().catch(() => {}) }}
              className="w-full h-full object-cover select-none pointer-events-none scale-105 filter brightness-[0.92] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-transparent via-[#0D2137]/10 to-[#0D2137]/35 pointer-events-none" />
          </div>
        )}

        {/* ===================== ZONA DERECHA: BEIGE + CURVA VERTICAL INVERTIDA ===================== */}
        <motion.div
          style={{
            ...(variant !== 'home-7' ? { width: beigeWidth } : {}),
            x: isMobile ? mobileSlideX : (variant === 'home-1' ? slideX : 0),
            ...(variant === 'home-1' ? { filter: blurFilter } : {}),
            ...(variant === 'home-2' ? { scaleY: unfoldScaleY, opacity: unfoldOpacity, transformOrigin: 'top center' } : {})
          }}
          className={`relative z-10 w-[68.3%] md:w-[55.3%] ml-auto h-full min-h-0 sm:min-h-[85vh] lg:min-h-screen self-stretch flex items-stretch`}
        >
          {/* ===================== CURVA VERTICAL ORGÁNICA INVERTIDA ===================== */}
          {/* Anclada directamente al borde izquierdo del bloque beige: coincide exactamente en altura (top 0 a bottom 0) */}
          <div
            className={`absolute right-[calc(100%-2px)] top-0 bottom-0 z-20 pointer-events-none ${variant === 'home-6' ? 'w-[16vw] max-w-[280px]' : 'w-[14vw] sm:w-[12vw] md:w-[9vw] max-w-[150px]'}`}
          >
            {(variant === 'home-5' || variant === 'home-1' || variant === 'home-2' || variant === 'home-3' || variant === 'home-4' || variant === 'home-6' || variant === 'home-7' || variant === 'home-8') && (
              /* Curva S náutica suave inversa */
              <svg
                className="h-full w-full fill-[#F6F2EC] scale-x-[-1]"
                viewBox="0 0 100 800"
                preserveAspectRatio="none"
              >
                <path d="M0,0 L0,800 C30,730 80,630 35,460 C-5,310 75,150 0,0 Z" />
              </svg>
            )}
          </div>

          {/* Bloque beige con contenido y máscaras de burbujas */}
          <div
            className={`relative z-10 w-full h-full min-h-0 sm:min-h-[85vh] lg:min-h-screen self-stretch flex flex-col ${variant === 'home-5' ? 'justify-start pt-6 sm:pt-8 lg:pt-10 pb-12 lg:pb-16' : 'justify-center py-8 sm:py-16 lg:py-28'} px-5 sm:px-12 md:px-16 md:pl-24 md:pr-16 overflow-hidden ${variant !== 'home-1' && variant !== 'home-2' ? 'home-bubble-masked-zone' : 'bg-[#F6F2EC]'}`}
          >
            {/* Capa beige con máscara SVG que perfora las ventanas hacia el vídeo de fondo */}
            {variant !== 'home-1' && variant !== 'home-2' && (
              <div
                className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                style={{
                  WebkitBackfaceVisibility: 'hidden',
                  WebkitTransform: 'translate3d(0,0,0)',
                  transform: 'translateZ(0)'
                }}
              >
                <svg className="w-full h-full absolute inset-0" preserveAspectRatio="none">
                  <defs>
                    <mask id="s3-bubble-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                      <rect x="0" y="0" width="100%" height="100%" fill="white" />
                      
                      {/* Burbuja 1 (Burbuja 5 global): cx 54% (12% derecha), cy 14% (4% abajo) */}
                      <g style={{ transform: `translate3d(${bubbleOffsets[0].x}px, ${bubbleOffsets[0].y}px, 0)` }}>
                        <g className="svg-bubble-s3-1">
                          <ellipse
                            cx="54%" cy="14%"
                            rx={isMobile ? "26" : "52"}
                            ry={isMobile ? "23" : "46"}
                            fill="black"
                            className="bubble-s3-entrance-1"
                            style={{ transformOrigin: '54% 14%' }}
                          />
                        </g>
                      </g>

                      {/* Burbuja 2 (Burbuja 6 global): cx 78%, cy 82% - Escalada proporcional en móvil */}
                      <g style={{ transform: `translate3d(${bubbleOffsets[1].x}px, ${bubbleOffsets[1].y}px, 0)` }}>
                        <g className="svg-bubble-s3-2">
                          <ellipse
                            cx="78%" cy="82%"
                            rx={isMobile ? "36" : "72"}
                            ry={isMobile ? "31" : "62"}
                            fill="black"
                            className="bubble-s3-entrance-2"
                            style={{ transformOrigin: '78% 82%' }}
                          />
                        </g>
                      </g>

                      {/* Burbuja 3 (Burbuja 7 global): cx 75%, cy 46% (30% más abajo desde 16%) */}
                      <g style={{ transform: `translate3d(${bubbleOffsets[2].x}px, ${bubbleOffsets[2].y}px, 0)` }}>
                        <g className="svg-bubble-s3-3">
                          <ellipse
                            cx="75%" cy="46%"
                            rx={isMobile ? "24" : "48"}
                            ry={isMobile ? "21" : "42"}
                            fill="black"
                            className="bubble-s3-entrance-3"
                            style={{ transformOrigin: '75% 46%' }}
                          />
                        </g>
                      </g>

                      {/* Burbuja 4 (Burbuja 8 global): cx 45% (25% derecha), cy 81% (12% arriba), 20% más pequeña */}
                      <g style={{ transform: `translate3d(${bubbleOffsets[3].x}px, ${bubbleOffsets[3].y}px, 0)` }}>
                        <g className="svg-bubble-s3-4">
                          <ellipse
                            cx="45%" cy="81%"
                            rx={isMobile ? "26" : "51"}
                            ry={isMobile ? "22" : "45"}
                            fill="black"
                            className="bubble-s3-entrance-4"
                            style={{ transformOrigin: '45% 81%' }}
                          />
                        </g>
                      </g>
                    </mask>
                  </defs>
                  <rect x="0" y="0" width="100%" height="100%" fill="#F6F2EC" mask="url(#s3-bubble-mask)" />
                </svg>
              </div>
            )}

            {/* ===================== CONTENIDO EDITORIAL DE LA SECCIÓN 3 ===================== */}
            {/* Zona invisible responsiva que encapsula todo el contenido con holgura inferior para sombras y halos */}
            <div className="s3-curved-content relative z-20 w-full max-w-full flex flex-col justify-center overflow-x-hidden overflow-y-visible pt-20 sm:pt-24 md:pt-4 pb-4 sm:pb-10">
              <motion.div
                style={isMobile ? { opacity: textOpacity, y: textTranslateY } : {}}
                className="max-w-xl mx-auto md:mx-0 w-full pb-2 sm:pb-4"
              >
                
                {/* Tag náutico superior */}
                <motion.div
                  initial={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 0, y: -15 }}
                  whileInView={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  <span className="s3-curved-tag inline-flex items-center gap-1.5 sm:gap-2 text-[#9E7F41] uppercase tracking-[0.1em] xs:tracking-[0.2em] sm:tracking-[0.35em] text-[9px] xs:text-[10px] sm:text-xs font-mono font-semibold mb-2 sm:mb-6 max-w-full flex-wrap sm:flex-nowrap">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#9E7F41] shrink-0" />
                    <span>{_t('title') ? _t('title').replace('<br/>', ' ') : 'Experiencia & Adaptación'}</span>
                  </span>
                </motion.div>

                {/* Título de la Sección 3 */}
                <motion.h2
                  initial={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 0, y: 30 }}
                  whileInView={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.7, delay: 0.18, type: 'spring', stiffness: 85, damping: 18 }}
                  className="s3-curved-title text-2xl sm:text-4xl md:text-5xl lg:text-[3.6rem] font-serif font-black tracking-tight text-[#0D2137] leading-[1.12] mb-3 sm:mb-6 break-words"
                >
                  {_t('title') ? (
                    <span dangerouslySetInnerHTML={{ __html: _t('title') }} />
                  ) : (
                    <>
                      Cursos y Navegación<br />
                      a tu Medida
                    </>
                  )}
                </motion.h2>

                {/* Separador artesanal náutico con ancla / símbolo náutico */}
                <motion.div
                  initial={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { scaleX: 0, opacity: 0 }}
                  whileInView={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { scaleX: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.65, delay: 0.25 }}
                  className="s3-curved-divider flex items-center gap-3 w-40 my-3 sm:my-6 origin-left"
                >
                  <div className="h-[1.5px] flex-1 bg-gradient-to-r from-[#9E7F41] to-transparent" />
                  <span className="text-[#0D2137] text-xl font-bold">⚓</span>
                  <div className="h-[1.5px] flex-1 bg-gradient-to-l from-[#9E7F41] to-transparent" />
                </motion.div>

                {/* Texto de contenido exacto */}
                <div className="s3-curved-text-container space-y-4 mb-4 sm:mb-8 text-left">
                  <motion.p
                    initial={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 0, x: 25 }}
                    whileInView={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.75, delay: 0.3 }}
                    className="s3-curved-p text-base sm:text-xl lg:text-2xl text-[#0D2137]/85 font-light leading-relaxed whitespace-pre-line border-l-2 border-[#9E7F41] pl-4 sm:pl-5 py-1"
                  >
                    {_t('subtitle') ? (
                      <span dangerouslySetInnerHTML={{ __html: _t('subtitle') }} />
                    ) : (
                      `Veleros pequeños o grandes,
días de calma o de acción,
aguas tranquilas o mar abierta.
Tú eliges cómo quieres navegar.`
                    )}
                  </motion.p>
                </div>

                {/* Botón "LEER MÁS" centrado en móvil y desktop con respiro inferior completo para sombras y resplandor */}
                <motion.div
                  initial={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 0, y: 20 }}
                  whileInView={(variant === 'home-3' || variant === 'home-4' || variant === 'home-5' || variant === 'home-7' || variant === 'home-8') ? {} : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="s3-curved-cta w-full flex justify-center pt-1 pb-3 sm:pb-6"
                >
                  <GlowButton
                    onClick={() => setIsModalOpen(true)}
                    color="coral"
                    size="md"
                    className="!text-[#0D2137] !border-[#0D2137]/30 hover:!border-[#9E7F41] !bg-[#EFE7DC] hover:!bg-[#E6DECE] shadow-md hover:shadow-lg transition-all cursor-pointer mx-auto !py-1.5 !px-5 sm:!py-2 sm:!px-6 text-xs sm:text-base uppercase whitespace-nowrap"
                  >
                    {_t('leer_mas') || 'LEER MÁS'}
                  </GlowButton>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

      </div>

      {/* ===================== MODAL "LEER MÁS" DE LA SECCIÓN 3 ===================== */}
      {mounted && createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 999999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 27, 58, 0.85)',
                backdropFilter: 'blur(12px)',
                padding: '1rem',
              }}
              onClick={() => setIsModalOpen(false)}
            >
              <motion.div
                ref={modalRef}
                initial={{ scale: 0.9, y: 30, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 30, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                style={{
                  backgroundColor: '#0D2137',
                  border: '1px solid rgba(158, 127, 65, 0.4)',
                  borderRadius: '1rem',
                  maxWidth: '42rem',
                  width: '100%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                  position: 'relative',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Cabecera del modal */}
                <div style={{ position: 'sticky', top: 0, backgroundColor: '#0D2137', padding: '1.5rem', borderBottom: '1px solid rgba(158, 127, 65, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#9E7F41' }} />
                    <span style={{ fontSize: '0.875rem', fontFamily: 'monospace', color: '#9E7F41', letterSpacing: '0.05em' }}>GETXO BELA ESKOLA</span>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    style={{ background: 'none', border: 'none', color: '#FAF8F5', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Contenido del modal */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.75rem', fontFamily: 'serif', fontWeight: 'bold', color: '#FAF8F5', lineHeight: 1.2 }}>
                    {_t.has('modal.custom_title') ? _t('modal.custom_title') : _t('modal.title')}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#FAF8F5', opacity: 0.85, lineHeight: 1.6 }}>
                    <p>
                      {_t.has('modal.custom_desc1') ? _t('modal.custom_desc1') : _t('modal.intro1')}
                    </p>
                    <p>
                      {_t.has('modal.custom_desc2') ? _t('modal.custom_desc2') : _t('modal.intro2')}
                    </p>
                    <p>
                      {_t.has('modal.custom_desc3') ? _t('modal.custom_desc3') : _t('modal.modern_3')}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* ===================== ESTILOS PARA HOME-7 BURBUJAS INVERTIDAS ===================== */}
      <style jsx>{`
        /* Animación fluida de deriva orgánica continua en reposo (claramente perceptible) */
        .bubble-s3-entrance-1 {
          animation: bubbleInS3 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.15s backwards;
        }
        .bubble-s3-entrance-2 {
          animation: bubbleInS3 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.28s backwards;
        }
        .bubble-s3-entrance-3 {
          animation: bubbleInS3 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.38s backwards;
        }
        .bubble-s3-entrance-4 {
          animation: bubbleInS3 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.22s backwards;
        }

        @keyframes bubbleInS3 {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .svg-bubble-s3-1 {
          animation: svgFloatS3_1 14s infinite ease-in-out;
          transform-origin: 54% 14%;
        }
        .svg-bubble-s3-2 {
          animation: svgFloatS3_2 16s infinite ease-in-out;
          transform-origin: 78% 82%;
        }
        .svg-bubble-s3-3 {
          animation: svgFloatS3_3 13s infinite ease-in-out;
          transform-origin: 75% 46%;
        }
        .svg-bubble-s3-4 {
          animation: svgFloatS3_4 15s infinite ease-in-out;
          transform-origin: 45% 81%;
        }

        /* Movimientos acuáticos visibles y elegantes en reposo (±18-24px) */
        @keyframes svgFloatS3_1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-18px, 20px) scale(1.04); }
          50% { transform: translate(20px, -18px) scale(0.96); }
          75% { transform: translate(16px, 14px) scale(1.03); }
        }

        @keyframes svgFloatS3_2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.03); }
          50% { transform: translate(-18px, 18px) scale(0.97); }
          75% { transform: translate(-20px, -14px) scale(1.04); }
        }

        @keyframes svgFloatS3_3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(18px, -20px) scale(1.04); }
          50% { transform: translate(-18px, 18px) scale(0.96); }
          75% { transform: translate(-15px, -14px) scale(1.02); }
        }

        @keyframes svgFloatS3_4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-20px, -18px) scale(1.03); }
          50% { transform: translate(20px, 18px) scale(0.97); }
          75% { transform: translate(-14px, 20px) scale(1.04); }
        }

        @media (prefers-reduced-motion: reduce) {
          .svg-bubble-s3-1, .svg-bubble-s3-2, .svg-bubble-s3-3, .svg-bubble-s3-4 {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  )
}
