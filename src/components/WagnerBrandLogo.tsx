import React from 'react';

interface WagnerBrandLogoProps {
  subtitle?: string;
  compact?: boolean;
}

/**
 * Refined Wagner Cartas emblem & wordmark (gold card fan crest + editorial typography).
 * Strictly neutral black & gold with zero single-club bias.
 */
export const WagnerBrandLogo: React.FC<WagnerBrandLogoProps> = ({
  subtitle = 'Álbum Histórico y Duelos de Fútbol',
  compact = false,
}) => {
  return (
    <div className="flex items-center gap-3.5 select-none min-w-0 max-w-full">
      {/* Bespoke Golden Card Fan & Football Crest SVG */}
      <div className="relative shrink-0 drop-shadow-[0_4px_14px_rgba(245,158,11,0.35)]">
        <svg
          width={compact ? 40 : 46}
          height={compact ? 40 : 46}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wagnerGoldBack" x1="6" y1="8" x2="34" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="wagnerGoldFront" x1="16" y1="4" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="42%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Back tilted card */}
          <rect
            x="6"
            y="10"
            width="23"
            height="32"
            rx="3.5"
            transform="rotate(-11 6 10)"
            fill="#18181b"
            stroke="url(#wagnerGoldBack)"
            strokeWidth="2"
          />

          {/* Front hero card */}
          <rect
            x="17"
            y="6"
            width="25"
            height="34"
            rx="4"
            transform="rotate(7 17 6)"
            fill="#09090b"
            stroke="url(#wagnerGoldFront)"
            strokeWidth="2.2"
          />

          {/* Inner foil hairline */}
          <rect
            x="20"
            y="9.5"
            width="19"
            height="27"
            rx="2.2"
            transform="rotate(7 17 6)"
            stroke="#fbbf24"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Classic Shield & Star Crest inside front card */}
          <path
            d="M27.5 16.5L34.5 18.8V24.6C34.5 28.8 31.3 31.8 27.5 33.2C23.7 31.8 20.5 28.8 20.5 24.6V18.8L27.5 16.5Z"
            transform="rotate(7 27.5 24)"
            fill="url(#wagnerGoldFront)"
            fillOpacity="0.2"
            stroke="url(#wagnerGoldFront)"
            strokeWidth="1.5"
          />
          <path
            d="M27.5 20.2L28.8 22.8L31.7 23.2L29.6 25.2L30.1 28.1L27.5 26.7L24.9 28.1L25.4 25.2L23.3 23.2L26.2 22.8L27.5 20.2Z"
            transform="rotate(7 27.5 24)"
            fill="#fde68a"
          />
        </svg>
      </div>

      {/* Editorial Gold & Ivory Wordmark */}
      <div className="min-w-0">
        <h1 className="flex items-baseline gap-2 leading-none">
          <span
            className={`font-display ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl lg:text-3xl'
            } font-black tracking-[0.06em] uppercase bg-gradient-to-b from-[#fffbeb] via-[#fcd34d] to-[#d97706] bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]`}
          >
            Wagner
          </span>
          <span
            className={`font-display ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl lg:text-3xl'
            } font-semibold tracking-[0.14em] uppercase text-[#faf7f0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]`}
          >
            Cartas
          </span>
        </h1>

        <div className="mt-1 flex items-center gap-2 min-w-0">
          <span className="h-px w-5 bg-gradient-to-r from-amber-400 to-transparent shrink-0" />
          <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-amber-200/85 truncate drop-shadow">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
