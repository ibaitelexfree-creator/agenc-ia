'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMagneticCursor } from '@/hooks/useMagneticCursor'

function CanvasBlobVideo({ videoSrc, imageSrc, paths, color, isHovered }: { videoSrc: string; imageSrc: string; paths: string[]; color: string; isHovered: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const isHoveredRef = useRef(isHovered)
  const drawFrameRef = useRef<((now: number) => void) | null>(null)

  useEffect(() => {
    isHoveredRef.current = isHovered
    // Redraw immediately when hover state changes while animation loop is paused (e.g. reduced motion)
    drawFrameRef.current?.(performance.now())
  }, [isHovered])

  // Pre-tokenize SVG path numbers once on mount/props update to eliminate regex overhead in 60fps loop
  const parsedPaths = useRef<{ d: string; nums: number[] }[]>([])
  useEffect(() => {
    parsedPaths.current = paths.map(d => ({
      d,
      nums: d.match(/-?\d+(\.\d+)?/g)?.map(Number) || []
    }))
  }, [paths])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const reducedMotionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null

    let animationFrameId: number | null = null
    let isVisible = false
    const startTime = performance.now()
    let lastRender = 0
    const frameInterval = 1000 / 30 // Throttle loop to 30fps max for fluid rendering without main thread strain

    const fallbackImg = new Image()

    const video = document.createElement('video')
    const canPlayWebm = video.canPlayType('video/webm')
    const resolvedSrc = (canPlayWebm && videoSrc.endsWith('.webm')) ? videoSrc : (videoSrc.endsWith('.webm') ? videoSrc.replace('.webm', '.mp4') : videoSrc)
    if (resolvedSrc) {
      video.dataset.src = resolvedSrc
    }
    video.loop = true
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video['webkit-playsinline'] = true
    video.preload = 'none'
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('loop', '')
    video.style.display = 'none'
    document.body.appendChild(video)
    videoRef.current = video

    let hasLoadedSource = false
    const loadVideoSource = () => {
      if (hasLoadedSource || !resolvedSrc) return
      hasLoadedSource = true
      video.preload = 'metadata'
      video.src = resolvedSrc
      video.load()
    }

    const drawFrame = (now: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d', { alpha: true })
      if (!ctx) return

      ctx.clearRect(0, 0, 100, 100)

      const cycleMs = 8000
      const progress = ((now - startTime) % cycleMs) / cycleMs
      
      const pData = parsedPaths.current
      if (!pData || pData.length < 3) return

      let fromObj = pData[0]
      let toObj = pData[1]
      let blend = 0

      if (progress < 0.333) {
        fromObj = pData[0]
        toObj = pData[1]
        blend = progress / 0.333
      } else if (progress < 0.666) {
        fromObj = pData[1]
        toObj = pData[2]
        blend = (progress - 0.333) / 0.333
      } else {
        fromObj = pData[2]
        toObj = pData[0]
        blend = (progress - 0.666) / 0.334
      }

      const fromNums = fromObj.nums
      const toNums = toObj.nums
      
      let interpolatedD = fromObj.d
      if (fromNums.length > 0 && fromNums.length === toNums.length) {
        let numIdx = 0
        interpolatedD = fromObj.d.replace(/-?\d+(\.\d+)?/g, () => {
          const startVal = fromNums[numIdx]
          const endVal = toNums[numIdx]
          numIdx++
          return (startVal + (endVal - startVal) * blend).toFixed(2)
        })
      }

      if (typeof Path2D !== 'undefined') {
        const p = new Path2D(interpolatedD)

        // LAYER 1: VIDEO OR THUMBNAIL (Clipped to interpolated morphing path)
        ctx.save()
        ctx.clip(p)
        if (video.readyState >= 2) {
          ctx.drawImage(video, 0, 3, 100, 100)
        } else if (fallbackImg.complete && fallbackImg.naturalWidth > 0) {
          ctx.drawImage(fallbackImg, 0, 3, 100, 100)
        } else {
          ctx.fillStyle = `${color}55`
          ctx.fill(p)
        }
        ctx.restore()

        // LAYER 2: MORPHING STROKE BORDER
        ctx.save()
        if (isHoveredRef.current) {
          ctx.fillStyle = `${color}33`
          ctx.fill(p)
        }
        ctx.strokeStyle = color
        ctx.lineWidth = 2.5
        ctx.stroke(p)
        ctx.restore()
      }
    }

    drawFrameRef.current = drawFrame

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
      }
    }

    const render = (now: number) => {
      if (!isVisible || document.hidden || reducedMotionQuery?.matches) {
        animationFrameId = null
        return
      }

      animationFrameId = requestAnimationFrame(render)

      const elapsed = now - lastRender
      if (elapsed < frameInterval) return
      lastRender = now - (elapsed % frameInterval)

      drawFrame(now)
    }

    const syncState = () => {
      if (isVisible && !document.hidden) {
        if (!reducedMotionQuery?.matches) {
          loadVideoSource()
          video.play().catch(() => {})
          if (animationFrameId === null) {
            lastRender = 0
            animationFrameId = requestAnimationFrame(render)
          }
        } else {
          video.pause()
          stopLoop()
          drawFrame(performance.now())
        }
      } else {
        video.pause()
        stopLoop()
      }
    }

    fallbackImg.onload = () => {
      if (animationFrameId === null) {
        drawFrame(performance.now())
      }
    }
    if (imageSrc) {
      fallbackImg.src = imageSrc
    }

    const handleLoadedData = () => {
      if (animationFrameId === null) {
        drawFrame(performance.now())
      }
    }
    const handleCanPlay = () => {
      if (isVisible && !document.hidden && !reducedMotionQuery?.matches) {
        video.play().catch(() => {})
      }
    }
    video.addEventListener('loadeddata', handleLoadedData)
    video.addEventListener('canplay', handleCanPlay)

    // Render 1 initial canvas frame immediately so blobs are never blank while paused/offscreen
    drawFrame(startTime)

    // IntersectionObserver: Defer video source assignment until approaching viewport,
    // and pause video + animation frame loop when off-screen
    const canvasEl = canvasRef.current
    let observer: IntersectionObserver | null = null
    let loadObserver: IntersectionObserver | null = null
    if (canvasEl && 'IntersectionObserver' in window) {
      loadObserver = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          loadVideoSource()
          loadObserver?.disconnect()
          loadObserver = null
        }
      }, { rootMargin: '200px', threshold: 0.01 })
      loadObserver.observe(canvasEl)

      observer = new IntersectionObserver(([entry]) => {
        isVisible = Boolean(entry?.isIntersecting)
        syncState()
      }, { threshold: 0.1 })
      observer.observe(canvasEl)
    } else {
      loadVideoSource()
      isVisible = true
      syncState()
    }

    document.addEventListener('visibilitychange', syncState)
    reducedMotionQuery?.addEventListener?.('change', syncState)

    return () => {
      drawFrameRef.current = null
      stopLoop()
      loadObserver?.disconnect()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', syncState)
      reducedMotionQuery?.removeEventListener?.('change', syncState)
      video.removeEventListener('loadeddata', handleLoadedData)
      video.removeEventListener('canplay', handleCanPlay)
      video.pause()
      if (video.parentNode) {
        video.parentNode.removeChild(video)
      }
    }
  }, [videoSrc, imageSrc, color])

  return (
    <canvas
      ref={canvasRef}
      width={100}
      height={100}
      className="w-full h-full block"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

interface BlobCardProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  color: string         // color del título
  videoSrc: string      // ruta del video
  imageSrc: string      // fallback imagen
  paths: string[]       // las 3 rutas de morphing
  href: string
  index?: number
  isSceneReady?: boolean
}

