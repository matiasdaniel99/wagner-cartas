import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  FilterX,
  Layers,
  Lock,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { EFFECT_CATALOG, RARITY_LABELS } from '../data/newellsCatalog';
import {
  AURA_FILTER_OPTIONS,
  AuraFilterValue,
  countActivePlayerFilters,
  DECADE_FILTER_OPTIONS,
  DecadeFilterValue,
  DEFAULT_PLAYER_FILTERS,
  filterPlayers,
  OwnershipFilter,
  POSITION_LINE_FILTER_OPTIONS,
} from '../engine/cardFilters';
import {
  autoCompleteDeck30,
  DECK_SIZE,
  getUniqueDeckEntries,
  MAX_COPIES_PER_CARD,
  validateCustomDeck,
} from '../engine/deckBuilder';
import { DraftLine } from '../engine/matchEngine';
import {
  CatalogData,
  CustomDeck,
  EffectCode,
  PlayerCardTemplate,
  Profile,
  Rarity,
} from '../types/game';
import { getClubTheme, getWagnerTheme } from '../utils/clubTheme';
import { resolvePlayerPortrait } from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';

interface DeckBuilderScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  onSaveDecks: (decks: CustomDeck[], activeDeckId: string) => Promise<void>;
  onOpenCollection?: () => void;
  onBack: () => void;
}

