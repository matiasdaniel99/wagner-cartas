import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  FilterX,
  History,
  Layers,
  Lock,
  Quote,
  Search,
  Shirt,
  Sparkles,
  Star,
  Trophy,
  Wand2,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import {
  getAllPlayableCards,
  getAllPlayableCoaches,
  KIOSCO_SPECIAL_CLUBS,
  resolveCardClub,
  resolveClubWithSpecial,
} from '../data/kioscoCatalog';
import { EFFECT_CATALOG, RARITY_LABELS } from '../data/newellsCatalog';
import {
  AURA_FILTER_OPTIONS,
  AuraFilterValue,
  buildCatalogSeasonOptions,
  countActivePlayerFilters,
  DECADE_FILTER_OPTIONS,
  DecadeFilterValue,
  DEFAULT_PLAYER_FILTERS,
  filterCoaches,
  filterPlayers,
  OwnershipFilter,
  POSITION_LINE_FILTER_OPTIONS,
} from '../engine/cardFilters';
import { DraftLine } from '../engine/matchEngine';
import {
  CatalogData,
  Coach,
  EffectCode,
  PlayerCardTemplate,
  Profile,
  Rarity,
} from '../types/game';
import { getClubTheme, getWagnerTheme } from '../utils/clubTheme';
import {
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface CollectionScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  initialTab?: 'players' | 'coaches';
  onOpenDecks?: () => void;
  onBack: () => void;
}

type ShowcaseCategory = 'all' | 'players' | 'coaches';

