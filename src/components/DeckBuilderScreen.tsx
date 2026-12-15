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
import { GAME_ASSETS, getClubAssets } from '../data/assets';
import {
  findAnyCoach,
  getAllPlayableCards,
  getAllPlayableCoaches,
  KIOSCO_SPECIAL_CLUBS,
  resolveCardClub,
  resolveClubWithSpecial,
} from '../data/kioscoCatalog';
import { EFFECT_CATALOG, RARITY_LABELS } from '../data/newellsCatalog';
import {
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
  getMaxCopiesForCard,
  getUniqueDeckEntries,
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
import { getWagnerTheme } from '../utils/clubTheme';
import {
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { CardBiographyModal, InspectedBioTarget } from './CardBiographyModal';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';

interface DeckBuilderScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  onSaveDecks: (decks: CustomDeck[], activeDeckId: string) => Promise<void>;
  onOpenCollection?: () => void;
  onBack: () => void;
}

const CRYSTAL_AURA_BUTTONS: Array<{ value: AuraFilterValue; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: '1-3', label: '≤3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' },
  { value: '8+', label: '8+' },
];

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
  const [inspectedTarget, setInspectedTarget] =
    useState<InspectedBioTarget | null>(null);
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

  const allPlayablePlayers = useMemo(
    () => getAllPlayableCards(catalog),
    [catalog],
  );

  const filterClubs = useMemo(
    () =>
      (catalog.kioscoCards?.some((c) => c.cardKind !== 'dt'))
        ? [...catalog.clubs, ...KIOSCO_SPECIAL_CLUBS.filter((c) => c.id !== 'dt')]
        : catalog.clubs,
    [catalog.clubs, catalog.kioscoCards],
  );

  const unlockedPlayers = useMemo(
    () =>
      filterPlayers({
        players: allPlayablePlayers,
        seasons: catalog.seasons,
        clubs: catalog.clubs,
        unlockedCardIds: unlockedCardSet,
        criteria: filterCriteria,
      }).sort((a, b) => {
        const aOwned = unlockedCardSet.has(a.id) ? 0 : 1;
        const bOwned = unlockedCardSet.has(b.id) ? 0 : 1;
        return aOwned - bOwned || a.aura - b.aura || a.name.localeCompare(b.name, 'es');
      }),
    [allPlayablePlayers, catalog.seasons, filterCriteria, unlockedCardSet],
  );

  const allPlayableCoaches = useMemo(
    () => getAllPlayableCoaches(catalog),
    [catalog],
  );

  const unlockedCoaches = useMemo(
    () => allPlayableCoaches.filter((c) => unlockedCoachSet.has(c.id)),
    [allPlayableCoaches, unlockedCoachSet],
  );

  const selectedCoach = useMemo(
    () =>
      findAnyCoach(catalog, selectedDeck.coachId) ??
      unlockedCoaches[0] ??
      catalog.coaches[0],
    [catalog, selectedDeck.coachId, unlockedCoaches],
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
    const playerMap = new Map(allPlayablePlayers.map((p) => [p.id, p]));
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
  }, [allPlayablePlayers, selectedDeck.cardTemplateIds]);

  const maxAuraBucketCount = useMemo(
    () => Math.max(4, ...auraCurve.map(([, qty]) => qty)),
    [auraCurve],
  );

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
    const maxCopies = getMaxCopiesForCard(tpl);
    if (!unlockedCardSet.has(tpl.id)) {
      setErrorMsg(
        tpl.isKioscoCard
          ? `Todavía no canjeaste "${tpl.name}". Buscala en el Kiosco del Álbum.`
          : `Todavía no desbloqueaste a ${tpl.name}. Buscalo en La Torre o Historia.`,
      );
      return;
    }
    if (selectedDeck.cardTemplateIds.length >= DECK_SIZE) {
      setErrorMsg(`El mazo ya tiene ${DECK_SIZE} cartas. Quitá una primero.`);
      return;
    }
    if (currentCount >= maxCopies) {
      setErrorMsg(
        maxCopies === 1
          ? `${tpl.name} es carta única de Kiosco (máximo 1 copia por mazo).`
          : `Máximo ${maxCopies} copias de ${tpl.name}.`,
      );
      return;
    }
    soundFx.cardDraw(true);
    updateSelectedDeck((d) => ({
      ...d,
      cardTemplateIds: [...d.cardTemplateIds, tpl.id],
    }));
  };

  const handleRemoveCard = (templateId: string) => {
    const idx = selectedDeck.cardTemplateIds.indexOf(templateId);
    if (idx === -1) return;
    soundFx.turnEnd(true);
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
    soundFx.menuConfirm(true);
    setDecks((prev) => [...prev, newDeck]);
    setSelectedDeckId(newId);
    setErrorMsg(null);
    setFeedback('Mazo creado. Tocá las cartas del álbum para armar tus 30 titulares.');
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
    soundFx.mulliganSwap(true);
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
      soundFx.menuConfirm(true);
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

  const selectedCoachClub = selectedCoach
    ? catalog.clubs.find((c) => c.id === selectedCoach.clubId)
    : undefined;
  const selectedCoachPhoto = selectedCoach
    ? resolveCoachPortrait(
        photos,
        selectedCoach.id,
        selectedCoach.photoId,
        getClubAssets(selectedCoach.clubId).defaultCoachPortrait,
      )
    : '';

  return (
    <div className="relative min-h-screen bg-[#120b06] text-[#f5efe6] flex flex-col overflow-x-hidden">
      {/* Stitched Leather Binder Desk Texture */}
      <img
        src={GAME_ASSETS.deckBinderDesk}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0e0804]/88 via-[#120b06]/65 to-[#0d0704]/92"
      />

      <header className="relative z-30 border-b border-[#c59b45]/30 bg-[#170f08]/95 sticky top-0 px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b from-[#e5b343] to-[#a9721b] border border-[#fff0b3]/60 flex items-center justify-center text-[#1e1206] shrink-0 shadow">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-[#fff8eb] uppercase tracking-wider truncate">
                Armador de Mazo · {selectedDeck.name}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#d6c2a0] tabular-nums truncate">
                Tocá una carta para sumarla · {profile.unlockedCardIds.length} futbolistas y{' '}
                {unlockedCoaches.length} DTs disponibles
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenCollection && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#22160c] border border-[#c59b45]/35 text-xs font-bold">
                <button
                  type="button"
                  data-testid="switch-to-collection-btn"
                  onClick={onOpenCollection}
                  className="px-2.5 py-1.5 rounded-lg text-[#e7d7bc] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  Colección
                </button>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#e5b343] text-[#1c1106] inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Mazos
                </span>
              </div>
            )}
            <button
              type="button"
              data-testid="create-new-deck-btn"
              onClick={handleCreateNewDeck}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg tactile-wood-plaque hover:brightness-110 text-amber-200 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#271b11] hover:bg-[#362618] border border-[#c59b45]/35 text-xs font-semibold text-[#f5ebd6] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Volver al Menú</span>
              <span className="sm:hidden">Menú</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[1440px] mx-auto w-full px-3 sm:px-4 lg:px-6 py-4 space-y-3.5 flex-1 pb-24 lg:pb-6">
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
                  soundFx.menuHover(true);
                  setSelectedDeckId(d.id);
                  setErrorMsg(null);
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition cursor-pointer ${
                  isEditing
                    ? 'bg-[#e5b343] border-[#fff1b8] text-[#1c1106] shadow-md'
                    : 'bg-[#22170e]/95 border-[#c59b45]/30 text-[#e7d7bc] hover:border-[#e5b343]/70'
                }`}
              >
                <span>{d.name}</span>
                <span className="font-mono text-[10px] opacity-85 tabular-nums">
                  {d.cardTemplateIds.length}/30
                </span>
                {isTitular && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-black ${
                      isEditing
                        ? 'bg-[#1c1106] text-[#f5d27a]'
                        : 'bg-[#362616] text-amber-300 border border-[#c59b45]/45'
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
          <div className="px-4 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs font-semibold">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Mobile Tab Switcher (< lg): Explorar Cartas vs Mi Mazo */}
        <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#20150c] border border-[#c59b45]/35 text-xs font-bold">
          <button
            type="button"
            data-testid="deckbuilder-mobile-tab-catalog"
            onClick={() => setMobileTab('catalog')}
            className={`py-2 rounded-lg transition cursor-pointer ${
              mobileTab === 'catalog'
                ? 'bg-[#e5b343] text-[#1c1106]'
                : 'text-[#e6d5b8] hover:text-white'
            }`}
          >
            Álbum ({unlockedPlayers.length})
          </button>
          <button
            type="button"
            data-testid="deckbuilder-mobile-tab-deck"
            onClick={() => setMobileTab('deck')}
            className={`py-2 rounded-lg transition cursor-pointer tabular-nums ${
              mobileTab === 'deck'
                ? 'bg-[#e5b343] text-[#1c1106]'
                : 'text-[#e6d5b8] hover:text-white'
            }`}
          >
            Mi Mazo ({selectedDeck.cardTemplateIds.length}/{DECK_SIZE})
          </button>
        </div>

        {/* HEARTHSTONE SPLIT BINDER LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT / CENTER (8 cols): Open Leather Binder Visual Card Grid */}
          <section
            aria-label="Álbum de cartas disponibles"
            className={`lg:col-span-8 tactile-leather-panel rounded-2xl p-3.5 sm:p-5 space-y-3.5 ${
              mobileTab === 'catalog' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Club Divider Tabs Strip (Hearthstone Class Tabs style) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-[#c59b45]/25">
              <button
                type="button"
                onClick={() => {
                  soundFx.menuHover(true);
                  setClubFilter('all');
                }}
                className={`px-3 py-1.5 rounded-t-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors shrink-0 border-b-2 ${
                  clubFilter === 'all'
                    ? 'bg-[#362415] border-amber-400 text-amber-200'
                    : 'bg-transparent border-transparent text-[#bfa882] hover:text-white'
                }`}
              >
                Todos ({filterClubs.length})
              </button>
              {filterClubs.map((c) => {
                const isClubSelected = clubFilter === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundFx.menuHover(true);
                      setClubFilter(c.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-t-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors shrink-0 border-b-2 ${
                      isClubSelected
                        ? 'bg-[#362415] border-amber-400 text-white'
                        : 'bg-transparent border-transparent text-[#c8b392] hover:text-white'
                    }`}
                  >
                    <ClubCrest club={c} size={15} />
                    <span>{c.shortName}</span>
                  </button>
                );
              })}
            </div>

            {/* Hearthstone Numeric Aura Crystal Row + Ownership Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Numeric Aura Crystals */}
              <div
                role="group"
                aria-label="Filtrar por costo de Aura"
                className="flex flex-wrap items-center gap-1 sm:gap-1.5"
              >
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-sky-300 mr-0.5 sm:mr-1">
                  Aura:
                </span>
                {CRYSTAL_AURA_BUTTONS.map((btn) => {
                  const active = auraFilter === btn.value;
                  return (
                    <button
                      key={btn.value}
                      type="button"
                      data-testid={`aura-crystal-${btn.value}`}
                      onClick={() => {
                        soundFx.menuHover(true);
                        setAuraFilter(btn.value);
                      }}
                      className={`h-7 sm:h-8 min-w-[28px] sm:min-w-[34px] px-1.5 sm:px-2.5 rounded-lg font-display text-[11px] sm:text-xs font-black transition-all cursor-pointer tabular-nums border ${
                        active
                          ? 'bg-gradient-to-b from-sky-400 to-blue-700 border-sky-200 text-white shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                          : 'bg-[#1f150c] border-[#c59b45]/30 text-[#e7d7bc] hover:border-sky-400/60'
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>

              {/* Ownership Toggle */}
              <div className="flex items-center gap-1 p-1 bg-[#1b120b] rounded-xl border border-[#c59b45]/30 text-[11px] font-bold">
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
                        ? 'bg-[#e5b343] text-[#1c1106]'
                        : 'text-[#bfa882] hover:text-white'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Secondary Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <div className="relative col-span-2">
                <Search className="w-3.5 h-3.5 text-[#b59c76] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  data-testid="deckbuilder-search-input"
                  aria-label="Buscar futbolista para tu mazo"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar nombre, posición o efecto..."
                  className="w-full pl-8 pr-3 py-2 sm:py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/35 text-xs text-white placeholder-[#967d5b] focus:outline-none focus:border-amber-400"
                />
              </div>

              <select
                aria-label="Filtrar por década"
                value={String(decadeFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setDecadeFilter(val === 'all' ? 'all' : (Number(val) as DecadeFilterValue));
                }}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/35 text-xs text-white"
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
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/35 text-xs text-white"
              >
                {POSITION_LINE_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value === 'all' ? 'Posición' : opt.value}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por efecto"
                value={effectFilter}
                onChange={(e) => setEffectFilter(e.target.value as 'all' | EffectCode)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/35 text-xs text-white"
              >
                <option value="all">Efecto</option>
                {(Object.keys(EFFECT_CATALOG) as EffectCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code} · {EFFECT_CATALOG[code].shortLabel}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por rareza"
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value as 'all' | Rarity)}
                className="px-2 py-2 sm:py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/35 text-xs text-white"
              >
                <option value="all">Rareza</option>
                {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                  <option key={r} value={r}>
                    {RARITY_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#cbb590]">
              <span>
                Tocá la carta para sumar (+1) · Tocá <strong>Historia</strong> para ver su biografía.
              </span>
              <div className="flex items-center gap-2">
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-2.5 py-1 rounded-lg bg-[#271b10] hover:bg-[#382718] border border-amber-400/45 text-amber-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FilterX className="w-3 h-3" />
                    Limpiar ({activeFiltersCount})
                  </button>
                )}
                <span className="tabular-nums font-semibold">
                  {unlockedPlayers.length} cartas
                </span>
              </div>
            </div>

            {/* Visual Hearthstone Binder Card Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 max-h-[590px] overflow-y-auto pr-1 py-1 justify-items-center">
              {unlockedPlayers.length === 0 ? (
                <div className="col-span-full py-14 text-center text-xs text-[#bfa882]">
                  No se encontraron futbolistas con estos filtros.
                </div>
              ) : (
                unlockedPlayers.map((tpl) => {
                  const isOwned = unlockedCardSet.has(tpl.id);
                  const count = cardCounts[tpl.id] ?? 0;
                  const maxCopies = getMaxCopiesForCard(tpl);
                  const cardClub = resolveCardClub(catalog, tpl);
                  const maxed = count >= maxCopies;
                  const deckFull = selectedDeck.cardTemplateIds.length >= DECK_SIZE;

                  return (
                    <div
                      key={tpl.id}
                      data-testid={`deckbuilder-card-${tpl.id}`}
                      className="flex flex-col items-center gap-1.5 w-[132px]"
                    >
                      <div className={`relative ${!isOwned ? 'opacity-65 grayscale-[50%]' : ''}`}>
                        <FootballCard
                          size="sm"
                          name={tpl.name}
                          position={tpl.position}
                          aura={tpl.aura}
                          attack={tpl.attack}
                          defense={tpl.defense}
                          effect={tpl.effect}
                          effectDescription={tpl.effectDescription}
                          rarity={tpl.rarity}
                          cardKind={tpl.cardKind}
                          photoUrl={getPlayerPhoto(tpl)}
                          fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                            tpl.id,
                            getClubAssets(tpl.clubId).defaultPlayerPortrait,
                          )}
                          club={cardClub}
                          showDescription
                          selected={count > 0}
                          playable={isOwned && !maxed && !deckFull}
                          onClick={() => handleAddCard(tpl)}
                          ariaLabel={
                            isOwned
                              ? `Agregar ${tpl.name} al mazo (${count}/${maxCopies})`
                              : `${tpl.name} bloqueada`
                          }
                        />

                        {/* Quantity / Locked Stamp */}
                        {isOwned ? (
                          count > 0 && (
                            <span className="pointer-events-none absolute -top-1.5 -right-1.5 z-30 px-1.5 py-0.5 rounded-md bg-[#e5b343] border border-[#1c1106] text-[#1c1106] font-mono text-[10px] font-black shadow tabular-nums">
                              {count}/{maxCopies}
                            </span>
                          )
                        ) : (
                          <span className="pointer-events-none absolute top-2 right-2 z-30 p-1 rounded bg-black/80 border border-white/20 text-zinc-200">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="w-full flex items-center gap-1">
                        {isOwned && count > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCard(tpl.id)}
                            aria-label={`Quitar copia de ${tpl.name}`}
                            className="h-7 w-7 rounded-lg bg-[#2c1914] hover:bg-rose-900 border border-[#c59b45]/35 text-rose-200 flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`deckbuilder-bio-${tpl.id}`}
                          onClick={() => setInspectedTarget({ kind: 'player', card: tpl })}
                          className="flex-1 h-7 px-2 rounded-lg bg-[#261a10] hover:bg-[#382718] border border-[#c59b45]/40 text-[11px] font-semibold text-amber-200 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors truncate"
                        >
                          <BookOpen className="w-3 h-3 shrink-0" />
                          Historia
                        </button>
                        {isOwned && (
                          <button
                            type="button"
                            disabled={maxed || deckFull}
                            onClick={() => handleAddCard(tpl)}
                            aria-label={`Sumar copia de ${tpl.name}`}
                            className="h-7 w-7 rounded-lg bg-[#e5b343] hover:bg-[#f0c55f] disabled:bg-[#2a1e13] disabled:text-[#7c6548] text-[#1c1106] flex items-center justify-center cursor-pointer shrink-0 font-bold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT (4 cols): Hearthstone Vertical Deck Tray */}
          <aside
            aria-label="Lista del mazo actual"
            className={`lg:col-span-4 tactile-leather-panel rounded-2xl p-4 sm:p-5 space-y-3.5 lg:sticky lg:top-[76px] ${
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
                  className="w-full px-3 py-1.5 rounded-lg bg-[#1a110a] border border-[#c59b45]/40 font-display text-lg font-bold text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              {decks.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteDeck(selectedDeck.id)}
                  aria-label="Eliminar mazo"
                  className="p-2 rounded-lg bg-[#261611] hover:bg-rose-950 border border-[#c59b45]/35 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Coach Selector + Bio Button */}
            <div className="rounded-xl bg-[#181009] border border-[#c59b45]/30 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="deck-coach-select"
                  className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Director Técnico
                </label>
                {selectedCoach && (
                  <button
                    type="button"
                    data-testid="deckbuilder-coach-bio-btn"
                    onClick={() =>
                      setInspectedTarget({ kind: 'coach', coach: selectedCoach })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-200 hover:text-amber-100 underline underline-offset-2 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    Ver Historia del DT
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                {selectedCoach && (
                  <img
                    src={selectedCoachPhoto}
                    alt={selectedCoach.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-11 rounded-lg object-cover object-top border border-[#c59b45]/55 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <select
                    id="deck-coach-select"
                    value={selectedDeck.coachId}
                    onChange={(e) =>
                      updateSelectedDeck((d) => ({ ...d, coachId: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#24180e] border border-[#c59b45]/35 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    {unlockedCoaches.map((c) => {
                      const club = resolveClubWithSpecial(catalog, c.clubId);
                      return (
                        <option key={c.id} value={c.id}>
                          DT {c.name} ({club?.shortName ?? ''})
                        </option>
                      );
                    })}
                  </select>
                  <div className="text-[10px] text-[#c7b08c] truncate">
                    {selectedCoachClub?.shortName ?? ''} · 1A: +1 Arm · 1A: +1 Atq
                  </div>
                </div>
              </div>
            </div>

            {/* Proportional Hearthstone Aura Curve Bar Chart + Counter */}
            <div className="p-3 rounded-xl bg-[#181009] border border-[#c59b45]/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-[#d6c2a0]">
                  Curva de Aura
                </span>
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

              <div className="grid grid-cols-6 gap-1.5 items-end h-20 pt-3 px-1 bg-[#120b06] rounded-lg border border-[#c59b45]/15 tabular-nums">
                {auraCurve.map(([bucket, qty]) => {
                  const barPct =
                    qty === 0
                      ? 4
                      : Math.max(14, Math.round((qty / maxAuraBucketCount) * 100));
                  return (
                    <div
                      key={bucket}
                      className="flex flex-col items-center justify-end h-full pb-1"
                    >
                      <span className="text-[10px] font-mono font-bold text-amber-200 leading-none mb-1">
                        {qty > 0 ? qty : '·'}
                      </span>
                      <div className="w-full max-w-[22px] flex-1 flex items-end bg-[#22160c] rounded-t overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-sky-600 to-sky-300 transition-all duration-200"
                          style={{ height: `${barPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#c7b08c] mt-1 leading-none">
                        {bucket}
                      </span>
                    </div>
                  );
                })}
              </div>

              {selectedDeck.cardTemplateIds.length < DECK_SIZE && (
                <button
                  type="button"
                  data-testid="deck-autocomplete-btn"
                  onClick={handleAutoFill}
                  className="w-full py-1.5 px-3 rounded-lg bg-[#271b10] hover:bg-[#382718] border border-[#c59b45]/45 text-xs font-bold text-amber-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Autocompletar faltantes ({DECK_SIZE - selectedDeck.cardTemplateIds.length})
                </button>
              )}
            </div>

            {/* Hearthstone-Style Vertical Card List (click row to remove -1) */}
            <div className="max-h-[260px] overflow-y-auto space-y-1 pr-1">
              {deckEntries.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#bfa882]">
                  Mazo vacío. Tocá cartas del álbum para sumarlas acá.
                </p>
              ) : (
                deckEntries.map(({ template, count }) => {
                  const cClub = resolveCardClub(catalog, template);
                  return (
                    <div
                      key={template.id}
                      className="flex items-center justify-between gap-1.5 rounded-lg bg-[#20140c] hover:bg-[#2c1c11] border border-[#c59b45]/25 text-xs overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleRemoveCard(template.id)}
                        title={`Quitar 1 copia de ${template.name}`}
                        aria-label={`Quitar ${template.name}`}
                        className="flex-1 min-w-0 flex items-center gap-2 px-2 py-1.5 text-left cursor-pointer"
                      >
                        <span
                          className="w-1 self-stretch rounded-full shrink-0"
                          style={{ backgroundColor: cClub?.primaryColor ?? '#c59b45' }}
                        />
                        <span className="w-5 h-5 rounded-md bg-gradient-to-b from-sky-500 to-blue-700 border border-sky-200/60 text-white font-display text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums">
                          {template.aura}
                        </span>
                        <span className="truncate font-semibold text-[#f8f0df]">
                          {template.name}
                        </span>
                        {count > 1 && (
                          <span className="ml-auto px-1.5 py-0.5 rounded bg-[#e5b343] text-[#1c1106] font-mono text-[10px] font-black shrink-0">
                            x{count}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setInspectedTarget({ kind: 'player', card: template })
                        }
                        aria-label={`Ver historia de ${template.name}`}
                        title="Ver historia del jugador"
                        className="px-2 py-1.5 text-[#cbb590] hover:text-amber-300 cursor-pointer shrink-0 border-l border-[#c59b45]/20"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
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
                  className="w-full py-2 px-4 rounded-xl bg-[#24180e] hover:bg-[#332215] border border-[#c59b45]/40 text-xs font-semibold text-[#f5ebd6] inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#170f08]/95 border-t border-[#c59b45]/40 px-3 py-2.5 flex items-center justify-between gap-2 shadow-2xl">
        <button
          type="button"
          onClick={() => setMobileTab(mobileTab === 'catalog' ? 'deck' : 'catalog')}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#271b10] border border-[#c59b45]/35 text-xs font-bold text-white cursor-pointer"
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
          <span className="text-[#e7d7bc]">
            {mobileTab === 'catalog' ? 'Ver Mi Mazo' : 'Ver Álbum'}
          </span>
        </button>

        {selectedDeck.cardTemplateIds.length < DECK_SIZE ? (
          <button
            type="button"
            onClick={handleAutoFill}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#342313] border border-[#e5b343]/60 text-amber-300 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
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

      {inspectedTarget && (
        <CardBiographyModal
          target={inspectedTarget}
          catalog={catalog}
          photos={photos}
          isOwned={
            inspectedTarget.kind === 'coach'
              ? unlockedCoachSet.has(inspectedTarget.coach.id)
              : unlockedCardSet.has(inspectedTarget.card.id)
          }
          deckCount={
            inspectedTarget.kind === 'player'
              ? cardCounts[inspectedTarget.card.id] ?? 0
              : undefined
          }
          maxCopies={
            inspectedTarget.kind === 'player'
              ? getMaxCopiesForCard(inspectedTarget.card)
              : undefined
          }
          onAddToDeck={
            inspectedTarget.kind === 'player' &&
            unlockedCardSet.has(inspectedTarget.card.id) &&
            (cardCounts[inspectedTarget.card.id] ?? 0) < getMaxCopiesForCard(inspectedTarget.card) &&
            selectedDeck.cardTemplateIds.length < DECK_SIZE
              ? () => handleAddCard(inspectedTarget.card)
              : undefined
          }
          onRemoveFromDeck={
            inspectedTarget.kind === 'player' &&
            (cardCounts[inspectedTarget.card.id] ?? 0) > 0
              ? () => handleRemoveCard(inspectedTarget.card.id)
              : undefined
          }
          onClose={() => setInspectedTarget(null)}
        />
      )}
    </div>
  );
};
