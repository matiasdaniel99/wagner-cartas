import React, { useId } from 'react';
import { Club } from '../types/game';

interface ClubCrestProps {
  club?: Club;
  size?: number;
  className?: string;
}

export const ClubCrest: React.FC<ClubCrestProps> = ({
  club,
  size = 44,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isCentral = club?.id === 'carc';
  const primary = club?.primaryColor ?? (isCentral ? '#1d4ed8' : '#b91c1c');
  const secondary = club?.secondaryColor ?? (isCentral ? '#facc15' : '#0a0a0c');
  const shortName = (club?.shortName ?? 'NOB').slice(0, 4).toUpperCase();
  const clipId = `shield-clip-${shortName}-${uid}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 64 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Escudo ${club?.name ?? "Newell's Old Boys"}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M4 6 H60 V36 C60 54 32 68 32 68 C32 68 4 54 4 36 Z" />
        </clipPath>
      </defs>
      <path
        d="M2 4 H62 V36 C62 56 32 71 32 71 C32 71 2 56 2 36 Z"
        fill="#f5efe6"
        stroke="#d4af37"
        strokeWidth="1.5"
      />
      <g clipPath={`url(#${clipId})`}>
        {club?.id === 'carc' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="15.2" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="26.4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="37.6" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="48.8" y="6" width="11.2" height="62" fill={primary} />
          </>
        ) : club?.id === 'cabj' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#0d2c6c" />
            <rect x="4" y="24" width="56" height="20" fill={secondary} />
          </>
        ) : club?.id === 'carp' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={secondary} />
            <polygon points="4,6 19,6 60,53 60,68 45,68 4,21" fill={primary} />
          </>
        ) : club?.id === 'cai' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={primary} />
            <polygon points="4,6 17,6 60,55 60,68 47,68 4,19" fill={secondary} opacity="0.92" />
          </>
        ) : club?.id === 'rac' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="15.2" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="26.4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="37.6" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="48.8" y="6" width="11.2" height="62" fill={primary} />
          </>
        ) : club?.id === 'edlp' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="15.2" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="26.4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="37.6" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="48.8" y="6" width="11.2" height="62" fill={primary} />
          </>
        ) : club?.id === 'vel' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={secondary} />
            <polygon points="4,14 14,14 32,46 50,14 60,14 32,62" fill={primary} />
          </>
        ) : (
          <>
            <rect x="4" y="6" width="28" height="62" fill={primary} />
            <rect x="32" y="6" width="28" height="62" fill={secondary} />
          </>
        )}
      </g>
      <path
        d="M4 6 H60 V36 C60 54 32 68 32 68 C32 68 4 54 4 36 Z"
        stroke="#f5efe6"
        strokeWidth="2.5"
      />
      <text
        x="32"
        y="34"
        textAnchor="middle"
        fill="#ffffff"
        fontSize={shortName.length > 3 ? '12.5' : '16'}
        fontWeight="800"
        fontFamily="Oswald, sans-serif"
        letterSpacing="1"
        style={{ paintOrder: 'stroke', stroke: '#09090b', strokeWidth: '3px' }}
      >
        {shortName}
      </text>
    </svg>
  );
};
