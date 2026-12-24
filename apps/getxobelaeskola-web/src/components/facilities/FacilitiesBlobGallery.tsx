'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMagneticCursor } from '@/hooks/useMagneticCursor'

function CanvasBlobVideo({ videoSrc, imageSrc, paths, color, isHovered }: { videoSrc: string; imageSrc: string; paths: string[]; color: string; isHovered: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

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

    const fallbackImg = new Image()
    if (imageSrc) {
      fallbackImg.src = imageSrc
    }

    const video = document.createElement('video')
    const canPlayWebm = video.canPlayType('video/webm')
    video.src = (canPlayWebm && videoSrc.endsWith('.webm')) ? videoSrc : (videoSrc.endsWith('.webm') ? videoSrc.replace('.webm', '.mp4') : videoSrc)
    video.autoplay = true
    video.loop = true
    video.muted = true
    // @ts-ignore
    video.playsInline = true
    // @ts-ignore
    video['webkit-playsinline'] = true
    video.preload = 'metadata'
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.setAttribute('autoplay', '')
    video.setAttribute('loop', '')
    video.style.display = 'none'
    document.body.appendChild(video)
    videoRef.current = video

    let isVisible = true
    const startPlay = () => {
      if (isVisible) {
        video.play().catch(() => {})
      }
    }
    video.addEventListener('canplay', startPlay, { once: true })

    // IntersectionObserver: Pause video and animation frame loop when off-screen
    const canvasEl = canvasRef.current
    let observer: IntersectionObserver | null = null
    if (canvasEl && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      }, { threshold: 0.1 })
      observer.observe(canvasEl)
    } else {
      video.play().catch(() => {})
    }

    let animationFrameId: number
    const startTime = performance.now()
    let lastRender = 0
    const frameInterval = 1000 / 30

    // Canvas coordinate space is 800x800 for crystal-clear high DPI rendering
    const CANVAS_SIZE = 800
    const SCALE_FACTOR = CANVAS_SIZE / 100 // 8x scaling from SVG 0-100 viewBox

    const render = (now: number) => {
      animationFrameId = requestAnimationFrame(render)

      if (!isVisible) return

      const elapsed = now - lastRender
      if (elapsed < frameInterval) return
      lastRender = now - (elapsed % frameInterval)

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d', { alpha: true })
      if (!ctx) return

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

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
          return ((startVal + (endVal - startVal) * blend) * SCALE_FACTOR).toFixed(2)
        })
      }

      if (typeof Path2D !== 'undefined') {
        const p = new Path2D(interpolatedD)

        // LAYER 1: IMAGE (Clipped to interpolated high-res morphing path)
        ctx.save()
        ctx.clip(p)
        if (fallbackImg.complete && fallbackImg.naturalWidth > 0) {
          // Center & cover inside 800x800 canvas
          const imgAspect = fallbackImg.naturalWidth / fallbackImg.naturalHeight
          let dw = CANVAS_SIZE
          let dh = CANVAS_SIZE
          let dx = 0
          let dy = 0

          if (imgAspect > 1) {
            dw = CANVAS_SIZE * imgAspect
            dx = -(dw - CANVAS_SIZE) / 2
          } else {
            dh = CANVAS_SIZE / imgAspect
            dy = -(dh - CANVAS_SIZE) / 2
          }
          ctx.drawImage(fallbackImg, dx, dy, dw, dh)
        } else {
          ctx.fillStyle = `${color}33`
          ctx.fill(p)
        }
        ctx.restore()

        // LAYER 2: HIGH-DEF MORPHING STROKE BORDER
        ctx.save()
        if (isHovered) {
          ctx.fillStyle = `${color}22`
          ctx.fill(p)
        }
        ctx.strokeStyle = color
        ctx.lineWidth = isHovered ? 8 : 5
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.stroke(p)
        ctx.restore()
      }
    }

    animationFrameId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animationFrameId)
      if (observer && canvasEl) {
        observer.unobserve(canvasEl)
      }
      if (video.parentNode) {
        video.parentNode.removeChild(video)
      }
    }
  }, [videoSrc, imageSrc, color, isHovered])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={800}
      className="w-full h-full block"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

export interface FacilityItem {
  id: string
  title: string
  badge: string
  desc: string
  imageSrc: string
  color: string
  icon: string
  paths: string[]
  centerPull: {
    x: number
    y: number
  }
}

interface FacilitiesBlobGalleryProps {
  items: FacilityItem[]
}

