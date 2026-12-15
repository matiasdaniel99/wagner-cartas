import React, { useState } from 'react';
import { Shield, Sparkles, Star, Swords, UserCheck, Wand2, Zap } from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { EFFECT_CATALOG, RARITY_LABELS } from '../data/newellsCatalog';
import { CardKind, Club, EffectCode, Rarity } from '../types/game';
import { isExternalHttpUrl } from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';

export interface CardDisplayProps {
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  maxDefense?: number;
  damageTaken?: number;
  attackBuffed?: boolean;
  defenseBuffed?: boolean;
  attackDebuffed?: boolean;
  defenseDebuffed?: boolean;
  effect: EffectCode;
  effectDescription?: string;
  rarity: Rarity;
  cardKind?: CardKind;
  photoUrl?: string;
  fallbackPhotoUrl?: string;
  club?: Club;
  clubId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  playable?: boolean;
  selected?: boolean;
  canAttack?: boolean;
  sleeping?: boolean;
  validTarget?: boolean;
  disabled?: boolean;
  holo?: boolean;
  animClass?: string;
  floatingBadge?: string | null;
  onClick?: () => void;
  onInspectHover?: () => void;
  ariaLabel?: string;
  showDescription?: boolean;
}

const COMPACT_EFFECT_HINTS: Record<EffectCode, string> = {
  E0: '',
  E1: 'Provocar: bloquea ataques',
  E2: 'Carga: ataca ya',
  E3: 'Al entrar: roba 1 carta',
  E4: 'Al entrar: +1 ATQ aliado',
  E5: 'Al entrar: +1 DEF aliado',
  E6: 'Al morir: 1 daño enemigo',
  E7: 'Al entrar: +2 Armadura DT',
};

const RARITY_BORDER: Record<Rarity, string> = {
  comun: 'border-zinc-500/80',
  rara: 'border-sky-400',
  epica: 'border-purple-400',
  legendaria: 'border-amber-400',
  pendiente: 'border-zinc-500/70',
};

const RARITY_STAR_COLOR: Record<Rarity, string> = {
  comun: 'text-zinc-300',
  rara: 'text-sky-400',
  epica: 'text-purple-400',
  legendaria: 'text-amber-400',
  pendiente: 'text-zinc-400',
};

