import React from 'react';
import { StoryDecadeStart } from '../engine/storyEngine';

interface StoryTrophySvgProps {
  decade: StoryDecadeStart | 'debut';
  unlocked: boolean;
  size?: number;
}

export const StoryTrophySvg: React.FC<StoryTrophySvgProps> = ({
  decade,
  unlocked,
  size = 56,
}) => {
  const fillPrimary = unlocked
    ? decade === 'debut'
      ? '#fb923c'
      : decade === 1970
        ? '#f59e0b'
        : decade === 1980
          ? '#38bdf8'
          : decade === 1990
            ? '#34d399'
            : decade === 2000
              ? '#fde047'
              : '#fbbf24'
    : '#3f3f46';

  const fillSecondary = unlocked ? '#fef3c7' : '#27272a';
  const strokeMain = unlocked ? '#1c1917' : '#52525b';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={unlocked ? 'drop-shadow-[0_6px_14px_rgba(245,158,11,0.42)]' : 'opacity-55'}
    >
      {/* Plinth Base */}
      <rect
        x="16"
        y="52"
        width="32"
        height="7"
        rx="2"
        fill={unlocked ? '#292524' : '#18181b'}
        stroke={strokeMain}
        strokeWidth="2"
      />
      <rect
        x="21"
        y="46"
        width="22"
        height="6"
        rx="1.5"
        fill={fillPrimary}
        stroke={strokeMain}
        strokeWidth="2"
      />

      {decade === 'debut' ? (
        /* Debut Potrero Ball + Star Medal Trophy */
        <g>
          <path
            d="M27 46 L29 33 H35 L37 46 Z"
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2"
          />
          <circle
            cx="32"
            cy="22"
            r="12"
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2.2"
          />
          <polygon
            points="32,13 34.7,18.7 41,19.6 36.4,24 37.5,30.2 32,27.2 26.5,30.2 27.6,24 23,19.6 29.3,18.7"
            fill={fillSecondary}
            stroke={strokeMain}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      ) : decade === 2010 ? (
        /* 2010s Pluma de Oro + Laurel Crest */
        <g>
          <path
            d="M32 46 V20"
            stroke={fillPrimary}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M32 8 C41 12 45 21 41 31 C37 36 32 39 32 39 C32 39 27 36 23 31 C19 21 23 12 32 8 Z"
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2.2"
          />
          <path
            d="M32 11 L32 36 M25 22 L32 25 M39 22 L32 25 M26 17 L32 20 M38 17 L32 20"
            stroke={fillSecondary}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="49" r="2.2" fill={fillSecondary} />
        </g>
      ) : decade === 1980 ? (
        /* 1980s World Cup Globe Trophy */
        <g>
          <path
            d="M27 46 L25 32 C20 28 19 18 25 12 C28 9 36 9 39 12 C45 18 44 28 39 32 L37 46 Z"
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle
            cx="32"
            cy="19"
            r="9"
            fill={fillSecondary}
            stroke={strokeMain}
            strokeWidth="2"
          />
          <path
            d="M24 19 H40 M32 10 V28"
            stroke={fillPrimary}
            strokeWidth="1.8"
          />
          <path
            d="M17 20 C13 21 13 28 18 30 L24 31 M47 20 C51 21 51 28 46 30 L40 31"
            stroke={fillPrimary}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ) : (
        /* Classic Cups for 1970, 1990, 2000 */
        <g>
          {/* Left & Right Handles */}
          <path
            d="M19 16 H12 C11 24 14 30 21 31"
            stroke={fillPrimary}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M45 16 H52 C53 24 50 30 43 31"
            stroke={fillPrimary}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Stem */}
          <path
            d="M29 36 H35 L36 46 H28 L29 36 Z"
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2"
          />
          {/* Chalice Bowl */}
          <path
            d={
              decade === 2000
                ? 'M18 11 H46 L43 29 C42 35 37 38 32 38 C27 38 22 35 21 29 L18 11 Z'
                : 'M20 12 H44 L41 28 C40 34 36 37 32 37 C28 37 24 34 23 28 L20 12 Z'
            }
            fill={fillPrimary}
            stroke={strokeMain}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Rim highlight & emblem */}
          <path
            d="M23 17 H41"
            stroke={fillSecondary}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="32"
            cy="25"
            r="3.2"
            fill={fillSecondary}
            stroke={strokeMain}
            strokeWidth="1.4"
          />
        </g>
      )}
    </svg>
  );
};
