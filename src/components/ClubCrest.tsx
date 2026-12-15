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
  const shortName = (club?.shortName ?? 'NOB').slice(0, 5).toUpperCase();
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
        ) : club?.id === 'aaaj' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={primary} />
            <polygon points="4,46 4,60 60,22 60,8" fill={secondary} opacity="0.94" />
          </>
        ) : club?.id === 'ban' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="15.2" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="26.4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="37.6" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="48.8" y="6" width="11.2" height="62" fill={primary} />
          </>
        ) : club?.id === 'hur' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={secondary} />
            <circle cx="32" cy="30" r="19" fill={primary} />
            <path d="M24 47 H40 L37 58 H27 Z" fill={primary} />
            <circle cx="32" cy="30" r="15.5" stroke={secondary} strokeWidth="2" fill="none" />
          </>
        ) : club?.id === 'lan' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill={primary} />
            <rect x="4" y="25" width="56" height="18" fill="#5b0b24" />
            <rect x="4" y="24" width="56" height="2" fill={secondary} opacity="0.85" />
            <rect x="4" y="43" width="56" height="2" fill={secondary} opacity="0.85" />
          </>
        ) : club?.id === 'casla' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="15.2" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="26.4" y="6" width="11.2" height="62" fill={primary} />
            <rect x="37.6" y="6" width="11.2" height="62" fill={secondary} />
            <rect x="48.8" y="6" width="11.2" height="62" fill={primary} />
          </>
        ) : club?.id === 'otros' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#0f172a" />
            <polygon points="4,46 60,18 60,34 4,62" fill="#0284c7" opacity="0.88" />
            <circle cx="32" cy="17" r="4.5" fill="#facc15" />
          </>
        ) : club?.id === 'arg' || club?.id === 'afa' ? (
          <>
            <rect x="4" y="6" width="18.6" height="62" fill="#38bdf8" />
            <rect x="22.6" y="6" width="18.8" height="62" fill="#ffffff" />
            <rect x="41.4" y="6" width="18.6" height="62" fill="#38bdf8" />
            <circle cx="32" cy="17" r="4.5" fill="#facc15" />
          </>
        ) : club?.id === 'belgrano' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#0284c7" />
            <rect x="4" y="12" width="56" height="4" fill="#ffffff" opacity="0.92" />
            <rect x="4" y="50" width="56" height="4" fill="#ffffff" opacity="0.92" />
          </>
        ) : club?.id === 'atletico-tucuman' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill="#38bdf8" />
            <rect x="15.2" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="26.4" y="6" width="11.2" height="62" fill="#38bdf8" />
            <rect x="37.6" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="48.8" y="6" width="11.2" height="62" fill="#38bdf8" />
          </>
        ) : club?.id === 'talleres' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill="#1e3a8a" />
            <rect x="15.2" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="26.4" y="6" width="11.2" height="62" fill="#1e3a8a" />
            <rect x="37.6" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="48.8" y="6" width="11.2" height="62" fill="#1e3a8a" />
          </>
        ) : club?.id === 'central-cordoba-rosario' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#1d4ed8" />
            <polygon points="4,6 19,6 60,53 60,68 45,68 4,21" fill="#dc2626" />
          </>
        ) : club?.id === 'olimpo' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill="#facc15" />
            <rect x="15.2" y="6" width="11.2" height="62" fill="#111827" />
            <rect x="26.4" y="6" width="11.2" height="62" fill="#facc15" />
            <rect x="37.6" y="6" width="11.2" height="62" fill="#111827" />
            <rect x="48.8" y="6" width="11.2" height="62" fill="#facc15" />
          </>
        ) : club?.id === 'all-boys' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#ffffff" />
            <polygon points="4,6 18,6 60,54 60,68 46,68 4,20" fill="#111827" />
          </>
        ) : club?.id === 'colombia' ? (
          <>
            <rect x="4" y="6" width="56" height="32" fill="#facc15" />
            <rect x="4" y="38" width="56" height="15" fill="#1d4ed8" />
            <rect x="4" y="53" width="56" height="15" fill="#dc2626" />
          </>
        ) : club?.id === 'uruguay' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#38bdf8" />
            <rect x="4" y="48" width="56" height="20" fill="#0f172a" />
            <circle cx="32" cy="17" r="4.5" fill="#facc15" />
          </>
        ) : club?.id === 'chile' ? (
          <>
            <rect x="4" y="6" width="24" height="31" fill="#1e3a8a" />
            <rect x="28" y="6" width="32" height="31" fill="#ffffff" />
            <rect x="4" y="37" width="56" height="31" fill="#dc2626" />
            <circle cx="16" cy="19" r="3.5" fill="#ffffff" />
          </>
        ) : club?.id === 'tigre' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#1d4ed8" />
            <rect x="4" y="25" width="56" height="18" fill="#dc2626" />
          </>
        ) : club?.id === 'defensa-y-justicia' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#15803d" />
            <rect x="4" y="24" width="56" height="19" fill="#facc15" />
          </>
        ) : club?.id === 'instituto' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill="#dc2626" />
            <rect x="15.2" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="26.4" y="6" width="11.2" height="62" fill="#dc2626" />
            <rect x="37.6" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="48.8" y="6" width="11.2" height="62" fill="#dc2626" />
          </>
        ) : club?.id === 'riestra' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#111827" />
            <polygon points="4,46 4,60 60,22 60,8" fill="#ffffff" opacity="0.92" />
          </>
        ) : club?.id === 'barracas-central' ? (
          <>
            <rect x="4" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="15.2" y="6" width="11.2" height="62" fill="#dc2626" />
            <rect x="26.4" y="6" width="11.2" height="62" fill="#ffffff" />
            <rect x="37.6" y="6" width="11.2" height="62" fill="#dc2626" />
            <rect x="48.8" y="6" width="11.2" height="62" fill="#ffffff" />
          </>
        ) : club?.id === 'platense' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#ffffff" />
            <rect x="4" y="24" width="56" height="20" fill="#78350f" />
          </>
        ) : club?.id === 'dt' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#18181b" />
            <polygon points="4,46 32,20 60,46 60,68 4,68" fill="#b45309" opacity="0.92" />
            <rect x="4" y="14" width="56" height="4" fill="#fde68a" opacity="0.85" />
          </>
        ) : club?.id === 'hechizos' ? (
          <>
            <rect x="4" y="6" width="56" height="62" fill="#4c1d95" />
            <polygon points="32,10 38,24 52,24 41,33 45,48 32,39 19,48 23,33 12,24 26,24" fill="#facc15" opacity="0.9" />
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
        fontSize={shortName.length >= 5 ? '10.5' : shortName.length === 4 ? '12.5' : '16'}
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
