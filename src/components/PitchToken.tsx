import React, { useState } from 'react';
import {
  Flame,
  Layers,
  Shield,
  ShieldPlus,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { EFFECT_CATALOG } from '../data/newellsCatalog';
import { EffectCode, Rarity } from '../types/game';
import { isExternalHttpUrl } from '../utils/portraitResolver';

export interface PitchTokenProps {
  instanceId: string;
  clubId?: string;
  name: string;
  position: string;
  attack: number;
  defense: number;
  maxDefense: number;
  damageTaken: number;
  attackBuffed?: boolean;
  defenseBuffed?: boolean;
  attackDebuffed?: boolean;
  defenseDebuffed?: boolean;
  effect: EffectCode;
  rarity: Rarity;
  photoUrl?: string;
  fallbackPhotoUrl?: string;
  canAttack?: boolean;
  selected?: boolean;
  sleeping?: boolean;
  validTarget?: boolean;
  isAllyTarget?: boolean;
  justSummoned?: boolean;
  animClass?: string;
  lungeStyle?: React.CSSProperties;
  floatingBadge?: string | null;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerMove?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerUp?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onContextMenu?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onInspectHover?: () => void;
  ariaLabel?: string;
}

const RARITY_FRAME: Record<Rarity, string> = {
  comun: 'border-zinc-300/70',
  rara: 'border-sky-400',
  epica: 'border-purple-400',
  legendaria: 'border-amber-400',
  pendiente: 'border-zinc-400/70',
};

const EFFECT_BADGE_THEME: Record<
  EffectCode,
  { border: string; bg: string; shortTag: string }
> = {
  E0: { border: '', bg: '', shortTag: '' },
  E1: { border: 'border-sky-300', bg: 'bg-slate-900', shortTag: 'MURO' },
  E2: { border: 'border-amber-300', bg: 'bg-amber-950', shortTag: 'CARGA' },
  E3: { border: 'border-emerald-300', bg: 'bg-emerald-950', shortTag: 'ROBA' },
  E4: { border: 'border-lime-300', bg: 'bg-emerald-950', shortTag: '+1 ATQ' },
  E5: { border: 'border-teal-300', bg: 'bg-teal-950', shortTag: '+1 DEF' },
  E6: { border: 'border-rose-400', bg: 'bg-rose-950', shortTag: 'ESTERTOR' },
  E7: { border: 'border-cyan-300', bg: 'bg-cyan-950', shortTag: '+2 ARM' },
};

export const PitchToken: React.FC<PitchTokenProps> = ({
  instanceId,
  clubId,
  name,
  position,
  attack,
  defense,
  maxDefense,
  damageTaken,
  attackBuffed = false,
  defenseBuffed = false,
  attackDebuffed = false,
  defenseDebuffed = false,
  effect,
  rarity,
  photoUrl,
  fallbackPhotoUrl,
  canAttack = false,
  selected = false,
  sleeping = false,
  validTarget = false,
  isAllyTarget = false,
  justSummoned = false,
  animClass = '',
  lungeStyle,
  floatingBadge = null,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onContextMenu,
  onInspectHover,
  ariaLabel,
}) => {
  const isProvocar = effect === 'E1';
  const isCarga = effect === 'E2';
  const isEstertor = effect === 'E6';
  const isGrito =
    effect === 'E3' || effect === 'E4' || effect === 'E5' || effect === 'E7';

  const clubDefaultImg = getClubAssets(clubId).defaultPlayerPortrait;
  const primaryImg = photoUrl || fallbackPhotoUrl || clubDefaultImg;
  const secondaryImg =
    fallbackPhotoUrl && fallbackPhotoUrl !== primaryImg
      ? fallbackPhotoUrl
      : clubDefaultImg;
  const [failedPrimaryFor, setFailedPrimaryFor] = useState<string | null>(null);
  const [failedSecondaryFor, setFailedSecondaryFor] = useState<string | null>(null);
  const resolvedImg =
    failedPrimaryFor !== primaryImg
      ? primaryImg
      : failedSecondaryFor !== secondaryImg
        ? secondaryImg
        : clubDefaultImg;
  const effectInfo = EFFECT_CATALOG[effect];
  const effectTheme = EFFECT_BADGE_THEME[effect];

  const ringClass = selected
    ? 'ring-3 ring-amber-400 scale-108 shadow-[0_0_28px_rgba(250,204,21,0.9)]'
    : validTarget
      ? 'ring-3 ring-red-500 shadow-[0_0_24px_rgba(239,68,68,0.9)] animate-pulse'
      : isAllyTarget
        ? 'ring-3 ring-amber-400 shadow-[0_0_22px_rgba(250,204,21,0.85)] animate-pulse'
        : canAttack
          ? 'ring-3 ring-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.75)] hover:scale-105'
          : 'hover:scale-[1.03]';

  const shortName = name.split(' ').slice(-1)[0] || name;

  return (
    <div
      data-unit-id={instanceId}
      data-effect={effect}
      data-can-attack={canAttack ? 'true' : 'false'}
      style={lungeStyle}
      className={`relative flex flex-col items-center justify-center select-none ${animClass}`}
    >
      {/* Floating Combat Number / Buff Pop */}
      {floatingBadge && (
        <div className="pointer-events-none absolute left-1/2 -top-7 z-50 anim-float-damage">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-red-600 border-2 border-amber-300 text-white font-display text-xs sm:text-sm font-black shadow-xl whitespace-nowrap">
            {floatingBadge}
          </span>
        </div>
      )}

      {/* Main Hearthstone Oval Minion Medallion */}
      <button
        type="button"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onContextMenu={onContextMenu}
        onMouseEnter={onInspectHover}
        onFocus={onInspectHover}
        aria-label={
          ariaLabel ??
          `${name}, ${position}, Ataque ${attack}, Defensa ${defense}${
            effect !== 'E0' ? `, ${effectInfo.name}` : ''
          }`
        }
        className={`relative w-[54px] h-[68px] desktop-tall:w-[78px] desktop-tall:h-[94px] xl:w-[90px] xl:h-[108px] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 group ${
          canAttack ? 'touch-none' : ''
        }`}
      >
        {/* One-shot Grito / Summon Activation Wave */}
        {justSummoned && effect !== 'E0' && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-2 rounded-[50%] border-2 anim-grito-burst ${
              isEstertor
                ? 'border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.8)]'
                : isCarga
                  ? 'border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.85)]'
                  : isProvocar
                    ? 'border-sky-300 shadow-[0_0_24px_rgba(56,189,248,0.85)]'
                    : 'border-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.85)]'
            }`}
          />
        )}

        {/* E1: Taunt / Provocar Outer Heavy Steel Shield Crest */}
        {isProvocar && (
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-[44%_44%_36%_36%] bg-gradient-to-b from-slate-200 via-slate-500 to-slate-900 border-2 border-sky-300/90 shadow-[0_4px_18px_rgba(56,189,248,0.5)] pointer-events-none"
          />
        )}

        {/* E2: Carga Electric Speed Rim */}
        {isCarga && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1.5 rounded-[50%] border-2 border-dashed border-amber-300/90 shadow-[0_0_16px_rgba(251,191,36,0.45)] ${
              canAttack ? 'anim-carga-aura' : 'opacity-70'
            }`}
          />
        )}

        {/* E6: Estertor Volatile Crimson Rim */}
        {isEstertor && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-[50%] border border-rose-500/80 shadow-[0_0_14px_rgba(244,63,94,0.4)]"
          />
        )}

        {/* Oval Portrait Frame */}
        <div
          className={`block relative w-full h-full rounded-[50%] border-3 overflow-hidden bg-zinc-950 shadow-2xl ${RARITY_FRAME[rarity]} ${ringClass}`}
        >
          <img
            src={resolvedImg}
            alt={name}
            decoding="async"
            referrerPolicy={isExternalHttpUrl(resolvedImg) ? 'no-referrer' : undefined}
            draggable={false}
            onError={() => {
              if (failedPrimaryFor !== primaryImg) {
                setFailedPrimaryFor(primaryImg);
              } else if (failedSecondaryFor !== secondaryImg) {
                setFailedSecondaryFor(secondaryImg);
              }
            }}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-black/20 pointer-events-none" />

          {/* Nameplate inside bottom of oval */}
          <div className="absolute inset-x-1 bottom-1.5 sm:bottom-2 text-center pointer-events-none">
            <span className="inline-block max-w-full truncate px-1 sm:px-1.5 py-0.5 rounded bg-black/75 text-[8px] sm:text-[10px] font-display font-bold text-white leading-none shadow">
              {shortName}
            </span>
          </div>
        </div>

        {/* Zzz Summoning Sickness Floating Indicator */}
        {sleeping && (
          <span
            className="absolute -top-1 right-0 z-20 px-1 sm:px-1.5 py-0.5 rounded-full bg-zinc-950/95 border border-sky-400/50 text-sky-300 text-[8px] sm:text-[9px] font-black tracking-tight shadow"
            title="Recién convocado: ataca en el próximo turno"
          >
            Zzz
          </span>
        )}

        {/* Top Provocar Shield Emblem */}
        {isProvocar && (
          <span
            className="absolute -top-2 sm:-top-2.5 left-1/2 -translate-x-1/2 z-20 px-1 sm:px-1.5 h-4 sm:h-5 rounded-full bg-slate-900 border border-sky-300 flex items-center gap-0.5 shadow"
            title="Provocar: debe ser atacado primero"
          >
            <Shield className="w-2.5 h-2.5 text-sky-300" />
            <span className="text-[7px] sm:text-[8px] font-black text-sky-200 tracking-wider">
              MURO
            </span>
          </span>
        )}

        {/* Top-Right Carga Lightning Emblem (when ready to attack immediately) */}
        {isCarga && !sleeping && (
          <span
            className="absolute -top-1.5 -left-1 z-20 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-950 border border-amber-300 flex items-center justify-center shadow"
            title="Carga: puede atacar en el turno en que entra"
          >
            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300 fill-amber-300/40" />
          </span>
        )}

        {/* Bottom-Center Special Ability Gem (for all non-Provocar effects + readable tooltip) */}
        {effect !== 'E0' && !isProvocar && (
          <span
            className={`absolute -bottom-1 sm:-bottom-1.5 left-1/2 -translate-x-1/2 z-20 w-4 h-4 sm:w-5 sm:h-5 rounded-full border flex items-center justify-center shadow ${effectTheme.bg} ${effectTheme.border}`}
            title={`${effectInfo.name}: ${effectInfo.description}`}
          >
            {effect === 'E2' && <Zap className="w-2.5 h-2.5 text-amber-300" />}
            {effect === 'E3' && <Layers className="w-2.5 h-2.5 text-emerald-300" />}
            {effect === 'E4' && <TrendingUp className="w-2.5 h-2.5 text-lime-300" />}
            {effect === 'E5' && <ShieldPlus className="w-2.5 h-2.5 text-teal-300" />}
            {effect === 'E7' && <Shield className="w-2.5 h-2.5 text-cyan-300" />}
            {effect === 'E6' && <Flame className="w-2.5 h-2.5 text-rose-300" />}
          </span>
        )}

        {/* Subtle Ability Role Tag on Hover */}
        {effect !== 'E0' && (
          <span
            aria-hidden="true"
            className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-5 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider whitespace-nowrap border shadow-lg ${effectTheme.bg} ${effectTheme.border} text-white`}
          >
            {effectTheme.shortTag}
          </span>
        )}

        {/* Bottom-Left Attack Stat Circle */}
        <span
          className={`absolute -bottom-1 -left-1 z-20 w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center font-display text-[11px] sm:text-sm font-black tabular-nums shadow-lg ${
            attackBuffed
              ? 'bg-emerald-700 border-emerald-200 text-emerald-100'
              : attackDebuffed
                ? 'bg-purple-800 border-purple-300 text-purple-100'
                : 'bg-gradient-to-br from-amber-500 via-orange-600 to-amber-900 border-amber-200 text-white'
          }`}
          title={`Ataque: ${attack}`}
        >
          {attack}
        </span>

        {/* Bottom-Right Defense Stat Drop/Circle */}
        <span
          className={`absolute -bottom-1 -right-1 z-20 w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center font-display text-[11px] sm:text-sm font-black tabular-nums shadow-lg ${
            damageTaken > 0 || defenseDebuffed
              ? 'bg-gradient-to-br from-rose-600 to-rose-950 border-rose-300 text-rose-100'
              : defenseBuffed
                ? 'bg-emerald-700 border-emerald-200 text-emerald-100'
                : 'bg-gradient-to-br from-sky-500 to-blue-900 border-sky-200 text-white'
          }`}
          title={`Defensa: ${defense} / ${maxDefense}`}
        >
          {defense}
        </span>
      </button>
    </div>
  );
};