export function BlobCard({ title, subtitle, color, videoSrc, imageSrc, paths = [], href, index = 0, isSceneReady }: BlobCardProps) {
  const d0 = paths[0] || "M50,10 C80,5 95,30 90,55 C85,80 65,95 45,90 C25,85 5,70 10,45 C15,20 20,15 50,10Z"
  const d1 = paths[1] || d0
  const d2 = paths[2] || d0

  const [isHovered, setIsHovered] = useState(false)
  const [inView, setInView] = useState(false)         // para mobile
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const cardRef = useRef<HTMLAnchorElement>(null)
  const safeIdStr = typeof title === 'string' ? title.replace(/\s/g, '') : `card-${index}`
  const clipId = `clip-${safeIdStr}`

  const [loadVideo, setLoadVideo] = useState(true)
  const [videoReady, setVideoReady] = useState(false)
  const [revealComplete, setRevealComplete] = useState(false)

  // Check if the video is already cached/loaded
  useEffect(() => {
    if (loadVideo && videoRef.current) {
      if (videoRef.current.readyState >= 2) { // HAVE_CURRENT_DATA or higher
        setVideoReady(true)
      }
    }
  }, [loadVideo])

  // Resolve which video format to use (mp4 as reliable fallback or direct videoSrc)
  const [videoUrl, setVideoUrl] = useState<string>(videoSrc)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const v = document.createElement('video')
      const canPlayWebm = v.canPlayType('video/webm')
      if (!canPlayWebm && videoSrc.endsWith('.webm')) {
        setVideoUrl(videoSrc.replace('.webm', '.mp4'))
      } else {
        setVideoUrl(videoSrc)
      }
    }
  }, [videoSrc])

  // Atracción magnética muy suave y lenta (como fluido/líquido)
  const { x: magX, y: magY } = useMagneticCursor(cardRef, { 
    strength: 0.35, 
    radius: 90,
    stiffness: 60,
    damping: 15,
    mass: 1.2
  })

  // Control de reproducción del video (play automatically once loaded/ready with iOS/Safari fallbacks)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    
    // Ensure video is muted for iOS autoplay policy
    video.muted = true
    video.defaultMuted = true

    const playVideo = () => {
      if (video) {
        const promise = video.play()
        if (promise !== undefined) {
          promise.catch(() => {
            // Fallback for strict iOS power saving mode
          })
        }
      }
    }

    playVideo()

    // Add event listeners for iOS touch interaction fallback
    const handleTouch = () => {
      playVideo()
      window.removeEventListener('touchstart', handleTouch)
    }
    window.addEventListener('touchstart', handleTouch, { passive: true })

    return () => {
      window.removeEventListener('touchstart', handleTouch)
    }
  }, [loadVideo, videoReady, videoUrl])

  // Intersection Observer para activar en mobile al estar al centro de la pantalla
  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.intersectionRatio > 0.6)
      },
      { threshold: [0.6] }
    )
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  // Estado para los parámetros de movimiento aleatorio generados en el cliente
  const [motionParams, setMotionParams] = useState<{
    yAmpRise1: number
    yAmpFall1: number
    yAmpRise2: number
    yAmpFall2: number
    xOffsetRise1: number
    xOffsetFall1: number
    xOffsetRise2: number
    xOffsetFall2: number
    rot1: number
    rot2: number
    rot3: number
    rot4: number
  } | null>(null)

  useEffect(() => {
    // Generamos amplitudes verticales independientes para cada una de las subidas/bajadas (2 ciclos completos)
    // Rango vertical de subida (le restamos 5 para evitar colisiones arriba)
    const yRise1 = 10 + Math.random() * 15
    const yFall1 = 10 + Math.random() * 15
    const yRise2 = 10 + Math.random() * 15
    const yFall2 = 10 + Math.random() * 15

    // Generamos offsets horizontales totalmente independientes (izquierda/derecha, amplios/estrechos)
    const xRise1 = (Math.random() * 70) - 35 // -35px a +35px
    const xFall1 = (Math.random() * 70) - 35
    const xRise2 = (Math.random() * 70) - 35
    const xFall2 = (Math.random() * 70) - 35

    // Rotaciones aleatorias para cada golpe
    const r1 = (Math.random() * 6) - 3 // -3° a +3°
    const r2 = (Math.random() * 6) - 3
    const r3 = (Math.random() * 6) - 3
    const r4 = (Math.random() * 6) - 3

    setMotionParams({
      yAmpRise1: yRise1,
      yAmpFall1: yFall1,
      yAmpRise2: yRise2,
      yAmpFall2: yFall2,
      xOffsetRise1: xRise1,
      xOffsetFall1: xFall1,
      xOffsetRise2: xRise2,
      xOffsetFall2: xFall2,
      rot1: r1,
      rot2: r2,
      rot3: r3,
      rot4: r4,
    })
  }, [])

  // floatY y floatX van acompasados en fase con la marea (2 ciclos completos de 12s cada uno = 24s total)
  // Cada subida y bajada tiene vectores (X, Y) completamente asimétricos e independientes
  const floatY = motionParams 
    ? [
        0, 
        -(motionParams.yAmpRise1 - 5), 
        0, 
        motionParams.yAmpFall1, 
        0, 
        -(motionParams.yAmpRise2 - 5), 
        0, 
        motionParams.yAmpFall2, 
        0
      ]
    : [0, 0, 0, 0, 0, 0, 0, 0, 0]

  const floatX = motionParams
    ? [
        0, 
        motionParams.xOffsetRise1, 
        0, 
        motionParams.xOffsetFall1, 
        0, 
        motionParams.xOffsetRise2, 
        0, 
        motionParams.xOffsetFall2, 
        0
      ]
    : [0, 0, 0, 0, 0, 0, 0, 0, 0]

  const floatRotate = motionParams
    ? [
        0, 
        motionParams.rot1, 
        0, 
        motionParams.rot2, 
        0, 
        motionParams.rot3, 
        0, 
        motionParams.rot4, 
        0
      ]
    : [0, 0, 0, 0, 0, 0, 0, 0, 0]

  return (
    <motion.a
      ref={cardRef}
      id={`blob-card-${safeIdStr}`}
      href={href}
      className="relative flex flex-col items-center gap-1.5 sm:gap-2 group cursor-pointer shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      variants={{
        hidden: { scale: 0, opacity: 0 },
        visible: {
          scale: 1,
          opacity: 1,
          transition: {
            type: 'spring',
            stiffness: 90,
            damping: 14,
            mass: 1.1,
            delay: 0.15
          }
        }
      }}
      initial="visible"
      animate="visible">

      {/* 🌊 UNIFIED SINGLE-SOURCE ARCHITECTURE (100% MATCHED MORPHING VIDEO & FRAME) */}
      <motion.div
        className="relative w-[46.00px] h-[46.00px] min-[360px]:w-[53.07px] min-[360px]:h-[53.07px] min-[410px]:w-[63.69px] min-[410px]:h-[63.69px] sm:w-[79.62px] sm:h-[79.62px] md:w-[97.31px] md:h-[97.31px] lg:w-[102.00px] lg:h-[102.00px] xl:w-[112.00px] xl:h-[112.00px] [@media(orientation:landscape)_and_(max-height:500px)]:!w-[41.16px] [@media(orientation:landscape)_and_(max-height:500px)]:!h-[41.16px]"
        animate={{
          scale: isHovered ? 1.08 : 1.0,
        }}
        transition={{
          scale: { type: 'spring', stiffness: 200, damping: 15 }
        }}
      >
        {/* 🌊 SINGLE UNIFIED CANVAS ARCHITECTURE (Video, Morphing Stroke & Shimmer on same Canvas 2D Render Loop) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none select-none">
          <CanvasBlobVideo
            videoSrc={videoSrc}
            imageSrc={imageSrc}
            paths={[d0, d1, d2]}
            color={color}
            isHovered={isHovered}
          />
        </div>

        {/* Portal de Teletransportación Mágica */}
        <AnimatePresence>
          {!revealComplete && (
            <>
              {/* Resplandor de luz central */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1.8, 1.4, 0],
                  opacity: [0, 1, 0.8, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 1.3,
                  times: [0, 0.25, 0.6, 1],
                  ease: "easeOut",
                }}
                onAnimationComplete={() => setRevealComplete(true)}
                className="absolute inset-[-40%] rounded-full pointer-events-none mix-blend-screen"
                style={{
                  background: `radial-gradient(circle, #ffffff 0%, ${color} 45%, transparent 70%)`,
                  filter: 'blur(16px)',
                  boxShadow: `0 0 45px 15px ${color}, 0 0 90px 30px #ffffff`,
                  zIndex: 30,
                }}
              />
              {/* Onda expansiva de luz en anillo */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 2.3],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 0.9,
                  ease: "easeOut",
                  delay: 0.1,
                }}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  border: `3px double ${color}`,
                  boxShadow: `0 0 25px ${color}, inset 0 0 25px ${color}`,
                  filter: 'blur(1px)',
                  zIndex: 29,
                }}
              />
              {/* Brillo mágico / destello de hadas giratorio */}
              <motion.div
                initial={{ scale: 0, opacity: 0, rotate: 0 }}
                animate={{
                  scale: [0, 1.5, 0],
                  opacity: [0, 1, 0],
                  rotate: [0, 180],
                }}
                transition={{
                  duration: 1.2,
                  ease: "easeInOut",
                }}
                className="absolute inset-[-20%] rounded-full pointer-events-none mix-blend-color-dodge"
                style={{
                  background: `radial-gradient(circle, #ffffff 10%, ${color} 30%, transparent 60%)`,
                  filter: 'blur(8px) brightness(1.5)',
                  zIndex: 31,
                }}
              />
            </>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ข้อความกำกับ — เพิ่มความคมชัดด้วย Drop Shadow โดยไม่มีกรอบพื้นหลังสีดำ */}
      <div className="text-center w-full max-w-[clamp(85px,14vw,186px)] [@media(orientation:landscape)_and_(max-height:500px)]:!max-w-[78px] z-20 pointer-events-none px-0.5">
        <motion.p
          className="font-extrabold tracking-[0.02em] text-[clamp(10px,1.1vw,15px)] [@media(orientation:landscape)_and_(max-height:500px)]:!text-[9px] select-none uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)] leading-snug text-white"
          style={{ color: '#ffffff' }}
          animate={{ y: isHovered ? -2 : 0 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          {title}
        </motion.p>
        {subtitle && (
          <motion.p
            className="text-[clamp(8.5px,0.9vw,12.5px)] [@media(orientation:landscape)_and_(max-height:500px)]:!text-[7.8px] font-semibold text-white mt-[2px] drop-shadow-[0_1px_8px_rgba(0,0,0,0.98)] leading-tight opacity-95"
            animate={{ opacity: isHovered ? 1 : 0.95, y: isHovered ? -1 : 0 }}
          >
            {subtitle}
          </motion.p>
        )}
      </div>

    </motion.a>
  )
}
