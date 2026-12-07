import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Castle,
  Check,
  CheckCircle2,
  FilterX,
  Gift,
  LayoutGrid,
  ListFilter,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import {
  DECADE_FILTER_OPTIONS,
  DecadeFilterValue,
} from '../engine/cardFilters';
import { buildSeasonLootSummary } from '../engine/deckBuilder';
import { CatalogData, Profile } from '../types/game';
import { getClubTheme, getWagnerTheme } from '../utils/clubTheme';
import { isExternalHttpUrl, resolveCoachPortrait } from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';

interface TowerModeProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  onStartTowerMatch: (rivalSeasonId: string) => void;
  onBack: () => void;
}

type TowerViewMode = 'cards' | 'matrix';

const DECADE_COLUMNS: Array<{ value: Exclude<DecadeFilterValue, 'all'>; label: string }> = [
  { value: 1970, label: '1970–79' },
  { value: 1980, label: '1980–89' },
  { value: 1990, label: '1990–99' },
  { value: 2000, label: '2000–09' },
  { value: 2010, label: '2010–19' },
];

export const TowerMode: React.FC<TowerModeProps> = ({
  catalog,
  profile,
  photos,
  onStartTowerMatch,
  onBack,
}) => {
  const [clubFilter, setClubFilter] = useState<string>('all');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilterValue>('all');
  const [viewMode, setViewMode] = useState<TowerViewMode>('cards');
  const wagnerTheme = getWagnerTheme();

  const displayedSeasons = useMemo(() => {
    return catalog.seasons
      .filter((s) => (clubFilter === 'all' ? true : s.clubId === clubFilter))
      .filter((s) => (decadeFilter === 'all' ? true : s.decadeStart === decadeFilter))
      .sort((a, b) => {
        if (a.clubId !== b.clubId) return a.clubId.localeCompare(b.clubId);
        return a.order - b.order;
      });
  }, [catalog.seasons, clubFilter, decadeFilter]);

  const lootBySeasonId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildSeasonLootSummary>>();
    for (const season of catalog.seasons) {
      map.set(
        season.id,
        buildSeasonLootSummary({
          catalog,
          seasonId: season.id,
          unlockedCardIds: profile.unlockedCardIds,
          unlockedCoachIds: profile.unlockedCoachIds ?? [],
        }),
      );
    }
    return map;
  }, [catalog, profile.unlockedCardIds, profile.unlockedCoachIds]);

  const totalCleared = catalog.seasons.filter((s) =>
    profile.towerClearedSeasonIds.includes(s.id),
  ).length;

  const hasActiveFilters = clubFilter !== 'all' || decadeFilter !== 'all';

  return (
    <div
      className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col"
      style={{ backgroundImage: wagnerTheme.heroGlowBg }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-3.5 sm:py-4 border-b border-amber-500/20 bg-zinc-950/90 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
            <Castle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white uppercase tracking-wide">
              La Torre Histórica · Wagner Cartas
            </h1>
            <p className="text-xs text-zinc-400 tabular-nums">
              Desafíos libres 8×5 con recompensa de cartas · Superadas:{' '}
              <span className="text-amber-400 font-semibold">
                {totalCleared}/{catalog.seasons.length}
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-medium text-zinc-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Hook & View Switcher */}
        <div className="obsidian-panel rounded-2xl border border-amber-500/25 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-300 bg-amber-500/15 border-amber-400/40 shrink-0">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Elegí Club, Década y Conquistá sus Ídolos
              </h2>
              <p className="text-xs text-zinc-300 leading-relaxed mt-0.5">
                ¿Arrancaste con el Combinado Mixto? Ganá en la cancha rival y elegí{' '}
                <strong className="text-amber-300">1 de las 16 cartas</strong> de esa década para armar el plantel de tus sueños.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {catalog.seasons.length > 0 && totalCleared === catalog.seasons.length && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-300 text-xs font-bold">
                <Trophy className="w-4 h-4" />
                ¡Torre Completa!
              </div>
            )}

            <div className="inline-flex items-center p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-bold">
              <button
                type="button"
                data-testid="tower-view-cards"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg transition cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                Tarjetas con Botín
              </button>
              <button
                type="button"
                data-testid="tower-view-matrix"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg transition cursor-pointer ${
                  viewMode === 'matrix'
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Tablero 8×5
              </button>
            </div>
          </div>
        </div>

        {/* Double Quick Filter: Club + Decade */}
        <section
          aria-label="Filtros rápidos de club y década"
          className="rounded-2xl bg-zinc-950/80 border border-white/10 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              1. Filtrar por Club ({displayedSeasons.length} de {catalog.seasons.length} desafíos)
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                data-testid="tower-clear-filters"
                onClick={() => {
                  setClubFilter('all');
                  setDecadeFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-amber-300 text-[11px] font-bold cursor-pointer"
              >
                <FilterX className="w-3.5 h-3.5" />
                Ver los 40 desafíos
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="tower-filter-all"
              onClick={() => setClubFilter('all')}
              className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold border transition cursor-pointer ${
                clubFilter === 'all'
                  ? wagnerTheme.activeTab
                  : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-amber-400/45'
              }`}
            >
              Todos ({catalog.clubs.length})
            </button>
            {catalog.clubs.map((c) => {
              const cTheme = getClubTheme(c.id, c);
              const active = clubFilter === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`tower-filter-${c.id}`}
                  onClick={() => setClubFilter(c.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold border transition cursor-pointer ${
                    active
                      ? cTheme.activeTab
                      : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  <ClubCrest club={c} size={15} />
                  {c.shortName}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
              2. Década:
            </span>
            {DECADE_FILTER_OPTIONS.map((opt) => {
              const active = decadeFilter === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  data-testid={`tower-decade-${opt.value}`}
                  onClick={() => setDecadeFilter(opt.value)}
                  className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:border-sky-400/45'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* VIEW MODE A: 8x5 Matrix Grid */}
        {viewMode === 'matrix' && (
          <section
            data-testid="tower-matrix-grid"
            className="obsidian-panel rounded-2xl border border-amber-500/25 p-3 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
              <span>
                Tocá cualquier casillero de las <strong className="text-amber-300">8×5 = {catalog.seasons.length} épocas</strong> para desafiarla directo y ver qué figuritas te faltan.
              </span>
              <span className="text-[11px] text-zinc-400">
                Deslizá horizontalmente si estás en pantalla chica
              </span>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[780px] space-y-2">
                {/* Matrix Header */}
                <div className="grid grid-cols-6 gap-2 px-1">
                  <div className="sticky left-0 z-10 bg-zinc-950/95 px-2 rounded-lg text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center">
                    Club
                  </div>
                  {DECADE_COLUMNS.map((col) => (
                    <div
                      key={col.value}
                      className={`text-center text-xs font-bold uppercase tracking-wider py-1.5 rounded-lg border ${
                        decadeFilter === col.value
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-zinc-900/80 border-zinc-800 text-amber-300'
                      }`}
                    >
                      {col.label}
                    </div>
                  ))}
                </div>

                {/* Matrix Rows (8 Clubs) */}
                {catalog.clubs.map((club) => {
                  const clubTheme = getClubTheme(club.id, club);
                  const clubSeasons = catalog.seasons.filter((s) => s.clubId === club.id);
                  const clearedClub = clubSeasons.filter((s) =>
                    profile.towerClearedSeasonIds.includes(s.id),
                  ).length;
                  const rowHighlighted = clubFilter === 'all' || clubFilter === club.id;

                  return (
                    <div
                      key={club.id}
                      className={`grid grid-cols-6 gap-2 items-stretch transition-opacity ${
                        rowHighlighted ? 'opacity-100' : 'opacity-40'
                      }`}
                    >
                      <div className="sticky left-0 z-10 rounded-xl bg-zinc-950/95 border border-white/15 p-2 sm:p-2.5 flex items-center gap-2 shadow-[6px_0_12px_rgba(0,0,0,0.65)] md:shadow-none">
                        <ClubCrest club={club} size={24} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {club.shortName}
                          </div>
                          <div className="text-[10px] text-zinc-400 tabular-nums">
                            {clearedClub}/{clubSeasons.length} ganadas
                          </div>
                        </div>
                      </div>

                      {DECADE_COLUMNS.map((col) => {
                        const season = clubSeasons.find(
                          (s) => s.decadeStart === col.value,
                        );
                        if (!season) {
                          return (
                            <div
                              key={`${club.id}-${col.value}`}
                              className="rounded-xl bg-zinc-950/40 border border-zinc-900 p-2 flex items-center justify-center text-[10px] text-zinc-600"
                            >
                              —
                            </div>
                          );
                        }
                        const coach = catalog.coaches.find((c) => c.id === season.coachId);
                        const loot = lootBySeasonId.get(season.id);
                        const isCleared = profile.towerClearedSeasonIds.includes(season.id);
                        const matchesFilter =
                          (clubFilter === 'all' || clubFilter === season.clubId) &&
                          (decadeFilter === 'all' || decadeFilter === season.decadeStart);

                        return (
                          <button
                            key={season.id}
                            type="button"
                            data-testid={`tower-matrix-cell-${season.id}`}
                            onClick={() => onStartTowerMatch(season.id)}
                            className={`rounded-xl p-2.5 border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                              matchesFilter
                                ? isCleared
                                  ? 'bg-emerald-950/30 border-emerald-500/45 hover:border-emerald-400'
                                  : `bg-zinc-950/95 border-zinc-800 hover:border-amber-400`
                                : 'bg-zinc-950/50 border-zinc-900 opacity-50 hover:opacity-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-display text-sm font-bold ${clubTheme.accentText}`}>
                                {season.label}
                              </span>
                              {isCleared ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Swords className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                              )}
                            </div>

                            <div className="text-[11px] font-semibold text-zinc-200 truncate">
                              DT {coach?.name.split(' ').slice(-1)[0] ?? ''}
                            </div>

                            {loot && (
                              <div className="flex items-center justify-between gap-1 text-[10px] tabular-nums">
                                <span
                                  className={
                                    loot.missingPlayersCount === 0
                                      ? 'text-emerald-300 font-bold'
                                      : 'text-amber-300 font-bold'
                                  }
                                >
                                  {loot.missingPlayersCount === 0
                                    ? '15/15'
                                    : `Faltan ${loot.missingPlayersCount}`}
                                </span>
                                {!loot.coachOwned && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold">
                                    +DT
                                  </span>
                                )}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* VIEW MODE B: Detailed Season Cards with Pre-Match Botin */}
        {viewMode === 'cards' && (
          <div className="space-y-4">
            {displayedSeasons.map((season, index) => {
              const club = catalog.clubs.find((c) => c.id === season.clubId) ?? catalog.clubs[0];
              const theme = getClubTheme(club.id, club);
              const clubAssets = getClubAssets(club.id);
              const coach = catalog.coaches.find((c) => c.id === season.coachId);
              const coachPhoto = coach
                ? resolveCoachPortrait(
                    photos,
                    coach.id,
                    coach.photoId,
                    clubAssets.defaultCoachPortrait,
                  )
                : clubAssets.defaultCoachPortrait;
              const isCleared = profile.towerClearedSeasonIds.includes(season.id);
              const loot = lootBySeasonId.get(season.id);

              return (
                <div
                  key={season.id}
                  data-testid={`tower-season-${season.id}`}
                  className="obsidian-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 sm:gap-5 transition-all hover:border-amber-400/45"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4 flex-1 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={coachPhoto}
                        alt={coach?.name ?? ''}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy={isExternalHttpUrl(coachPhoto) ? 'no-referrer' : undefined}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border-2 border-amber-400/40"
                      />
                      <span
                        className={`absolute -top-2 -left-2 w-7 h-7 rounded-full font-display font-bold text-sm flex items-center justify-center tabular-nums ${theme.activeTab}`}
                      >
                        {season.order || index + 1}
                      </span>
                    </div>

                    <div className="space-y-2 flex-1 min-w-0">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ClubCrest club={club} size={20} />
                          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                            {club.shortName}
                          </span>
                          <span className="font-display text-xl sm:text-2xl font-bold text-amber-400">
                            {season.label}
                          </span>
                          <span className="text-sm font-bold text-white">
                            DT: {coach?.name}
                          </span>
                          {isCleared && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                              <CheckCircle2 className="w-4 h-4" />
                              Superada
                            </span>
                          )}
                        </div>
                        <p className={`text-xs ${theme.accentText} font-semibold mt-0.5`}>
                          {season.tagline} · Estadio: {club.stadiumName}
                        </p>
                      </div>

                      {/* Pre-Match Botín Preview */}
                      {loot && (
                        <div
                          data-testid={`tower-loot-${season.id}`}
                          className="rounded-xl bg-zinc-950/90 border border-amber-400/25 px-3 py-2.5 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                              <Gift className="w-3.5 h-3.5 shrink-0" />
                              Botín: elegís 1 de las {loot.totalRewards} cartas
                            </span>

                            <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                              <span
                                className={`px-2 py-0.5 rounded font-bold border ${
                                  loot.missingPlayersCount === 0
                                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                    : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                                }`}
                              >
                                {loot.missingPlayersCount === 0
                                  ? `Tenés ${loot.ownedPlayersCount}/${loot.totalPlayers}`
                                  : `Te faltan ${loot.missingPlayersCount}/${loot.totalPlayers} figuritas`}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold border ${
                                  loot.coachOwned
                                    ? 'bg-zinc-900 border-zinc-700 text-zinc-400'
                                    : 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                                }`}
                              >
                                {loot.coachOwned ? 'DT obtenido' : 'DT Nuevo'}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {loot.topStars.map(({ player, owned }) => (
                              <span
                                key={player.id}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] border ${
                                  owned
                                    ? 'bg-zinc-900/90 border-zinc-800 text-zinc-400'
                                    : 'bg-amber-950/60 border-amber-400/35 text-amber-100 font-semibold'
                                }`}
                              >
                                {owned ? (
                                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                ) : (
                                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                                )}
                                <span>{player.name}</span>
                                <span className="text-[10px] opacity-75 font-mono">
                                  A{player.aura}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="w-full lg:w-auto flex justify-end shrink-0">
                    <button
                      type="button"
                      data-testid={`tower-play-${season.id}`}
                      onClick={() => onStartTowerMatch(season.id)}
                      className={`w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap shadow-lg ${theme.primaryBtn}`}
                    >
                      <Swords className="w-4 h-4" />
                      {isCleared ? 'Volver a Desafiar' : 'Desafiar Década'}
                    </button>
                  </div>
                </div>
              );
            })}

            {displayedSeasons.length === 0 && (
              <div className="obsidian-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
                No hay temporadas con ese filtro combinado. Probá limpiando el filtro arriba.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
