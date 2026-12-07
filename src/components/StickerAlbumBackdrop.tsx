import React, { useMemo } from 'react';
import { getClubAssets } from '../data/assets';
import { getUniqueDeckEntries } from '../engine/deckBuilder';
import { CatalogData, Club, Coach, PlayerCardTemplate } from '../types/game';
import { ClubCrest } from './ClubCrest';

interface StickerAlbumBackdropProps {
  catalog: CatalogData;
  coach: Coach;
  cardTemplateIds: string[];
  deckName: string;
  photos: Record<string, string>;
}

const SCATTER_CONFIG = [
  { rotate: -11, tx: -8, ty: 12, z: 10 },
  { rotate: 5, tx: 6, ty: -10, z: 14 },
  { rotate: -6, tx: -4, ty: 14, z: 12 },
  { rotate: 9, tx: 8, ty: -6, z: 16 },
  { rotate: -9, tx: -6, ty: 8, z: 11 },
  { rotate: 7, tx: 4, ty: -12, z: 15 },
  { rotate: -4, tx: -7, ty: 6, z: 13 },
  { rotate: 11, tx: 6, ty: 10, z: 17 },
  { rotate: -10, tx: -3, ty: -8, z: 12 },
  { rotate: 6, tx: 8, ty: 6, z: 16 },
  { rotate: -7, tx: -5, ty: -6, z: 13 },
  { rotate: 8, tx: 3, ty: 8, z: 18 },
  { rotate: -12, tx: -7, ty: 4, z: 11 },
  { rotate: 4, tx: 7, ty: -9, z: 15 },
  { rotate: -5, tx: -3, ty: 11, z: 14 },
  { rotate: 9, tx: 4, ty: -5, z: 17 },
  { rotate: -8, tx: -8, ty: 7, z: 12 },
  { rotate: 5, tx: 6, ty: 9, z: 16 },
];

interface FiguritaPalette {
  topBg: string;
  bottomBg: string;
  accentText: string;
  nameText: string;
  stripeColor: string;
}

function getFiguritaPalette(club?: Club): FiguritaPalette {
  if (!club) {
    return {
      topBg: 'linear-gradient(135deg, #27272a 0%, #18181b 100%)',
      bottomBg: '#18181b',
      accentText: '#fde68a',
      nameText: '#ffffff',
      stripeColor: '#f59e0b',
    };
  }
  if (club.id === 'nob') {
    return {
      topBg: 'linear-gradient(135deg, #991b1b 0%, #111827 100%)',
      bottomBg: '#b91c1c',
      accentText: '#fecaca',
      nameText: '#ffffff',
      stripeColor: '#111827',
    };
  }
  if (club.id === 'carc') {
    return {
      topBg: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
      bottomBg: '#facc15',
      accentText: '#1e3a8a',
      nameText: '#0f172a',
      stripeColor: '#1d4ed8',
    };
  }
  if (club.id === 'cai') {
    return {
      topBg: 'linear-gradient(135deg, #dc2626 0%, #450a0a 100%)',
      bottomBg: '#b91c1c',
      accentText: '#fee2e2',
      nameText: '#ffffff',
      stripeColor: '#ffffff',
    };
  }
  if (club.id === 'rac') {
    return {
      topBg: 'linear-gradient(135deg, #0284c7 0%, #0f172a 100%)',
      bottomBg: '#0369a1',
      accentText: '#e0f2fe',
      nameText: '#ffffff',
      stripeColor: '#38bdf8',
    };
  }
  if (club.id === 'edlp') {
    return {
      topBg: 'linear-gradient(135deg, #dc2626 0%, #450a0a 100%)',
      bottomBg: '#b91c1c',
      accentText: '#fee2e2',
      nameText: '#ffffff',
      stripeColor: '#ffffff',
    };
  }
  if (club.id === 'vel') {
    return {
      topBg: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
      bottomBg: '#1e40af',
      accentText: '#dbeafe',
      nameText: '#ffffff',
      stripeColor: '#ffffff',
    };
  }
  const primary = club.primaryColor || '#b45309';
  const secondary = club.secondaryColor || '#18181b';
  return {
    topBg: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
    bottomBg: primary,
    accentText: '#fef3c7',
    nameText: '#ffffff',
    stripeColor: secondary,
  };
}

function splitName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { first: '', last: fullName };
  return {
    first: parts.slice(0, -1).join(' '),
    last: parts[parts.length - 1],
  };
}

/**
 * Full-bleed dark football turf backdrop with organically fanned, overlapping
 * white-bordered Argentine figuritas drawn from the user's active titular deck.
 */