export function FacilityBlobCard({
  item,
  index,
  isHovered,
  anyHovered,
  onHoverStart,
  onHoverEnd,
}: {
  item: FacilityItem
  index: number
  isHovered: boolean
  anyHovered: boolean
  onHoverStart: () => void
  onHoverEnd: () => void
}) {
  const d0 = item.paths[0] || "M50,10 C80,5 95,30 90,55 C85,80 65,95 45,90 C25,85 5,70 10,45 C15,20 20,15 50,10Z"
  const d1 = item.paths[1] || d0
  const d2 = item.paths[2] || d0
  const isEven = index % 2 === 0

  return (
    <div
      className={`facility-card relative flex flex-col items-center group cursor-pointer ${
        isEven ? "facility-card--even" : "facility-card--odd"
      }`}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      {/* 🌊 Large Organic Morphing Blob with Center-Zoom Motion */}
      <div className="facility-blob-col flex flex-col items-center justify-center">
        <motion.div
          className="facility-blob relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-[420px] lg:h-[420px] shrink-0 flex items-center justify-center select-none"
          animate={{
            scale: isHovered ? 1.34 : anyHovered ? 0.9 : 1.0,
            x: isHovered ? item.centerPull.x : 0,
            y: isHovered ? item.centerPull.y : 0,
            zIndex: isHovered ? 50 : 10,
          }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 22,
            mass: 0.9,
          }}
        >
          {/* Soft volumetric glow around the blob */}
          <div
            className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
              isHovered ? "opacity-80 scale-125" : "opacity-20 scale-95"
            }`}
            style={{
              background: `radial-gradient(circle, ${item.color} 0%, transparent 70%)`,
            }}
          />

          {/* Morphing Canvas */}
          <div className="w-full h-full relative z-10 drop-shadow-[0_16px_36px_rgba(0,0,0,0.25)]">
            <CanvasBlobVideo
              videoSrc=""
              imageSrc={item.imageSrc}
              paths={[d0, d1, d2]}
              color={item.color}
              isHovered={isHovered}
            />
          </div>
        </motion.div>

        <span
          className="facility-badge mt-4 inline-block whitespace-nowrap text-[11px] sm:text-xs font-black uppercase tracking-[0.3em] px-4 py-1.5 rounded-full border border-black/10 bg-black/5 shadow-sm z-20"
          style={{ color: item.color }}
        >
          {item.badge}
        </span>
      </div>

      {/* 🏷️ Title & Enriched Description - Letras Negras */}
      <motion.div
        className="facility-text mt-4 md:mt-6 max-w-sm sm:max-w-md text-center space-y-2.5 z-20 transition-all duration-500 px-4"
        animate={{
          y: isHovered ? -6 : 0,
          opacity: anyHovered ? 0.4 : 1,
        }}
      >
        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-gray-900 tracking-tight drop-shadow-sm">
          {item.title}
        </h3>
        <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal">
          {item.desc}
        </p>
      </motion.div>
    </div>
  )
}

export default function FacilitiesBlobGallery({ items }: FacilitiesBlobGalleryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <div className="facility-gallery-root relative w-full py-6 md:py-14">
      <style jsx>{`
        @media (min-width: 1024px), (orientation: landscape) {
          :global(.facility-grid) {
            grid-template-columns: 1fr !important;
            gap: 3.5rem !important;
          }
          :global(.facility-card) {
            align-items: center !important;
            justify-content: space-between !important;
            gap: 2.5rem !important;
            width: 100%;
          }
          :global(.facility-card--even) {
            flex-direction: row-reverse !important;
          }
          :global(.facility-card--odd) {
            flex-direction: row !important;
          }
          :global(.facility-blob-col) {
            flex: 1 1 0% !important;
            min-width: 0 !important;
          }
          :global(.facility-text) {
            margin-top: 0 !important;
            max-width: none !important;
            flex: 1 1 0% !important;
            min-width: 0 !important;
            text-align: left !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
        }
        @media (orientation: landscape) and (max-width: 1023px) {
          :global(.facility-gallery-root) {
            padding-top: 0 !important;
            padding-bottom: 0 !important;
          }
          :global(.facility-container) {
            max-width: 100% !important;
            padding-left: 3.5rem !important;
            padding-right: 3.5rem !important;
          }
          :global(.facility-grid) {
            gap: 0 !important;
          }
          :global(.facility-card) {
            gap: 1.25rem !important;
            min-height: 100dvh !important;
            padding-top: 4.5rem !important;
            padding-bottom: 1rem !important;
            box-sizing: border-box !important;
            scroll-snap-align: start !important;
          }
          :global(.facility-blob) {
            width: min(30vw, 42vh, 185px) !important;
            height: min(30vw, 42vh, 185px) !important;
            flex-shrink: 0 !important;
          }
          :global(.facility-badge) {
            margin-top: 0.5rem !important;
            font-size: 0.65rem !important;
            padding: 0.25rem 0.75rem !important;
          }
          :global(.facility-text h3) {
            font-size: clamp(1.25rem, 3vw, 1.75rem) !important;
            line-height: 1.15 !important;
          }
          :global(.facility-text p) {
            font-size: clamp(0.8125rem, 1.8vw, 0.95rem) !important;
            line-height: 1.45 !important;
          }
        }
      `}</style>
      {/* Subtle background ambient light */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="w-[700px] h-[700px] bg-accent/5 rounded-full blur-[150px] opacity-75" />
      </div>

      <div className="facility-container container mx-auto px-4 sm:px-6 relative z-10">
        <div className="facility-grid grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 lg:gap-20 max-w-6xl mx-auto">
          {items.map((item, index) => {
            const isHovered = hoveredId === item.id
            const anyHovered = hoveredId !== null && !isHovered

            return (
              <FacilityBlobCard
                key={item.id}
                item={item}
                index={index}
                isHovered={isHovered}
                anyHovered={anyHovered}
                onHoverStart={() => setHoveredId(item.id)}
                onHoverEnd={() => setHoveredId(null)}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
