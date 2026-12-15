import React from 'react';

export type PitchEffectKind =
  | 'tackle'
  | 'gol'
  | 'ko'
  | 'provocar'
  | 'carga'
  | 'grito'
  | 'estertor'
  | 'legendaria'
  | 'flash';

export interface PitchParticleBurst {
  id: number;
  kind: PitchEffectKind;
  x: number;
  y: number;
  fromX?: number;
  fromY?: number;
  count?: number;
}

interface PitchEffectsLayerProps {
  bursts: PitchParticleBurst[];
  tensionLevel: 'calm' | 'heated' | 'clutch';
}

const PALETTES: Record<PitchEffectKind, readonly string[]> = {
  tackle: ['#fbbf24', '#f8fafc', '#22c55e', '#f97316'],
  gol: ['#facc15', '#ef4444', '#ffffff', '#38bdf8', '#22c55e'],
  ko: ['#f87171', '#d6d3d1', '#78716c', '#fca5a5'],
  provocar: ['#38bdf8', '#bae6fd', '#e2e8f0', '#0284c7'],
  carga: ['#fde047', '#f59e0b', '#ffffff', '#fb923c'],
  grito: ['#34d399', '#a7f3d0', '#fbbf24', '#ffffff'],
  estertor: ['#f43f5e', '#fb7185', '#fb923c', '#fde047'],
  legendaria: ['#facc15', '#fef08a', '#f59e0b', '#ffffff'],
  flash: ['#ffffff', '#fef9c3', '#e0f2fe'],
};

const PARTICLE_OFFSETS = [
  { angle: 0, dist: 58, size: 7 },
  { angle: 0.45, dist: 72, size: 5 },
  { angle: 0.9, dist: 46, size: 8 },
  { angle: 1.35, dist: 68, size: 6 },
  { angle: 1.8, dist: 54, size: 7 },
  { angle: 2.25, dist: 76, size: 5 },
  { angle: 2.7, dist: 50, size: 8 },
  { angle: 3.15, dist: 64, size: 6 },
  { angle: 3.6, dist: 74, size: 6 },
  { angle: 4.05, dist: 48, size: 7 },
  { angle: 4.5, dist: 66, size: 5 },
  { angle: 4.95, dist: 56, size: 8 },
  { angle: 5.4, dist: 70, size: 5 },
  { angle: 5.85, dist: 44, size: 6 },
  { angle: 0.22, dist: 90, size: 6 },
  { angle: 1.12, dist: 86, size: 5 },
  { angle: 2.02, dist: 92, size: 6 },
  { angle: 2.92, dist: 82, size: 5 },
  { angle: 3.82, dist: 88, size: 6 },
  { angle: 4.72, dist: 84, size: 5 },
];

export const PitchEffectsLayer: React.FC<PitchEffectsLayerProps> = ({
  bursts,
  tensionLevel,
}) => {
  return (
    <div
      data-testid="pitch-effects-layer"
      data-tension={tensionLevel}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Subtle Peripheral Match-Tension Edge Vignette in Clutch Moments */}
      {tensionLevel === 'clutch' && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            boxShadow: 'inset 0 0 95px rgba(245, 158, 11, 0.24)',
          }}
        />
      )}

      {bursts.map((b) => {
        const palette = PALETTES[b.kind];
        const count =
          b.count ??
          (b.kind === 'gol' || b.kind === 'legendaria'
            ? 20
            : b.kind === 'ko'
              ? 14
              : 12);
        const radiusScale =
          b.kind === 'gol' || b.kind === 'legendaria' ? 1.45 : b.kind === 'ko' ? 1.2 : 1.0;

        return (
          <React.Fragment key={b.id}>
            {/* Directional Strike Beam Comet (Attacker -> Target) */}
            {typeof b.fromX === 'number' && typeof b.fromY === 'number' && (
              <svg className="absolute inset-0 w-full h-full">
                <line
                  x1={b.fromX}
                  y1={b.fromY}
                  x2={b.x}
                  y2={b.y}
                  stroke={b.kind === 'gol' ? '#facc15' : '#fb923c'}
                  strokeWidth={b.kind === 'gol' ? 6 : 4}
                  strokeLinecap="round"
                  className="anim-strike-beam"
                />
              </svg>
            )}

            {/* Central Shockwave / Ability Ring */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 anim-shockwave-expand"
              style={{
                left: b.x,
                top: b.y,
                width: b.kind === 'gol' ? 110 : 74,
                height: b.kind === 'gol' ? 110 : 74,
                borderColor: palette[0],
                boxShadow: `0 0 22px ${palette[0]}`,
              }}
            />

            {/* Scattered Particles (Grass Turf, Sparks, Confetti, Shield Shards) */}
            <div
              className="absolute"
              style={{ left: b.x, top: b.y }}
            >
              {PARTICLE_OFFSETS.slice(0, count).map((p, idx) => {
                const dx = Math.round(Math.cos(p.angle) * p.dist * radiusScale);
                const dy = Math.round(Math.sin(p.angle) * p.dist * radiusScale);
                const color = palette[idx % palette.length];
                const isConfetti = b.kind === 'gol' || b.kind === 'legendaria';
                return (
                  <span
                    key={idx}
                    className="absolute block anim-particle-fly"
                    style={
                      {
                        width: isConfetti ? p.size + 2 : p.size,
                        height: isConfetti ? Math.max(4, p.size - 2) : p.size,
                        backgroundColor: color,
                        borderRadius: isConfetti ? '2px' : '9999px',
                        boxShadow: `0 0 8px ${color}`,
                        '--px': `${dx}px`,
                        '--py': `${dy}px`,
                        '--prot': `${(idx * 47) % 360}deg`,
                      } as React.CSSProperties
                    }
                  />
                );
              })}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
