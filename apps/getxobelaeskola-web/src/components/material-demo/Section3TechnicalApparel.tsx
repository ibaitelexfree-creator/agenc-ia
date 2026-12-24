'use client';

import React from 'react';
import { m, type Variants } from 'framer-motion';
import { WaveFooter, WaveHeader } from './BrandMarks';
import { PerspectiveProductCard } from './PerspectiveProductCard';
import {
  SECTION3_ASSETS,
  SECTION3_PRODUCTS,
  type MaterialDemoVariant,
} from './materialDemoData';

export interface Section3TechnicalApparelProps {
  variant: MaterialDemoVariant;
  reducedMotion?: boolean;
}

const sectionRevealVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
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

const ROW_1_PRODUCTS = SECTION3_PRODUCTS.filter((p) => p.row === 1);
const ROW_2_PRODUCTS = SECTION3_PRODUCTS.filter((p) => p.row === 2);
const ROW_3_PRODUCTS = SECTION3_PRODUCTS.filter((p) => p.row === 3);

export function Section3TechnicalApparel({
  variant,
  reducedMotion = false,
}: Section3TechnicalApparelProps) {
  return (
    <section
      data-testid="section-3-apparel"
      aria-label="Ropa Técnica Musto con 20% de descuento para socios"
      className="relative w-full max-w-[1200px] mx-auto overflow-x-clip rounded-none md:rounded-2xl shadow-2xl"
      style={{
        background:
          'linear-gradient(180deg, #B9D4E7 0%, #8CB8D6 38%, #A5CAE2 72%, #C5DFEF 100%)',
      }}
    >
      {/* Upper Coastal Backdrop Strip (Puente Bizkaia & Sailboats behind header & discount banner) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[56px] md:top-[76px] h-[220px] md:h-[310px] z-0 overflow-hidden"
      >
        <img
          src={SECTION3_ASSETS.bridgeWater}
          alt=""
          className="w-full h-full object-cover object-right select-none"
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,42,74,0.14) 0%, rgba(140,184,214,0.12) 55%, rgba(140,184,214,0.92) 94%, #8CB8D6 100%)',
          }}
        />
      </div>

      {/* Curved Navy Header with "Ropa Técnica MUSTO" subtitle */}
      <div className="relative z-10">
        <WaveHeader subtitle="Ropa Técnica" showMustoInSubtitle />
      </div>

      {/* Progressive Scroll-Reveal Content */}
      {reducedMotion ? (
        <div className="relative z-20 px-3.5 pt-2 pb-7 md:px-6 md:pt-3 md:pb-9 overflow-visible">
          <div className="relative z-10 flex justify-center md:justify-start md:pl-2 mb-4 md:mb-5">
            <div className="w-full max-w-[440px] md:max-w-[740px]">
              <img
                src={SECTION3_ASSETS.discountBanner}
                alt="20% de descuento para socios"
                className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(8,33,59,0.28)] select-none pointer-events-none"
                draggable={false}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible">
            {ROW_1_PRODUCTS.map((product) => (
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

          <div className="mt-4 lg:mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible">
            {ROW_2_PRODUCTS.map((product) => (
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

          <div className="mt-4 lg:mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-5 overflow-visible">
            {ROW_3_PRODUCTS.map((product) => (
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
        </div>
      ) : (
        <m.div
          variants={sectionRevealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className="relative z-20 px-3.5 pt-2 pb-7 md:px-6 md:pt-3 md:pb-9 overflow-visible"
        >
          {/* 20% Member Discount Brushstroke Banner centered over water */}
          <m.div
            variants={cardRevealVariants}
            className="relative z-10 flex justify-center md:justify-start md:pl-2 mb-4 md:mb-5"
          >
            <div className="w-full max-w-[440px] md:max-w-[740px]">
              <img
                src={SECTION3_ASSETS.discountBanner}
                alt="20% de descuento para socios"
                className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(8,33,59,0.28)] select-none pointer-events-none"
                draggable={false}
              />
            </div>
          </m.div>

          {/* Row 1: 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible">
            {ROW_1_PRODUCTS.map((product) => (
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
          </div>

          {/* Row 2: 3 columns */}
          <div className="mt-4 lg:mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 overflow-visible">
            {ROW_2_PRODUCTS.map((product) => (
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
          </div>

          {/* Row 3: 2 wide columns */}
          <div className="mt-4 lg:mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-5 overflow-visible">
            {ROW_3_PRODUCTS.map((product) => (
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
          </div>
        </m.div>
      )}

      {/* Curved Navy Footer */}
      <div className="relative z-10">
        <WaveFooter variant="section-3" />
      </div>
    </section>
  );
}
