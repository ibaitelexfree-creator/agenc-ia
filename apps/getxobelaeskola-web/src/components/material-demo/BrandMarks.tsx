'use client';

import React, { useId } from 'react';

interface ClassNameProps {
  className?: string;
}

export function SailboatEmblem({
  className = 'w-12 h-10',
  outlined = false,
}: ClassNameProps & { outlined?: boolean }) {
  if (outlined) {
    return (
      <svg
        viewBox="0 0 110 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {/* Left jib sail */}
        <path
          d="M52 12 C34 32, 21 51, 14 66 C30 62, 43 60, 51 60 Z"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Right mainsail */}
        <path
          d="M59 8 C71 28, 76 47, 75 61 C67 59, 60 59, 56 60 C58 43, 59 26, 59 8 Z"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Wave hull curves */}
        <path
          d="M7 76 C29 66, 61 65, 96 76 C68 72, 36 74, 7 76 Z"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M22 83 C43 75, 69 76, 98 83"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 110 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left jib sail */}
      <path
        d="M53 11 C35 31, 20 50, 12 66 C29 61, 42 59, 51 59 Z"
        fill="#FFFFFF"
      />
      {/* Right mainsail */}
      <path
        d="M59 6 C72 27, 78 46, 76 61 C67 59, 60 59, 55 59 C58 42, 59 24, 59 6 Z"
        fill="#FFFFFF"
      />
      {/* Sweeping wave hull */}
      <path
        d="M5 78 C29 65, 62 63, 102 77 C72 72, 38 74, 5 78 Z"
        fill="#FFFFFF"
      />
      <path
        d="M19 85 C42 76, 70 77, 104 84 C75 81, 45 81, 19 85 Z"
        fill="#FFFFFF"
        opacity="0.92"
      />
    </svg>
  );
}

