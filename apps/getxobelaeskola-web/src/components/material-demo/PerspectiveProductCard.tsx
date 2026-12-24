'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DayCampingBadge, MustoWordmark } from './BrandMarks';
import type { MaterialDemoVariant, MaterialProductItem } from './materialDemoData';

export const DEFAULT_TAP_POINTER_OFFSET = {
  nx: -0.22,
  ny: -0.18,
} as const;

export interface ComputedCardTransforms {
  outerPerspective: string;
  stageTransform: string;
  stageTransformOrigin: string;
  stageTransition: string;
  stageShadow: string;
  productTransform: string;
  productTransition: string;
  productFilter: string;
  infoTransform: string;
  infoTransition: string;
  glareBackground: string;
  glareOpacity: number;
}

export function clampPointerOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-0.5, Math.min(0.5, value));
}

export function computeCardTransforms(
  variant: MaterialDemoVariant,
  isActive: boolean,
  rawNx = 0,
  rawNy = 0,
  reducedMotion = false
): ComputedCardTransforms {
  const nx = clampPointerOffset(rawNx);
  const ny = clampPointerOffset(rawNy);

  // Shared 3D diorama offsets (used by home-1, home-2, and home-3)
  const stageRotateX = isActive ? Number((16 + ny * 10).toFixed(2)) : 0;
  const stageRotateY = isActive ? Number((-nx * 14).toFixed(2)) : 0;
  const prodTx = isActive ? Number((-nx * 14).toFixed(2)) : 0;
  const prodRx = isActive ? Number((-12 - ny * 8).toFixed(2)) : 0;
  const prodRy = isActive ? Number((nx * 10).toFixed(2)) : 0;

  if (variant === 'home-1') {
    // home-1: Same 3D diorama as home-3, but articles pop out further and scale larger
    return {
      outerPerspective: '720px',
      stageTransform: isActive
        ? `rotateX(${stageRotateX}deg) rotateY(${stageRotateY}deg) translateZ(-22px) scale(1.03)`
        : 'rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)',
      stageTransformOrigin: 'center bottom',
      stageTransition: reducedMotion
        ? 'none'
        : 'transform 220ms ease-out, box-shadow 220ms ease-out',
      stageShadow: isActive
        ? '0 28px 52px rgba(8, 33, 59, 0.34), 0 0 0 1.5px rgba(247, 198, 0, 0.55)'
        : '0 4px 14px rgba(11, 42, 74, 0.08)',
      productTransform: isActive
        ? `translateZ(132px) translateY(-16px) translateX(${prodTx}px) rotateX(${prodRx}deg) rotateY(${prodRy}deg) scale(1.3)`
        : 'translateZ(0px) translateY(0px) translateX(0px) rotateX(0deg) rotateY(0deg) scale(1)',
      productTransition: reducedMotion
        ? 'none'
        : 'transform 220ms ease-out, filter 220ms ease-out',
      productFilter: isActive
        ? 'drop-shadow(0 28px 30px rgba(8, 33, 59, 0.40))'
        : 'drop-shadow(0 4px 8px rgba(11, 42, 74, 0.10))',
      infoTransform: isActive ? 'translateZ(48px) translateY(-3px)' : 'translateZ(0px) translateY(0px)',
      infoTransition: reducedMotion ? 'none' : 'transform 220ms ease-out',
      glareBackground:
        'linear-gradient(180deg, rgba(247, 198, 0, 0.18) 0%, rgba(14, 165, 233, 0.12) 28%, rgba(255, 255, 255, 0) 68%)',
      glareOpacity: isActive ? 1 : 0,
    };
  }

  if (variant === 'home-2') {
    // home-2: Copy of home-3, but the card/square stays completely still; only the article pops out & scales like home-1
    return {
      outerPerspective: '720px',
      stageTransform: 'none',
      stageTransformOrigin: 'center center',
      stageTransition: reducedMotion ? 'none' : 'box-shadow 220ms ease-out',
      stageShadow: isActive
        ? '0 18px 38px rgba(8, 33, 59, 0.22), 0 0 0 1.5px rgba(247, 198, 0, 0.55)'
        : '0 4px 14px rgba(11, 42, 74, 0.08)',
      productTransform: isActive
        ? `translateZ(132px) translateY(-16px) translateX(${prodTx}px) rotateX(${prodRx}deg) rotateY(${prodRy}deg) scale(1.3)`
        : 'translateZ(0px) translateY(0px) translateX(0px) rotateX(0deg) rotateY(0deg) scale(1)',
      productTransition: reducedMotion
        ? 'none'
        : 'transform 220ms ease-out, filter 220ms ease-out',
      productFilter: isActive
        ? 'drop-shadow(0 28px 30px rgba(8, 33, 59, 0.40))'
        : 'drop-shadow(0 4px 8px rgba(11, 42, 74, 0.10))',
      infoTransform: isActive ? 'translateZ(48px) translateY(-3px)' : 'translateZ(0px) translateY(0px)',
      infoTransition: reducedMotion ? 'none' : 'transform 220ms ease-out',
      glareBackground:
        'linear-gradient(180deg, rgba(247, 198, 0, 0.18) 0%, rgba(14, 165, 233, 0.12) 28%, rgba(255, 255, 255, 0) 68%)',
      glareOpacity: isActive ? 1 : 0,
    };
  }

  // home-3: Bottom-hinged reclining diorama stage + deep Z-extrusion + counter-parallax

  return {
    outerPerspective: '720px',
    stageTransform: isActive
      ? `rotateX(${stageRotateX}deg) rotateY(${stageRotateY}deg) translateZ(-22px) scale(1.03)`
      : 'rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)',
    stageTransformOrigin: 'center bottom',
    stageTransition: reducedMotion
      ? 'none'
      : 'transform 220ms ease-out, box-shadow 220ms ease-out',
    stageShadow: isActive
      ? '0 28px 52px rgba(8, 33, 59, 0.34), 0 0 0 1.5px rgba(247, 198, 0, 0.55)'
      : '0 4px 14px rgba(11, 42, 74, 0.08)',
    productTransform: isActive
      ? `translateZ(88px) translateY(-10px) translateX(${prodTx}px) rotateX(${prodRx}deg) rotateY(${prodRy}deg) scale(1.16)`
      : 'translateZ(0px) translateY(0px) translateX(0px) rotateX(0deg) rotateY(0deg) scale(1)',
    productTransition: reducedMotion
      ? 'none'
      : 'transform 220ms ease-out, filter 220ms ease-out',
    productFilter: isActive
      ? 'drop-shadow(0 24px 26px rgba(8, 33, 59, 0.36))'
      : 'drop-shadow(0 4px 8px rgba(11, 42, 74, 0.10))',
    infoTransform: isActive ? 'translateZ(44px) translateY(-3px)' : 'translateZ(0px) translateY(0px)',
    infoTransition: reducedMotion ? 'none' : 'transform 220ms ease-out',
    glareBackground:
      'linear-gradient(180deg, rgba(247, 198, 0, 0.18) 0%, rgba(14, 165, 233, 0.12) 28%, rgba(255, 255, 255, 0) 68%)',
    glareOpacity: isActive ? 1 : 0,
  };
}

