'use client';

import React from 'react';
import { m } from 'framer-motion';
import { CartIcon, InfoBubbleIcon, WaveFooter, WaveHeader } from './BrandMarks';
import { SECTION1_ASSETS, SECTION1_CATEGORIES, type MaterialDemoVariant } from './materialDemoData';

export interface Section1CatalogHeroProps {
  variant?: MaterialDemoVariant;
  reducedMotion?: boolean;
}

const EASE_OUT_CUBIC = [0.22, 1, 0.36, 1] as const;

function CategoryIcon({
  src,
  alt,
  reducedMotion,
}: {
  src: string;
  alt: string;
  reducedMotion: boolean;
}) {
  const [rotation, setRotation] = React.useState(0);

  const triggerSpin = () => {
    if (!reducedMotion) {
      setRotation((prev) => prev + 360);
    }
  };

  return (
    <m.div
      className="w-14 h-14 md:w-16 md:h-16 shrink-0 flex items-center justify-center cursor-pointer"
      animate={reducedMotion ? undefined : { rotate: rotation }}
      transition={{
        rotate: { duration: 0.67, ease: EASE_OUT_CUBIC },
      }}
      whileHover={
        reducedMotion
          ? undefined
          : {
              scale: 1.32,
              y: -4,
              transition: { duration: 0.35, ease: EASE_OUT_CUBIC },
            }
      }
      whileTap={reducedMotion ? undefined : { scale: 1.28 }}
      onMouseEnter={triggerSpin}
      onClick={triggerSpin}
    >
      <img
        src={src}
        alt={alt}
        className="max-w-full max-h-full object-contain select-none drop-shadow-[0_6px_12px_rgba(8,33,59,0.18)]"
        draggable={false}
      />
    </m.div>
  );
}