export function SailboatBrandMark({
  layout = 'stacked',
  showSwoosh = true,
  outlined = false,
  className = '',
}: {
  layout?: 'stacked' | 'inline';
  showSwoosh?: boolean;
  outlined?: boolean;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 md:gap-3.5 ${className}`}>
      <SailboatEmblem
        outlined={outlined}
        className={
          layout === 'inline'
            ? 'w-10 h-8 md:w-12 md:h-10 shrink-0'
            : 'w-11 h-9 md:w-16 md:h-[52px] shrink-0'
        }
      />
      <div className="flex flex-col leading-none">
        {layout === 'inline' ? (
          <span className="font-sans italic font-extrabold text-white tracking-tight text-[18px] md:text-[26px] whitespace-nowrap">
            Getxo Bela Eskola
          </span>
        ) : (
          <div className="flex flex-col">
            <span className="font-sans italic font-extrabold text-white tracking-tight leading-[1.02] text-[18px] md:text-[27px]">
              Getxo
            </span>
            <span className="font-sans italic font-extrabold text-white tracking-tight leading-[1.02] text-[18px] md:text-[27px] whitespace-nowrap">
              Bela Eskola
            </span>
          </div>
        )}
        {showSwoosh && (
          <svg
            viewBox="0 0 180 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[140px] md:max-w-[175px] h-2.5 mt-0.5"
            aria-hidden="true"
          >
            <path
              d="M3 9 C52 2, 118 2, 176 7 C124 6, 58 7, 3 9 Z"
              fill="#F7C600"
            />
          </svg>
        )}
      </div>
    </div>
  );
}

export function MustoWordmark({
  tone = 'dark',
  className = 'h-5 md:h-6 w-auto',
}: {
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const ink = tone === 'light' ? '#FFFFFF' : '#0B1522';

  return (
    <svg
      viewBox="0 0 260 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="MUSTO"
    >
      {/* Red accent slash at base of left leg of M */}
      <polygon points="4,46 16,32 30,32 18,46" fill="#E31837" />
      {/* Upper dark/white leg of M + M/U/S/T/O geometric wordmark */}
      <path
        d="M17 30 L34 10 L47 10 L47 28 L63 10 L76 10 L69 46 L57 46 L61 24 L45 43 L37 43 L37 24 L31 30 Z"
        fill={ink}
      />
      {/* U */}
      <path
        d="M78 10 L90 10 L86 30 C85 34, 87 36, 91 36 C95 36, 97 34, 98 30 L102 10 L114 10 L109 32 C107 42, 100 47, 89 47 C79 47, 73 41, 75 31 Z"
        fill={ink}
      />
      {/* S */}
      <path
        d="M148 12 C143 9, 136 8, 129 9 C120 10, 114 16, 114 23 C114 29, 120 32, 128 33 C133 34, 135 35, 135 37 C134 39, 131 40, 127 40 C122 40, 117 38, 113 36 L109 44 C114 46, 121 47, 127 47 C138 47, 147 41, 147 32 C147 25, 141 22, 132 21 C128 20, 126 19, 126 18 C126 16, 129 15, 133 15 C137 15, 141 16, 145 18 Z"
        fill={ink}
      />
      {/* T */}
      <path d="M150 10 L189 10 L187 19 L174 19 L169 46 L157 46 L162 19 L148 19 Z" fill={ink} />
      {/* O */}
      <path
        d="M214 9 C228 9, 238 17, 236 29 C234 40, 223 47, 208 47 C194 47, 185 39, 187 27 C189 16, 200 9, 214 9 Z M212 18 C205 18, 200 22, 199 28 C198 34, 202 38, 209 38 C217 38, 222 34, 223 28 C224 22, 220 18, 212 18 Z"
        fill={ink}
      />
      {/* Registered R symbol */}
      <circle cx="246" cy="14" r="6.5" stroke={ink} strokeWidth="1.6" />
      <text
        x="246"
        y="17"
        textAnchor="middle"
        fill={ink}
        fontSize="8"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        R
      </text>
    </svg>
  );
}

export function HartBadge({ className = 'h-7 w-auto' }: ClassNameProps) {
  return (
    <svg
      viewBox="0 0 92 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="HART"
    >
      <rect
        x="1.5"
        y="1.5"
        width="89"
        height="31"
        rx="6"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <text
        x="46"
        y="23"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="17"
        fontWeight="800"
        letterSpacing="1.2"
        fontFamily="sans-serif"
      >
        HART.
      </text>
    </svg>
  );
}

export function DayCampingBadge({
  tone = 'light',
  className = '',
}: {
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const ink = tone === 'light' ? '#FFFFFF' : '#0B1522';

  if (tone === 'dark') {
    return (
      <span
        className={`inline-flex items-baseline gap-0.5 font-sans italic font-extrabold tracking-tight text-[#0B1522] text-[15px] md:text-[17px] leading-none ${className}`}
      >
        DAY CAMPING
        <span className="text-[10px] not-italic font-bold align-top">®</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 shrink-0"
        aria-hidden="true"
      >
        <circle cx="15" cy="15" r="12.5" stroke={ink} strokeWidth="2.2" />
        <path
          d="M15 6 L10 21 L15 17 L21 21 Z"
          fill={ink}
        />
        <path d="M8 22 C13 19, 19 19, 24 22" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="font-sans italic font-extrabold text-white tracking-tight text-[13px] md:text-[14px] whitespace-nowrap">
        DAY CAMPING<sup className="text-[9px] not-italic ml-0.5">®</sup>
      </span>
    </div>
  );
}

export function CartIcon({
  className = 'w-10 h-9',
  wheelColor = '#F7C600',
}: ClassNameProps & { wheelColor?: string }) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 9 H14 L20 34 H49 L56 15 H16"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="43" r="4" stroke={wheelColor} strokeWidth="3.2" />
      <circle cx="44" cy="43" r="4" stroke={wheelColor} strokeWidth="3.2" />
    </svg>
  );
}