export const FootballCard: React.FC<CardDisplayProps> = ({
  name,
  position,
  aura,
  attack,
  defense,
  maxDefense,
  damageTaken = 0,
  attackBuffed = false,
  defenseBuffed = false,
  attackDebuffed = false,
  defenseDebuffed = false,
  effect,
  effectDescription,
  rarity,
  cardKind = 'player',
  photoUrl,
  fallbackPhotoUrl,
  club,
  clubId,
  size = 'md',
  playable = false,
  selected = false,
  canAttack = false,
  sleeping = false,
  validTarget = false,
  disabled = false,
  holo = false,
  animClass = '',
  floatingBadge = null,
  onClick,
  onInspectHover,
  ariaLabel,
  showDescription = false,
}) => {
  const effectInfo = EFFECT_CATALOG[effect];
  const resolvedClubId = club?.id ?? clubId;
  const clubDefaultImg =
    cardKind === 'dt'
      ? getClubAssets(resolvedClubId).defaultCoachPortrait
      : getClubAssets(resolvedClubId).defaultPlayerPortrait;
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

  const sizeClasses = {
    xs: 'w-[100px] h-[134px] p-1',
    sm: 'w-[126px] h-[170px] p-1.5',
    md: 'w-[162px] h-[238px] p-1.5',
    lg: 'w-[280px] h-[412px] p-2.5',
  }[size];

  const ringClass = selected
    ? 'ring-3 ring-amber-400 -translate-y-1.5 shadow-[0_0_26px_rgba(250,204,21,0.65)]'
    : validTarget
      ? 'ring-3 ring-red-500 shadow-[0_0_24px_rgba(239,68,68,0.8)] animate-pulse'
      : canAttack
        ? 'ring-2 ring-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.55)]'
        : playable
          ? 'ring-2 ring-sky-400 hover:-translate-y-2 shadow-[0_0_18px_rgba(56,189,248,0.55)]'
          : '';

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      onMouseEnter={onInspectHover}
      onFocus={onInspectHover}
      disabled={onClick ? disabled : undefined}
      aria-label={
        ariaLabel ??
        (cardKind === 'hechizo' && (attack > 0 || defense > 0 || maxDefense !== undefined)
          ? `${name}, Hechizo, Aura ${aura}, Ataque ${attack}, Defensa ${defense}`
          : cardKind === 'hechizo'
            ? `${name}, Hechizo, Aura ${aura}`
          : cardKind === 'dt'
            ? `${name}, Director Técnico, ${position}`
            : `${name}, ${position}, Aura ${aura}, Ataque ${attack}, Defensa ${defense}${
                effect !== 'E0' ? `, ${effectInfo.name}` : ''
              }`)
      }
      className={`relative flex flex-col rounded-2xl border-2 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-left transition-all duration-150 select-none overflow-hidden shadow-xl ${RARITY_BORDER[rarity]} ${sizeClasses} ${ringClass} ${
        holo ? 'foil-active' : ''
      } ${animClass} ${
        onClick && !disabled
          ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400'
          : ''
      } ${disabled && onClick ? 'opacity-65 cursor-not-allowed' : ''}`}
    >
      {/* Holographic Foil Overlay */}
      {holo && <div className="foil-layer absolute inset-0 rounded-2xl z-20" />}

      {/* Floating Combat Number / Buff Pop */}
      {floatingBadge && (
        <div className="pointer-events-none absolute left-1/2 top-1/3 z-40 anim-float-damage">
          <span className="inline-block px-2.5 py-1 rounded-full bg-red-600 border-2 border-amber-300 text-white font-display text-base font-black shadow-xl whitespace-nowrap">
            {floatingBadge}
          </span>
        </div>
      )}

      {/* Dominant Photo Stage (60-70% of card area so uploaded images shine!) */}
      <div className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden bg-zinc-950 border border-white/10">
        <img
          src={resolvedImg}
          alt={name}
          decoding="async"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          referrerPolicy={isExternalHttpUrl(resolvedImg) ? 'no-referrer' : undefined}
          onError={() => {
            if (failedPrimaryFor !== primaryImg) {
              setFailedPrimaryFor(primaryImg);
            } else if (failedSecondaryFor !== secondaryImg) {
              setFailedSecondaryFor(secondaryImg);
            }
          }}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />

        {/* Smooth Bottom Vignette for Text Legibility Over Hero Image */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/35 pointer-events-none" />

        {/* Top-Left Aura Gem */}
        <div
          className={`absolute top-1 left-1 z-10 flex items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-blue-600 to-blue-950 border border-sky-200 text-white font-display font-bold tabular-nums shadow-lg ${
            size === 'xs'
              ? 'w-5 h-5 text-[11px]'
              : size === 'sm'
                ? 'w-6 h-6 text-xs'
                : size === 'lg'
                  ? 'w-9 h-9 text-lg'
                  : 'w-7 h-7 text-sm'
          }`}
          title={`Costo de Aura: ${aura}`}
        >
          {aura}
        </div>

        {/* Top-Right Status + Club Crest */}
        <div className="absolute top-1 right-1 z-10 flex items-center gap-1">
          {sleeping && (
            <span
              className="px-1 py-0.5 rounded bg-black/85 border border-zinc-600 text-zinc-200 text-[8px] font-bold tracking-tight"
              title="Recién convocado: ataca en el próximo turno"
            >
              Zzz
            </span>
          )}
          <div className="rounded-full bg-black/75 p-0.5">
            <ClubCrest
              club={club}
              size={size === 'lg' ? 24 : size === 'xs' ? 14 : size === 'sm' ? 16 : 18}
            />
          </div>
        </div>

        {/* Effect Tag Pill (or Hechizo Tag on summoning spells) */}
        {(effect !== 'E0' ||
          (cardKind === 'hechizo' &&
            (attack > 0 || defense > 0 || maxDefense !== undefined))) && (
          <div
            className={`absolute left-1 right-1 z-10 flex justify-center ${
              size === 'lg'
                ? 'bottom-12'
                : size === 'md'
                  ? 'bottom-9'
                  : size === 'xs'
                    ? 'bottom-[26px]'
                    : 'bottom-8'
            }`}
          >
            {effect !== 'E0' ? (
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/85 border border-amber-400/45 text-amber-200 font-semibold tracking-wide truncate max-w-full ${
                  size === 'lg' ? 'text-[11px] px-2.5 py-0.5' : 'text-[8px]'
                }`}
              >
                {effect === 'E1' && <Shield className="w-2.5 h-2.5 shrink-0 text-sky-300" />}
                {effect === 'E2' && <Zap className="w-2.5 h-2.5 shrink-0 text-amber-300" />}
                {(effect === 'E3' ||
                  effect === 'E4' ||
                  effect === 'E5' ||
                  effect === 'E7') && (
                  <Sparkles className="w-2.5 h-2.5 shrink-0 text-emerald-300" />
                )}
                {effect === 'E6' && <Swords className="w-2.5 h-2.5 shrink-0 text-red-400" />}
                {size !== 'xs' && <span className="truncate">{effectInfo.shortLabel}</span>}
                {size === 'xs' && (
                  <span className="truncate text-[7.5px]">
                    {effectInfo.name.split(':')[0].split(' ')[0]}
                  </span>
                )}
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-violet-950/90 border border-violet-400/60 text-violet-200 font-bold uppercase tracking-wider truncate max-w-full ${
                  size === 'lg' ? 'text-[10px] px-2.5 py-0.5' : 'text-[7.5px]'
                }`}
              >
                <Wand2 className="w-2.5 h-2.5 shrink-0 text-amber-300" />
                <span>Hechizo</span>
              </span>
            )}
          </div>
        )}

        {/* Bottom Overlay Nameplate Inside Art Stage */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-1.5 pb-1 text-center">
          <div
            className={`font-display font-bold leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] truncate ${
              size === 'xs'
                ? 'text-[10px]'
                : size === 'sm'
                  ? 'text-[11px]'
                  : size === 'lg'
                    ? 'text-xl'
                    : 'text-[13px]'
            }`}
            title={name}
          >
            {name}
          </div>
          <div
            className={`text-amber-300/95 font-semibold truncate drop-shadow ${
              size === 'xs'
                ? 'text-[8px]'
                : size === 'sm'
                  ? 'text-[8.5px]'
                  : size === 'lg'
                    ? 'text-xs'
                    : 'text-[9.5px]'
            }`}
          >
            {position}
          </div>
        </div>
      </div>

      {/* Optional Effect Description Box (full for lg/md, concise 1-liner for sm hand cards) */}
      {showDescription && (size === 'lg' || size === 'md' || COMPACT_EFFECT_HINTS[effect]) && (
        <div
          className={`mt-1 px-1.5 py-1 rounded-lg bg-zinc-900/90 border border-white/10 text-center ${
            size === 'lg' ? 'min-h-[54px] flex items-center justify-center' : ''
          }`}
        >
          <p
            className={`text-zinc-200 leading-tight ${
              size === 'lg'
                ? 'text-[11px] line-clamp-3'
                : size === 'sm'
                  ? 'text-[8.5px] font-medium tracking-normal text-amber-200 line-clamp-1'
                  : 'text-[9.5px] line-clamp-2'
            }`}
          >
            {size === 'sm'
              ? COMPACT_EFFECT_HINTS[effect]
              : effectDescription ?? effectInfo.description}
          </p>
        </div>
      )}

      {/* Bottom Stats Bar: Attack - Rarity - Defense OR Instant Spell/DT Tag */}
      {cardKind === 'dt' ||
      (cardKind === 'hechizo' &&
        attack === 0 &&
        defense === 0 &&
        maxDefense === undefined) ? (
        <div className="mt-1 pt-0.5 flex items-center justify-between gap-1 z-10 shrink-0 px-1">
          {cardKind === 'dt' ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-950/90 border border-amber-400/55 text-amber-200 text-[9px] font-bold uppercase tracking-wider">
              <UserCheck className="w-2.5 h-2.5 text-amber-300" />
              Carta DT
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-violet-950/90 border border-violet-400/50 text-violet-200 text-[9px] font-bold uppercase tracking-wider">
              <Wand2 className="w-2.5 h-2.5 text-amber-300" />
              Hechizo
            </span>
          )}
          <div
            className="flex items-center gap-1"
            title={`Rareza: ${RARITY_LABELS[rarity]}`}
          >
            <Star
              className={`${RARITY_STAR_COLOR[rarity]} fill-current ${
                size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'
              }`}
            />
            {size === 'lg' && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                {RARITY_LABELS[rarity]}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-1 pt-0.5 flex items-center justify-between gap-1 z-10 shrink-0">
          <div
            className={`flex items-center justify-center rounded-full border shadow font-display font-bold tabular-nums ${
              attackBuffed
                ? 'bg-emerald-600 border-emerald-200 text-white'
                : attackDebuffed
                  ? 'bg-purple-800 border-purple-300 text-purple-100'
                  : 'bg-gradient-to-br from-amber-500 via-orange-600 to-amber-900 border-amber-200 text-white'
            } ${
              size === 'xs'
                ? 'w-6 h-6 text-xs'
                : size === 'sm'
                  ? 'w-7 h-7 text-sm'
                  : size === 'lg'
                    ? 'w-10 h-10 text-xl'
                    : 'w-8 h-8 text-base'
            }`}
            title={`Ataque: ${attack}`}
          >
            {attack}
          </div>

          <div
            className="flex items-center gap-1"
            title={`Rareza: ${RARITY_LABELS[rarity]}`}
          >
            <Star
              className={`${RARITY_STAR_COLOR[rarity]} fill-current ${
                size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'
              }`}
            />
            {size === 'lg' && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                {RARITY_LABELS[rarity]}
              </span>
            )}
          </div>

          <div
            className={`flex items-center justify-center rounded-full border shadow font-display font-bold tabular-nums ${
              damageTaken > 0 || defenseDebuffed
                ? 'bg-gradient-to-br from-rose-700 to-rose-950 border-rose-300 text-rose-100'
                : defenseBuffed
                  ? 'bg-emerald-600 border-emerald-200 text-white'
                  : 'bg-gradient-to-br from-sky-600 to-blue-950 border-sky-200 text-white'
            } ${
              size === 'xs'
                ? 'w-6 h-6 text-xs'
                : size === 'sm'
                  ? 'w-7 h-7 text-sm'
                  : size === 'lg'
                    ? 'w-10 h-10 text-xl'
                    : 'w-8 h-8 text-base'
            }`}
            title={`Defensa: ${defense}${maxDefense !== undefined ? ` / ${maxDefense}` : ''}`}
          >
            {defense}
          </div>
        </div>
      )}
    </Wrapper>
  );
};
