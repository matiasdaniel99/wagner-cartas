import React, { useState } from 'react';
import { BookOpen, Check, Sparkles, Trophy, UserCheck } from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { getSeasonRewardPool } from '../engine/deckBuilder';
import { CatalogData, Coach, PlayerCardTemplate } from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import {
  isExternalHttpUrl,
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { CardBiographyModal, InspectedBioTarget } from './CardBiographyModal';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';

export type ClaimedRewardSelection =
  | { kind: 'player'; card: PlayerCardTemplate }
  | { kind: 'coach'; coach: Coach };

interface RewardPickerModalProps {
  catalog: CatalogData;
  rivalSeasonId: string;
  unlockedCardIds: string[];
  unlockedCoachIds: string[];
  photos: Record<string, string>;
  isStoryMode?: boolean;
  onClaimReward: (selection: ClaimedRewardSelection) => Promise<void> | void;
  onClose: () => void;
}

export const RewardPickerModal: React.FC<RewardPickerModalProps> = ({
  catalog,
  rivalSeasonId,
  unlockedCardIds,
  unlockedCoachIds,
  photos,
  isStoryMode = false,
  onClaimReward,
  onClose,
}) => {
  const { season, club, coach, players } = getSeasonRewardPool(
    catalog,
    rivalSeasonId,
  );
  const clubTheme = getClubTheme(club?.id, club ?? undefined);
  const clubAssets = getClubAssets(club?.id);

  const [selected, setSelected] = useState<ClaimedRewardSelection | null>(
    players[0] ? { kind: 'player', card: players[0] } : null,
  );
  const [inspectedTarget, setInspectedTarget] =
    useState<InspectedBioTarget | null>(null);
  const [claiming, setClaiming] = useState(false);

  const unlockedCardsSet = new Set(unlockedCardIds);
  const unlockedCoachesSet = new Set(unlockedCoachIds);

  const handleConfirm = async () => {
    if (!selected || claiming) return;
    setClaiming(true);
    try {
      await onClaimReward(selected);
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Elegir carta recompensa de la victoria"
      data-testid="reward-picker-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="obsidian-panel max-w-6xl w-full rounded-2xl border-2 border-amber-400/65 p-3.5 sm:p-6 space-y-4 sm:space-y-5 my-auto shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-white/10 pb-3.5 sm:pb-4">
          <div className="flex items-center gap-3 min-w-0">
            {club && <ClubCrest club={club} size={40} />}
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-300">
                <Trophy className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isStoryMode
                    ? '¡Victoria! Regalo del Abuelo Horacio (1 de 16)'
                    : '¡Victoria! Recompensa del Plantel Rival (1 de 16)'}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-white uppercase leading-tight">
                Elegí 1 Carta para tu Mazo · {club?.shortName} {season?.label}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={!selected || claiming}
            data-testid="confirm-claim-reward-btn"
            onClick={handleConfirm}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-stone-950 font-display text-base font-black uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {claiming ? 'Desbloqueando...' : 'Desbloquear Elegida'}
          </button>
        </div>

        {/* Grid of 15 Players + 1 Coach (16 items) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3 max-h-[60dvh] sm:max-h-[62vh] overflow-y-auto pr-0.5 sm:pr-1 py-1 justify-items-center">
          {coach && (
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                data-testid="reward-option-coach"
                onClick={() => setSelected({ kind: 'coach', coach })}
                className={`relative w-[146px] h-[216px] sm:w-[162px] sm:h-[238px] rounded-2xl border-2 p-2 flex flex-col justify-between text-left bg-gradient-to-b from-zinc-900 via-zinc-950 to-black cursor-pointer transition-all ${
                  selected?.kind === 'coach' && selected.coach.id === coach.id
                    ? 'border-amber-300 ring-3 ring-amber-400 -translate-y-1 shadow-[0_0_24px_rgba(250,204,21,0.65)]'
                    : 'border-amber-500/45 hover:border-amber-300'
                }`}
              >
                <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/15">
                  <img
                    src={resolveCoachPortrait(
                      photos,
                      coach.id,
                      coach.photoId,
                      clubAssets.defaultCoachPortrait,
                    )}
                    alt={coach.name}
                    decoding="async"
                    referrerPolicy={
                      isExternalHttpUrl(
                        resolveCoachPortrait(
                          photos,
                          coach.id,
                          coach.photoId,
                          clubAssets.defaultCoachPortrait,
                        ),
                      )
                        ? 'no-referrer'
                        : undefined
                    }
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-sky-600 text-white text-[10px] font-bold">
                    DT · 1A c/u
                  </span>
                  <span
                    className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                      unlockedCoachesSet.has(coach.id)
                        ? 'bg-zinc-900/90 text-zinc-300 border border-zinc-600'
                        : 'bg-emerald-500 text-stone-950'
                    }`}
                  >
                    {unlockedCoachesSet.has(coach.id) ? 'Ya lo tenés' : '¡Nuevo DT!'}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-1.5 text-center">
                    <div className="font-display text-sm font-bold text-white truncate">
                      {coach.name}
                    </div>
                    <div className={`text-[9px] font-semibold truncate ${clubTheme.accentText}`}>
                      {coach.nickname}
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 px-1.5 py-1 rounded bg-zinc-900/90 border border-white/10 text-[9px] text-zinc-200 line-clamp-2 text-center">
                  1A: +1 Armadura · 1A: Ataque 1 a carta o DT rival
                </div>
              </button>
              <button
                type="button"
                data-testid="reward-bio-coach"
                onClick={() => setInspectedTarget({ kind: 'coach', coach })}
                className="w-[146px] sm:w-[162px] py-1 px-2 rounded-lg bg-[#231910] hover:bg-[#332417] border border-amber-400/35 text-[11px] font-semibold text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookOpen className="w-3 h-3" />
                Ver Historia
              </button>
            </div>
          )}

          {players.map((card, idx) => {
            const isOwned = unlockedCardsSet.has(card.id);
            const isSelected =
              selected?.kind === 'player' && selected.card.id === card.id;
            const photoUrl = resolvePlayerPortrait(
              photos,
              card.id,
              card.photoId,
              clubAssets.defaultPlayerPortrait,
            );

            return (
              <div
                key={card.id}
                className="flex flex-col items-center gap-1.5"
              >
                <div
                  data-testid={`reward-option-player-${idx}`}
                  className="relative max-sm:[&_button]:!w-[146px] max-sm:[&_button]:!h-[216px]"
                >
                  <FootballCard
                    size="md"
                    name={card.name}
                    position={card.position}
                    aura={card.aura}
                    attack={card.attack}
                    defense={card.defense}
                    effect={card.effect}
                    effectDescription={card.effectDescription}
                    rarity={card.rarity}
                    photoUrl={photoUrl}
                    fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                      card.id,
                      clubAssets.defaultPlayerPortrait,
                    )}
                    club={club ?? undefined}
                    selected={isSelected}
                    showDescription
                    onClick={() => setSelected({ kind: 'player', card })}
                  />
                  <span
                    className={`pointer-events-none absolute top-2 left-8 sm:left-10 z-30 px-1.5 py-0.5 rounded text-[9px] font-black uppercase shadow ${
                      isOwned
                        ? 'bg-zinc-900/90 text-zinc-300 border border-zinc-600'
                        : 'bg-emerald-500 text-stone-950'
                    }`}
                  >
                    {isOwned ? 'En colección' : '¡Nueva!'}
                  </span>
                </div>
                <button
                  type="button"
                  data-testid={`reward-bio-player-${idx}`}
                  onClick={() => setInspectedTarget({ kind: 'player', card })}
                  className="w-[146px] sm:w-[162px] py-1 px-2 rounded-lg bg-[#231910] hover:bg-[#332417] border border-amber-400/35 text-[11px] font-semibold text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3 h-3" />
                  Ver Historia
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-amber-400" />
              <span>
                Elegida:{' '}
                <strong className="text-white">
                  {selected?.kind === 'coach'
                    ? `DT ${selected.coach.name}`
                    : selected?.card.name ?? 'Ninguna'}
                </strong>
              </span>
            </div>
            {selected && (
              <button
                type="button"
                onClick={() =>
                  setInspectedTarget(
                    selected.kind === 'coach'
                      ? { kind: 'coach', coach: selected.coach }
                      : { kind: 'player', card: selected.card },
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 font-semibold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Leer Historia de Elegida
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
            >
              Más tarde
            </button>
            <button
              type="button"
              disabled={!selected || claiming}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              Confirmar Recompensa
            </button>
          </div>
        </div>
      </div>

      {inspectedTarget && (
        <CardBiographyModal
          target={inspectedTarget}
          catalog={catalog}
          photos={photos}
          isOwned={
            inspectedTarget.kind === 'coach'
              ? unlockedCoachesSet.has(inspectedTarget.coach.id)
              : unlockedCardsSet.has(inspectedTarget.card.id)
          }
          onClose={() => setInspectedTarget(null)}
        />
      )}
    </div>
  );
};