export const DeckBuilderScreen: React.FC<DeckBuilderScreenProps> = ({
  catalog,
  profile,
  photos,
  onSaveDecks,
  onOpenCollection,
  onBack,
}) => {
  const theme = getWagnerTheme();
  const initialDecks = useMemo<CustomDeck[]>(() => {
    if (profile.decks && profile.decks.length > 0) return profile.decks;
    const fallbackSeason =
      catalog.seasons.find((s) => s.id === profile.seasonId) ?? catalog.seasons[0];
    const fallbackCoachId =
      fallbackSeason?.coachId ?? catalog.coaches[0]?.id ?? 'coach-nob-1990';
    const cards = catalog.players
      .filter((p) => p.seasonId === fallbackSeason?.id)
      .flatMap((p) => [p.id, p.id])
      .slice(0, DECK_SIZE);
    const now = new Date().toISOString();
    return [
      {
        id: profile.activeDeckId || `deck-main-${profile.id}`,
        name: 'Plantel Titular',
        coachId: fallbackCoachId,
        cardTemplateIds: cards,
        createdAt: now,
        updatedAt: now,
      },
    ];
  }, [catalog.coaches, catalog.players, catalog.seasons, profile]);

  const [decks, setDecks] = useState<CustomDeck[]>(initialDecks);
  const [selectedDeckId, setSelectedDeckId] = useState<string>(
    profile.activeDeckId && initialDecks.some((d) => d.id === profile.activeDeckId)
      ? profile.activeDeckId
      : initialDecks[0].id,
  );
  const [activeDeckId, setActiveDeckId] = useState<string>(
    profile.activeDeckId && initialDecks.some((d) => d.id === profile.activeDeckId)
      ? profile.activeDeckId
      : initialDecks[0].id,
  );

  const selectedDeck =
    decks.find((d) => d.id === selectedDeckId) ?? decks[0];

  const [clubFilter, setClubFilter] = useState<string>('all');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilterValue>('all');
  const [positionFilter, setPositionFilter] = useState<'all' | DraftLine>('all');
  const [auraFilter, setAuraFilter] = useState<AuraFilterValue>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');
  const [effectFilter, setEffectFilter] = useState<'all' | EffectCode>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('owned');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileTab, setMobileTab] = useState<'catalog' | 'deck'>('catalog');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const unlockedCardSet = useMemo(
    () => new Set(profile.unlockedCardIds),
    [profile.unlockedCardIds],
  );
  const unlockedCoachSet = useMemo(() => {
    const ids =
      profile.unlockedCoachIds && profile.unlockedCoachIds.length > 0
        ? profile.unlockedCoachIds
        : decks.map((d) => d.coachId);
    return new Set(ids);
  }, [decks, profile.unlockedCoachIds]);

  const filterCriteria = useMemo(
    () => ({
      searchQuery,
      clubId: clubFilter,
      decade: decadeFilter,
      seasonId: 'all',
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
    ],
  );

  const activeFiltersCount = countActivePlayerFilters(filterCriteria, 'owned');

  const resetFilters = () => {
    setClubFilter(DEFAULT_PLAYER_FILTERS.clubId);
    setDecadeFilter(DEFAULT_PLAYER_FILTERS.decade);
    setPositionFilter(DEFAULT_PLAYER_FILTERS.positionLine);
    setAuraFilter(DEFAULT_PLAYER_FILTERS.aura);
    setRarityFilter(DEFAULT_PLAYER_FILTERS.rarity);
    setEffectFilter(DEFAULT_PLAYER_FILTERS.effect);
    setOwnershipFilter('owned');
    setSearchQuery('');
  };

  const unlockedPlayers = useMemo(
    () =>
      filterPlayers({
        players: catalog.players,
        seasons: catalog.seasons,
        unlockedCardIds: unlockedCardSet,
        criteria: filterCriteria,
      }).sort((a, b) => {
        const aOwned = unlockedCardSet.has(a.id) ? 0 : 1;
        const bOwned = unlockedCardSet.has(b.id) ? 0 : 1;
        return aOwned - bOwned || a.aura - b.aura || a.name.localeCompare(b.name, 'es');
      }),
    [catalog.players, catalog.seasons, filterCriteria, unlockedCardSet],
  );

  const unlockedCoaches = useMemo(
    () => catalog.coaches.filter((c) => unlockedCoachSet.has(c.id)),
    [catalog.coaches, unlockedCoachSet],
  );

  const cardCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const id of selectedDeck.cardTemplateIds) {
      map[id] = (map[id] ?? 0) + 1;
    }
    return map;
  }, [selectedDeck.cardTemplateIds]);

  const deckEntries = useMemo(
    () => getUniqueDeckEntries(selectedDeck.cardTemplateIds, catalog),
    [catalog, selectedDeck.cardTemplateIds],
  );

  const auraCurve = useMemo(() => {
    const counts = {
      '≤3': 0,
      '4': 0,
      '5': 0,
      '6': 0,
      '7': 0,
      '8+': 0,
    };
    const playerMap = new Map(catalog.players.map((p) => [p.id, p]));
    for (const id of selectedDeck.cardTemplateIds) {
      const tpl = playerMap.get(id);
      if (!tpl) continue;
      if (tpl.aura <= 3) counts['≤3'] += 1;
      else if (tpl.aura >= 8) counts['8+'] += 1;
      else counts[String(tpl.aura) as '4' | '5' | '6' | '7'] += 1;
    }
    return [
      ['≤3', counts['≤3']],
      ['4', counts['4']],
      ['5', counts['5']],
      ['6', counts['6']],
      ['7', counts['7']],
      ['8+', counts['8+']],
    ] as const;
  }, [catalog.players, selectedDeck.cardTemplateIds]);

  const updateSelectedDeck = (updater: (d: CustomDeck) => CustomDeck) => {
    setErrorMsg(null);
    setFeedback(null);
    setDecks((prev) =>
      prev.map((d) =>
        d.id === selectedDeck.id
          ? { ...updater(d), updatedAt: new Date().toISOString() }
          : d,
      ),
    );
  };

  const handleAddCard = (tpl: PlayerCardTemplate) => {
    const currentCount = cardCounts[tpl.id] ?? 0;
    if (selectedDeck.cardTemplateIds.length >= DECK_SIZE) {
      setErrorMsg(`El mazo ya tiene ${DECK_SIZE} cartas. Quitá una primero.`);
      return;
    }
    if (currentCount >= MAX_COPIES_PER_CARD) {
      setErrorMsg(`Máximo ${MAX_COPIES_PER_CARD} copias de ${tpl.name}.`);
      return;
    }
    updateSelectedDeck((d) => ({
      ...d,
      cardTemplateIds: [...d.cardTemplateIds, tpl.id],
    }));
  };

  const handleRemoveCard = (templateId: string) => {
    const idx = selectedDeck.cardTemplateIds.indexOf(templateId);
    if (idx === -1) return;
    const next = [...selectedDeck.cardTemplateIds];
    next.splice(idx, 1);
    updateSelectedDeck((d) => ({ ...d, cardTemplateIds: next }));
  };

  const handleCreateNewDeck = () => {
    const now = new Date().toISOString();
    const newId = `deck-${Date.now().toString(36)}`;
    const defaultCoachId =
      unlockedCoaches[0]?.id ?? catalog.coaches[0]?.id ?? 'coach-nob-1990';
    const newDeck: CustomDeck = {
      id: newId,
      name: `Mazo ${decks.length + 1}`,
      coachId: defaultCoachId,
      cardTemplateIds: [],
      createdAt: now,
      updatedAt: now,
    };
    setDecks((prev) => [...prev, newDeck]);
    setSelectedDeckId(newId);
    setErrorMsg(null);
    setFeedback('Mazo creado. Sumá hasta 30 cartas desbloqueadas (máx. 2 por jugador).');
  };

  const handleDeleteDeck = async (deckId: string) => {
    if (decks.length <= 1) {
      setErrorMsg('Tenés que conservar al menos 1 mazo.');
      return;
    }
    const remaining = decks.filter((d) => d.id !== deckId);
    const nextSelected = remaining[0].id;
    const nextActive = activeDeckId === deckId ? nextSelected : activeDeckId;
    setDecks(remaining);
    setSelectedDeckId(nextSelected);
    setActiveDeckId(nextActive);
    await onSaveDecks(remaining, nextActive);
    setFeedback('Mazo eliminado.');
  };

  const handleAutoFill = () => {
    const filled = autoCompleteDeck30({
      currentCardIds: selectedDeck.cardTemplateIds,
      unlockedCardIds: profile.unlockedCardIds,
      catalog,
    });
    updateSelectedDeck((d) => ({ ...d, cardTemplateIds: filled }));
  };

  const handleSaveAndActivate = async (makeActive: boolean) => {
    const validation = validateCustomDeck({
      cardTemplateIds: selectedDeck.cardTemplateIds,
      coachId: selectedDeck.coachId,
      unlockedCardIds: profile.unlockedCardIds,
      unlockedCoachIds: Array.from(unlockedCoachSet),
      catalog,
    });

    if (!validation.valid) {
      setErrorMsg(validation.errors[0]);
      return;
    }

    setSaving(true);
    try {
      const nextActive = makeActive ? selectedDeck.id : activeDeckId;
      setActiveDeckId(nextActive);
      await onSaveDecks(decks, nextActive);
      setErrorMsg(null);
      setFeedback(
        makeActive
          ? `"${selectedDeck.name}" guardado y activado como tu mazo titular.`
          : `"${selectedDeck.name}" guardado correctamente.`,
      );
    } finally {
      setSaving(false);
    }
  };

  const getPlayerPhoto = (tpl: PlayerCardTemplate) =>
    resolvePlayerPortrait(
      photos,
      tpl.id,
      tpl.photoId,
      getClubAssets(tpl.clubId).defaultPlayerPortrait,
    );

  return (
    <div
      className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col"
      style={{ backgroundImage: theme.heroGlowBg }}
    >
      <header className="border-b border-amber-500/20 bg-zinc-950/95 md:bg-zinc-950/90 md:backdrop-blur-md sticky top-0 z-30 px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-white uppercase tracking-wider truncate">
                Armar Mazo · {selectedDeck.name}
              </h1>
              <p className="text-[11px] sm:text-xs text-zinc-400 tabular-nums truncate">
                {profile.unlockedCardIds.length} futbolistas y {unlockedCoaches.length} DTs · Máx. {MAX_COPIES_PER_CARD} copias
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenCollection && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold">
                <button
                  type="button"
                  data-testid="switch-to-collection-btn"
                  onClick={onOpenCollection}
                  className="px-2.5 py-1.5 rounded-lg text-zinc-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  Colección
                </button>
                <span className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-stone-950 inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Mazos
                </span>
              </div>
            )}
            <button
              type="button"
              data-testid="create-new-deck-btn"
              onClick={handleCreateNewDeck}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-amber-300 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo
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

      <main className="max-w-7xl mx-auto w-full px-3 sm:px-4 lg:px-6 py-4 sm:py-5 space-y-3.5 sm:space-y-4 flex-1 pb-24 lg:pb-6">
        {/* Saved Decks Tabs Strip */}
        <div className="flex flex-wrap items-center gap-2">
          {decks.map((d) => {
            const isEditing = d.id === selectedDeck.id;
            const isTitular = d.id === activeDeckId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSelectedDeckId(d.id);
                  setErrorMsg(null);
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  isEditing
                    ? theme.activeTab
                    : 'bg-zinc-950/85 border-zinc-800 text-zinc-300 hover:border-amber-400/50'
                }`}
              >
                <span>{d.name}</span>
                <span className="font-mono text-[10px] opacity-80 tabular-nums">
                  ({d.cardTemplateIds.length}/30)
                </span>
                {isTitular && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-black ${
                      isEditing
                        ? 'bg-stone-950 text-amber-300'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    }`}
                  >
                    Titular
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-950/75 border border-emerald-500/50 text-emerald-200 text-xs font-semibold">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-rose-950/75 border border-rose-500/50 text-rose-200 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Mobile Tab Switcher (< lg): Explorar Cartas vs Mi Mazo */}
        <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-bold">
          <button
            type="button"
            data-testid="deckbuilder-mobile-tab-catalog"
            onClick={() => setMobileTab('catalog')}
            className={`py-2 rounded-lg transition cursor-pointer ${
              mobileTab === 'catalog'
                ? 'bg-amber-500 text-stone-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            Explorar Cartas ({unlockedPlayers.length})
          </button>
          <button
            type="button"
            data-testid="deckbuilder-mobile-tab-deck"
            onClick={() => setMobileTab('deck')}
            className={`py-2 rounded-lg transition cursor-pointer tabular-nums ${
              mobileTab === 'deck'
                ? 'bg-amber-500 text-stone-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            Mi Mazo ({selectedDeck.cardTemplateIds.length}/{DECK_SIZE})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT (8 cols): Unlocked Collection Picker */}
          <section
            className={`lg:col-span-8 obsidian-panel rounded-2xl p-3.5 sm:p-5 space-y-3.5 ${
              mobileTab === 'catalog' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white uppercase">
                  Tu Colección ({unlockedPlayers.length})
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Tocá sumar (+) para armar libremente 30 cartas (máx. {MAX_COPIES_PER_CARD} copias por jugador).
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-xl border border-zinc-800 text-[11px] font-bold">
                {(
                  [
                    { id: 'owned', label: 'Desbloqueadas' },
                    { id: 'all', label: 'Todas' },
                    { id: 'missing', label: 'Faltantes' },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    data-testid={`deckbuilder-ownership-${o.id}`}
                    onClick={() => setOwnershipFilter(o.id)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      ownershipFilter === o.id
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Comprehensive Search & Multi-Filters Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              <div className="relative col-span-2">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  data-testid="deckbuilder-search-input"
                  aria-label="Buscar futbolista para tu mazo"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar nombre, posición o efecto..."
                  className="w-full pl-8 pr-3 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <select
                aria-label="Filtrar por club"
                value={clubFilter}
                onChange={(e) => setClubFilter(e.target.value)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
              >
                <option value="all">Todos clubes</option>
                {catalog.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por década"
                value={String(decadeFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setDecadeFilter(val === 'all' ? 'all' : (Number(val) as DecadeFilterValue));
                }}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
              >
                {DECADE_FILTER_OPTIONS.map((opt) => (
                  <option key={String(opt.value)} value={String(opt.value)}>
                    {opt.value === 'all' ? 'Década' : opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por posición"
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value as 'all' | DraftLine)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
              >
                {POSITION_LINE_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value === 'all' ? 'Posición' : opt.value}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por Aura"
                value={auraFilter}
                onChange={(e) => setAuraFilter(e.target.value as AuraFilterValue)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
              >
                {AURA_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por efecto"
                value={effectFilter}
                onChange={(e) => setEffectFilter(e.target.value as 'all' | EffectCode)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
              >
                <option value="all">Efecto</option>
                {(Object.keys(EFFECT_CATALOG) as EffectCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code} · {EFFECT_CATALOG[code].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filtrar por rareza"
                  value={rarityFilter}
                  onChange={(e) => setRarityFilter(e.target.value as 'all' | Rarity)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] text-white"
                >
                  <option value="all">Todas las rarezas</option>
                  {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                    <option key={r} value={r}>
                      {RARITY_LABELS[r]}
                    </option>
                  ))}
                </select>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FilterX className="w-3 h-3" />
                    Limpiar ({activeFiltersCount})
                  </button>
                )}
              </div>
              <span className="text-[11px] text-zinc-400 tabular-nums">
                Mostrando {unlockedPlayers.length} futbolistas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
              {unlockedPlayers.length === 0 ? (
                <div className="col-span-full py-12 text-center text-xs text-zinc-400">
                  No se encontraron futbolistas con estos filtros.
                </div>
              ) : (
                unlockedPlayers.map((tpl) => {
                  const isOwned = unlockedCardSet.has(tpl.id);
                  const count = cardCounts[tpl.id] ?? 0;
                  const cardClub = catalog.clubs.find((c) => c.id === tpl.clubId);
                  const cTheme = getClubTheme(tpl.clubId, cardClub);
                  const maxed = count >= MAX_COPIES_PER_CARD;
                  return (
                    <div
                      key={tpl.id}
                      className={`rounded-xl border p-2.5 flex items-center justify-between gap-2.5 transition ${
                        !isOwned
                          ? 'bg-zinc-950/60 border-zinc-800/70 opacity-75'
                          : count > 0
                            ? 'bg-amber-950/25 border-amber-400/50'
                            : 'bg-zinc-950/85 border-zinc-800 hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={getPlayerPhoto(tpl)}
                          alt={tpl.name}
                          loading="lazy"
                          decoding="async"
                          className={`w-11 h-12 rounded-lg object-cover object-top border border-white/15 shrink-0 ${
                            !isOwned ? 'grayscale-[45%]' : ''
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            {cardClub && <ClubCrest club={cardClub} size={13} />}
                            <span className="text-xs font-bold text-white truncate">
                              {tpl.name}
                            </span>
                            {!isOwned && (
                              <Lock className="w-3 h-3 text-zinc-400 shrink-0" />
                            )}
                          </div>
                          <div className={`text-[10px] font-semibold truncate ${cTheme.accentText}`}>
                            {tpl.position}
                          </div>
                          <div className="text-[10px] text-zinc-400 font-mono tabular-nums truncate">
                            A{tpl.aura} · {tpl.attack}/{tpl.defense}
                            {tpl.effect !== 'E0' ? ` · ${EFFECT_CATALOG[tpl.effect].shortLabel}` : ''}
                          </div>
                        </div>
                      </div>

                      {isOwned ? (
                        <div className="flex items-center gap-1 shrink-0">
                          {count > 0 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCard(tpl.id)}
                              aria-label={`Quitar una copia de ${tpl.name}`}
                              className="w-9 h-9 sm:w-7 sm:h-7 rounded-lg bg-zinc-900 hover:bg-rose-900/70 border border-zinc-700 text-zinc-200 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                            </button>
                          )}
                          <span className="w-6 text-center font-mono text-xs font-bold text-amber-300 tabular-nums">
                            {count}/{MAX_COPIES_PER_CARD}
                          </span>
                          <button
                            type="button"
                            disabled={maxed || selectedDeck.cardTemplateIds.length >= DECK_SIZE}
                            onClick={() => handleAddCard(tpl)}
                            aria-label={`Agregar copia de ${tpl.name}`}
                            className="w-9 h-9 sm:w-7 sm:h-7 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-stone-950 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-semibold text-zinc-400 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 shrink-0">
                          Bloqueada
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT (4 cols): Active Deck Editor & Validation */}
          <aside
            className={`lg:col-span-4 obsidian-panel rounded-2xl p-4 sm:p-5 space-y-4 ${
              mobileTab === 'deck' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <label htmlFor="deck-name-input" className="sr-only">
                  Nombre del mazo
                </label>
                <input
                  id="deck-name-input"
                  type="text"
                  maxLength={28}
                  value={selectedDeck.name}
                  onChange={(e) =>
                    updateSelectedDeck((d) => ({ ...d, name: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 font-display text-lg font-bold text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              {decks.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteDeck(selectedDeck.id)}
                  aria-label="Eliminar mazo"
                  className="p-2 rounded-lg bg-zinc-900 hover:bg-rose-950 border border-zinc-700 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Coach Selection */}
            <div className="space-y-1.5">
              <label
                htmlFor="deck-coach-select"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Director Técnico del Mazo
              </label>
              <select
                id="deck-coach-select"
                value={selectedDeck.coachId}
                onChange={(e) =>
                  updateSelectedDeck((d) => ({ ...d, coachId: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {unlockedCoaches.map((c) => {
                  const club = catalog.clubs.find((cl) => cl.id === c.clubId);
                  return (
                    <option key={c.id} value={c.id}>
                      DT {c.name} ({club?.shortName ?? ''}) — +1 Arm (1A) / +1 Atq (1A)
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Count + Aura Curve */}
            <div className="p-3 rounded-xl bg-zinc-950/90 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Cartas en el Mazo</span>
                <span
                  data-testid="deck-card-counter"
                  className={`font-display text-xl font-bold tabular-nums ${
                    selectedDeck.cardTemplateIds.length === DECK_SIZE
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }`}
                >
                  {selectedDeck.cardTemplateIds.length} / {DECK_SIZE}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1 text-center tabular-nums">
                {auraCurve.map(([bucket, qty]) => (
                  <div
                    key={bucket}
                    className="rounded bg-zinc-900 border border-white/10 py-1"
                  >
                    <div className="text-[9px] text-zinc-400">A{bucket}</div>
                    <div className="text-xs font-bold text-amber-300">{qty}</div>
                  </div>
                ))}
              </div>

              {selectedDeck.cardTemplateIds.length < DECK_SIZE && (
                <button
                  type="button"
                  data-testid="deck-autocomplete-btn"
                  onClick={handleAutoFill}
                  className="w-full py-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/45 text-xs font-bold text-amber-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Autocompletar faltantes ({DECK_SIZE - selectedDeck.cardTemplateIds.length})
                </button>
              )}
            </div>

            {/* Current Deck Card List */}
            <div className="max-h-[280px] overflow-y-auto space-y-1 pr-1">
              {deckEntries.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  Mazo vacío. Sumá futbolistas desde tu colección a la izquierda.
                </p>
              ) : (
                deckEntries.map(({ template, count }) => (
                  <div
                    key={template.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-950/90 border border-white/10 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-sky-700 text-white font-display text-[11px] font-bold flex items-center justify-center shrink-0">
                        {template.aura}
                      </span>
                      <span className="truncate font-semibold text-zinc-100">
                        {template.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                        x{count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCard(template.id)}
                        aria-label={`Quitar ${template.name}`}
                        className="p-1 rounded bg-zinc-900 hover:bg-rose-900 text-zinc-300 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Save Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={saving}
                data-testid="save-activate-deck-btn"
                onClick={() => handleSaveAndActivate(true)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${theme.primaryBtn}`}
              >
                <Sparkles className="w-4 h-4" />
                Guardar y Usar como Mazo Titular
              </button>

              {selectedDeck.id !== activeDeckId && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveAndActivate(false)}
                  className="w-full py-2 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Solo Guardar Cambios
                </button>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Sticky Mobile Summary & Quick Save Bar (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-zinc-950/95 border-t border-amber-400/35 px-3 py-2.5 flex items-center justify-between gap-2 shadow-2xl">
        <button
          type="button"
          onClick={() => setMobileTab(mobileTab === 'catalog' ? 'deck' : 'catalog')}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-white cursor-pointer"
        >
          <span
            className={`font-display text-sm font-black tabular-nums ${
              selectedDeck.cardTemplateIds.length === DECK_SIZE
                ? 'text-emerald-400'
                : 'text-amber-300'
            }`}
          >
            {selectedDeck.cardTemplateIds.length}/{DECK_SIZE}
          </span>
          <span className="text-zinc-300">
            {mobileTab === 'catalog' ? 'Ver Mi Mazo' : 'Explorar Cartas'}
          </span>
        </button>

        {selectedDeck.cardTemplateIds.length < DECK_SIZE ? (
          <button
            type="button"
            onClick={handleAutoFill}
            className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-300 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Autocompletar ({DECK_SIZE - selectedDeck.cardTemplateIds.length})
          </button>
        ) : (
          <button
            type="button"
            disabled={saving}
            data-testid="mobile-save-activate-deck-btn"
            onClick={() => handleSaveAndActivate(true)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${theme.primaryBtn}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Guardar Titular
          </button>
        )}
      </div>
    </div>
  );
};