export const CollectionScreen: React.FC<CollectionScreenProps> = ({
  catalog,
  profile,
  photos,
  initialTab = 'players',
  onOpenDecks,
  onBack,
}) => {
  const [category, setCategory] = useState<ShowcaseCategory>(
    initialTab === 'coaches' ? 'coaches' : 'players',
  );
  const [mobileView, setMobileView] = useState<'catalog' | 'inspector'>('catalog');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [clubFilter, setClubFilter] = useState<string>('all');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilterValue>('all');
  const [seasonFilter, setSeasonFilter] = useState<string>('all');
  const [positionFilter, setPositionFilter] = useState<'all' | DraftLine>('all');
  const [auraFilter, setAuraFilter] = useState<AuraFilterValue>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');
  const [effectFilter, setEffectFilter] = useState<'all' | EffectCode>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [holoEnabled, setHoloEnabled] = useState<boolean>(true);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; active: boolean }>({
    rx: 0,
    ry: 0,
    active: false,
  });

  const wagnerTheme = getWagnerTheme();

  const availableSeasons = useMemo(
    () => buildCatalogSeasonOptions(catalog, clubFilter, decadeFilter),
    [catalog, clubFilter, decadeFilter],
  );

  const unlockedCoachSet = useMemo(
    () => new Set(profile.unlockedCoachIds ?? []),
    [profile.unlockedCoachIds],
  );

  const allPlayablePlayers = useMemo(
    () => getAllPlayableCards(catalog),
    [catalog],
  );

  const allPlayableCoaches = useMemo(
    () => getAllPlayableCoaches(catalog),
    [catalog],
  );

  const filterClubOptions = useMemo(
    () =>
      (catalog.kioscoCards?.length ?? 0) > 0
        ? [...catalog.clubs, ...KIOSCO_SPECIAL_CLUBS]
        : catalog.clubs,
    [catalog.clubs, catalog.kioscoCards],
  );

  const ownedCount = allPlayablePlayers.filter((p) =>
    profile.unlockedCardIds.includes(p.id),
  ).length;

  const filterCriteria = useMemo(
    () => ({
      searchQuery,
      clubId: clubFilter,
      decade: decadeFilter,
      seasonId: seasonFilter,
      positionLine: positionFilter,
      aura: auraFilter,
      rarity: rarityFilter,
      effect: effectFilter,
      ownership: ownershipFilter,
    }),
    [
      auraFilter,
      clubFilter,
      decadeFilter,
      effectFilter,
      ownershipFilter,
      positionFilter,
      rarityFilter,
      searchQuery,
      seasonFilter,
    ],
  );

  const activeFiltersCount = countActivePlayerFilters(filterCriteria);

  const resetAllFilters = () => {
    setClubFilter(DEFAULT_PLAYER_FILTERS.clubId);
    setDecadeFilter(DEFAULT_PLAYER_FILTERS.decade);
    setSeasonFilter(DEFAULT_PLAYER_FILTERS.seasonId);
    setPositionFilter(DEFAULT_PLAYER_FILTERS.positionLine);
    setAuraFilter(DEFAULT_PLAYER_FILTERS.aura);
    setRarityFilter(DEFAULT_PLAYER_FILTERS.rarity);
    setEffectFilter(DEFAULT_PLAYER_FILTERS.effect);
    setOwnershipFilter(DEFAULT_PLAYER_FILTERS.ownership);
    setSearchQuery('');
  };

  const filteredPlayers = useMemo(() => {
    if (category === 'coaches') return [];
    return filterPlayers({
      players: allPlayablePlayers,
      seasons: catalog.seasons,
      clubs: catalog.clubs,
      unlockedCardIds: profile.unlockedCardIds,
      criteria: filterCriteria,
    });
  }, [allPlayablePlayers, category, catalog.seasons, filterCriteria, profile.unlockedCardIds]);

  const filteredCoaches = useMemo(() => {
    if (category === 'players') return [];
    return filterCoaches({
      coaches: allPlayableCoaches,
      seasons: catalog.seasons,
      unlockedCoachIds: unlockedCoachSet,
      criteria: filterCriteria,
    });
  }, [allPlayableCoaches, category, catalog.seasons, filterCriteria, unlockedCoachSet]);

  const showingCoach =
    category === 'coaches' ||
    (category === 'all' && filteredPlayers.length === 0 && filteredCoaches.length > 0) ||
    (selectedCoachId !== null && category === 'all');

  const inspectedPlayer: PlayerCardTemplate | null =
    filteredPlayers.find((p) => p.id === selectedPlayerId) ??
    filteredPlayers[0] ??
    allPlayablePlayers[0] ??
    null;

  const inspectedCoach: Coach | null =
    filteredCoaches.find((c) => c.id === selectedCoachId) ??
    filteredCoaches[0] ??
    allPlayableCoaches[0] ??
    null;

  const getPlayerPhoto = (player: PlayerCardTemplate) =>
    resolvePlayerPortrait(
      photos,
      player.id,
      player.photoId,
      getClubAssets(player.clubId).defaultPlayerPortrait,
    );

  const getCoachPhoto = (coach: Coach) =>
    resolveCoachPortrait(
      photos,
      coach.id,
      coach.photoId,
      getClubAssets(coach.clubId).defaultCoachPortrait,
    );

  const handleSelectPlayer = (p: PlayerCardTemplate) => {
    setSelectedCoachId(null);
    setSelectedPlayerId(p.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileView('inspector');
    }
  };

  const handleSelectCoach = (c: Coach) => {
    setSelectedPlayerId(null);
    setSelectedCoachId(c.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileView('inspector');
    }
  };

  const handleMouseMoveCard = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y - rect.height / 2) / (rect.height / 2)) * -12;
    const ry = ((x - rect.width / 2) / (rect.width / 2)) * 12;
    setTilt({ rx, ry, active: true });
  };

  const totalDisplayed = filteredPlayers.length + filteredCoaches.length;

  const inspectedPlayerClub = inspectedPlayer
    ? resolveCardClub(catalog, inspectedPlayer) ?? catalog.clubs[0]
    : catalog.clubs[0];
  const inspectedPlayerSeason = inspectedPlayer
    ? catalog.seasons.find((s) => s.id === inspectedPlayer.seasonId)
    : undefined;
  const inspectedCoachClub = inspectedCoach
    ? resolveClubWithSpecial(catalog, inspectedCoach.clubId) ?? catalog.clubs[0]
    : catalog.clubs[0];
  const inspectedCoachSeason = inspectedCoach
    ? catalog.seasons.find((s) => s.id === inspectedCoach.seasonId)
    : undefined;
  const inspectedCoachTheme = getClubTheme(inspectedCoachClub.id, inspectedCoachClub);

  return (
    <div
      className="min-h-screen text-[#e2e8f0] flex flex-col bg-[#09090b]"
      style={{
        background: `${wagnerTheme.heroGlowBg}, linear-gradient(to bottom, #07080b, #0c0d12, #09090b)`,
      }}
    >
      {/* Top Showcase Header */}
      <header className="border-b border-amber-500/20 bg-zinc-950/95 md:bg-zinc-950/90 md:backdrop-blur-md sticky top-0 z-30 px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <WagnerBrandLogo
            compact
            subtitle={`Álbum · ${profile.name} (${ownedCount}/${allPlayablePlayers.length} cartas · ${unlockedCoachSet.size}/${allPlayableCoaches.length} DTs)`}
          />

          <div className="flex flex-wrap items-center gap-2">
            {onOpenDecks && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold">
                <span className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-stone-950 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  Colección
                </span>
                <button
                  type="button"
                  data-testid="switch-to-decks-btn"
                  onClick={onOpenDecks}
                  className="px-2.5 py-1.5 rounded-lg text-zinc-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  Armar Mazo
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setHoloEnabled((v) => !v)}
              className={`px-2.5 sm:px-3 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                holoEnabled
                  ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-400'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Efecto Foil / Brillo</span>
              <span className="sm:hidden">Foil</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Volver al Menú</span>
              <span className="sm:hidden">Menú</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile View Switcher (< lg) */}
      <div className="lg:hidden px-3 pt-3">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-bold">
          <button
            type="button"
            data-testid="collection-mobile-tab-catalog"
            onClick={() => setMobileView('catalog')}
            className={`py-2 rounded-lg transition cursor-pointer ${
              mobileView === 'catalog'
                ? 'bg-amber-500 text-stone-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            Catálogo ({totalDisplayed})
          </button>
          <button
            type="button"
            data-testid="collection-mobile-tab-inspector"
            onClick={() => setMobileView('inspector')}
            className={`py-2 rounded-lg transition cursor-pointer ${
              mobileView === 'inspector'
                ? 'bg-amber-500 text-stone-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            Visor 3D e Historia
          </button>
        </div>
      </div>

      {/* Main 3-Column TCG Showcase */}
      <main className="max-w-7xl mx-auto w-full px-3 sm:px-4 lg:px-6 py-3 sm:py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start flex-1">
        {/* LEFT COLUMN (4 cols): Scrollable Deck Collection & Filters */}
        <section
          className={`lg:col-span-4 bg-zinc-950/95 md:bg-zinc-950/75 border border-white/10 rounded-2xl p-3.5 sm:p-4 md:backdrop-blur-md flex-col h-[calc(100dvh-200px)] min-h-[440px] lg:h-[700px] ${
            mobileView === 'catalog' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm font-bold tracking-wider text-zinc-200 uppercase flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              Catálogo Histórico
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono tabular-nums">
              {totalDisplayed} {totalDisplayed === 1 ? 'carta' : 'cartas'}
            </span>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-900 rounded-xl mb-2.5 border border-zinc-800 text-[11px] font-bold">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'players', label: 'Jugadores' },
                { id: 'coaches', label: 'DTs' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`py-1.5 rounded-lg transition cursor-pointer ${
                  category === t.id
                    ? wagnerTheme.activeTab
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Ownership Toggle: Todas / Desbloqueadas / Faltantes */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-900/80 rounded-xl mb-2.5 border border-zinc-800/80 text-[10px] font-bold">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'owned', label: 'Desbloqueadas' },
                { id: 'missing', label: 'Faltantes' },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                data-testid={`collection-ownership-${o.id}`}
                onClick={() => setOwnershipFilter(o.id)}
                className={`py-1 rounded-lg transition cursor-pointer ${
                  ownershipFilter === o.id
                    ? 'bg-zinc-800 text-amber-300 border border-amber-400/40'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          {ownedCount < allPlayablePlayers.length && (
            <div
              data-testid="collection-unlock-hook"
              className="mb-2.5 px-2.5 py-2 rounded-xl bg-amber-950/35 border border-amber-400/30 text-[11px] text-amber-200/95 leading-snug"
            >
              ¿Te falta un ídolo? Desafiá su club y década en{' '}
              <strong className="text-amber-300">La Torre</strong> o avanzá en{' '}
              <strong className="text-amber-300">Modo Historia</strong> para elegirlo.
            </div>
          )}

          {/* Search & Multi-Criteria Filters */}
          <div className="space-y-1.5 mb-3">
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  data-testid="collection-search-input"
                  aria-label="Buscar futbolista o técnico"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar nombre, posición o efecto..."
                  className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/60"
                />
              </div>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  title="Limpiar filtros"
                  aria-label="Limpiar filtros"
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <FilterX className="w-3.5 h-3.5" />
                  {activeFiltersCount}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <select
                aria-label="Filtrar por club"
                value={clubFilter}
                onChange={(e) => {
                  setClubFilter(e.target.value);
                  setSeasonFilter('all');
                }}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white"
              >
                <option value="all">Todos los clubes ({filterClubOptions.length})</option>
                {filterClubOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName} · {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por década"
                value={String(decadeFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setDecadeFilter(val === 'all' ? 'all' : (Number(val) as DecadeFilterValue));
                  setSeasonFilter('all');
                }}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white"
              >
                {DECADE_FILTER_OPTIONS.map((opt) => (
                  <option key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="sm:hidden w-full py-1.5 px-2.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-[11px] font-semibold text-amber-300 flex items-center justify-between cursor-pointer"
            >
              <span>
                {showMobileFilters
                  ? 'Ocultar filtros avanzados'
                  : 'Más filtros (Posición, Aura, Rareza, Efecto)'}
              </span>
              <span>{showMobileFilters ? '▲' : '▼'}</span>
            </button>

            <div className={`${showMobileFilters ? 'grid' : 'hidden sm:grid'} grid-cols-2 gap-1.5`}>
              <select
                aria-label="Filtrar por posición"
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value as 'all' | DraftLine)}
                disabled={category === 'coaches'}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white disabled:opacity-45"
              >
                {POSITION_LINE_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por Aura"
                value={auraFilter}
                onChange={(e) => setAuraFilter(e.target.value as AuraFilterValue)}
                disabled={category === 'coaches'}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white disabled:opacity-45"
              >
                {AURA_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${showMobileFilters ? 'grid' : 'hidden sm:grid'} grid-cols-2 gap-1.5`}>
              <select
                aria-label="Filtrar por rareza"
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value as 'all' | Rarity)}
                disabled={category === 'coaches'}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white disabled:opacity-45"
              >
                <option value="all">Todas las rarezas</option>
                {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                  <option key={r} value={r}>
                    {RARITY_LABELS[r]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por efecto"
                value={effectFilter}
                onChange={(e) => setEffectFilter(e.target.value as 'all' | EffectCode)}
                disabled={category === 'coaches'}
                className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white disabled:opacity-45"
              >
                <option value="all">Todos los efectos</option>
                {(Object.keys(EFFECT_CATALOG) as EffectCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code} · {EFFECT_CATALOG[code].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            {availableSeasons.length > 1 && clubFilter !== 'all' && (
              <select
                aria-label="Filtrar por temporada"
                value={seasonFilter}
                onChange={(e) => setSeasonFilter(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-white"
              >
                <option value="all">Todas las temporadas del club</option>
                {availableSeasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} — {s.tagline}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Scrollable Card Items */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredCoaches.map((coach) => {
              const season = catalog.seasons.find((s) => s.id === coach.seasonId);
              const cClub = resolveClubWithSpecial(catalog, coach.clubId);
              const isOwned = unlockedCoachSet.has(coach.id);
              const isActive = showingCoach && inspectedCoach?.id === coach.id;
              return (
                <button
                  key={coach.id}
                  type="button"
                  onClick={() => handleSelectCoach(coach)}
                  className={`w-full p-2 rounded-xl border transition flex items-center justify-between gap-2 text-left cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/20 to-zinc-900 border-amber-400 shadow-md'
                      : 'bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={getCoachPhoto(coach)}
                      alt={coach.name}
                      loading="lazy"
                      decoding="async"
                      className="w-9 h-9 rounded-lg object-cover border border-amber-400/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {cClub && <ClubCrest club={cClub} size={13} />}
                        <span
                          className={`text-xs font-bold truncate ${
                            isActive ? 'text-amber-300' : 'text-zinc-100'
                          }`}
                        >
                          DT {coach.name}
                        </span>
                        {isOwned ? (
                          <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-3 h-3 text-zinc-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {season?.label} · {coach.nickname}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 shrink-0">
                    1A c/u
                  </span>
                </button>
              );
            })}

            {filteredPlayers.map((player) => {
              const season = catalog.seasons.find((s) => s.id === player.seasonId);
              const pClub = resolveCardClub(catalog, player);
              const isOwned = profile.unlockedCardIds.includes(player.id);
              const isActive = !showingCoach && inspectedPlayer?.id === player.id;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => handleSelectPlayer(player)}
                  className={`w-full p-2 rounded-xl border transition flex items-center justify-between gap-2 text-left cursor-pointer ${
                    isActive
                      ? `${wagnerTheme.softBadge} ring-1 ${wagnerTheme.ringAccent} shadow-md`
                      : 'bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={getPlayerPhoto(player)}
                      alt={player.name}
                      loading="lazy"
                      decoding="async"
                      className="w-9 h-9 rounded-lg object-cover object-top border border-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {pClub && <ClubCrest club={pClub} size={13} />}
                        <span
                          className={`text-xs font-bold truncate ${
                            isActive ? 'text-amber-300' : 'text-zinc-100'
                          }`}
                        >
                          {player.name}
                        </span>
                        {isOwned ? (
                          <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-3 h-3 text-zinc-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {player.position} · {season?.label || pClub?.name || 'Especial'} · {player.attack}/{player.defense}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 tabular-nums">
                    A{player.aura}
                  </span>
                </button>
              );
            })}

            {totalDisplayed === 0 && (
              <div className="py-12 text-center text-xs text-zinc-400">
                No se encontraron cartas con estos filtros.
              </div>
            )}
          </div>
        </section>

        {/* CENTER COLUMN (4 cols): 3D Interactive Card Showcase */}
        <section
          className={`lg:col-span-4 flex-col items-center justify-center min-h-[420px] lg:min-h-[640px] ${
            mobileView === 'inspector' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileView('catalog')}
            className="lg:hidden mb-3 self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-bold text-amber-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Catálogo
          </button>
          {showingCoach && inspectedCoach ? (
            <>
              <div className="w-full max-w-[320px] flex items-center justify-between mb-3 px-1">
                <span className="text-[10px] font-black px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-widest">
                  DIRECTOR TÉCNICO · {inspectedCoachClub.shortName}
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded border uppercase ${inspectedCoachTheme.softBadge}`}>
                  {inspectedCoachSeason?.label}
                </span>
              </div>

              <div
                onMouseMove={handleMouseMoveCard}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
                className="card-perspective cursor-grab active:cursor-grabbing"
              >
                <div
                  className={`tcg-card-3d w-[290px] h-[425px] rounded-2xl p-3 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black border-2 border-amber-400 relative flex flex-col justify-between overflow-hidden shadow-[0_24px_50px_rgba(0,0,0,0.85)] ${
                    holoEnabled ? 'foil-active' : ''
                  }`}
                  style={{
                    transform: tilt.active
                      ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.03, 1.03, 1.03)`
                      : 'rotateX(0deg) rotateY(0deg)',
                  }}
                >
                  {holoEnabled && <div className="foil-layer absolute inset-0 rounded-2xl z-20" />}
                  <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/15">
                    <img
                      src={getCoachPhoto(inspectedCoach)}
                      alt={inspectedCoach.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                    <div className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-sky-600 border border-sky-200 text-white font-display text-xs font-bold">
                      1A · +1 Arm / +1 Atq
                    </div>
                    <div className="absolute top-2 right-2">
                      <ClubCrest club={inspectedCoachClub} size={24} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-2.5 text-center">
                      <div className="font-display text-2xl font-bold text-white">
                        {inspectedCoach.name}
                      </div>
                      <div className="text-xs font-semibold text-amber-300">
                        {inspectedCoach.nickname}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 p-2.5 rounded-xl bg-zinc-900/95 border border-white/10">
                    <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1">
                      Órdenes del DT (1 vez c/u por turno)
                    </div>
                    <p className="text-xs text-zinc-200 leading-snug">
                      1 Aura: +1 Armadura acumulable · 1 Aura: Ataque de 1 daño a carta o DT rival.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : inspectedPlayer ? (
            <>
              <div className="w-full max-w-[320px] flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-wider">
                    {RARITY_LABELS[inspectedPlayer.rarity]}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-1 rounded border uppercase bg-zinc-900 border-zinc-700 text-zinc-200">
                    {inspectedPlayerClub.shortName} ·{' '}
                    {catalog.seasons.find((s) => s.id === inspectedPlayer.seasonId)?.label ??
                      inspectedPlayerClub.name}
                  </span>
                </div>
                <div className="flex items-center gap-0.5 text-amber-400" title={`Costo ${inspectedPlayer.aura} Aura`}>
                  {Array.from({ length: Math.min(inspectedPlayer.aura, 8) }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>

              <div
                onMouseMove={handleMouseMoveCard}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
                className="card-perspective cursor-grab active:cursor-grabbing"
              >
                <div
                  className="tcg-card-3d rounded-2xl"
                  style={{
                    transform: tilt.active
                      ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.03, 1.03, 1.03)`
                      : 'rotateX(0deg) rotateY(0deg)',
                  }}
                >
                  <FootballCard
                    size="lg"
                    name={inspectedPlayer.name}
                    position={inspectedPlayer.position}
                    aura={inspectedPlayer.aura}
                    attack={inspectedPlayer.attack}
                    defense={inspectedPlayer.defense}
                    effect={inspectedPlayer.effect}
                    effectDescription={inspectedPlayer.effectDescription}
                    rarity={inspectedPlayer.rarity}
                    cardKind={inspectedPlayer.cardKind}
                    photoUrl={getPlayerPhoto(inspectedPlayer)}
                    fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                      inspectedPlayer.id,
                      getClubAssets(inspectedPlayer.clubId).defaultPlayerPortrait,
                    )}
                    club={inspectedPlayerClub}
                    holo={holoEnabled}
                    showDescription
                  />
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 mt-4 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Pasá el cursor por la carta para probar el efecto 3D y brillo holográfico
              </p>
            </>
          ) : null}
        </section>

        {/* RIGHT COLUMN (4 cols): Historical Biography Showcase */}
        <section
          data-testid="collection-biography-panel"
          className={`lg:col-span-4 space-y-3 ${
            mobileView === 'inspector' ? 'block' : 'hidden lg:block'
          }`}
        >
          {!showingCoach && inspectedPlayer ? (
            <div className="bg-zinc-950/95 md:bg-zinc-950/80 border border-white/10 rounded-2xl p-3.5 sm:p-4 md:backdrop-blur-md space-y-2.5 lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto">
              {/* Compact Identity + Game Stats Strip */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    <ClubCrest club={inspectedPlayerClub} size={14} />
                    <span>
                      {inspectedPlayerClub.shortName} ·{' '}
                      {inspectedPlayerSeason?.label ?? inspectedPlayerClub.name}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-black text-white leading-tight mt-0.5">
                    {inspectedPlayer.name}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {inspectedPlayer.position} · Camiseta #{inspectedPlayer.numberInSeason}
                  </p>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    profile.unlockedCardIds.includes(inspectedPlayer.id)
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  }`}
                >
                  {profile.unlockedCardIds.includes(inspectedPlayer.id)
                    ? 'Obtenida'
                    : 'Bloqueada'}
                </span>
              </div>

              {/* Compact Stats & Effect Chip Bar */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 py-1.5 px-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Aura</div>
                  <div className="text-sm font-black text-amber-300 tabular-nums">
                    {inspectedPlayer.aura}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 py-1.5 px-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Ataque</div>
                  <div className="text-sm font-black text-rose-300 tabular-nums">
                    {inspectedPlayer.attack}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 py-1.5 px-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Defensa</div>
                  <div className="text-sm font-black text-sky-300 tabular-nums">
                    {inspectedPlayer.defense}
                  </div>
                </div>
              </div>

              {inspectedPlayer.effect !== 'E0' && (
                <div className="rounded-xl bg-zinc-900/70 border border-amber-400/20 px-3 py-2 text-[11px] text-zinc-300 leading-snug">
                  <span className="font-bold text-amber-300">
                    {EFFECT_CATALOG[inspectedPlayer.effect].name}:
                  </span>{' '}
                  {inspectedPlayer.effectDescription}
                </div>
              )}

              {inspectedPlayer.biography ? (
                <div className="space-y-2.5 pt-0.5">
                  {/* 1. Mini Biografía */}
                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Historia y Por Qué Está Acá
                    </div>
                    <p
                      data-testid="bio-story"
                      className="text-xs text-zinc-200 leading-relaxed"
                    >
                      {inspectedPlayer.biography.bio}
                    </p>
                  </div>

                  {/* 2. Camisetas que defendió */}
                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Shirt className="w-3.5 h-3.5" />
                      Camisetas que Defendió
                    </div>
                    <p
                      data-testid="bio-trayectoria"
                      className="text-xs text-zinc-300 leading-relaxed"
                    >
                      {inspectedPlayer.biography.trayectoria}
                    </p>
                  </div>

                  {/* 3. Vitrina / Qué ganó */}
                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5" />
                      Vitrina · Qué Ganó
                    </div>
                    <p
                      data-testid="bio-palmares"
                      className="text-xs text-zinc-300 leading-relaxed"
                    >
                      {inspectedPlayer.biography.palmares}
                    </p>
                  </div>

                  {/* 4. Dato del Potrero / Frase del Abuelo */}
                  <div className="rounded-xl bg-amber-950/35 border border-amber-400/35 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Quote className="w-3.5 h-3.5" />
                      Dato del Potrero · Recuerdo del Abuelo
                    </div>
                    <p
                      data-testid="bio-potrero"
                      className="text-xs text-amber-100/95 italic leading-relaxed"
                    >
                      “{inspectedPlayer.biography.potreroFact}”
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-3.5 space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Contexto Histórico · {inspectedPlayerSeason?.tagline}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {inspectedPlayerSeason?.summary}
                  </p>
                  <p className="text-xs text-zinc-400 italic pt-1">
                    “{inspectedPlayer.historicalNote}”
                  </p>
                </div>
              )}
            </div>
          ) : showingCoach && inspectedCoach ? (
            <div className="bg-zinc-950/95 md:bg-zinc-950/80 border border-white/10 rounded-2xl p-3.5 sm:p-4 md:backdrop-blur-md space-y-2.5 lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto">
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    <ClubCrest club={inspectedCoachClub} size={14} />
                    <span>
                      DT · {inspectedCoachClub.shortName} · {inspectedCoachSeason?.label}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-black text-white leading-tight mt-0.5">
                    {inspectedCoach.name}
                  </h3>
                  <p className="text-xs text-amber-300/90 font-semibold">
                    {inspectedCoach.nickname}
                  </p>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    unlockedCoachSet.has(inspectedCoach.id)
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  }`}
                >
                  {unlockedCoachSet.has(inspectedCoach.id) ? 'Obtenido' : 'Bloqueado'}
                </span>
              </div>

              <div className="rounded-xl bg-zinc-900/70 border border-sky-400/20 px-3 py-2 text-[11px] text-zinc-300 leading-snug">
                <span className="font-bold text-sky-300">Órdenes del DT (1 Aura c/u):</span>{' '}
                +1 Armadura acumulable o Ataque directo de 1 daño por turno.
              </div>

              {inspectedCoach.biography ? (
                <div className="space-y-2.5 pt-0.5">
                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Historia y Por Qué Está Acá
                    </div>
                    <p
                      data-testid="bio-story"
                      className="text-xs text-zinc-200 leading-relaxed"
                    >
                      {inspectedCoach.biography.bio}
                    </p>
                  </div>

                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Shirt className="w-3.5 h-3.5" />
                      Trayectoria como Jugador y DT
                    </div>
                    <p
                      data-testid="bio-trayectoria"
                      className="text-xs text-zinc-300 leading-relaxed"
                    >
                      {inspectedCoach.biography.trayectoria}
                    </p>
                  </div>

                  <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5" />
                      Vitrina · Qué Ganó
                    </div>
                    <p
                      data-testid="bio-palmares"
                      className="text-xs text-zinc-300 leading-relaxed"
                    >
                      {inspectedCoach.biography.palmares}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-950/35 border border-amber-400/35 p-2.5 space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Quote className="w-3.5 h-3.5" />
                      Dato del Potrero · Recuerdo del Abuelo
                    </div>
                    <p
                      data-testid="bio-potrero"
                      className="text-xs text-amber-100/95 italic leading-relaxed"
                    >
                      “{inspectedCoach.biography.potreroFact}”
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-3.5 space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Generación {inspectedCoachSeason?.label}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {inspectedCoachSeason?.summary}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
};
