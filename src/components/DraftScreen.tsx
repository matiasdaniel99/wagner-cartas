import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  MapPin,
  Play,
  Shuffle,
  Sparkles,
  Swords,
  Users,
  Wand2,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import {
  DRAFT_1V1_ROUNDS,
  generateProgressiveDraft1v1Round,
  generateStarterCoachChoices,
  getPoolForScope,
} from '../engine/deckBuilder';
import { CatalogData, Coach, PlayerCardTemplate, Profile } from '../types/game';
import { getClubTheme, getWagnerTheme } from '../utils/clubTheme';
import {
  isExternalHttpUrl,
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface DraftScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  soundEnabled?: boolean;
  onStartDraftMatch: (params: {
    player1Name: string;
    player2Name: string;
    player1ClubId: string;
    player2ClubId: string;
    stadiumClubId: string;
    player1CoachId: string;
    player2CoachId: string;
    player1FullDeckIds: string[];
    player2FullDeckIds: string[];
  }) => void;
  onBack: () => void;
}

type DraftStage = 'setup' | 'picks' | 'coach_p1' | 'coach_p2' | 'ready';

export const DraftScreen: React.FC<DraftScreenProps> = ({
  catalog,
  profile,
  photos,
  soundEnabled = true,
  onStartDraftMatch,
  onBack,
}) => {
  const wagnerTheme = getWagnerTheme();
  const defaultClubId =
    catalog.clubs.find((c) => c.id === profile.clubId)?.id ??
    catalog.clubs[0]?.id ??
    'nob';

  const [stage, setStage] = useState<DraftStage>('setup');
  const [p1Name, setP1Name] = useState(profile.name || 'Jugador 1');
  const [p2Name, setP2Name] = useState('Amigo');

  // 'all' = Todos los clubes (Mezclados), or any club.id dynamically from catalog.clubs
  const [p1Scope, setP1Scope] = useState<string>(
    profile.favoriteScope || 'all',
  );
  const [p2Scope, setP2Scope] = useState<string>('all');
  const [stadiumClubId, setStadiumClubId] = useState<string>(defaultClubId);
  const [stadiumManuallyPicked, setStadiumManuallyPicked] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  const [roundIndex, setRoundIndex] = useState(0);
  const [pickTurn, setPickTurn] = useState<'p1' | 'p2'>('p1');
  const [targetAura, setTargetAura] = useState(2);
  const [currentChoices, setCurrentChoices] = useState<PlayerCardTemplate[]>([]);
  const [p1Picks, setP1Picks] = useState<PlayerCardTemplate[]>([]);
  const [p2Picks, setP2Picks] = useState<PlayerCardTemplate[]>([]);

  const [coachChoices, setCoachChoices] = useState<Coach[]>([]);
  const [p1Coach, setP1Coach] = useState<Coach | null>(null);
  const [p2Coach, setP2Coach] = useState<Coach | null>(null);

  const stadiumClub =
    catalog.clubs.find((c) => c.id === stadiumClubId) ?? catalog.clubs[0];
  const stadiumTheme = getClubTheme(stadiumClub?.id, stadiumClub);

  const p1Club =
    p1Scope !== 'all' ? catalog.clubs.find((c) => c.id === p1Scope) : undefined;
  const p2Club =
    p2Scope !== 'all' ? catalog.clubs.find((c) => c.id === p2Scope) : undefined;

  const getPlayerPhoto = (tpl: PlayerCardTemplate) =>
    resolvePlayerPortrait(
      photos,
      tpl.id,
      tpl.photoId,
      getClubAssets(tpl.clubId).defaultPlayerPortrait,
    );

  const getCoachPhoto = (coach: Coach) =>
    resolveCoachPortrait(
      photos,
      coach.id,
      coach.photoId,
      getClubAssets(coach.clubId).defaultCoachPortrait,
    );

  const resolvePoolPlayers = (scope: string): PlayerCardTemplate[] => {
    const scoped = getPoolForScope(catalog, scope).players;
    // Guarantee at least 30 unique players even if a future custom club has < 30 cards
    if (scoped.length >= DRAFT_1V1_ROUNDS) return scoped;
    const seen = new Set(scoped.map((p) => p.id));
    return [...scoped, ...catalog.players.filter((p) => !seen.has(p.id))];
  };

  const handleP1ScopeChange = (nextScope: string) => {
    setP1Scope(nextScope);
    if (!stadiumManuallyPicked && nextScope !== 'all') {
      setStadiumClubId(nextScope);
    }
  };

  const handleBeginDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanP1 = p1Name.trim();
    const cleanP2 = p2Name.trim();
    if (!cleanP1 || !cleanP2) {
      setSetupError('Ingresá el nombre de ambos jugadores antes de comenzar.');
      return;
    }
    setSetupError(null);
    soundFx.menuConfirm(soundEnabled);

    const p1Pool = resolvePoolPlayers(p1Scope);
    const firstOffer = generateProgressiveDraft1v1Round({
      players: p1Pool,
      roundIndex: 0,
      totalRounds: DRAFT_1V1_ROUNDS,
      ownPickedIds: [],
      otherPickedIds: [],
    });

    setP1Picks([]);
    setP2Picks([]);
    setP1Coach(null);
    setP2Coach(null);
    setRoundIndex(0);
    setPickTurn('p1');
    setTargetAura(firstOffer.targetAura);
    setCurrentChoices(firstOffer.choices);
    setStage('picks');
  };

  const openCoachStageForP1 = () => {
    const choices = generateStarterCoachChoices({
      coaches: catalog.coaches,
      scope: p1Scope,
    });
    setCoachChoices(choices);
    setStage('coach_p1');
  };

  const handlePickPlayer = (tpl: PlayerCardTemplate) => {
    soundFx.summon(
      soundEnabled,
      tpl.rarity === 'legendaria' || tpl.rarity === 'epica',
    );

    if (pickTurn === 'p1') {
      const nextP1 = [...p1Picks, tpl];
      setP1Picks(nextP1);

      const p2Pool = resolvePoolPlayers(p2Scope);
      const p2Offer = generateProgressiveDraft1v1Round({
        players: p2Pool,
        roundIndex,
        totalRounds: DRAFT_1V1_ROUNDS,
        ownPickedIds: p2Picks.map((p) => p.id),
        otherPickedIds: p2Scope === p1Scope ? nextP1.map((p) => p.id) : [],
      });

      setPickTurn('p2');
      setTargetAura(p2Offer.targetAura);
      setCurrentChoices(p2Offer.choices);
    } else {
      const nextP2 = [...p2Picks, tpl];
      setP2Picks(nextP2);
      const nextRound = roundIndex + 1;

      if (nextRound >= DRAFT_1V1_ROUNDS) {
        openCoachStageForP1();
      } else {
        const p1Pool = resolvePoolPlayers(p1Scope);
        const p1Offer = generateProgressiveDraft1v1Round({
          players: p1Pool,
          roundIndex: nextRound,
          totalRounds: DRAFT_1V1_ROUNDS,
          ownPickedIds: p1Picks.map((p) => p.id),
          otherPickedIds: p1Scope === p2Scope ? nextP2.map((p) => p.id) : [],
        });

        setRoundIndex(nextRound);
        setPickTurn('p1');
        setTargetAura(p1Offer.targetAura);
        setCurrentChoices(p1Offer.choices);
      }
    }
  };

  const handleAutoCompleteRemaining = () => {
    const p1Pool = resolvePoolPlayers(p1Scope);
    const p2Pool = resolvePoolPlayers(p2Scope);
    const nextP1 = [...p1Picks];
    const nextP2 = [...p2Picks];
    let r = roundIndex;
    let turn = pickTurn;

    while (nextP1.length < DRAFT_1V1_ROUNDS || nextP2.length < DRAFT_1V1_ROUNDS) {
      if (turn === 'p1' && nextP1.length < DRAFT_1V1_ROUNDS) {
        const offer = generateProgressiveDraft1v1Round({
          players: p1Pool,
          roundIndex: r,
          totalRounds: DRAFT_1V1_ROUNDS,
          ownPickedIds: nextP1.map((p) => p.id),
          otherPickedIds: p1Scope === p2Scope ? nextP2.map((p) => p.id) : [],
        });
        if (offer.choices[0]) nextP1.push(offer.choices[0]);
        turn = 'p2';
      } else if (turn === 'p2' && nextP2.length < DRAFT_1V1_ROUNDS) {
        const offer = generateProgressiveDraft1v1Round({
          players: p2Pool,
          roundIndex: r,
          totalRounds: DRAFT_1V1_ROUNDS,
          ownPickedIds: nextP2.map((p) => p.id),
          otherPickedIds: p2Scope === p1Scope ? nextP1.map((p) => p.id) : [],
        });
        if (offer.choices[0]) nextP2.push(offer.choices[0]);
        turn = 'p1';
        r += 1;
      } else {
        break;
      }
    }

    setP1Picks(nextP1);
    setP2Picks(nextP2);
    openCoachStageForP1();
  };

  const handlePickCoach = (coach: Coach) => {
    soundFx.summon(soundEnabled, true);
    if (stage === 'coach_p1') {
      setP1Coach(coach);
      const p2PoolCoaches =
        p2Scope === p1Scope
          ? catalog.coaches.filter((c) => c.id !== coach.id)
          : catalog.coaches;
      const p2Choices = generateStarterCoachChoices({
        coaches: p2PoolCoaches.length >= 4 ? p2PoolCoaches : catalog.coaches,
        scope: p2Scope,
      });
      setCoachChoices(p2Choices);
      setStage('coach_p2');
    } else if (stage === 'coach_p2') {
      setP2Coach(coach);
      setStage('ready');
    }
  };

  const scopeLabel = (scope: string, club?: typeof p1Club) =>
    scope === 'all' ? 'Todos los clubes' : club?.name ?? scope;

  const activePickerName = pickTurn === 'p1' ? p1Name.trim() : p2Name.trim();
  const activeScope = pickTurn === 'p1' ? p1Scope : p2Scope;
  const activeClub = pickTurn === 'p1' ? p1Club : p2Club;

  const p1AuraAverage = useMemo(() => {
    if (p1Picks.length === 0) return '0.0';
    const sum = p1Picks.reduce((acc, p) => acc + p.aura, 0);
    return (sum / p1Picks.length).toFixed(1);
  }, [p1Picks]);

  const p2AuraAverage = useMemo(() => {
    if (p2Picks.length === 0) return '0.0';
    const sum = p2Picks.reduce((acc, p) => acc + p.aura, 0);
    return (sum / p2Picks.length).toFixed(1);
  }, [p2Picks]);

  return (
    <div
      className="min-h-screen bg-[#09090b] text-[#f5efe6] flex flex-col"
      style={{ backgroundImage: wagnerTheme.heroGlowBg }}
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-6 lg:px-10 py-3 sm:py-4 border-b border-amber-500/20 bg-zinc-950/90 backdrop-blur-md">
        <WagnerBrandLogo
          compact
          subtitle={`Draft 1 vs 1 · 30 Rondas Sin Repetir · ${stadiumClub?.stadiumName ?? 'Cancha Neutral'}`}
        />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-medium text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Menú
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col justify-center">
        {/* Stage 0: Setup Names, Sources (Specific Club or Todos) & Match Stadium */}
        {stage === 'setup' && (
          <form
            onSubmit={handleBeginDraft}
            className="obsidian-panel max-w-3xl w-full mx-auto rounded-2xl p-4 sm:p-8 space-y-5 sm:space-y-6 border border-amber-500/30"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold text-white uppercase">
                  Duelo Draft 1 vs 1 (30 Cartas)
                </h2>
                <p className="text-xs text-zinc-400">
                  Cada jugador elige si arma con un club puntual o mezclando todos los clubes disponibles, en Aura ascendente y sin repetir cartas.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Player 1 Setup */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-400/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="draft-p1-name"
                    className="block text-xs font-bold uppercase tracking-wider text-sky-300"
                  >
                    Jugador 1 (Local)
                  </label>
                  {p1Club ? (
                    <ClubCrest club={p1Club} size={24} />
                  ) : (
                    <Shuffle className="w-4 h-4 text-amber-300" />
                  )}
                </div>
                <input
                  id="draft-p1-name"
                  type="text"
                  maxLength={20}
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-zinc-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="draft-p1-scope"
                    className="block text-[11px] font-semibold text-zinc-400"
                  >
                    Origen de cartas de {p1Name.trim() || 'Jugador 1'}
                  </label>
                  <select
                    id="draft-p1-scope"
                    aria-label="Club o Todos Jugador 1"
                    value={p1Scope}
                    onChange={(e) => handleP1ScopeChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black border border-zinc-700 text-xs font-semibold text-zinc-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="all">
                      Todos los clubes mezclados ({catalog.players.length} cartas)
                    </option>
                    {catalog.clubs.map((c) => {
                      const count = catalog.players.filter(
                        (p) => p.clubId === c.id,
                      ).length;
                      return (
                        <option key={c.id} value={c.id}>
                          Solo {c.name} ({count} cartas)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Player 2 Setup */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-400/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="draft-p2-name"
                    className="block text-xs font-bold uppercase tracking-wider text-amber-300"
                  >
                    Jugador 2 (Tu Amigo)
                  </label>
                  {p2Club ? (
                    <ClubCrest club={p2Club} size={24} />
                  ) : (
                    <Shuffle className="w-4 h-4 text-amber-300" />
                  )}
                </div>
                <input
                  id="draft-p2-name"
                  type="text"
                  maxLength={20}
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  placeholder="Nombre de tu amigo"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-zinc-700 text-white text-sm focus:outline-none focus:border-amber-400"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="draft-p2-scope"
                    className="block text-[11px] font-semibold text-zinc-400"
                  >
                    Origen de cartas de {p2Name.trim() || 'Jugador 2'}
                  </label>
                  <select
                    id="draft-p2-scope"
                    aria-label="Club o Todos Jugador 2"
                    value={p2Scope}
                    onChange={(e) => setP2Scope(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black border border-zinc-700 text-xs font-semibold text-zinc-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="all">
                      Todos los clubes mezclados ({catalog.players.length} cartas)
                    </option>
                    {catalog.clubs.map((c) => {
                      const count = catalog.players.filter(
                        (p) => p.clubId === c.id,
                      ).length;
                      return (
                        <option key={c.id} value={c.id}>
                          Solo {c.name} ({count} cartas)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </div>

            {/* Stadium Picker Before Kickoff */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <ClubCrest club={stadiumClub} size={34} />
                <div className="min-w-0">
                  <label
                    htmlFor="draft-stadium-select"
                    className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Estadio del Partido 1 vs 1
                  </label>
                  <p className="text-[11px] text-zinc-400 truncate">
                    Se cargará la cancha y ambientación 3D del estadio elegido.
                  </p>
                </div>
              </div>

              <select
                id="draft-stadium-select"
                aria-label="Estadio del partido"
                value={stadiumClubId}
                onChange={(e) => {
                  setStadiumClubId(e.target.value);
                  setStadiumManuallyPicked(true);
                }}
                className="w-full sm:w-auto sm:min-w-[260px] px-3.5 py-2.5 rounded-lg bg-black border border-zinc-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {catalog.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.stadiumName} ({c.shortName})
                  </option>
                ))}
              </select>
            </div>

            {/* Rules Summary */}
            <div className="rounded-xl bg-black/50 border border-white/10 p-4 space-y-2 text-xs text-zinc-300">
              <div className="font-bold text-amber-300 uppercase tracking-wider">
                Reglas del Draft 1 vs 1
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 tabular-nums">
                <div className="p-2 rounded-lg bg-zinc-900 border border-white/10 text-center">
                  <div className="font-display text-lg font-bold text-white">30</div>
                  <div className="text-[11px] text-zinc-400">Rondas por jugador</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-white/10 text-center">
                  <div className="font-display text-lg font-bold text-white">4</div>
                  <div className="text-[11px] text-zinc-400">Opciones por turno</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-white/10 text-center">
                  <div className="font-display text-lg font-bold text-amber-300">
                    ↑ Aura
                  </div>
                  <div className="text-[11px] text-zinc-400">Orden ascendente</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-white/10 text-center">
                  <div className="font-display text-lg font-bold text-emerald-400">
                    0 Rep.
                  </div>
                  <div className="text-[11px] text-zinc-400">Sin cartas repetidas</div>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 pt-1">
                Al completar las 30 cartas, cada jugador elige <strong>1 Director Técnico entre 4 opciones</strong> (mezcladas si eligieron Todos los clubes). Al terminar el partido pueden jugar revancha directa.
              </p>
            </div>

            {setupError && (
              <p className="text-xs font-semibold text-rose-400">{setupError}</p>
            )}

            <button
              type="submit"
              data-testid="draft-start-btn"
              className={`w-full py-3.5 rounded-xl font-display text-xl uppercase tracking-wider shadow-xl inline-flex items-center justify-center gap-2 cursor-pointer ${wagnerTheme.primaryBtn}`}
            >
              <Layers className="w-5 h-5" />
              Empezar Draft de 30 Cartas
            </button>
          </form>
        )}

        {/* Stage 1: 30 Rounds Alternating Ascending-Aura Picks (No Repeats) */}
        {stage === 'picks' && (
          <div className="space-y-5" data-testid="draft-picks-stage">
            <div className="obsidian-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border border-amber-500/25">
              <div className="flex items-center gap-3">
                {activeClub ? (
                  <ClubCrest club={activeClub} size={38} />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300">
                    <Shuffle className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 tabular-nums">
                    <span>
                      Ronda {roundIndex + 1} de {DRAFT_1V1_ROUNDS}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-300">~{targetAura} Aura</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-300">
                      {scopeLabel(activeScope, activeClub)}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase mt-0.5">
                    Turno de elegir:{' '}
                    <span
                      className={
                        pickTurn === 'p1' ? 'text-sky-300' : 'text-amber-300'
                      }
                    >
                      {activePickerName}
                    </span>
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                  Sin repetidas · 4 opciones
                </span>
                <button
                  type="button"
                  data-testid="draft-1v1-autocomplete"
                  onClick={handleAutoCompleteRemaining}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/45 text-xs font-bold text-amber-300 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Completar rápido
                </button>
              </div>
            </div>

            {/* 4 Distinct Card Choices */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 justify-items-center py-1">
              {currentChoices.map((tpl, idx) => {
                const cardClub = catalog.clubs.find((c) => c.id === tpl.clubId);
                return (
                  <div
                    key={tpl.id}
                    className="flex flex-col items-center gap-2 w-full max-w-[162px] sm:max-w-[200px] max-[400px]:[&>button:first-child]:!w-[150px] max-[400px]:[&>button:first-child]:!h-[222px]"
                  >
                    <FootballCard
                      size="md"
                      name={tpl.name}
                      position={tpl.position}
                      aura={tpl.aura}
                      attack={tpl.attack}
                      defense={tpl.defense}
                      effect={tpl.effect}
                      effectDescription={tpl.effectDescription}
                      rarity={tpl.rarity}
                      photoUrl={getPlayerPhoto(tpl)}
                      fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                        tpl.id,
                        getClubAssets(tpl.clubId).defaultPlayerPortrait,
                      )}
                      club={cardClub}
                      showDescription
                      holo={tpl.rarity === 'legendaria'}
                      onClick={() => handlePickPlayer(tpl)}
                      ariaLabel={`Elegir a ${tpl.name} (${tpl.position}, Aura ${tpl.aura}, ${tpl.attack}/${tpl.defense})`}
                    />
                    <button
                      type="button"
                      data-testid={`draft-1v1-choice-${idx}`}
                      onClick={() => handlePickPlayer(tpl)}
                      className={`w-full min-h-[42px] py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                        pickTurn === 'p1'
                          ? 'bg-sky-600 hover:bg-sky-500 text-white'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      }`}
                    >
                      Fichar (Aura {tpl.aura})
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Dual Picked Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
              <div
                className={`obsidian-panel rounded-xl p-3.5 border ${
                  pickTurn === 'p1' ? 'border-sky-400/65' : 'border-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold uppercase text-sky-300">
                    {p1Name} · {scopeLabel(p1Scope, p1Club)}
                  </span>
                  <span className="text-zinc-300 font-bold">
                    {p1Picks.length}/{DRAFT_1V1_ROUNDS} · Prom. {p1AuraAverage}A
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {p1Picks.length === 0 ? (
                    <span className="text-[11px] text-zinc-500">
                      Sin elegidos todavía
                    </span>
                  ) : (
                    p1Picks.map((p) => (
                      <span
                        key={p.id}
                        className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-200"
                      >
                        {p.name} ({p.aura}A)
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div
                className={`obsidian-panel rounded-xl p-3.5 border ${
                  pickTurn === 'p2' ? 'border-amber-400/65' : 'border-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold uppercase text-amber-300">
                    {p2Name} · {scopeLabel(p2Scope, p2Club)}
                  </span>
                  <span className="text-zinc-300 font-bold">
                    {p2Picks.length}/{DRAFT_1V1_ROUNDS} · Prom. {p2AuraAverage}A
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {p2Picks.length === 0 ? (
                    <span className="text-[11px] text-zinc-500">
                      Sin elegidos todavía
                    </span>
                  ) : (
                    p2Picks.map((p) => (
                      <span
                        key={p.id}
                        className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-200"
                      >
                        {p.name} ({p.aura}A)
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage 2: Final Coach Selection (1 of 4 at the end of 30 picks) */}
        {(stage === 'coach_p1' || stage === 'coach_p2') && (
          <div className="space-y-6" data-testid="draft-1v1-coach-stage">
            <div className="text-center space-y-2">
              <div
                className={`inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  stage === 'coach_p1'
                    ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                    : 'bg-amber-500/15 border-amber-400 text-amber-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                30 Cartas Completas · Elección Final de DT (1 de 4)
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white uppercase">
                Elige DT:{' '}
                <span
                  className={
                    stage === 'coach_p1' ? 'text-sky-300' : 'text-amber-300'
                  }
                >
                  {stage === 'coach_p1' ? p1Name : p2Name}
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                {stage === 'coach_p1'
                  ? `Origen: ${scopeLabel(p1Scope, p1Club)}`
                  : `Origen: ${scopeLabel(p2Scope, p2Club)}`}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
              {coachChoices.map((coach, idx) => {
                const coachClub = catalog.clubs.find(
                  (c) => c.id === coach.clubId,
                );
                return (
                  <button
                    key={coach.id}
                    type="button"
                    data-testid={`draft-1v1-coach-${idx}`}
                    onClick={() => handlePickCoach(coach)}
                    className="obsidian-panel rounded-2xl p-4 text-left border-2 border-white/10 hover:border-amber-400 hover:-translate-y-1 transition-all cursor-pointer flex flex-col gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={getCoachPhoto(coach)}
                        alt={coach.name}
                        decoding="async"
                        referrerPolicy={isExternalHttpUrl(getCoachPhoto(coach)) ? 'no-referrer' : undefined}
                        className="w-14 h-16 rounded-xl object-cover object-top border border-amber-400/60 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {coachClub && <ClubCrest club={coachClub} size={14} />}
                          <span className="text-[10px] font-bold uppercase text-zinc-400">
                            {coachClub?.shortName ?? ''}
                          </span>
                        </div>
                        <div className="font-display text-xl font-bold text-white leading-tight truncate">
                          {coach.name}
                        </div>
                        <div className="text-[11px] text-amber-300 font-semibold truncate">
                          &ldquo;{coach.nickname}&rdquo;
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-black/55 border border-white/10 space-y-1 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-amber-400 uppercase truncate">
                          Órdenes del DT
                        </span>
                        <span className="px-2 py-0.5 rounded bg-sky-700 text-white text-[10px] font-bold tabular-nums shrink-0">
                          1A c/u
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        1A: +1 Armadura acumulable · 1A: Ataque 1 a carta o DT rival (1 vez c/u por turno).
                      </p>
                    </div>

                    <span className="text-center py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-bold text-amber-300 uppercase tracking-wider">
                      Elegir DT
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stage 3: Ready to Kick Off */}
        {stage === 'ready' && p1Coach && p2Coach && (
          <div className="obsidian-panel max-w-5xl w-full mx-auto rounded-2xl p-6 sm:p-8 space-y-6 border border-amber-500/35">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400 text-emerald-300 text-xs font-bold uppercase">
                <CheckCircle2 className="w-4 h-4" />
                Planteles Completos (30 Cartas Únicas c/u)
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase">
                ¡Draft Finalizado! Todo Listo para Jugar
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300">
                Estadio:{' '}
                <strong className="text-amber-300">
                  {stadiumClub?.stadiumName ?? stadiumTheme.stadiumTitle}
                </strong>{' '}
                · Arranca {p1Name} y luego sigue {p2Name}.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-zinc-950 border border-sky-400/45 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold text-sky-300">
                    {p1Name} · {scopeLabel(p1Scope, p1Club)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    DT {p1Coach.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {p1Picks.map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                    >
                      {p.name} · {p.aura}A
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-amber-400/45 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold text-amber-300">
                    {p2Name} · {scopeLabel(p2Scope, p2Club)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    DT {p2Coach.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {p2Picks.map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                    >
                      {p.name} · {p.aura}A
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="draft-launch-match-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onStartDraftMatch({
                  player1Name: p1Name.trim(),
                  player2Name: p2Name.trim(),
                  player1ClubId:
                    p1Scope !== 'all' ? p1Scope : p1Coach.clubId || defaultClubId,
                  player2ClubId:
                    p2Scope !== 'all' ? p2Scope : p2Coach.clubId || defaultClubId,
                  stadiumClubId,
                  player1CoachId: p1Coach.id,
                  player2CoachId: p2Coach.id,
                  player1FullDeckIds: p1Picks.map((p) => p.id),
                  player2FullDeckIds: p2Picks.map((p) => p.id),
                });
              }}
              className={`w-full py-4 rounded-xl font-display text-xl uppercase tracking-wider shadow-2xl inline-flex items-center justify-center gap-2.5 cursor-pointer ${wagnerTheme.primaryBtn}`}
            >
              <Play className="w-5 h-5 fill-current" />
              <Swords className="w-5 h-5" />
              ¡Salir a la Cancha! (1 vs 1)
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