export function Section1CatalogHero({
  variant = 'home-1',
  reducedMotion = false,
}: Section1CatalogHeroProps) {
  const duration = reducedMotion ? 0 : 0.7;
  const scrollViewport = { once: false, amount: 0.15 } as const;

  return (
    <section
      data-testid="section-1-catalog"
      aria-label="Catálogo oficial Musto y Tienda Náutica"
      className="relative w-full max-w-[1200px] mx-auto overflow-hidden rounded-none md:rounded-2xl shadow-2xl bg-[#F4F7FB] text-[#08213B]"
    >
      {/* Coastal upper backdrop (Puente Bizkaia + sailboats anchored right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[68px] md:top-[82px] h-[250px] md:h-[420px] z-0 overflow-hidden"
      >
        <img
          src={SECTION1_ASSETS.bridgeWater}
          alt=""
          className="w-full h-full object-cover object-right select-none"
          draggable={false}
        />
        {/* Smooth mist fade on left behind badge + soft transition downward */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(226,238,248,0.82) 0%, rgba(226,238,248,0.35) 34%, rgba(226,238,248,0) 64%), linear-gradient(180deg, rgba(11,42,74,0.12) 0%, rgba(244,247,251,0) 35%, rgba(244,247,251,0.92) 92%, #F4F7FB 100%)',
          }}
        />
      </div>

      {/* Lower-right weathered wooden dock plank surface beneath the open catalog book */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute right-0 bottom-0 w-[62%] h-[56%] z-[1]"
        style={{
          clipPath: 'polygon(42% 0%, 100% 0%, 100% 100%, 0% 100%)',
          backgroundColor: '#C5B097',
          backgroundImage: `
            linear-gradient(155deg, rgba(244,247,251,0.96) 0%, rgba(244,247,251,0.25) 26%, rgba(164,142,118,0.08) 55%, rgba(128,107,85,0.24) 100%),
            repeating-linear-gradient(
              -28deg,
              rgba(136, 114, 92, 0.20) 0px,
              rgba(136, 114, 92, 0.20) 2px,
              rgba(209, 191, 168, 0.28) 2px,
              rgba(209, 191, 168, 0.28) 46px,
              rgba(104, 86, 68, 0.28) 46px,
              rgba(104, 86, 68, 0.28) 49px
            ),
            repeating-linear-gradient(
              62deg,
              rgba(255, 255, 255, 0.06) 0px,
              rgba(255, 255, 255, 0.06) 6px,
              rgba(92, 74, 56, 0.05) 6px,
              rgba(92, 74, 56, 0.05) 13px
            )
          `,
        }}
      />

      {/* Mobile subtle wooden pier accent under catalog */}
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden absolute inset-x-0 bottom-0 h-[380px] z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(244,247,251,1) 0%, rgba(203,184,160,0.45) 38%, rgba(182,160,134,0.65) 100%)',
        }}
      />

      {/* TOP HEADER BANNER (Enters from TOP) */}
      <m.div
        key={`header-${reducedMotion ? 'reduced' : 'motion'}`}
        data-entry="top"
        data-element="header"
        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -70 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={scrollViewport}
        transition={{ duration, ease: EASE_OUT_CUBIC }}
        className="relative z-20"
      >
        <WaveHeader />
      </m.div>

      {/* MAIN COLLAGE STAGE */}
      <div className="relative z-10 px-4 pt-3 pb-6 md:px-10 md:pt-5 md:pb-8">
        {/* Upper row: MUSTO Official Badge (Left) + Open Coastal Bridge space (Right) */}
        <div className="relative min-h-[120px] md:min-h-[195px] flex items-center">
          <m.div
            key={`musto-badge-${reducedMotion ? 'reduced' : 'motion'}`}
            data-entry="left"
            data-element="musto-badge"
            initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -90 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={scrollViewport}
            transition={{ duration, delay: reducedMotion ? 0 : 0.08, ease: EASE_OUT_CUBIC }}
            className="w-[82%] max-w-[330px] md:w-[54%] md:max-w-[540px]"
          >
            <img
              src={SECTION1_ASSETS.mustoOfficialBadge}
              alt="Musto Tienda Oficial"
              className="w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(8,33,59,0.22)] select-none pointer-events-none"
              draggable={false}
            />
          </m.div>
        </div>

        {/* Slanted Navy Catalog Ribbon (Enters from LEFT) */}
        <m.div
          key={`catalog-ribbon-${reducedMotion ? 'reduced' : 'motion'}`}
          data-entry="left"
          data-element="catalog-ribbon"
          initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -110 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={scrollViewport}
          transition={{ duration, delay: reducedMotion ? 0 : 0.16, ease: EASE_OUT_CUBIC }}
          className="relative z-20 mt-3 md:mt-2 md:-ml-10 w-full md:w-[82%] max-w-[900px]"
        >
          <div
            className="relative rounded-xl md:rounded-l-none md:rounded-r-2xl px-4 py-3.5 md:pl-12 md:pr-16 md:py-5 shadow-[0_14px_28px_rgba(8,33,59,0.25)]"
            style={{
              background: 'linear-gradient(96deg, #071C33 0%, #0C3159 62%, #0A2B4E 100%)',
            }}
          >
            {/* Subtle slanted edge extension on desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 bottom-0 -right-10 w-20 bg-[#0A2B4E] -skew-x-12 rounded-r-xl pointer-events-none"
            />
            <div className="relative z-10 flex items-center gap-3.5 md:gap-6">
              <CartIcon className="w-10 h-9 md:w-14 md:h-12 shrink-0" wheelColor="#F7C600" />
              <div className="flex flex-col">
                <span className="font-sans italic font-semibold text-white text-[15px] md:text-[24px] leading-tight">
                  También disponemos de
                </span>
                <span className="font-sans italic font-black uppercase tracking-tight text-[#F7C600] text-[20px] md:text-[38px] leading-[1.03] mt-0.5">
                  TODO EL CATÁLOGO DE MUSTO
                </span>
              </div>
            </div>
          </div>
        </m.div>

        {/* Lower Section: 4 Category Rows (Left) + Open Catalog Book & Yellow Callout (Right) */}
        <div className="relative z-20 mt-6 md:mt-7 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-4 items-center">
          {/* Left Column: 4 Category Rows (Staggered from LEFT) */}
          <div className="md:col-span-5 flex flex-col justify-center">
            {SECTION1_CATEGORIES.map((cat, idx) => (
              <m.div
                key={`${cat.id}-${reducedMotion ? 'reduced' : 'motion'}`}
                data-entry="left"
                data-element={cat.id}
                initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -80 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={scrollViewport}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  delay: reducedMotion ? 0 : 0.22 + idx * 0.08,
                  ease: EASE_OUT_CUBIC,
                }}
                className="flex flex-col"
              >
                <div className="flex items-center gap-3.5 md:gap-4 py-2.5 md:py-3">
                  <CategoryIcon
                    src={cat.iconSrc}
                    alt={cat.iconAlt}
                    reducedMotion={reducedMotion}
                  />
                  <p className="font-sans italic font-bold text-[#08213B] text-[16px] md:text-[19px] leading-[1.2]">
                    {cat.label}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#F7C600] via-[#F7C600] to-[#F7C600]/25 rounded-full"
                />
              </m.div>
            ))}
          </div>

          {/* Right Column: Open Catalog Book (from RIGHT) + Yellow Callout Pill (from BOTTOM) */}
          <div className="md:col-span-7 flex flex-col items-center md:items-end justify-between relative">
            {/* Open Catalog Book (Enters from RIGHT) */}
            <m.div
              key={`catalog-book-${reducedMotion ? 'reduced' : 'motion'}`}
              data-entry="right"
              data-element="catalog-book"
              initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 110 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={scrollViewport}
              whileHover={
                reducedMotion
                  ? undefined
                  : {
                      scale: 1.1,
                      y: -10,
                      transition: { duration: 0.35, ease: EASE_OUT_CUBIC },
                    }
              }
              whileTap={reducedMotion ? undefined : { scale: 1.08, y: -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.75, delay: reducedMotion ? 0 : 0.2, ease: EASE_OUT_CUBIC }}
              className="w-full max-w-[390px] md:max-w-[590px] md:-mt-10 md:-mr-2 flex justify-center md:justify-end cursor-pointer"
            >
              <img
                src={SECTION1_ASSETS.catalogBook}
                alt="Catálogo abierto de ropa y equipamiento náutico Musto"
                className="w-full h-auto object-contain -rotate-2 md:-rotate-3 drop-shadow-[0_22px_28px_rgba(8,33,59,0.34)] select-none pointer-events-none"
                draggable={false}
              />
            </m.div>

            {/* Yellow Callout Pill (Enters from BOTTOM) */}
            <m.div
              key={`consult-callout-${reducedMotion ? 'reduced' : 'motion'}`}
              data-entry="bottom"
              data-element="consult-callout"
              initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 70 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={scrollViewport}
              transition={{ duration: reducedMotion ? 0 : 0.7, delay: reducedMotion ? 0 : 0.3, ease: EASE_OUT_CUBIC }}
              className="relative z-30 mt-3 md:mt-2 w-full md:w-auto md:max-w-[580px]"
            >
              <div className="relative bg-[#FFD41D] text-[#08213B] rounded-xl md:rounded-2xl px-4 py-3 md:px-6 md:py-3.5 shadow-[0_12px_24px_rgba(8,33,59,0.22)] md:-skew-x-6">
                <div className="md:skew-x-6 flex items-center gap-3 md:gap-4">
                  <InfoBubbleIcon className="w-10 h-10 md:w-12 md:h-12 shrink-0" />
                  <div className="flex flex-col">
                    <p className="font-sans italic font-extrabold text-[#08213B] text-[15px] md:text-[21px] leading-[1.15]">
                      Consúltanos en la tienda
                      <br />
                      y te lo ayudamos a gestionar
                    </p>
                    <svg
                      viewBox="0 0 280 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-48 md:w-64 h-2 mt-1"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 7 C78 2, 195 2, 276 6 C198 6, 82 7, 3 7 Z"
                        fill="#08213B"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </div>

      {/* SECTION 1 FOOTER (Enters from BOTTOM) */}
      <m.div
        key={`footer-${reducedMotion ? 'reduced' : 'motion'}`}
        data-entry="bottom"
        data-element="footer"
        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 70 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={scrollViewport}
        transition={{ duration: reducedMotion ? 0 : 0.7, delay: reducedMotion ? 0 : 0.34, ease: EASE_OUT_CUBIC }}
        className="relative z-20"
      >
        <WaveFooter variant="section-1" />
      </m.div>
    </section>
  );
}
