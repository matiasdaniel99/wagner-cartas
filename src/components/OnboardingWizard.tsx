import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Castle,
  HardDriveDownload,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import {
  buildQuickStarterSquad,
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
import { getClubTheme, getWagnerTheme } from '../utils/clubTheme';
import {
  downloadStandaloneGameHtml,
  isRunningFromLocalFile,
} from '../utils/standaloneDownload';
import { CloudAccountBar, CloudAccountStateProps } from './CloudAccountBar';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';
import { PhotoCropModal } from './PhotoCropModal';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface OnboardingWizardProps {
  catalog: CatalogData;
  profiles: Profile[];
  photos: Record<string, string>;
  cloudAccount?: CloudAccountStateProps;
  onSelectExistingProfile: (profile: Profile) => void;
  onCreateProfile: (params: {
    slotNumber: 1 | 2 | 3;
    name: string;
    clubId: string;
    seasonId: string;
    favoriteScope?: string;
    avatarDataUrl?: string;
    draftedCardIds?: string[];
    draftedCoachId?: string;
    isQuickStart?: boolean;
  }) => void;
  onResetProfile: (profileId: string) => void;
  onCancelToMenu?: () => void;
}

type OnboardingStep = 'slot' | 'name' | 'scope' | 'draft' | 'coach';

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  catalog,
  profiles,
  photos,
  cloudAccount,
  onSelectExistingProfile,
  onCreateProfile,
  onResetProfile,
  onCancelToMenu,
}) => {
  const theme = getWagnerTheme();
  const [step, setStep] = useState<OnboardingStep>('slot');
  const [selectedSlot, setSelectedSlot] = useState<1 | 2 | 3>(1);
  const [playerName, setPlayerName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  // Custom player avatar crop state
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);

  // Starter draft always uses mixed pool across all 8 clubs ('all')
  const draftScope = 'all';
  const [draftedCardIds, setDraftedCardIds] = useState<string[]>([]);
  const [draftRoundSeed, setDraftRoundSeed] = useState<number>(1);
  const [selectedCoachId, setSelectedCoachId] = useState<string>('');

  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);
  const [downloadingPc, setDownloadingPc] = useState(false);
  const runningLocally = isRunningFromLocalFile();

  const handleDownloadPc = async () => {
    setDownloadingPc(true);
    try {
      await downloadStandaloneGameHtml({ includeCurrentProgress: true });
    } finally {
      setDownloadingPc(false);
    }
  };

  const resetCreationState = (slot: 1 | 2 | 3) => {
    setSelectedSlot(slot);
    setPlayerName('');
    setNameError(null);
    setAvatarDataUrl(undefined);
    setCropSourceUrl(null);
    setDraftedCardIds([]);
    setSelectedCoachId('');
    setDraftRoundSeed((s) => s + 1);
    setStep('name');
  };

  const handleStartNewSlot = (slot: 1 | 2 | 3) => {
    resetCreationState(slot);
  };

  const handleAvatarFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSourceUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNameNext = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (trimmed.length < 2) {
      setNameError('Ingresá un nombre de al menos 2 caracteres.');
      return;
    }
    setNameError(null);
    setStep('scope');
  };

  const pool = useMemo(
    () => getPoolForScope(catalog, draftScope),
    [catalog, draftScope],
  );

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

  const currentDraftOffer = useMemo(() => {
    if (step !== 'draft') {
      return { targetAura: 2, choices: [] as PlayerCardTemplate[] };
    }
    return generateProgressiveStarterDraftRound({
      players: pool.players,
      roundIndex: currentRoundIndex,
      totalRounds: STARTER_DRAFT_ROUNDS,
      pickedCounts,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, currentRoundIndex, pool.players, draftRoundSeed]);

  const coachChoices = useMemo(() => {
    if (step !== 'coach') return [] as Coach[];
    return generateStarterCoachChoices({
      coaches: catalog.coaches,
      scope: draftScope,
    });
  }, [step, catalog.coaches, draftScope]);

  const handlePickDraftCard = (card: PlayerCardTemplate) => {
    const nextCards = [...draftedCardIds, card.id];
    setDraftedCardIds(nextCards);
    if (nextCards.length >= STARTER_DRAFT_ROUNDS) {
      setStep('coach');
    } else {
      setDraftRoundSeed((s) => s + 1);
    }
  };

  const handleAutoCompleteRemainingDraft = () => {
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
    setStep('coach');
  };

  const handleConfirmCoach = (coach: Coach) => {
    const resolvedCoach = coach || coachChoices[0] || catalog.coaches[0];
    const resolvedClubId = resolvedCoach.clubId || 'nob';
    const resolvedSeasonId =
      catalog.seasons.find((s) => s.coachId === resolvedCoach.id)?.id ??
      catalog.seasons.find((s) => s.clubId === resolvedClubId)?.id ??
      catalog.seasons[0]?.id ??
      'nob-1990';

    onCreateProfile({
      slotNumber: selectedSlot,
      name: playerName.trim(),
      clubId: resolvedClubId,
      seasonId: resolvedSeasonId,
      favoriteScope: draftScope,
      avatarDataUrl,
      draftedCardIds,
      draftedCoachId: resolvedCoach.id,
    });
  };

  const handleQuickStart = () => {
    const quick = buildQuickStarterSquad({
      catalog,
      scope: draftScope,
    });
    onCreateProfile({
      slotNumber: selectedSlot,
      name: playerName.trim(),
      clubId: quick.clubId,
      seasonId: quick.seasonId,
      favoriteScope: draftScope,
      avatarDataUrl,
      draftedCardIds: quick.cardTemplateIds,
      draftedCoachId: quick.coach.id,
      isQuickStart: true,
    });
  };

  const getPlayerPhoto = (tpl: PlayerCardTemplate) =>
    photos[tpl.photoId || `player:${tpl.id}`] ||
    getClubAssets(tpl.clubId).defaultPlayerPortrait;

  const getCoachPhoto = (coach: Coach) =>
    photos[coach.photoId || `coach:${coach.id}`] ||
    getClubAssets(coach.clubId).defaultCoachPortrait;

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#09090b] text-[#f5efe6]"
      style={{ backgroundImage: theme.heroGlowBg }}
    >
      {/* Subtle geometric carbon texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 pes-hex-mesh opacity-35"
        style={{ '--pes-mesh-dot': theme.meshDotColor } as React.CSSProperties}
      />

      {/* Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-12 pt-4 pb-3 border-b border-amber-500/20 bg-black/50 backdrop-blur-sm">
        <WagnerBrandLogo compact subtitle="Álbum y Duelos de Fútbol Histórico" />

        <div className="flex flex-wrap items-center gap-2">
          {cloudAccount && <CloudAccountBar variant="compact" {...cloudAccount} />}
          {!runningLocally && (
            <button
              type="button"
              disabled={downloadingPc}
              onClick={handleDownloadPc}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-900/90 border border-amber-400/50 text-amber-300 hover:bg-zinc-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <HardDriveDownload className="w-4 h-4" />
              {downloadingPc ? 'Preparando...' : 'Descargar Offline (.html)'}
            </button>
          )}
          {onCancelToMenu && (
            <button
              type="button"
              onClick={onCancelToMenu}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg bg-zinc-900/90 border border-zinc-700 text-zinc-200 hover:bg-zinc-800 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Menú
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-5xl obsidian-panel rounded-2xl p-4 sm:p-7 border border-amber-500/30 shadow-2xl">
          {/* Step Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                {step === 'slot' && 'Perfiles Guardados'}
                {step === 'name' && `Ranura ${selectedSlot}`}
                {step === 'scope' && 'Paso 3 · Plantel Mixto Inicial'}
                {step === 'draft' &&
                  `Draft Mixto Manual · Ronda ${draftedCardIds.length + 1} de ${STARTER_DRAFT_ROUNDS}`}
                {step === 'coach' && 'Elección Final de Director Técnico'}
              </p>
              <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white mt-0.5">
                {step === 'slot' && 'Elegí o Creá un Perfil en Wagner Cartas'}
                {step === 'name' && 'Tu Nombre y Foto de Perfil'}
                {step === 'scope' && 'Armá tu Combinado Mixto Inicial'}
                {step === 'draft' && 'Elegí 1 Carta Mixta para tu Plantilla'}
                {step === 'coach' && 'Elegí tu Director Técnico (1 de 4)'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              {(
                [
                  { id: 'slot', label: '1. Cuenta' },
                  { id: 'name', label: '2. Perfil' },
                  { id: 'scope', label: '3. Plantel Mixto' },
                  { id: 'draft', label: '4. Draft (30)' },
                  { id: 'coach', label: '5. Técnico' },
                ] as const
              ).map((item) => (
                <span
                  key={item.id}
                  className={`px-2.5 py-1 rounded-md border ${
                    step === item.id
                      ? theme.activeTab
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* STEP 1: 3 Local Profile Slots */}
          {step === 'slot' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {([1, 2, 3] as const).map((slotNum) => {
                  const existing = profiles.find((p) => p.slotNumber === slotNum);
                  const avatarSrc =
                    (existing?.avatarPhotoId && photos[existing.avatarPhotoId]) ||
                    (existing ? photos[`avatar:${existing.id}`] : undefined);
                  const deckCount = existing?.decks?.length ?? 1;

                  return (
                    <div
                      key={slotNum}
                      className="flex flex-col justify-between rounded-xl bg-zinc-950/90 border border-amber-500/25 p-5 transition-colors hover:border-amber-400/60"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Ranura {slotNum}
                          </span>
                          {existing ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                              <Users className="w-3.5 h-3.5" />
                              Activo
                            </span>
                          ) : (
                            <span className="text-xs text-zinc-500">Disponible</span>
                          )}
                        </div>

                        {existing ? (
                          <>
                            <div className="flex items-center gap-3 mb-4">
                              {avatarSrc ? (
                                <img
                                  src={avatarSrc}
                                  alt={existing.name}
                                  className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400/70"
                                />
                              ) : (
                                <div className="w-14 h-14 rounded-xl bg-zinc-900 border-2 border-amber-400/40 flex items-center justify-center text-amber-300 font-display text-2xl font-bold">
                                  {existing.name.slice(0, 1).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <h3 className="font-display text-xl font-bold text-white truncate">
                                  {existing.name}
                                </h3>
                                <p className="text-xs text-amber-300 font-semibold truncate">
                                  {deckCount} {deckCount === 1 ? 'mazo armado' : 'mazos armados'}
                                </p>
                                <p className="text-xs text-zinc-400 truncate tabular-nums">
                                  {existing.unlockedCardIds.length} cartas obtenidas
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-lg bg-zinc-900/90 border border-zinc-800 text-center tabular-nums mb-4">
                              <div>
                                <div className="text-lg font-bold text-white">
                                  {existing.stats.wins}
                                </div>
                                <div className="text-[11px] text-zinc-400">Victorias</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-amber-400">
                                  {existing.towerClearedSeasonIds.length}
                                </div>
                                <div className="text-[11px] text-zinc-400">Torre</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-sky-400">
                                  {existing.unlockedCardIds.length}
                                </div>
                                <div className="text-[11px] text-zinc-400">Cartas</div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="py-8 flex flex-col items-center justify-center text-center">
                            <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center mb-3 text-zinc-400">
                              <UserPlus className="w-6 h-6" />
                            </div>
                            <p className="text-sm font-semibold text-zinc-200">
                              Perfil Vacío
                            </p>
                            <p className="text-xs text-zinc-400 mt-1">
                              Foto propia, colección y mazos independientes
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 pt-2">
                        {existing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectExistingProfile(existing)}
                              className={`w-full py-2.5 px-4 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${theme.primaryBtn}`}
                            >
                              Entrar como {existing.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetId(existing.id)}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reiniciar perfil
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartNewSlot(slotNum)}
                            className="w-full py-2.5 px-4 rounded-lg font-semibold text-sm bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Crear Perfil {slotNum}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Name + Custom Avatar Photo */}
          {step === 'name' && (
            <form onSubmit={handleNameNext} className="max-w-xl mx-auto py-2 space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-zinc-950/85 border border-zinc-800 rounded-2xl p-5">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  {avatarDataUrl ? (
                    <img
                      src={avatarDataUrl}
                      alt="Tu foto de perfil"
                      className="w-28 h-28 rounded-2xl object-cover border-2 border-amber-400 shadow-lg"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-2xl bg-zinc-900 border-2 border-dashed border-amber-400/50 flex flex-col items-center justify-center text-zinc-400">
                      <User className="w-9 h-9 text-amber-300/70" />
                      <span className="text-[10px] mt-1">Sin foto</span>
                    </div>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-xs font-bold text-amber-300 cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    {avatarDataUrl ? 'Cambiar Foto' : 'Subir tu Foto'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFilePick}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="flex-1 w-full space-y-3">
                  <div>
                    <label
                      htmlFor="profile-name-input"
                      className="block text-sm font-semibold text-zinc-200 mb-1.5"
                    >
                      ¿Cómo querés llamarte en el juego?
                    </label>
                    <input
                      id="profile-name-input"
                      type="text"
                      maxLength={24}
                      autoFocus
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (nameError) setNameError(null);
                      }}
                      placeholder="Ej.: Matías, Wagner..."
                      className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 text-base"
                    />
                    {nameError && (
                      <p className="mt-2 text-sm text-rose-400 font-medium">{nameError}</p>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Tu nombre y foto aparecerán arriba a la derecha en el Menú Principal. Los Directores Técnicos se eligen al armar cada mazo.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStep('slot')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Atrás
                </button>
                <button
                  type="submit"
                  className={`inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg text-sm cursor-pointer ${theme.primaryBtn}`}
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Mixed Starter Pool Only + Arranque Rápido vs Draft Manual Mixto */}
          {step === 'scope' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-amber-950/35 border border-amber-400/40 p-4 text-xs sm:text-sm text-zinc-200 leading-relaxed space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <Castle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-amber-300 block mb-0.5">
                      Todos arrancan con un Combinado Mixto de los {catalog.clubs.length} clubes
                    </strong>
                    Las figuritas de tu club favorito se ganan en la cancha conquistando{' '}
                    <strong className="text-white">La Torre</strong> y el{' '}
                    <strong className="text-white">Modo Historia</strong> (o jugá con todos los planteles libres en{' '}
                    <strong className="text-emerald-300">Draft 1 vs 1</strong>).
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {catalog.clubs.map((club) => (
                    <span
                      key={club.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-white/10 text-xs font-bold text-zinc-200"
                    >
                      <ClubCrest club={club} size={18} />
                      {club.shortName}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  data-start="true"
                  data-testid="quick-start-onboarding-btn"
                  onClick={handleQuickStart}
                  className={`flex flex-col justify-between p-5 rounded-xl border text-left transition-all cursor-pointer shadow-lg ${theme.softBadge} ring-2 ${theme.ringAccent}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-amber-500 text-stone-950 uppercase">
                        Recomendado · Al instante
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Autocompletar Mixto y Jugar
                    </h3>
                    <p className="text-xs text-zinc-200 mt-1.5 leading-relaxed">
                      Te armamos 30 cartas aleatorias y equilibradas (con defensores muro, cartas rápidas de carga y costos bajos) entre los {catalog.players.length} futbolistas del juego + DT, y entrás directo al Tutorial.
                    </p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-white/15 inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 uppercase">
                    Crear Plantel Balanceado y Entrar <ArrowRight className="w-4 h-4" />
                  </div>
                </button>

                <button
                  type="button"
                  data-testid="start-starter-draft-btn"
                  onClick={() => {
                    setDraftedCardIds([]);
                    setDraftRoundSeed((s) => s + 1);
                    setStep('draft');
                  }}
                  className="flex flex-col justify-between p-5 rounded-xl bg-zinc-950/85 border border-zinc-700 hover:border-amber-400/60 text-left transition-all cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-11 h-11 rounded-xl bg-zinc-900 border border-amber-400/40 flex items-center justify-center text-amber-300">
                        <Layers className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-700 text-zinc-300 uppercase">
                        30 Rondas · Mixto
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Draft Mixto Manual (30 Cartas)
                    </h3>
                    <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                      Elegí 1 entre 4 futbolistas mezclados de los {catalog.clubs.length} clubes en cada ronda y cerrá eligiendo tu Director Técnico. (También podés tocar «Completar rápido» en cualquier momento).
                    </p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-white/10 inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 uppercase">
                    <Shuffle className="w-3.5 h-3.5" />
                    Elegir Ronda por Ronda
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setStep('name')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Atrás
                </button>
                <span className="text-xs text-zinc-400 hidden sm:inline">
                  Sin atajos de club: las leyendas de cada camiseta se conquistan jugando.
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: 30-Round Progressive Starter Draft */}
          {step === 'draft' && (
            <div className="space-y-5">
              {/* Progress Bar & Aura Target */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-950/85 border border-zinc-800 rounded-xl px-4 py-3">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Progreso del Mazo
                    </div>
                    <div className="font-display text-xl font-bold text-white tabular-nums">
                      {draftedCardIds.length} / {STARTER_DRAFT_ROUNDS} cartas
                    </div>
                  </div>
                  <div className="h-8 w-px bg-zinc-800" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Aura de esta Ronda
                    </div>
                    <div className="font-display text-xl font-bold text-sky-300 tabular-nums">
                      ~{currentDraftOffer.targetAura} Aura
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="autocomplete-starter-draft"
                    onClick={handleAutoCompleteRemainingDraft}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/45 text-xs font-semibold text-amber-300 cursor-pointer"
                  >
                    Completar rápido ({STARTER_DRAFT_ROUNDS - draftedCardIds.length} restantes)
                  </button>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-200"
                  style={{
                    width: `${Math.round(
                      (draftedCardIds.length / STARTER_DRAFT_ROUNDS) * 100,
                    )}%`,
                  }}
                />
              </div>

              {/* 4 Choices Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 justify-items-center py-2">
                {currentDraftOffer.choices.map((card, idx) => {
                  const cardClub = catalog.clubs.find((c) => c.id === card.clubId);
                  const countSoFar = pickedCounts[card.id] ?? 0;
                  return (
                    <div
                      key={`${currentRoundIndex}-${card.id}`}
                      className="flex flex-col items-center gap-2"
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
                        club={cardClub}
                        showDescription
                        onClick={() => handlePickDraftCard(card)}
                        ariaLabel={`Elegir ${card.name} (Aura ${card.aura})`}
                      />
                      <button
                        type="button"
                        data-testid={`starter-draft-choice-${idx}`}
                        onClick={() => handlePickDraftCard(card)}
                        className="w-full max-w-[162px] py-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-amber-500 hover:text-stone-950 border border-amber-400/50 text-xs font-bold text-amber-200 transition-colors cursor-pointer"
                      >
                        Elegir {countSoFar > 0 ? '(2ª copia)' : ''}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => setStep('scope')}
                  className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver al paso anterior
                </button>
                <span>Máximo 2 copias por futbolista · Plantel mixto de 8 clubes</span>
              </div>
            </div>
          )}

          {/* STEP 5: Final 4-Coach Choice */}
          {step === 'coach' && (
            <div className="space-y-6">
              <p className="text-sm text-zinc-300">
                ¡Completaste tus <strong className="text-amber-300">30 cartas</strong>! Ahora elegí al Director Técnico que va a dirigir tu Plantel Titular:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {coachChoices.map((coach, idx) => {
                  const cClub = catalog.clubs.find((c) => c.id === coach.clubId);
                  const cTheme = getClubTheme(cClub?.id, cClub);
                  const isPicked = selectedCoachId === coach.id;
                  return (
                    <button
                      key={coach.id}
                      type="button"
                      data-testid={`starter-coach-choice-${idx}`}
                      onClick={() => setSelectedCoachId(coach.id)}
                      className={`flex flex-col justify-between p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        isPicked
                          ? `${theme.softBadge} ring-2 ${theme.ringAccent}`
                          : 'bg-zinc-950/85 border-zinc-800 hover:border-amber-400/50'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="relative aspect-square rounded-xl overflow-hidden border border-white/15 bg-zinc-900">
                          <img
                            src={getCoachPhoto(coach)}
                            alt={coach.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                          {cClub && (
                            <div className="absolute top-2 right-2">
                              <ClubCrest club={cClub} size={24} />
                            </div>
                          )}
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-sky-600 border border-sky-200 text-white text-[10px] font-bold">
                            1A +1 Arm · 1A +1 Atq
                          </span>
                          <div className="absolute inset-x-0 bottom-0 p-2.5">
                            <div className="font-display text-lg font-bold text-white leading-tight">
                              {coach.name}
                            </div>
                            <div className={`text-[11px] font-semibold ${cTheme.accentText}`}>
                              {cClub?.shortName ?? ''} · {coach.nickname}
                            </div>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-white/10">
                          <div className="text-[11px] font-bold text-amber-300 uppercase">
                            Órdenes del DT (1 vez c/u)
                          </div>
                          <p className="text-xs text-zinc-300 mt-1 leading-snug">
                            1 Aura: +1 Armadura acumulable · 1 Aura: Ataque de 1 daño a carta o DT rival.
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-zinc-400">
                  Luego podrás editar tu mazo y crear nuevos mazos desde «Mis Mazos».
                </span>
                <button
                  type="button"
                  data-testid="finish-onboarding-btn"
                  onClick={() => {
                    const chosen =
                      coachChoices.find((c) => c.id === selectedCoachId) ??
                      coachChoices[0];
                    if (chosen) handleConfirmCoach(chosen);
                  }}
                  className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm cursor-pointer shadow-lg ${theme.primaryBtn}`}
                >
                  <Trophy className="w-4 h-4" />
                  Entrar a Wagner Cartas
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-4 text-center text-xs text-zinc-500">
        Wagner Cartas · Guardado automático local en IndexedDB · Perfiles independientes
      </footer>

      {/* Avatar Photo Cropper */}
      {cropSourceUrl && (
        <PhotoCropModal
          sourceUrl={cropSourceUrl}
          title={playerName.trim() || 'Tu Foto de Perfil'}
          mode="avatar"
          onCancel={() => setCropSourceUrl(null)}
          onConfirm={(result) => {
            setAvatarDataUrl(result.dataUrl);
            setCropSourceUrl(null);
          }}
        />
      )}

      {/* Reset Profile Confirmation Modal */}
      {confirmResetId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="obsidian-panel max-w-md w-full rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-white">
              ¿Reiniciar este perfil?
            </h3>
            <p className="text-sm text-zinc-300">
              Se borrarán las estadísticas, colección desbloqueada, mazos y progreso en La Torre de este perfil. Los demás perfiles guardados se mantienen intactos.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetId(null)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProfile(confirmResetId);
                  setConfirmResetId(null);
                }}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-sm font-bold cursor-pointer"
              >
                Confirmar reinicio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