export function InfoBubbleIcon({ className = 'w-11 h-11' }: ClassNameProps) {
  return (
    <svg
      viewBox="0 0 56 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M28 6 C14.5 6, 5 14.5, 5 24.5 C5 30.2, 8.2 35.3, 13.4 38.6 L9.5 47 L20.2 42.1 C22.7 42.7, 25.3 43, 28 43 C41.5 43, 51 34.5, 51 24.5 C51 14.5, 41.5 6, 28 6 Z"
        stroke="#08213B"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="29.5" cy="17" r="2.3" fill="#08213B" />
      <path
        d="M24.5 23.5 H29 L26.5 34.5 H30.5"
        stroke="#08213B"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WaveHeader({
  subtitle,
  showMustoInSubtitle = false,
  className = '',
}: {
  subtitle?: string;
  showMustoInSubtitle?: boolean;
  className?: string;
}) {
  const uid = useId();
  const gradId = `material-wave-header-grad-${uid}`;
  const glowId = `material-wave-header-glow-${uid}`;

  return (
    <header className={`relative w-full ${className}`}>
      {/* True curved wave-shaped navy banner so coastal backdrop peeks cleanly underneath */}
      <svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#071D35" />
            <stop offset="52%" stopColor="#0E355E" />
            <stop offset="100%" stopColor="#082340" />
          </linearGradient>
          <radialGradient id={glowId} cx="35%" cy="20%" r="60%">
            <stop offset="0%" stopColor="#388EDA" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#388EDA" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M0,0 L1200,0 L1200,116 C860,152 460,112 0,152 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0,0 L1200,0 L1200,116 C860,152 460,112 0,152 Z"
          fill={`url(#${glowId})`}
        />
      </svg>

      <div className="relative z-10 px-4 pt-4 pb-9 md:px-10 md:pt-6 md:pb-12 flex flex-col md:flex-row items-center justify-center gap-3 md:gap-7">
        <SailboatBrandMark layout="stacked" showSwoosh />

        <div
          className="hidden md:block w-[2px] h-14 bg-white/80 rounded-full shrink-0"
          aria-hidden="true"
        />
        <div
          className="md:hidden w-24 h-[1.5px] bg-white/50 rounded-full"
          aria-hidden="true"
        />

        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <span className="font-sans italic font-extrabold text-white tracking-tight leading-[1.05] text-[24px] md:text-[38px]">
            Tienda Náutica
          </span>
          {subtitle && (
            <div className="mt-1 flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="font-sans italic font-bold text-white/95 text-[15px] md:text-[21px] leading-tight">
                {subtitle}
              </span>
              {showMustoInSubtitle && (
                <MustoWordmark tone="light" className="h-4 md:h-6 w-auto" />
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function WaveFooter({
  variant,
  className = '',
}: {
  variant: 'section-1' | 'section-2' | 'section-3';
  className?: string;
}) {
  return (
    <footer className={`relative w-full overflow-hidden ${className}`}>
      {/* Sweeping yellow highlight ribbon on top-left wave crest */}
      <svg
        viewBox="0 0 1200 46"
        preserveAspectRatio="none"
        className="block w-full h-6 md:h-9 pointer-events-none"
        aria-hidden="true"
      >
        {/* Yellow left crest */}
        <path
          d="M0,28 C210,-4 460,4 720,26 L720,46 L0,46 Z"
          fill="#F7C600"
        />
        {/* Dark navy main curve */}
        <path
          d="M0,38 C260,6 540,14 820,30 C980,38 1100,32 1200,20 L1200,46 L0,46 Z"
          fill="#071D34"
        />
      </svg>

      <div
        className="px-4 py-4 md:px-10 md:py-5"
        style={{
          background: 'linear-gradient(110deg, #071D34 0%, #0D325A 55%, #071D34 100%)',
        }}
      >
        {variant === 'section-1' && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-[1060px] mx-auto">
            <SailboatBrandMark layout="inline" showSwoosh={false} />
            <div className="hidden md:block w-[1.5px] h-7 bg-white/75" aria-hidden="true" />
            <MustoWordmark tone="light" className="h-6 md:h-8 w-auto" />
          </div>
        )}

        {variant === 'section-2' && (
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 max-w-[1120px] mx-auto">
            <div className="flex items-center gap-3 md:gap-4">
              <SailboatEmblem outlined className="w-12 h-10 md:w-14 md:h-11 shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-sans font-extrabold uppercase tracking-wider text-white text-[18px] md:text-[24px] leading-tight">
                  TIENDA NÁUTICA
                </span>
                <span className="font-sans font-medium uppercase tracking-[0.14em] text-white/85 text-[9px] md:text-[11px] leading-snug">
                  EQUIPAMIENTO · ACCESORIOS · ROPA DE VELA
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
              <MustoWordmark tone="light" className="h-4 md:h-5 w-auto" />
              <span className="text-white/55 text-[18px]" aria-hidden="true">|</span>
              <HartBadge className="h-5 md:h-6 w-auto" />
              <span className="text-white/55 text-[18px]" aria-hidden="true">|</span>
              <DayCampingBadge tone="light" />
            </div>
          </div>
        )}

        {variant === 'section-3' && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-[1080px] mx-auto">
            <div className="flex items-center gap-3 md:gap-4">
              <CartIcon className="w-9 h-8 shrink-0" wheelColor="#FFFFFF" />
              <div className="hidden md:block w-[1.5px] h-7 bg-white/70" aria-hidden="true" />
              <span className="font-sans italic font-semibold text-white text-[15px] md:text-[21px] text-center md:text-left">
                Consulta tallas, colores y disponibilidad
              </span>
            </div>
            <MustoWordmark tone="light" className="h-6 md:h-8 w-auto shrink-0" />
          </div>
        )}
      </div>
    </footer>
  );
}
