import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Swords,
} from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { buildSeasonLootSummary, resolveActiveDeck } from '../engine/deckBuilder';
import {
  cycleSelectorIndex,
  getPesPositionTag,
  PesPositionLine,
  splitRosterColumns,
} from '../engine/towerSelector';
import { CatalogData, PlayerCardTemplate, Profile } from '../types/game';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { StickerAlbumBackdrop } from './StickerAlbumBackdrop';

interface TowerModeProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  soundEnabled?: boolean;
  onStartTowerMatch: (rivalSeasonId: string) => void;
  onBack: () => void;
}

const POSITION_COLOR_CLASS: Record<PesPositionLine, string> = {
  gk: 'text-amber-300',
  def: 'text-sky-400',
  mid: 'text-emerald-400',
  fwd: 'text-rose-400',
};

export const TowerMode: React.FC<TowerModeProps> = ({
  catalog,
  profile,
  photos,
  soundEnabled = true,
  onStartTowerMatch,
  onBack,
}) => {
  const initialSelection = useMemo(() => {
    const firstUncleared = catalog.seasons.find(
      (s) => !profile.towerClearedSeasonIds.includes(s.id),
    );
    const targetSeason = firstUncleared ?? catalog.seasons[0];
    const clubIdx = Math.max(
      0,
      catalog.clubs.findIndex((c) => c.id === targetSeason?.clubId),
    );
    return {
      clubIndex: clubIdx,
      decadeStart: targetSeason?.decadeStart ?? 1970,
    };
  }, [catalog.clubs, catalog.seasons, profile.towerClearedSeasonIds]);

  const [selectedClubIdx, setSelectedClubIdx] = useState<number>(
    initialSelection.clubIndex,
  );
  const [selectedDecadeStart, setSelectedDecadeStart] = useState<number>(
    initialSelection.decadeStart,
  );

  const selectedClub = catalog.clubs[selectedClubIdx] ?? catalog.clubs[0];

  const clubSeasons = useMemo(() => {
    return catalog.seasons
      .filter((s) => s.clubId === selectedClub.id)
      .sort((a, b) => a.decadeStart - b.decadeStart);
  }, [catalog.seasons, selectedClub.id]);

  const selectedTeamIdx = useMemo(() => {
    const idx = clubSeasons.findIndex(
      (s) => s.decadeStart === selectedDecadeStart,
    );
    return idx >= 0 ? idx : 0;
  }, [clubSeasons, selectedDecadeStart]);

  const selectedSeason = clubSeasons[selectedTeamIdx] ?? clubSeasons[0];

  // Backdrop deck strictly for rendering the same main menu tabletop figuritas background
  const backdropDeck = useMemo(
    () => resolveActiveDeck(profile, catalog),
    [catalog, profile],
  );

  const unlockedCardSet = useMemo(
    () => new Set(profile.unlockedCardIds),
    [profile.unlockedCardIds],
  );

  const unlockedCoachSet = useMemo(
    () => new Set(profile.unlockedCoachIds ?? []),
    [profile.unlockedCoachIds],
  );

  const rivalData = useMemo(() => {
    if (!selectedSeason) return null;
    const players = catalog.players.filter(
      (p) => p.seasonId === selectedSeason.id,
    );
    const [leftCol, rightCol] = splitRosterColumns(players);
    const coach = catalog.coaches.find((c) => c.id === selectedSeason.coachId);
    const loot = buildSeasonLootSummary({
      catalog,
      seasonId: selectedSeason.id,
      unlockedCardIds: profile.unlockedCardIds,
      unlockedCoachIds: profile.unlockedCoachIds ?? [],
    });
    return {
      season: selectedSeason,
      coach,
      coachOwned: coach ? unlockedCoachSet.has(coach.id) : false,
      players,
      leftCol,
      rightCol,
      loot,
      isCleared: profile.towerClearedSeasonIds.includes(selectedSeason.id),
    };
  }, [
    catalog,
    profile.towerClearedSeasonIds,
    profile.unlockedCardIds,
    profile.unlockedCoachIds,
    selectedSeason,
    unlockedCoachSet,
  ]);

  const totalCleared = catalog.seasons.filter((s) =>
    profile.towerClearedSeasonIds.includes(s.id),
  ).length;

  const handleStepClub = (delta: number) => {
    soundFx.menuConfirm(soundEnabled);
    setSelectedClubIdx((prev) =>
      cycleSelectorIndex(prev, delta, catalog.clubs.length),
    );
  };

  const handleStepDecade = (delta: number) => {
    if (clubSeasons.length === 0) return;
    soundFx.menuConfirm(soundEnabled);
    const nextIdx = cycleSelectorIndex(
      selectedTeamIdx,
      delta,
      clubSeasons.length,
    );
    const nextSeason = clubSeasons[nextIdx];
    if (nextSeason) {
      setSelectedDecadeStart(nextSeason.decadeStart);
    }
  };

  const handleSelectDecade = (decadeStart: number) => {
    soundFx.menuConfirm(soundEnabled);
    setSelectedDecadeStart(decadeStart);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepDecade(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepDecade(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleStepClub(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleStepClub(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderRosterRow = (player: PlayerCardTemplate) => {
    const tag = getPesPositionTag(player.position);
    const owned = unlockedCardSet.has(player.id);
    return (
      <div
        key={player.id}
        data-testid={`tower-player-row-${player.id}`}
        className="flex items-center justify-between gap-2 py-1 border-b border-white/[0.06]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-8 font-mono text-xs font-extrabold uppercase tracking-tight shrink-0 ${POSITION_COLOR_CLASS[tag.line]}`}
          >
            {tag.code}
          </span>
          <span className="text-[13px] font-semibold uppercase tracking-normal text-white truncate">
            {player.name}
          </span>
        </div>

        <span className="w-4 shrink-0 flex items-center justify-end">
          {owned && (
            <Check
              className="w-4 h-4 text-emerald-400"
              aria-label="En tu álbum"
            />
          )}
        </span>
      </div>
    );
  };

  return (
    <div
      data-testid="tower-pes-screen"
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col bg-[#130d08] text-[#f5efe6] select-none"
    >
      {/* Main Menu Oak Table + Collectible Figuritas Backdrop */}
      <img
        src={GAME_ASSETS.menuOakTable}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="opacity-35 md:opacity-75 transition-opacity">
        <StickerAlbumBackdrop
          catalog={catalog}
          coach={backdropDeck.coach}
          cardTemplateIds={backdropDeck.cardTemplateIds}
          deckName={backdropDeck.deck?.name ?? 'Plantel Titular'}
          photos={photos}
        />
      </div>
      {/* Warm Vignette + Subtle Darkening Scrim for Crisp White Text Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(16, 11, 7, 0.58) 0%, rgba(12, 8, 5, 0.88) 100%)',
        }}
      />

      {/* Minimal Header */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-4 sm:px-8 lg:px-12 py-3.5 border-b border-[#c59b45]/25 bg-[#140e09]/85 backdrop-blur-sm">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white uppercase tracking-wide whitespace-nowrap">
            Torre Histórica
          </h1>
          <span className="hidden sm:inline text-xs text-zinc-300 tabular-nums whitespace-nowrap">
            Elegí tu rival · {totalCleared}/{catalog.seasons.length} superadas
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.menuConfirm(soundEnabled);
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#1d1712] hover:bg-[#2a2119] border border-white/15 text-sm font-semibold text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
      </header>

      {/* Main Console-Style Rival Selector (Left Box + 5 Decade Tiles | Right 2-Column Roster) */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 flex items-center">
        {rivalData && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
            {/* LEFT: Classic Box (Club Header + Big Crest) + 5 Decade Squares + Dots + Confirmar */}
            <section
              aria-label="Selector de club y década rival"
              className="space-y-4"
            >
              {/* Main Dark Showcase Frame */}
              <div className="rounded-md bg-[#16171b]/95 border border-white/20 shadow-[0_24px_50px_rgba(0,0,0,0.85)] overflow-hidden">
                {/* Top Club Bar ("Liga") */}
                <div className="flex items-center justify-between gap-1 bg-[#0e0f13] border-b border-white/15 px-1.5 py-1.5">
                  <button
                    type="button"
                    data-testid="tower-league-prev"
                    aria-label="Club anterior"
                    onClick={() => handleStepClub(-1)}
                    className="w-10 h-10 rounded bg-[#1d2027] hover:bg-[#2b303a] text-zinc-100 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex items-center justify-center gap-2 min-w-0 px-2">
                    <ClubCrest club={selectedClub} size={20} />
                    <span
                      data-testid="tower-selected-league-name"
                      className="text-sm font-bold text-white truncate"
                    >
                      {selectedClub.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="tower-league-next"
                    aria-label="Club siguiente"
                    onClick={() => handleStepClub(1)}
                    className="w-10 h-10 rounded bg-[#1d2027] hover:bg-[#2b303a] text-zinc-100 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Big Centered Crest & Selected Decade */}
                <div className="px-6 py-7 flex flex-col items-center text-center gap-3">
                  <ClubCrest club={selectedClub} size={104} />

                  <div className="space-y-1 max-w-full">
                    <div
                      data-testid="tower-selected-team-label"
                      className="font-display text-xl sm:text-2xl font-bold text-white uppercase tracking-wide leading-tight text-balance"
                    >
                      {selectedClub.shortName} ·{' '}
                      {rivalData.season.shortTabLabel ?? rivalData.season.label}
                    </div>
                    <p className="text-xs text-zinc-300 leading-snug text-balance">
                      {rivalData.season.shortTabLabel
                        ? `${rivalData.season.decadeStart}–${rivalData.season.decadeEnd} · ${rivalData.season.tagline}`
                        : rivalData.season.tagline}
                    </p>
                  </div>

                  <div className="text-[11px] text-zinc-400">
                    <span>{selectedClub.stadiumName}</span>
                    {rivalData.isCleared && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-emerald-400 font-semibold">
                          Superada
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Decade / Squad Squares (5 for classic clubs, 2 for Histórico 1/2 clubs) */}
              <div className="space-y-2.5">
                <div
                  role="group"
                  aria-label="Planteles del club"
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(1, Math.min(5, clubSeasons.length))}, minmax(0, 1fr))`,
                  }}
                >
                  {clubSeasons.map((season) => {
                    const active = season.id === rivalData.season.id;
                    const cleared = profile.towerClearedSeasonIds.includes(
                      season.id,
                    );
                    const tabLabel =
                      season.shortTabLabel ?? `${season.decadeStart}s`;
                    return (
                      <button
                        key={season.id}
                        type="button"
                        data-testid={`tower-decade-${season.decadeStart}`}
                        aria-pressed={active}
                        onClick={() => handleSelectDecade(season.decadeStart)}
                        className={`relative rounded-md py-2.5 px-1 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-[#252830] border-2 border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                            : 'bg-[#15171c]/90 border border-white/15 hover:border-white/45'
                        }`}
                      >
                        {cleared && (
                          <Check
                            className="absolute top-1 right-1 w-3 h-3 text-emerald-400"
                            aria-label="Plantel superado"
                          />
                        )}
                        <ClubCrest club={selectedClub} size={28} />
                        <span
                          className={`text-[11px] font-bold tabular-nums leading-none truncate max-w-full ${
                            active ? 'text-white' : 'text-zinc-300'
                          }`}
                        >
                          {tabLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 5 Indicator Dots */}
                <div
                  className="flex items-center justify-center gap-2 py-0.5"
                  aria-hidden="true"
                >
                  {clubSeasons.map((season) => {
                    const active = season.id === rivalData.season.id;
                    return (
                      <span
                        key={season.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-white' : 'bg-white/25'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Primary Confirm / Kick-off CTA */}
              <button
                type="button"
                data-testid={`tower-play-${rivalData.season.id}`}
                onClick={() => {
                  soundFx.menuConfirm(soundEnabled);
                  onStartTowerMatch(rivalData.season.id);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-display text-lg font-bold uppercase tracking-wider shadow-[0_10px_28px_rgba(0,0,0,0.65)] transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <Swords className="w-5 h-5 shrink-0" />
                Jugar Partido
              </button>
            </section>

            {/* RIGHT: Classic 2-Column Rival Squad Roster with Discreet Owned Checkmarks */}
            <section
              aria-label="Plantel rival"
              data-testid="tower-roster-grid"
              className="rounded-lg bg-[#0d0a08]/82 backdrop-blur-[3px] border border-white/12 p-5 sm:p-6 shadow-[0_24px_50px_rgba(0,0,0,0.75)] space-y-4"
            >
              {/* Rival DT & Collection Progress Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                <div className="flex items-center gap-2 min-w-0 text-sm">
                  <span className="font-mono text-xs font-extrabold uppercase text-amber-300">
                    DT
                  </span>
                  <span className="font-bold uppercase tracking-wide text-white truncate">
                    {rivalData.coach?.name ?? 'Director Técnico'}
                  </span>
                  {rivalData.coachOwned && (
                    <Check
                      className="w-4 h-4 text-emerald-400 shrink-0"
                      aria-label="DT en tu álbum"
                    />
                  )}
                </div>

                <div className="text-xs text-zinc-300 tabular-nums">
                  {rivalData.loot.ownedPlayersCount}/{rivalData.loot.totalPlayers}{' '}
                  figuritas en tu álbum
                </div>
              </div>

              {/* Two Clean Vertical Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-0">
                <div>{rivalData.leftCol.map(renderRosterRow)}</div>
                <div>{rivalData.rightCol.map(renderRosterRow)}</div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
