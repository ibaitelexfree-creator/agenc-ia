'use client';

import React from 'react';
import { m, type Variants } from 'framer-motion';
import { WaveFooter, WaveHeader } from './BrandMarks';
import { PerspectiveProductCard } from './PerspectiveProductCard';
import {
  SECTION1_ASSETS,
  SECTION2_PRODUCTS,
  type MaterialDemoVariant,
} from './materialDemoData';

export interface Section2AccessoriesGridProps {
  variant: MaterialDemoVariant;
  reducedMotion?: boolean;
}

const gridVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const cardRevealVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function Section2AccessoriesGrid({
  variant,
  reducedMotion = false,
}: Section2AccessoriesGridProps) {
  return (
    <section
      data-testid="section-2-accessories"
      aria-label="Accesorios y equipamiento de Tienda Náutica"
      className="relative w-full max-w-[1200px] mx-auto overflow-x-clip rounded-none md:rounded-2xl shadow-2xl"
      style={{
        background:
          'linear-gradient(180deg, #C9DFEE 0%, #E4EFF7 46%, #D6E7F3 75%, #C6DCEB 100%)',
      }}
    >
      {/* Subtle coastal water shimmer & top waterfront edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[180px] overflow-hidden opacity-35"
      >
        <img
          src={SECTION1_ASSETS.bridgeWater}
          alt=""
          className="w-full h-full object-cover object-right select-none"
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(201,223,238,0.15) 0%, rgba(228,239,247,0.85) 75%, #E4EFF7 100%)',
          }}
        />
      </div>

      {/* Subtle horizontal water reflection bands across the poster */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 25% 32%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 60%), radial-gradient(ellipse at 78% 74%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 58%)',
        }}
      />

      {/* Curved Navy Header */}
      <div className="relative z-10">
        <WaveHeader />
      </div>

      {/* 3x3 Product Collage Grid (overflow-visible so 3D Z-popouts are never clipped) */}
      <div className="relative z-20 px-3.5 pt-2 pb-7 md:px-6 md:pt-3 md:pb-9 overflow-visible">
        {reducedMotion ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible">
            {SECTION2_PRODUCTS.map((product) => (
              <div key={product.id} className="overflow-visible">
                <PerspectiveProductCard
                  product={product}
                  variant={variant}
                  reducedMotion={reducedMotion}
                  className="h-full"
                />
              </div>
            ))}
          </div>
        ) : (
          <m.div
            variants={gridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible"
          >
            {SECTION2_PRODUCTS.map((product) => (
              <m.div
                key={product.id}
                variants={cardRevealVariants}
                className="overflow-visible"
              >
                <PerspectiveProductCard
                  product={product}
                  variant={variant}
                  reducedMotion={reducedMotion}
                  className="h-full"
                />
              </m.div>
            ))}
          </m.div>
        )}
      </div>

      {/* Curved Navy Footer */}
      <div className="relative z-10">
        <WaveFooter variant="section-2" />
      </div>
    </section>
  );
}