export const StickerAlbumBackdrop: React.FC<StickerAlbumBackdropProps> = ({
  catalog,
  coach,
  cardTemplateIds,
  deckName,
  photos,
}) => {
  const uniqueEntries = useMemo(
    () => getUniqueDeckEntries(cardTemplateIds, catalog),
    [cardTemplateIds, catalog],
  );

  // Build 18 figuritas (active DT + up to 17 players in the active titular deck -> balanced 3x6 collage on desktop, 3x4 on mobile)
  const displayFiguritas = useMemo(() => {
    const items: Array<
      | { kind: 'coach'; coach: Coach }
      | { kind: 'player'; template: PlayerCardTemplate; count: number }
    > = [{ kind: 'coach', coach }];

    for (const entry of uniqueEntries.slice(0, 17)) {
      items.push({
        kind: 'player',
        template: entry.template,
        count: entry.count,
      });
    }
    return items;
  }, [coach, uniqueEntries]);

  return (
    <div
      aria-hidden="true"
      data-testid="sticker-album-backdrop"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#071509]"
    >
      {/* Rich Dark Stadium Grass Turf & Mowed Pitch Stripes */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse at 50% 48%, rgba(44, 118, 44, 0.46) 0%, rgba(12, 38, 15, 0.86) 62%, rgba(5, 14, 7, 0.98) 100%)',
            'repeating-linear-gradient(108deg, rgba(34, 95, 36, 0.24) 0px, rgba(34, 95, 36, 0.24) 68px, rgba(13, 44, 16, 0.34) 68px, rgba(13, 44, 16, 0.34) 136px)',
            'repeating-radial-gradient(circle at 20% 30%, rgba(110, 175, 75, 0.08) 0, rgba(110, 175, 75, 0.08) 1px, transparent 1px, transparent 5px)',
          ].join(', '),
          backgroundColor: '#0a220d',
        }}
      />

      {/* Organic Fanned & Overlapping Figuritas Spread Across the Grass */}
      <div className="relative h-full w-full flex items-center justify-center px-3 sm:px-8 pt-40 sm:pt-20 pb-44 sm:pb-40 overflow-hidden">
        <div className="w-full max-w-[980px] flex flex-wrap items-center justify-center">
          {displayFiguritas.map((item, idx) => {
            const scatter = SCATTER_CONFIG[idx % SCATTER_CONFIG.length];
            const hideOnMobile = idx >= 12 ? 'hidden sm:block' : '';

            if (item.kind === 'coach') {
              const club = catalog.clubs.find((c) => c.id === item.coach.clubId);
              const palette = getFiguritaPalette(club);
              const imgSrc =
                photos[item.coach.photoId || `coach:${item.coach.id}`] ||
                getClubAssets(item.coach.clubId).defaultCoachPortrait;
              const { first, last } = splitName(item.coach.name);

              return (
                <div
                  key={`dt-${item.coach.id}`}
                  style={{
                    transform: `translate(${scatter.tx}px, ${scatter.ty}px) rotate(${scatter.rotate}deg)`,
                    zIndex: scatter.z + 5,
                  }}
                  className={`${hideOnMobile} relative -mx-3 sm:-mx-3.5 -my-4 sm:-my-5 w-[108px] sm:w-[134px] md:w-[144px] shrink-0`}
                >
                  <div className="bg-[#fdfaf2] p-[5px] sm:p-[6px] rounded-[3px] shadow-[0_14px_30px_rgba(0,0,0,0.85)] ring-2 ring-amber-400/80">
                    <div
                      className="relative overflow-hidden rounded-[2px] border border-black/25"
                      style={{ background: palette.topBg }}
                    >
                      <div className="relative aspect-[4/4.25] w-full overflow-hidden">
                        <img
                          src={imgSrc}
                          alt={item.coach.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[2px] bg-amber-400 text-stone-950 font-display text-[9px] font-black tracking-wider uppercase shadow">
                          DT · {deckName}
                        </span>

                        {club && (
                          <span className="absolute top-1.5 right-1.5 rounded-full bg-white/90 p-0.5 shadow">
                            <ClubCrest club={club} size={14} />
                          </span>
                        )}
                      </div>

                      <div
                        className="px-1.5 py-1.5 border-t-2"
                        style={{
                          backgroundColor: palette.bottomBg,
                          borderColor: palette.stripeColor,
                        }}
                      >
                        <div className="flex items-end justify-between gap-1">
                          <div className="min-w-0">
                            {first && (
                              <div
                                className="text-[8px] font-semibold leading-none truncate opacity-90"
                                style={{ color: palette.nameText }}
                              >
                                {first}
                              </div>
                            )}
                            <div
                              className="font-display text-xs sm:text-sm font-black uppercase leading-none truncate mt-0.5"
                              style={{ color: palette.nameText }}
                            >
                              {last}
                            </div>
                          </div>
                          <span
                            className="text-[8px] font-mono font-bold uppercase shrink-0"
                            style={{ color: palette.accentText }}
                          >
                            {item.coach.powerCost}A
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            const { template, count } = item;
            const club = catalog.clubs.find((c) => c.id === template.clubId);
            const palette = getFiguritaPalette(club);
            const imgSrc =
              photos[template.photoId || `player:${template.id}`] ||
              getClubAssets(template.clubId).defaultPlayerPortrait;
            const { first, last } = splitName(template.name);
            const seasonLabel = template.seasonId.split('-').pop() ?? '';

            return (
              <div
                key={`fig-${template.id}`}
                style={{
                  transform: `translate(${scatter.tx}px, ${scatter.ty}px) rotate(${scatter.rotate}deg)`,
                  zIndex: scatter.z,
                }}
                className={`${hideOnMobile} relative -mx-3 sm:-mx-3.5 -my-4 sm:-my-5 w-[104px] sm:w-[130px] md:w-[140px] shrink-0`}
              >
                {/* Second peeking card edge underneath when card has x2 copies in deck */}
                {count > 1 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#f1ecdf] rounded-[3px] shadow-md translate-x-1.5 -translate-y-1 rotate-3 border border-black/15"
                  />
                )}

                <div className="relative bg-[#fdfaf2] p-[5px] sm:p-[6px] rounded-[3px] shadow-[0_12px_26px_rgba(0,0,0,0.8)]">
                  <div
                    className="relative overflow-hidden rounded-[2px] border border-black/20"
                    style={{ background: palette.topBg }}
                  >
                    <div className="relative aspect-[4/4.25] w-full overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={template.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                        style={{ filter: 'contrast(1.05) saturate(1.04)' }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

                      {/* Top-left sport badge (Aura + Decade) */}
                      <div className="absolute top-1.5 left-1.5 flex flex-col items-start leading-none">
                        <span className="px-1.5 py-0.5 rounded-[2px] bg-black/75 text-amber-300 font-display text-[11px] font-black shadow">
                          {template.aura}
                        </span>
                        {seasonLabel && (
                          <span className="mt-0.5 px-1 rounded-[2px] bg-white/85 text-stone-900 font-mono text-[8px] font-bold">
                            &apos;{seasonLabel.slice(-2)}
                          </span>
                        )}
                      </div>

                      {/* Top-right club crest */}
                      {club && (
                        <span className="absolute top-1.5 right-1.5 rounded-full bg-white/90 p-0.5 shadow">
                          <ClubCrest club={club} size={14} />
                        </span>
                      )}

                      {/* Repeat count stamp (x2) */}
                      {count > 1 && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[2px] bg-amber-400 text-stone-950 font-mono text-[9px] font-black shadow border border-stone-900/40">
                          x{count}
                        </span>
                      )}
                    </div>

                    {/* Club-colored bottom figurita nameplate bar */}
                    <div
                      className="px-1.5 py-1.5 border-t-2"
                      style={{
                        backgroundColor: palette.bottomBg,
                        borderColor: palette.stripeColor,
                      }}
                    >
                      <div className="flex items-end justify-between gap-1">
                        <div className="min-w-0">
                          {first && (
                            <div
                              className="text-[8px] font-semibold leading-none truncate opacity-90"
                              style={{ color: palette.nameText }}
                            >
                              {first}
                            </div>
                          )}
                          <div
                            className="font-display text-xs sm:text-sm font-black uppercase leading-none truncate mt-0.5"
                            style={{ color: palette.nameText }}
                          >
                            {last}
                          </div>
                          <div
                            className="text-[7px] font-bold uppercase tracking-wider truncate mt-0.5"
                            style={{ color: palette.accentText }}
                          >
                            {template.position}
                          </div>
                        </div>

                        <div
                          className="text-right font-mono text-[8px] font-black leading-tight shrink-0 tabular-nums"
                          style={{ color: palette.nameText }}
                        >
                          <div>
                            {template.attack}/{template.defense}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Measured Top & Bottom Dark Scrims so Header & PES Ribbon Stay Crisp */}
      <div className="absolute inset-x-0 top-0 h-44 sm:h-32 bg-gradient-to-b from-[#071108] via-[#071108]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 sm:h-44 bg-gradient-to-t from-[#071108] via-[#071108]/88 to-transparent" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 45%, rgba(4, 9, 5, 0.72) 100%)',
        }}
      />
    </div>
  );
};