export interface PerspectiveProductCardProps {
  product: MaterialProductItem;
  variant: MaterialDemoVariant;
  reducedMotion?: boolean;
  className?: string;
}

export function PerspectiveProductCard({
  product,
  variant,
  reducedMotion = false,
  className = '',
}: PerspectiveProductCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isToggled, setIsToggled] = useState(false);
  const [pointerOffset, setPointerOffset] = useState<{ nx: number; ny: number }>({
    nx: 0,
    ny: 0,
  });

  const isActive = isHovered || isToggled;

  // Use non-zero default offset when activated by tap/keyboard without active mouse hover
  const activeNx = isHovered
    ? pointerOffset.nx
    : isToggled
      ? DEFAULT_TAP_POINTER_OFFSET.nx
      : 0;
  const activeNy = isHovered
    ? pointerOffset.ny
    : isToggled
      ? DEFAULT_TAP_POINTER_OFFSET.ny
      : 0;

  useEffect(() => {
    if (!isToggled) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setIsToggled(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isToggled]);

  const updatePointerFromEvent = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = clampPointerOffset((clientX - rect.left) / rect.width - 0.5);
    const ny = clampPointerOffset((clientY - rect.top) / rect.height - 0.5);
    setPointerOffset({ nx, ny });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    setIsHovered(true);
    updatePointerFromEvent(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (!isHovered) setIsHovered(true);
    updatePointerFromEvent(e.clientX, e.clientY);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    setIsHovered(false);
    setPointerOffset({ nx: 0, ny: 0 });
  };

  const handleClick = () => {
    setIsToggled((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsToggled((prev) => !prev);
    } else if (e.key === 'Escape' && isToggled) {
      e.preventDefault();
      setIsToggled(false);
    }
  };

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

  const edgeRepelX = (() => {
    if (!isActive || typeof window === 'undefined') return 0;
    const el = cardRef.current;
    if (!el) return 0;

    const vw = window.innerWidth;
    const rect = el.getBoundingClientRect();

    // Mobile / smaller screens: product image sits on the right side of the card, so pull it inward (left) on zoom
    if (vw < 768) {
      return -24;
    }

    // Desktop: in home-1 and home-2, shift rightmost-column articles slightly left on zoom
    if (
      (variant === 'home-1' || variant === 'home-2') &&
      el.offsetParent &&
      el.offsetLeft + el.offsetWidth >= (el.offsetParent as HTMLElement).clientWidth - 40
    ) {
      return -18;
    }

    return 0;
  })();

  const transforms = computeCardTransforms(
    variant,
    isActive,
    activeNx,
    activeNy,
    reducedMotion
  );

  // On mobile (< 768px), keep stage flat & contained and apply edgeRepelX FIRST in screen space
  const adjustedStageTransform = isActive && isMobileViewport ? 'none' : transforms.stageTransform;
  const adjustedProductTransform = isActive && isMobileViewport
    ? `translateX(${edgeRepelX}px) translateY(-6px) scale(1.12)`
    : edgeRepelX !== 0
      ? `translateX(${edgeRepelX}px) ${transforms.productTransform}`
      : transforms.productTransform;

  const isSection3WideRow = product.section === 'section-3' && product.row === 3;
  const isSection3 = product.section === 'section-3';

  const accessibleLabel = product.memberPrice
    ? `${product.title}. ${product.officialPriceLabel ?? 'Precio oficial'} ${product.price}. ${product.memberPriceLabel ?? 'Socios'} ${product.memberPrice}.`
    : `${product.title}. ${product.price}.`;

  return (
    <div
      ref={cardRef}
      data-testid={`product-card-${product.id}`}
      data-card-id={product.id}
      data-section={product.section}
      data-variant={variant}
      data-active={isActive ? 'true' : 'false'}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={accessibleLabel}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`relative select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C600] rounded-2xl ${className}`}
      style={{
        overflow: 'visible',
        perspective: transforms.outerPerspective,
        zIndex: isActive ? 50 : 1,
        touchAction: 'manipulation',
      }}
    >
      {/* Main card stage: overflow MUST remain visible so preserve-3d Z-extrusion never flattens */}
      <div
        data-layer="card-stage"
        className="relative w-full h-full rounded-2xl"
        style={{
          overflow: 'visible',
          transformStyle: variant === 'home-1' ? 'flat' : 'preserve-3d',
          transformOrigin: transforms.stageTransformOrigin,
          transform: adjustedStageTransform,
          transition: transforms.stageTransition,
          boxShadow: transforms.stageShadow,
        }}
      >
        {/* Dedicated background + specular glare layer with overflow-hidden rounded-2xl */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border border-white/85"
          style={{
            background: 'rgba(255, 255, 255, 0.92)',
          }}
        >
          {variant === 'home-3' && isActive && (
            <div
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(56,189,248,0.8) 0%, #F7C600 50%, rgba(56,189,248,0.8) 100%)',
              }}
            />
          )}
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              background: transforms.glareBackground,
              opacity: transforms.glareOpacity,
            }}
          />
        </div>

        {/* Card Content Layout: Left info + Right cutout */}
        <div
          className={`relative flex items-stretch justify-between gap-2 p-3.5 md:p-4 ${
            isSection3WideRow ? 'min-h-[185px] md:min-h-[210px]' : 'min-h-[205px] md:min-h-[235px]'
          }`}
          style={{
            transformStyle: variant === 'home-1' ? 'flat' : 'preserve-3d',
          }}
        >
          {/* Text & Price Overlay Layer */}
          <div
            data-layer="info-overlay"
            className={`relative z-10 flex flex-col justify-between ${
              isSection3WideRow ? 'w-[54%] md:w-[50%]' : 'w-[52%]'
            }`}
            style={{
              transform: transforms.infoTransform,
              transition: transforms.infoTransition,
            }}
          >
            <div>
              {product.brand === 'musto' && (
                <div className="mb-1.5">
                  <MustoWordmark tone="dark" className="h-[18px] md:h-[21px] w-auto" />
                </div>
              )}

              {product.brand === 'day-camping' && (
                <div className="mb-1.5">
                  <DayCampingBadge tone="dark" />
                </div>
              )}

              <p className="font-sans italic font-extrabold text-[#08213B] tracking-tight leading-[1.08] text-[17px] md:text-[20px]">
                {product.title}
              </p>

              {product.subtitle && (
                <p className="mt-1 font-sans italic font-medium text-[#163657] leading-[1.22] text-[12.5px] md:text-[13.5px]">
                  {product.subtitle}
                </p>
              )}
            </div>

            {/* Price Pills */}
            {!isSection3 ? (
              <div className="mt-3 pt-1">
                <span className="inline-flex items-center justify-center bg-[#0D2C4D] text-white -skew-x-12 rounded-md px-3.5 py-1 shadow-sm">
                  <span className="skew-x-12 font-sans italic font-extrabold tracking-tight text-[21px] md:text-[25px] leading-none whitespace-nowrap">
                    {product.price}
                  </span>
                </span>
              </div>
            ) : (
              <div
                className={`mt-3 pt-1 flex ${
                  isSection3WideRow ? 'flex-row flex-wrap items-end gap-2' : 'flex-col items-start gap-1.5'
                }`}
              >
                <div className="inline-flex flex-col items-center bg-[#DDE3EA] text-[#08213B] -skew-x-12 rounded-md px-3 py-1 shadow-sm min-w-[86px]">
                  <span className="skew-x-12 font-sans italic font-semibold text-[10px] md:text-[11px] leading-tight whitespace-nowrap">
                    {product.officialPriceLabel ?? 'Precio oficial'}
                  </span>
                  <span className="skew-x-12 font-sans italic font-extrabold text-[19px] md:text-[22px] leading-none whitespace-nowrap">
                    {product.price}
                  </span>
                </div>

                {product.memberPrice && (
                  <div className="inline-flex flex-col items-center bg-[#FFD41D] text-[#08213B] -skew-x-12 rounded-md px-3 py-1 shadow-sm min-w-[86px]">
                    <span className="skew-x-12 font-sans italic font-bold text-[10.5px] md:text-[11.5px] leading-tight whitespace-nowrap">
                      {product.memberPriceLabel ?? 'Socios'}
                    </span>
                    <span className="skew-x-12 font-sans italic font-black text-[20px] md:text-[24px] leading-none whitespace-nowrap">
                      {product.memberPrice}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Product Cutout Image Layer */}
          <div
            data-layer="product-image"
            className={`relative z-20 flex items-center justify-center ${
              isSection3WideRow ? 'w-[46%] md:w-[50%]' : 'w-[48%]'
            }`}
            style={{
              transform: adjustedProductTransform,
              transition: transforms.productTransition,
              filter: transforms.productFilter,
              willChange: 'transform',
            }}
          >
            <img
              src={product.imageSrc}
              alt={product.imageAlt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`w-full object-contain pointer-events-none select-none ${
                isSection3WideRow
                  ? 'max-h-[145px] md:max-h-[175px]'
                  : isSection3
                    ? 'max-h-[185px] md:max-h-[215px]'
                    : 'max-h-[165px] md:max-h-[190px]'
              }`}
            />

            {product.badgeNote && (
              <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 max-w-[78px] text-right font-sans italic font-semibold text-[#08213B] text-[10.5px] md:text-[11.5px] leading-tight bg-white/80 backdrop-blur-[2px] px-1.5 py-0.5 rounded">
                {product.badgeNote}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
