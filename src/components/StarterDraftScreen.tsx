import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Layers, Shuffle, Trophy, Wand2 } from 'lucide-react';
import { GAME_ASSETS, getClubAssets } from '../data/assets';
import {
  generateProgressiveStarterDraftRound,
  generateStarterCoachChoices,
  getPoolForScope,
  STARTER_DRAFT_ROUNDS,
} from '../engine/deckBuilder';
import {
  CatalogData,
  Coach,
  PlayerCardTemplate,
  Profile,
} from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import {
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { CardBiographyModal, InspectedBioTarget } from './CardBiographyModal';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface StarterDraftScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  soundEnabled?: boolean;
  onCompleteDraft: (params: {
    draftedCardIds: string[];
    coach: Coach;
    goToDeckBuilder: boolean;
  }) => Promise<void>;
  onSkipToMenu: () => void;
}

export const StarterDraftScreen: React.FC<StarterDraftScreenProps> = ({
  catalog,
  profile,
  photos,
  soundEnabled = true,
  onCompleteDraft,
  onSkipToMenu,
}) => {
  const [draftedCardIds, setDraftedCardIds] = useState<string[]>([]);
  const [draftRoundSeed, setDraftRoundSeed] = useState<number>(1);
  const [phase, setPhase] = useState<'cards' | 'coach'>('cards');
  const [selectedCoachId, setSelectedCoachId] = useState<string>('');
  const [inspectedTarget, setInspectedTarget] =
    useState<InspectedBioTarget | null>(null);
  const [saving, setSaving] = useState(false);

  const pool = useMemo(() => getPoolForScope(catalog, 'all'), [catalog]);

  const pickedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const id of draftedCardIds) {
      counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }, [draftedCardIds]);

  const currentRoundIndex = Math.min(
    STARTER_DRAFT_ROUNDS - 1,
    draftedCardIds.length,
  );

  const currentOffer = useMemo(() => {
    if (phase !== 'cards') {
      return { targetAura: 2, choices: [] as PlayerCardTemplate[] };
    }
    return generateProgressiveStarterDraftRound({
      players: pool.players,
      roundIndex: currentRoundIndex,
      totalRounds: STARTER_DRAFT_ROUNDS,
      pickedCounts,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentRoundIndex, pool.players, draftRoundSeed]);

  const coachChoices = useMemo(() => {
    if (phase !== 'coach') return [] as Coach[];
    return generateStarterCoachChoices({
      coaches: catalog.coaches,
      scope: 'all',
    });
  }, [phase, catalog.coaches]);

  // Live Aura Curve visualization across the 30 drafted picks
  const auraBuckets = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const id of draftedCardIds) {
      const card = catalog.players.find((p) => p.id === id);
      if (!card) continue;
      const bucket = Math.min(6, Math.max(1, card.aura));
      counts[bucket] = (counts[bucket] ?? 0) + 1;
    }
    return [1, 2, 3, 4, 5, 6].map((b) => ({
      bucket: b,
      label: b === 6 ? '6+' : String(b),
      qty: counts[b] ?? 0,
    }));
  }, [catalog.players, draftedCardIds]);

  const handlePickCard = (card: PlayerCardTemplate) => {
    soundFx.cardDraw(soundEnabled);
    const nextCards = [...draftedCardIds, card.id];
    setDraftedCardIds(nextCards);
    if (nextCards.length >= STARTER_DRAFT_ROUNDS) {
      setPhase('coach');
    } else {
      setDraftRoundSeed((s) => s + 1);
    }
  };

  const handleAutoCompleteRemaining = () => {
    soundFx.menuConfirm(soundEnabled);
    const nextCards = [...draftedCardIds];
    const counts: Record<string, number> = { ...pickedCounts };
    while (nextCards.length < STARTER_DRAFT_ROUNDS) {
      const offer = generateProgressiveStarterDraftRound({
        players: pool.players,
        roundIndex: nextCards.length,
        totalRounds: STARTER_DRAFT_ROUNDS,
        pickedCounts: counts,
      });
      const pick = offer.choices[0];
      if (!pick) break;
      nextCards.push(pick.id);
      counts[pick.id] = (counts[pick.id] ?? 0) + 1;
    }
    setDraftedCardIds(nextCards);
    setPhase('coach');
  };

  const handleFinalize = async (goToDeckBuilder: boolean) => {
    if (saving) return;
    const chosenCoach =
      coachChoices.find((c) => c.id === selectedCoachId) ??
      coachChoices[0] ??
      catalog.coaches[0];
    if (!chosenCoach) return;
    setSaving(true);
    try {
      soundFx.victory(soundEnabled);
      await onCompleteDraft({
        draftedCardIds,
        coach: chosenCoach,
        goToDeckBuilder,
      });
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

  const getCoachPhoto = (coach: Coach) =>
    resolveCoachPortrait(
      photos,
      coach.id,
      coach.photoId,
      getClubAssets(coach.clubId).defaultCoachPortrait,
    );

  return (
    <div
      data-testid="starter-draft-screen"
      className="relative min-h-screen w-full flex flex-col justify-between text-[#f5ebd6] overflow-x-hidden bg-[#150e08]"
    >
      {/* Tactile Tabletop Surface */}
      <img
        src={GAME_ASSETS.menuOakTable}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0d0905]/85 via-[#0d0905]/55 to-[#0d0905]/92"
      />

      {/* Clean Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 border-b border-[#c8a355]/25 bg-[#120d08]/90">
        <WagnerBrandLogo compact subtitle="Armado de Plantel Inicial" />

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-amber-200/85 font-medium">
            Técnico: <strong className="text-white">{profile.name}</strong>
          </span>
          <button
            type="button"
            data-testid="starter-draft-skip-btn"
            onClick={onSkipToMenu}
            className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#241b13] hover:bg-[#33261a] border border-[#c8a355]/35 text-xs font-semibold text-amber-100 cursor-pointer transition-colors whitespace-nowrap"
          >
            Ir al Menú con Plantel Base
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col justify-center">
        <div className="rounded-2xl border-2 border-[#c8a355]/45 bg-[#16100b]/95 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-4 sm:p-6 space-y-5">
          {/* Intro Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8a355]/20 pb-3.5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                ¡Tutorial Superado! · Paso Siguiente
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white uppercase leading-tight">
                {phase === 'cards'
                  ? 'Elegí tus 30 Cartas Iniciales (8 Clubes)'
                  : 'Cerrá tu Plantel: Elegí a tu Director Técnico'}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                {phase === 'cards'
                  ? 'En cada ronda elegí 1 de 4 futbolistas históricos para conocer la variedad de estilos y clubes. Tocá «Historia» si querés leer quién es antes de elegir.'
                  : 'Ya elegiste tus 30 futbolistas. Ahora seleccioná 1 de estos 4 Directores Técnicos para salir a la cancha.'}
              </p>
            </div>
          </div>

          {phase === 'cards' ? (
            <div className="space-y-4">
              {/* Progress + Mini Aura Curve */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#100b07] border border-[#c8a355]/25 rounded-xl p-3.5">
                <div className="md:col-span-5 flex items-center gap-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Cartas Elegidas
                    </div>
                    <div
                      data-testid="starter-draft-progress"
                      className="font-display text-2xl font-bold text-amber-300 tabular-nums"
                    >
                      {draftedCardIds.length} / {STARTER_DRAFT_ROUNDS}
                    </div>
                  </div>
                  <div className="h-9 w-px bg-[#c8a355]/20" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Ronda · Aura Sugerida
                    </div>
                    <div className="font-display text-2xl font-bold text-sky-300 tabular-nums">
                      ~{currentOffer.targetAura} Aura
                    </div>
                  </div>
                </div>

                {/* Live Aura Curve */}
                <div className="md:col-span-4 flex items-end justify-center gap-1.5 h-12 px-2">
                  {auraBuckets.map((b) => {
                    const heightPct = Math.min(100, Math.round((b.qty / 8) * 100));
                    return (
                      <div
                        key={b.bucket}
                        className="flex-1 flex flex-col items-center justify-end h-full"
                      >
                        <div className="text-[10px] font-mono font-bold text-amber-200 tabular-nums leading-none mb-0.5">
                          {b.qty > 0 ? b.qty : ''}
                        </div>
                        <div className="w-full max-w-[20px] flex-1 bg-[#1e1610] rounded-t flex items-end overflow-hidden">
                          <div
                            className="w-full bg-amber-400 transition-all duration-200"
                            style={{ height: `${Math.max(b.qty > 0 ? 18 : 6, heightPct)}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-bold text-zinc-400 mt-0.5">
                          {b.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="md:col-span-3 flex justify-end">
                  <button
                    type="button"
                    data-testid="starter-draft-autocomplete-btn"
                    onClick={handleAutoCompleteRemaining}
                    className="w-full md:w-auto px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#271d14] hover:bg-[#38291c] border border-[#c8a355]/50 text-xs font-bold text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Wand2 className="w-3.5 h-3.5 shrink-0" />
                    Completar rápido ({STARTER_DRAFT_ROUNDS - draftedCardIds.length})
                  </button>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-[#100b07] overflow-hidden border border-[#c8a355]/25">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-200"
                  style={{
                    width: `${Math.round(
                      (draftedCardIds.length / STARTER_DRAFT_ROUNDS) * 100,
                    )}%`,
                  }}
                />
              </div>

              {/* 4 Draft Choices */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 justify-items-center py-2">
                {currentOffer.choices.map((card, idx) => {
                  const cardClub = catalog.clubs.find((c) => c.id === card.clubId);
                  const countSoFar = pickedCounts[card.id] ?? 0;
                  return (
                    <div
                      key={`${currentRoundIndex}-${card.id}`}
                      className="flex flex-col items-center gap-2 w-full max-w-[172px]"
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
                        photoUrl={getPlayerPhoto(card)}
                        fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                          card.id,
                          getClubAssets(card.clubId).defaultPlayerPortrait,
                        )}
                        club={cardClub}
                        showDescription
                        onClick={() => handlePickCard(card)}
                        ariaLabel={`Elegir ${card.name} (Aura ${card.aura})`}
                      />
                      <div className="w-full flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`post-tutorial-draft-choice-${idx}`}
                          onClick={() => handlePickCard(card)}
                          className="flex-1 min-h-[40px] py-1.5 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold cursor-pointer transition-colors"
                        >
                          Elegir {countSoFar > 0 ? '(2ª)' : ''}
                        </button>
                        <button
                          type="button"
                          data-testid={`post-tutorial-draft-bio-${idx}`}
                          onClick={() =>
                            setInspectedTarget({ kind: 'player', card })
                          }
                          aria-label={`Ver historia de ${card.name}`}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#241b13] hover:bg-[#35271b] border border-[#c8a355]/45 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>Historia</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 pt-1 border-t border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <Shuffle className="w-3.5 h-3.5 text-amber-400" />
                  Plantel mixto de los 8 clubes · Máximo 2 copias por jugador
                </span>
                <span className="tabular-nums">
                  Ronda {Math.min(STARTER_DRAFT_ROUNDS, draftedCardIds.length + 1)} de{' '}
                  {STARTER_DRAFT_ROUNDS}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {coachChoices.map((coach, idx) => {
                  const cClub = catalog.clubs.find((c) => c.id === coach.clubId);
                  const cTheme = getClubTheme(cClub?.id, cClub);
                  const isPicked =
                    (selectedCoachId || coachChoices[0]?.id) === coach.id;
                  return (
                    <div
                      key={coach.id}
                      className={`flex flex-col justify-between p-3.5 rounded-xl border-2 transition-all ${
                        isPicked
                          ? 'bg-[#281e13] border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.28)]'
                          : 'bg-[#110c08] border-[#c8a355]/25 hover:border-[#c8a355]/60'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`post-tutorial-coach-choice-${idx}`}
                        onClick={() => {
                          soundFx.menuHover(soundEnabled);
                          setSelectedCoachId(coach.id);
                        }}
                        className="text-left cursor-pointer space-y-2.5"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden border border-white/15 bg-zinc-900">
                          <img
                            src={getCoachPhoto(coach)}
                            alt={coach.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-transparent" />
                          {cClub && (
                            <div className="absolute top-2 right-2">
                              <ClubCrest club={cClub} size={24} />
                            </div>
                          )}
                          <div className="absolute inset-x-0 bottom-0 p-2.5">
                            <div className="font-display text-lg font-bold text-white leading-tight">
                              {coach.name}
                            </div>
                            <div
                              className={`text-[11px] font-semibold ${cTheme.accentText}`}
                            >
                              {cClub?.shortName ?? ''} · {coach.nickname}
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-300 leading-snug">
                          Órdenes (1 Aura c/u): +1 Armadura acumulable o Ataque de 1 daño.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInspectedTarget({ kind: 'coach', coach })}
                        className="mt-2.5 w-full min-h-[36px] px-2.5 py-1 rounded-lg bg-[#241b13] hover:bg-[#35271b] border border-[#c8a355]/35 text-xs font-semibold text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Ver Historia del DT
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={saving}
                  data-testid="post-tutorial-go-deckbuilder-btn"
                  onClick={() => void handleFinalize(true)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#241b13] hover:bg-[#34261a] border border-[#c8a355]/50 text-amber-100 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Layers className="w-4 h-4 text-amber-300" />
                  Guardar y Ajustar en Armador
                </button>
                <button
                  type="button"
                  disabled={saving}
                  data-testid="post-tutorial-finish-draft-btn"
                  onClick={() => void handleFinalize(false)}
                  className="min-h-[46px] px-7 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-105 text-stone-950 font-display text-base font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
                >
                  <Trophy className="w-4 h-4" />
                  {saving ? 'Guardando...' : 'Guardar Plantel e Ir al Menú'}
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {inspectedTarget && (
        <CardBiographyModal
          target={inspectedTarget}
          catalog={catalog}
          photos={photos}
          onClose={() => setInspectedTarget(null)}
        />
      )}
    </div>
  );
};
