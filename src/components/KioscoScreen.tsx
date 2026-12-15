import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Coins,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Square,
  Target,
  Trophy,
  Volume2,
  Wand2,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { resolveCardClub } from '../data/kioscoCatalog';
import {
  checkKioscoCardUnlock,
  countReadyMilestones,
  evaluateKioscoMilestones,
  getTrackedKioscoCardProgress,
  KIOSCO_REWARDS,
  normalizeKioscoProgress,
} from '../engine/kioscoEngine';
import { CatalogData, PlayerCardTemplate, Profile } from '../types/game';
import { getWagnerTheme } from '../utils/clubTheme';
import {
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';

interface KioscoScreenProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  onRedeemCard: (
    card: PlayerCardTemplate,
  ) => Promise<{ ok: boolean; message: string }>;
  onClaimMilestone: (
    milestoneId: string,
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleTrackCard: (cardId: string) => Promise<void>;
  onOpenDecks?: () => void;
  onBack: () => void;
}

type KioscoTab = 'vidriera' | 'hitos' | 'reglas';
type KioscoFilter = 'all' | 'jugadores' | 'dt' | 'hechizos';

const CATEGORY_META = {
  partidos: {
    label: 'Partidos Oficiales',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
  },
  torre: {
    label: 'La Torre',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  },
  historia: {
    label: 'Modo Historia',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  },
  album: {
    label: 'Colección',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/35',
  },
} as const;

export const KioscoScreen: React.FC<KioscoScreenProps> = ({
  catalog,
  profile,
  photos,
  onRedeemCard,
  onClaimMilestone,
  onToggleTrackCard,
  onOpenDecks,
  onBack,
}) => {
  const theme = getWagnerTheme();
  const [activeTab, setActiveTab] = useState<KioscoTab>('vidriera');
  const [categoryFilter, setCategoryFilter] = useState<KioscoFilter>('all');
  const [statusBanner, setStatusBanner] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [playingAudioCardId, setPlayingAudioCardId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      soundFx.stopPreviewAudio();
    };
  }, []);

  const handleToggleCardAudio = (cardId: string, audioSource: string) => {
    if (playingAudioCardId === cardId) {
      soundFx.stopPreviewAudio();
      setPlayingAudioCardId(null);
      return;
    }
    setPlayingAudioCardId(cardId);
    soundFx.playPreviewAudio(audioSource, () => {
      setPlayingAudioCardId((prev) => (prev === cardId ? null : prev));
    });
  };

  const kiosco = useMemo(
    () => normalizeKioscoProgress(profile.kiosco),
    [profile.kiosco],
  );
  const kioscoCards = useMemo(
    () => catalog.kioscoCards ?? [],
    [catalog.kioscoCards],
  );
  const milestones = useMemo(
    () => evaluateKioscoMilestones(profile),
    [profile],
  );
  const readyMilestones = useMemo(
    () => countReadyMilestones(profile),
    [profile],
  );
  const trackedProgress = useMemo(
    () => getTrackedKioscoCardProgress(profile, kioscoCards, catalog),
    [catalog, kioscoCards, profile],
  );

  const filteredCards = useMemo(() => {
    if (categoryFilter === 'all') return kioscoCards;
    if (categoryFilter === 'hechizos') {
      return kioscoCards.filter(
        (c) => c.cardKind === 'hechizo' || c.clubId === 'hechizos',
      );
    }
    if (categoryFilter === 'dt') {
      return kioscoCards.filter((c) => c.cardKind === 'dt' || c.clubId === 'dt');
    }
    return kioscoCards.filter(
      (c) =>
        c.cardKind !== 'hechizo' &&
        c.cardKind !== 'dt' &&
        c.clubId !== 'hechizos' &&
        c.clubId !== 'dt',
    );
  }, [categoryFilter, kioscoCards]);

  const handleClaim = async (milestoneId: string) => {
    setBusyId(milestoneId);
    try {
      const res = await onClaimMilestone(milestoneId);
      if (res.ok) {
        soundFx.crowdRoar(true);
        setStatusBanner({ type: 'ok', text: res.message });
      } else {
        setStatusBanner({ type: 'error', text: res.message });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRedeem = async (card: PlayerCardTemplate) => {
    setBusyId(card.id);
    try {
      const res = await onRedeemCard(card);
      if (res.ok) {
        soundFx.crowdRoar(true);
        setStatusBanner({ type: 'ok', text: res.message });
      } else {
        setStatusBanner({ type: 'error', text: res.message });
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="min-h-screen text-[#f5efe6] flex flex-col bg-[#080706]"
      style={{
        background: `${theme.heroGlowBg}, linear-gradient(to bottom, #090806, #110d07, #080706)`,
      }}
    >
      {/* Header */}
      <header className="border-b border-amber-500/25 bg-zinc-950/95 sticky top-0 z-30 px-3 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 border border-amber-100/60 flex items-center justify-center text-stone-950 shadow-lg shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wider text-amber-100 truncate">
                Kiosco del Álbum
              </h1>
              <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
                Canje directo sin azar · 1 copia única por mazo · Sin sobres aleatorios
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Coins Balance */}
            <div
              data-testid="kiosco-coins-balance"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-950/75 border border-amber-400/50 text-amber-200 font-display font-bold text-sm tabular-nums shadow"
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{kiosco.coins}</span>
              <span className="text-[11px] font-sans font-semibold text-amber-300/85 uppercase">
                Monedas
              </span>
            </div>

            {onOpenDecks && (
              <button
                type="button"
                onClick={onOpenDecks}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-amber-200 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                Mazos
              </button>
            )}

            <button
              type="button"
              data-testid="kiosco-back-btn"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Menú
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-3 sm:px-6 py-5 space-y-5 flex-1">
        {/* Top Sub-Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-zinc-950 border border-amber-500/25 text-xs font-bold">
            <button
              type="button"
              data-testid="kiosco-tab-vidriera"
              onClick={() => {
                soundFx.menuHover(true);
                setActiveTab('vidriera');
              }}
              className={`px-3.5 py-2 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'vidriera'
                  ? 'bg-amber-500 text-stone-950 font-black'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Vidriera ({kioscoCards.length})
            </button>
            <button
              type="button"
              data-testid="kiosco-tab-hitos"
              onClick={() => {
                soundFx.menuHover(true);
                setActiveTab('hitos');
              }}
              className={`px-3.5 py-2 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'hitos'
                  ? 'bg-amber-500 text-stone-950 font-black'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Hitos del Álbum
              {readyMilestones > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-stone-950 text-[10px] font-black tabular-nums">
                  +{readyMilestones}
                </span>
              )}
            </button>
            <button
              type="button"
              data-testid="kiosco-tab-reglas"
              onClick={() => {
                soundFx.menuHover(true);
                setActiveTab('reglas');
              }}
              className={`px-3.5 py-2 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'reglas'
                  ? 'bg-amber-500 text-stone-950 font-black'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Sistema de Monedas
            </button>
          </div>

          <div className="text-xs text-zinc-400 tabular-nums">
            Canjeadas:{' '}
            <strong className="text-amber-300">
              {kiosco.ownedKioscoCardIds.length}
            </strong>{' '}
            · Total ganado:{' '}
            <strong className="text-amber-200">{kiosco.totalCoinsEarned}</strong> Monedas
          </div>
        </div>

        {/* Status Toast */}
        {statusBanner && (
          <div
            data-testid="kiosco-status-banner"
            className={`px-4 py-3 rounded-xl border text-xs font-semibold ${
              statusBanner.type === 'ok'
                ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
                : 'bg-rose-950/90 border-rose-500/60 text-rose-200'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        {/* Active Tracked Card Bar */}
        {trackedProgress && (
          <section
            data-testid="kiosco-tracked-banner"
            className="rounded-2xl bg-gradient-to-r from-amber-950/60 via-zinc-950 to-zinc-950 border border-amber-400/45 p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                  Siguiendo en Lista de Deseos
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {trackedProgress.card.name} ·{' '}
                  <span className="text-amber-300 tabular-nums">
                    {trackedProgress.coins} / {trackedProgress.price} Monedas
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400">
                  {trackedProgress.missingCoins > 0
                    ? `Te faltan ${trackedProgress.missingCoins} Monedas`
                    : trackedProgress.unlockStatus.unlocked
                      ? '¡Ya podés canjearla en la vidriera!'
                      : `Monedas listas · Hazaña: ${trackedProgress.unlockStatus.label}`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex-1 sm:w-44 h-2.5 rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                  style={{ width: `${trackedProgress.percent}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onToggleTrackCard(trackedProgress.card.id)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-semibold text-zinc-300 cursor-pointer shrink-0"
              >
                Dejar de seguir
              </button>
            </div>
          </section>
        )}

        {/* TAB 1: VIDRIERA */}
        {activeTab === 'vidriera' && (
          <section className="space-y-4">
            {/* Category Filter Strip (3 Categorías + Todas) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Categorías del Kiosco"
                className="flex flex-wrap items-center gap-1.5 text-xs font-bold"
              >
                {(
                  [
                    { id: 'all', label: `Todas (${kioscoCards.length})` },
                    {
                      id: 'jugadores',
                      label: `Cartas de Jugadores (${kioscoCards.filter((c) => c.cardKind !== 'hechizo' && c.cardKind !== 'dt' && c.clubId !== 'hechizos' && c.clubId !== 'dt').length})`,
                    },
                    {
                      id: 'dt',
                      label: `Cartas de DT (${kioscoCards.filter((c) => c.cardKind === 'dt' || c.clubId === 'dt').length})`,
                    },
                    {
                      id: 'hechizos',
                      label: `Cartas de Hechizo (${kioscoCards.filter((c) => c.cardKind === 'hechizo' || c.clubId === 'hechizos').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`kiosco-filter-${tab.id}`}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                      categoryFilter === tab.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {kioscoCards.length === 0 ? (
              <div
                data-testid="kiosco-empty-showcase"
                className="rounded-3xl border border-amber-500/30 bg-zinc-950/90 p-6 sm:p-10 text-center space-y-5"
              >
                <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <Wand2 className="w-7 h-7" />
                </div>
                <div className="max-w-xl mx-auto space-y-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase tracking-wide">
                    Vidriera del Kiosco Lista
                  </h2>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Todavía no hay cartas cargadas en el catálogo del Kiosco. Acá van a
                    aparecer las figuritas exclusivas de{' '}
                    <strong className="text-sky-300">Otros Clubes y Leyendas</strong> y las{' '}
                    <strong className="text-violet-300">Cartas Hechizo</strong> para
                    canjear directamente con tus Monedas y hazañas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
                  <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-4 space-y-1">
                    <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                      0% Azar · Sin Sobres
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Cada carta muestra su precio exacto en Monedas y qué hazaña pide
                      (o si es compra libre).
                    </p>
                  </div>
                  <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-4 space-y-1">
                    <div className="text-xs font-black uppercase tracking-wider text-sky-300">
                      Copia Única por Mazo
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Al canjear una carta del Kiosco recibís 1 copia única para armar tus
                      mazos de 30 sin tope de categorías.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-4 space-y-1">
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      Juntá Monedas Hoy
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Ya podés sumar Monedas jugando en La Torre, Modo Historia y
                      cobrando Hitos del Álbum.
                    </p>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('hitos')}
                    className={`px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer ${theme.primaryBtn}`}
                  >
                    <Trophy className="w-4 h-4" />
                    Ver Hitos del Álbum
                  </button>
                </div>
              </div>
            ) : filteredCards.length === 0 ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 py-12 text-center text-xs text-zinc-400">
                No hay cartas en esta categoría por ahora.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCards.map((card) => {
                  const owned = kiosco.ownedKioscoCardIds.includes(card.id);
                  const tracked = kiosco.trackedCardId === card.id;
                  const price = Math.max(0, Math.floor(card.kioscoPrice ?? 0));
                  const unlockStatus = checkKioscoCardUnlock(card, profile, catalog);
                  const canAfford = kiosco.coins >= price;
                  const canRedeem = !owned && unlockStatus.unlocked && canAfford;
                  const isDt = card.cardKind === 'dt';
                  const isSpell = card.cardKind === 'hechizo';
                  const cardAudio =
                    (card.audioId && photos[card.audioId]) || card.spellEffect?.audioPath;
                  const isPlayingAudio = playingAudioCardId === card.id;
                  const cardClub = resolveCardClub(catalog, card);
                  const clubAssets = getClubAssets(card.clubId);
                  const fallbackUrl = isDt
                    ? clubAssets.defaultCoachPortrait
                    : resolvePlayerFallbackPortrait(
                        card.id,
                        clubAssets.defaultPlayerPortrait,
                      );
                  const photoUrl = isDt
                    ? photos[card.photoId || `player:${card.id}`] ||
                      resolveCoachPortrait(
                        photos,
                        card.id,
                        card.photoId,
                        clubAssets.defaultCoachPortrait,
                      )
                    : resolvePlayerPortrait(
                        photos,
                        card.id,
                        card.photoId,
                        clubAssets.defaultPlayerPortrait,
                      );

                  return (
                    <div
                      key={card.id}
                      data-testid={`kiosco-card-${card.id}`}
                      className="rounded-2xl bg-zinc-950/90 border border-amber-500/25 p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <FootballCard
                          size="sm"
                          name={card.name}
                          position={card.position}
                          aura={card.aura}
                          attack={card.attack}
                          defense={card.defense}
                          effect={card.effect}
                          effectDescription={card.effectDescription}
                          rarity={card.rarity}
                          cardKind={card.cardKind}
                          photoUrl={photoUrl}
                          fallbackPhotoUrl={fallbackUrl}
                          club={cardClub}
                          showDescription
                        />

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                                isSpell
                                  ? 'bg-violet-500/20 border-violet-400/45 text-violet-200'
                                  : isDt
                                    ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                                    : 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                              }`}
                            >
                              {isSpell
                                ? 'Hechizo'
                                : isDt
                                  ? 'Director Técnico'
                                  : 'Jugador'}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                              {isDt ? 'DT Táctico' : 'Copia única 1/1'}
                            </span>
                            {!isSpell && !isDt && cardClub && (
                              <span
                                data-testid={`kiosco-club-badge-${card.id}`}
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900/95 border border-amber-500/30 text-amber-200 max-w-full truncate"
                              >
                                <ClubCrest club={cardClub} size={12} className="shrink-0" />
                                <span className="truncate">{cardClub.name}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg font-bold text-white leading-tight">
                            {card.name}
                          </h3>
                          <p className="text-[11px] text-zinc-400 leading-snug line-clamp-3">
                            {card.effectDescription || card.historicalNote}
                          </p>

                          <div className="pt-1 space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-zinc-400">Precio:</span>
                              <span className="font-display font-bold text-amber-300 tabular-nums inline-flex items-center gap-1">
                                <Coins className="w-3.5 h-3.5" />
                                {price} Monedas
                              </span>
                            </div>

                            <div className="rounded-lg bg-zinc-900/90 border border-zinc-800 px-2.5 py-1.5 text-[11px]">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={
                                    unlockStatus.unlocked
                                      ? 'text-emerald-300 font-semibold'
                                      : 'text-zinc-300 font-semibold'
                                  }
                                >
                                  {unlockStatus.label}
                                </span>
                                {unlockStatus.unlocked ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                )}
                              </div>
                              {!unlockStatus.unlocked && (
                                <div className="mt-1 text-[10px] text-zinc-400 tabular-nums">
                                  Progreso hazaña: {unlockStatus.current}/
                                  {unlockStatus.target}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {cardAudio && (
                        <button
                          type="button"
                          data-testid={`kiosco-audio-btn-${card.id}`}
                          onClick={() => handleToggleCardAudio(card.id, cardAudio)}
                          className={`w-full py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition whitespace-nowrap ${
                            isPlayingAudio
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-violet-950/60 hover:bg-violet-900/70 border-violet-500/45 text-violet-200'
                          }`}
                        >
                          {isPlayingAudio ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                              Detener audio
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 shrink-0" />
                              Escuchar audio
                            </>
                          )}
                        </button>
                      )}

                      <div className="flex items-center gap-2 pt-1 mt-auto">
                        {!owned && (
                          <button
                            type="button"
                            onClick={() => onToggleTrackCard(card.id)}
                            className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                              tracked
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-300'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            {tracked ? 'Siguiendo' : 'Seguir'}
                          </button>
                        )}

                        {owned ? (
                          <div className="flex-1 py-2 px-3 rounded-xl bg-emerald-950/60 border border-emerald-500/45 text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5">
                            <Check className="w-4 h-4" />
                            {isDt ? 'Disponible en Mazos (DT)' : 'Canjeada en tu Álbum (1/1)'}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canRedeem || busyId === card.id}
                            onClick={() => handleRedeem(card)}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              canRedeem
                                ? theme.primaryBtn
                                : 'bg-zinc-900 border border-zinc-700 text-zinc-400'
                            }`}
                          >
                            {canRedeem
                              ? `Canjear (${price})`
                              : !unlockStatus.unlocked
                                ? 'Hazaña Pendiente'
                                : `Faltan ${price - kiosco.coins}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: HITOS DEL ÁLBUM */}
        {activeTab === 'hitos' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {milestones.map((item) => {
              const cat = CATEGORY_META[item.milestone.category];
              const pct = Math.min(
                100,
                Math.round((item.current / Math.max(1, item.target)) * 100),
              );
              return (
                <div
                  key={item.milestone.id}
                  data-testid={`kiosco-milestone-${item.milestone.id}`}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    item.claimable
                      ? 'bg-emerald-950/25 border-emerald-400/55 shadow-lg'
                      : item.claimed
                        ? 'bg-zinc-950/60 border-zinc-800/80 opacity-80'
                        : 'bg-zinc-950/90 border-amber-500/20'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${cat.badgeClass}`}
                      >
                        {cat.label}
                      </span>
                      <span className="font-display text-sm font-bold text-amber-300 tabular-nums inline-flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />+{item.milestone.rewardCoins}{' '}
                        Monedas
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {item.milestone.title}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5 leading-snug">
                        {item.milestone.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-zinc-300 font-mono tabular-nums">
                      <span>Progreso</span>
                      <span>
                        {item.current} / {item.target}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          item.completed
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-300'
                            : 'bg-gradient-to-r from-amber-600 to-amber-300'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {item.claimed ? (
                      <div className="w-full py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-emerald-400 text-xs font-bold inline-flex items-center justify-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        Recompensa Cobrada
                      </div>
                    ) : item.claimable ? (
                      <button
                        type="button"
                        disabled={busyId === item.milestone.id}
                        data-testid={`claim-milestone-${item.milestone.id}`}
                        onClick={() => handleClaim(item.milestone.id)}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 hover:brightness-110 text-stone-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow"
                      >
                        Reclamar +{item.milestone.rewardCoins} Monedas
                      </button>
                    ) : (
                      <div className="w-full py-2 rounded-xl bg-zinc-900/70 border border-zinc-800 text-zinc-500 text-xs font-semibold text-center">
                        En Progreso ({item.current}/{item.target})
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* TAB 3: REGLAS TRANSPARENTES */}
        {activeTab === 'reglas' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-zinc-950/90 border border-amber-500/25 p-5 space-y-3">
              <h2 className="font-display text-xl font-bold text-amber-200 uppercase">
                Cómo se Ganan las Monedas
              </h2>
              <ul className="space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-2">
                  <span>
                    <strong className="text-white">Victoria en La Torre o Historia</strong>
                    <span className="block text-zinc-400">
                      Todas las dificultades de Historia (Fácil, Mediano y Difícil) pagan
                      lo mismo.
                    </span>
                  </span>
                  <span className="font-display font-bold text-amber-300 shrink-0 tabular-nums">
                    +{KIOSCO_REWARDS.BASE_WIN} Monedas
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-2">
                  <span>
                    <strong className="text-white">Empate o Derrota Completa</strong>
                    <span className="block text-zinc-400">
                      Tu tiempo en cancha siempre suma progreso hacia tu próxima carta.
                    </span>
                  </span>
                  <span className="font-display font-bold text-amber-300 shrink-0 tabular-nums">
                    +{KIOSCO_REWARDS.BASE_DRAW_OR_LOSS} Monedas
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-2">
                  <span>
                    <strong className="text-white">Primera Victoria en La Torre</strong>
                    <span className="block text-zinc-400">
                      Bono único la primera vez que superás cada temporada en La Torre.
                    </span>
                  </span>
                  <span className="font-display font-bold text-emerald-300 shrink-0 tabular-nums">
                    +{KIOSCO_REWARDS.FIRST_WIN_TORRE} Monedas
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-2">
                  <span>
                    <strong className="text-white">Primera Victoria en Modo Historia</strong>
                    <span className="block text-zinc-400">
                      Bono único por cada capítulo ganado +{' '}
                      <strong>+{KIOSCO_REWARDS.STORY_CLUB_COMPLETE}</strong> al completar
                      un club.
                    </span>
                  </span>
                  <span className="font-display font-bold text-emerald-300 shrink-0 tabular-nums">
                    +{KIOSCO_REWARDS.FIRST_WIN_HISTORIA} Monedas
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <span>
                    <strong className="text-zinc-300">Draft 1 vs 1 y Amistoso</strong>
                    <span className="block text-zinc-500">
                      Modos libres para competir sin afectar la economía del Kiosco.
                    </span>
                  </span>
                  <span className="font-display font-bold text-zinc-500 shrink-0 tabular-nums">
                    0 Monedas
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-zinc-950/90 border border-amber-500/25 p-5 space-y-3">
              <h2 className="font-display text-xl font-bold text-sky-200 uppercase">
                Reglas de Canje y Mazos
              </h2>
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  • <strong className="text-white">Inicio parejo desde 0:</strong> todos los
                  perfiles arrancan con 0 Monedas a partir del estreno de este sistema.
                </p>
                <p>
                  • <strong className="text-white">1 Copia Única por Mazo:</strong> cuando
                  canjeás una carta de Otros Clubes, DT o un Hechizo, obtenés 1 copia única para
                  tus mazos personalizados de 30 cartas (los futbolistas de club siguen
                  permitiendo hasta 2 copias).
                </p>
                <p>
                  • <strong className="text-white">Sin tope de categoría:</strong> podés
                  combinar todas las cartas de Otros Clubes y Hechizos distintas que
                  quieras dentro de tus 30 cartas.
                </p>
                <p>
                  • <strong className="text-white">Lista de Deseos:</strong> marcá cualquier
                  carta con <em>Seguir</em> para ver cuántas Monedas te faltan desde el
                  menú principal y al terminar cada partido.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
