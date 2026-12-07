import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  Newspaper,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import {
  getStoryBriefingForSeason,
  STORY_CHAPTERS_BY_DECADE,
} from '../data/storyCampaignCatalog';
import { STORY_BACKDROP_MAP } from '../data/storyBackdropAssets';
import { StoryBackdropKey, StoryMood } from '../data/storyCampaignTypes';
import { resolveActiveDeck } from '../engine/deckBuilder';
import {
  getStoryProgressBreakdown,
  STORY_DECADES,
  STORY_DIFFICULTY_META,
  StoryDecadeStart,
  StoryNodeWithState,
  StoryTrophySpec,
} from '../engine/storyEngine';
import {
  CatalogData,
  Profile,
  StoryDifficulty,
} from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { StoryTrophySvg } from './StoryTrophySvg';

interface StoryModeScreenProps {
  catalog: CatalogData;
  profile: Profile;
  soundEnabled: boolean;
  recentUnlockedTrophy?: StoryTrophySpec | null;
  lastStoryOutcome?: { seasonId: string; won: boolean } | null;
  onDismissTrophy?: () => void;
  onDismissStoryOutcome?: () => void;
  onSelectDifficulty: (difficulty: StoryDifficulty) => Promise<void> | void;
  onMarkIntroSeen: (decade: StoryDecadeStart) => Promise<void> | void;
  onMarkBriefingSeen?: (seasonId: string) => Promise<void> | void;
  onStartStoryMatch: (rivalSeasonId: string, difficulty: StoryDifficulty) => void;
  onBack: () => void;
}

type StorySubView = 'hub' | 'chapter_story' | 'club_briefing';

const MOOD_STYLES: Record<
  StoryMood,
  { label: string; tagClass: string; ringClass: string }
> = {
  calido: {
    label: 'Sobremesa y memoria',
    tagClass: 'bg-amber-900/15 text-[#7c3f0c] border-amber-700/35',
    ringClass: 'border-[#8c6239]',
  },
  picaro: {
    label: 'Picardía de potrero',
    tagClass: 'bg-orange-900/15 text-[#9a3412] border-orange-700/35',
    ringClass: 'border-[#b45309]',
  },
  emocion: {
    label: 'Fibra del corazón',
    tagClass: 'bg-rose-900/15 text-[#881337] border-rose-700/35',
    ringClass: 'border-[#9f1239]',
  },
  epico: {
    label: 'Noche de epopeya',
    tagClass: 'bg-sky-900/15 text-[#0c4a6e] border-sky-800/35',
    ringClass: 'border-[#075985]',
  },
};

function getSpeakerPortrait(speaker: 'abuelo' | 'nieto', mood?: StoryMood): string {
  if (speaker === 'abuelo') {
    return mood === 'emocion' || mood === 'epico'
      ? GAME_ASSETS.storyAbueloApasionado
      : GAME_ASSETS.storyAbueloCalido;
  }
  return mood === 'emocion' || mood === 'epico'
    ? GAME_ASSETS.storyNietoAsombrado
    : GAME_ASSETS.storyNietoCurioso;
}

export const StoryModeScreen: React.FC<StoryModeScreenProps> = ({
  catalog,
  profile,
  soundEnabled,
  recentUnlockedTrophy = null,
  lastStoryOutcome = null,
  onDismissTrophy,
  onDismissStoryOutcome,
  onSelectDifficulty,
  onMarkIntroSeen,
  onMarkBriefingSeen,
  onStartStoryMatch,
  onBack,
}) => {
  const campaign = profile.storyCampaign;
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<StoryDifficulty>('mediano');
  const [savingDifficulty, setSavingDifficulty] = useState(false);

  const progress = useMemo(
    () => getStoryProgressBreakdown(campaign, catalog),
    [campaign, catalog],
  );

  const defaultDecade: StoryDecadeStart =
    progress.nextPlayableNode?.decade ??
    progress.decades.find((d) => d.unlocked && !d.completed)?.meta.decade ??
    1970;

  const [activeDecade, setActiveDecade] = useState<StoryDecadeStart>(defaultDecade);
  const [subView, setSubView] = useState<StorySubView>('hub');
  const [beatIndex, setBeatIndex] = useState(0);
  const [maxReachedBeat, setMaxReachedBeat] = useState(0);
  const [briefingBeatIndex, setBriefingBeatIndex] = useState(0);
  const [maxReachedBriefBeat, setMaxReachedBriefBeat] = useState(0);
  const [activeNode, setActiveNode] = useState<StoryNodeWithState | null>(null);
  const [selectedTimelineSeasonId, setSelectedTimelineSeasonId] = useState<string>('');
  const [activePaperTabId, setActivePaperTabId] = useState<string>('');
  const [revealedChars, setRevealedChars] = useState(0);
  const [localSound, setLocalSound] = useState(soundEnabled);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const timelineTrackRef = useRef<HTMLDivElement | null>(null);
  const nodeButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const markedBriefingRef = useRef<Set<string>>(new Set());

  const currentChapter = STORY_CHAPTERS_BY_DECADE[activeDecade];
  const currentDecadeProgress =
    progress.decades.find((d) => d.meta.decade === activeDecade) ??
    progress.decades[0];

  // Keep activeDecade valid if campaign updates
  useEffect(() => {
    if (!campaign) return;
    const decProgress = progress.decades.find((d) => d.meta.decade === activeDecade);
    if (!decProgress?.unlocked) {
      setActiveDecade(defaultDecade);
    }
  }, [activeDecade, campaign, defaultDecade, progress.decades]);

  // Auto-switch to newly unlocked decade after closing a trophy modal
  const prevTrophyRef = useRef<StoryTrophySpec | null>(null);
  useEffect(() => {
    if (prevTrophyRef.current && !recentUnlockedTrophy && progress.nextPlayableNode) {
      setActiveDecade(progress.nextPlayableNode.decade);
    }
    prevTrophyRef.current = recentUnlockedTrophy;
  }, [recentUnlockedTrophy, progress.nextPlayableNode]);

  // Unskippable auto-entry: if the active unlocked decade's Abuelo chapter hasn't been completed yet, open it automatically
  useEffect(() => {
    if (!campaign || recentUnlockedTrophy) return;
    if (
      subView === 'hub' &&
      currentDecadeProgress.unlocked &&
      !currentDecadeProgress.introSeen
    ) {
      setBeatIndex(0);
      setMaxReachedBeat(0);
      setSubView('chapter_story');
    }
  }, [
    campaign,
    currentDecadeProgress.introSeen,
    currentDecadeProgress.unlocked,
    recentUnlockedTrophy,
    subView,
  ]);

  // Default focused node on the horizontal timeline for the selected decade
  useEffect(() => {
    const nodes = currentDecadeProgress.nodes;
    if (nodes.length === 0) return;
    const currentSelectedStillInDecade = nodes.some(
      (n) => n.seasonId === selectedTimelineSeasonId && n.status !== 'locked',
    );
    if (currentSelectedStillInDecade) return;
    const availableInDecade = nodes.find((n) => n.status === 'available');
    const lastClearedInDecade = [...nodes]
      .reverse()
      .find((n) => n.status === 'cleared');
    const fallback = availableInDecade ?? lastClearedInDecade ?? nodes[0];
    setSelectedTimelineSeasonId(fallback.seasonId);
  }, [currentDecadeProgress.nodes, selectedTimelineSeasonId]);

  // Smoothly center the focused node on the horizontal timeline track
  useEffect(() => {
    if (subView !== 'hub' || !selectedTimelineSeasonId) return;
    const el = nodeButtonRefs.current[selectedTimelineSeasonId];
    if (!el) return;
    const timer = window.setTimeout(() => {
      try {
        el.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      } catch {
        // Ignore on environments without smooth scrollIntoView
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [activeDecade, selectedTimelineSeasonId, subView]);

  const activeDeckResolved = useMemo(
    () => resolveActiveDeck(profile, catalog),
    [catalog, profile],
  );

  useEffect(() => {
    setActivePaperTabId(currentChapter.newspaperTabs[0]?.id ?? '');
  }, [currentChapter]);

  // Confirm initial difficulty -> immediately jump into Chapter 1 (1970) unskippable story
  const handleConfirmDifficulty = async () => {
    if (savingDifficulty) return;
    setSavingDifficulty(true);
    try {
      soundFx.menuConfirm(localSound);
      await onSelectDifficulty(selectedDifficulty);
      setActiveDecade(1970);
      setBeatIndex(0);
      setMaxReachedBeat(0);
      setSubView('chapter_story');
    } finally {
      setSavingDifficulty(false);
    }
  };

  const openDecadeStory = (decade: StoryDecadeStart) => {
    soundFx.menuConfirm(localSound);
    setActiveDecade(decade);
    setBeatIndex(0);
    const decProgress = progress.decades.find((d) => d.meta.decade === decade);
    const totalBeats = STORY_CHAPTERS_BY_DECADE[decade].beats.length;
    setMaxReachedBeat(decProgress?.introSeen ? totalBeats - 1 : 0);
    setSubView('chapter_story');
  };

  const seenBriefingIds = useMemo(
    () => new Set(campaign?.seenBriefingSeasonIds ?? []),
    [campaign?.seenBriefingSeasonIds],
  );

  const openClubBriefing = (node: StoryNodeWithState) => {
    if (node.status === 'locked') return;
    soundFx.menuConfirm(localSound);
    const briefing = getStoryBriefingForSeason(node.seasonId);
    const alreadySeen =
      seenBriefingIds.has(node.seasonId) || node.status === 'cleared';
    const total = briefing?.beats.length ?? 1;
    setActiveNode(node);
    setBriefingBeatIndex(0);
    setMaxReachedBriefBeat(alreadySeen ? Math.max(0, total - 1) : 0);
    setSubView('club_briefing');
  };

  const finishChapterIntro = async () => {
    soundFx.cardDraw(localSound);
    await onMarkIntroSeen(activeDecade);
    setSubView('hub');
  };

  const activeBriefing = activeNode
    ? getStoryBriefingForSeason(activeNode.seasonId)
    : undefined;

  const activeDialogueText =
    subView === 'chapter_story'
      ? currentChapter.beats[beatIndex]?.dialogue ?? ''
      : subView === 'club_briefing'
        ? activeBriefing?.beats[briefingBeatIndex]?.dialogue ?? ''
        : '';

  const isTypingDone = revealedChars >= activeDialogueText.length;

  useEffect(() => {
    if (subView === 'hub') return;
    setRevealedChars(0);
    const timer = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= activeDialogueText.length) {
          window.clearInterval(timer);
          return prev;
        }
        return Math.min(activeDialogueText.length, prev + 4);
      });
    }, 12);
    return () => window.clearInterval(timer);
  }, [activeDialogueText, beatIndex, briefingBeatIndex, subView]);

  // Mark rival briefing seen once player reaches the final dialogue beat
  useEffect(() => {
    if (subView !== 'club_briefing' || !activeNode || !activeBriefing) return;
    const total = activeBriefing.beats.length;
    if (briefingBeatIndex >= Math.max(0, total - 1)) {
      if (
        !seenBriefingIds.has(activeNode.seasonId) &&
        !markedBriefingRef.current.has(activeNode.seasonId)
      ) {
        markedBriefingRef.current.add(activeNode.seasonId);
        void onMarkBriefingSeen?.(activeNode.seasonId);
      }
    }
  }, [
    activeBriefing,
    activeNode,
    briefingBeatIndex,
    onMarkBriefingSeen,
    seenBriefingIds,
    subView,
  ]);

  // Keyboard navigation inside story/briefing readers (respects unskippable gates)
  useEffect(() => {
    if (subView === 'hub') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (subView === 'chapter_story' && currentDecadeProgress.introSeen) {
          setSubView('hub');
        } else if (subView === 'club_briefing') {
          setSubView('hub');
        }
        return;
      }
      if (document.activeElement?.tagName === 'BUTTON') return;
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!isTypingDone) {
          setRevealedChars(activeDialogueText.length);
          return;
        }
        if (subView === 'chapter_story') {
          if (beatIndex < currentChapter.beats.length - 1) {
            soundFx.cardDraw(localSound);
            const next = beatIndex + 1;
            setBeatIndex(next);
            setMaxReachedBeat((prev) => Math.max(prev, next));
          }
        } else if (subView === 'club_briefing' && activeBriefing) {
          if (briefingBeatIndex < activeBriefing.beats.length - 1) {
            soundFx.cardDraw(localSound);
            const next = briefingBeatIndex + 1;
            setBriefingBeatIndex(next);
            setMaxReachedBriefBeat((prev) => Math.max(prev, next));
          }
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (subView === 'chapter_story' && beatIndex > 0) {
          soundFx.menuHover(localSound);
          setBeatIndex((p) => p - 1);
        } else if (subView === 'club_briefing' && briefingBeatIndex > 0) {
          soundFx.menuHover(localSound);
          setBriefingBeatIndex((p) => p - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeBriefing,
    activeDialogueText.length,
    beatIndex,
    briefingBeatIndex,
    currentChapter.beats.length,
    currentDecadeProgress.introSeen,
    isTypingDone,
    localSound,
    subView,
  ]);

  const renderBackdropLayer = (backdropKey: StoryBackdropKey, caption: string) => {
    const cfg = STORY_BACKDROP_MAP[backdropKey] ?? STORY_BACKDROP_MAP.duo_intro;
    return (
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {!imgErrors[backdropKey] ? (
          <img
            key={backdropKey}
            src={cfg.src}
            alt={caption}
            referrerPolicy="no-referrer"
            onError={() =>
              setImgErrors((prev) => ({ ...prev, [backdropKey]: true }))
            }
            className={`w-full h-full object-cover object-center transition-opacity duration-500 motion-reduce:transition-none ${cfg.filterClass}`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#231910] via-[#130e0a] to-[#080706]" />
        )}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/88 via-black/48 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/92 via-black/50 to-transparent" />
      </div>
    );
  };

  // ============================================================================
  // 1. INITIAL DIFFICULTY LOCK GATE (First time opening Story Mode on profile)
  // ============================================================================
  if (!campaign) {
    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0c0a08] text-[#f5efe4] flex flex-col justify-between">
        {renderBackdropLayer(
          'archive_2010s_present',
          'Horacio presenta el archivo histórico de 50 años junto a las camisetas de la Selección.',
        )}

        <header className="relative z-20 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-black/80 hover:bg-zinc-900 border border-amber-400/40 text-xs font-semibold text-amber-200 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Menú
          </button>
          <span className="text-xs font-semibold text-amber-200/90 drop-shadow hidden sm:inline">
            Modo Historia · 5 Décadas · 40 Temporadas
          </span>
        </header>

        <main className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-8 py-5 my-auto">
          <div className="bg-black/85 border border-amber-400/45 rounded-2xl p-5 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.88)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-amber-400/20 pb-5">
              <img
                src={GAME_ASSETS.storyAbueloCalido}
                alt="Abuelo Horacio"
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border-2 border-amber-400/60 shrink-0 shadow-lg"
              />
              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                  El Álbum del Abuelo Horacio · Crónica de Dos Generaciones
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
                  Elegí la Dificultad de tu Historia
                </h1>
                <p className="text-sm text-zinc-200 leading-relaxed max-w-3xl">
                  Sentate en la cocina con el Abuelo Horacio y Mateo para recorrer <strong className="text-amber-300">5 décadas (1970–2019)</strong> en una línea histórica viva. Cada capítulo abre con su charla frente a la mesa y cada rival te espera con anécdotas de potrero antes de salir a la cancha.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['facil', 'mediano', 'dificil'] as StoryDifficulty[]).map((diff) => {
                const meta = STORY_DIFFICULTY_META[diff];
                const isSelected = selectedDifficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    data-testid={`story-difficulty-${diff}`}
                    onClick={() => {
                      soundFx.menuHover(localSound);
                      setSelectedDifficulty(diff);
                    }}
                    className={`text-left rounded-xl p-5 min-h-[120px] border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#21180d] border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.3)] -translate-y-0.5'
                        : 'bg-zinc-950/90 border-zinc-800 hover:border-amber-400/50'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-2xl font-bold text-white uppercase">
                          {meta.label}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-semibold text-amber-300">
                        {meta.subtitle}
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                        {meta.aiSummary}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-white/10 text-[11px] font-semibold text-zinc-400">
                      {meta.badgeLabel}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
              <div className="text-xs text-zinc-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  La dificultad elegida queda <strong className="text-white">fijada para toda la campaña</strong> de {profile.name}.
                </span>
              </div>

              <button
                type="button"
                data-start="true"
                data-testid="confirm-story-difficulty-btn"
                disabled={savingDifficulty}
                onClick={handleConfirmDifficulty}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[50px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-display text-lg font-bold uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                Comenzar Historia
              </button>
            </div>
          </div>
        </main>

        <div className="relative z-10 h-4" />
      </div>
    );
  }

  // ============================================================================
  // 2. LONG DECADE CHAPTER READER (Unskippable on First Pass, 7-9 Rich Scenes)
  // ============================================================================
  if (subView === 'chapter_story') {
    const currentBeat =
      currentChapter.beats[beatIndex] ?? currentChapter.beats[0];
    const isLastBeat = beatIndex === currentChapter.beats.length - 1;
    const isAbueloSpeaking = currentBeat.speaker === 'abuelo';
    const hasSeenChapter = currentDecadeProgress.introSeen;
    const moodMeta = MOOD_STYLES[currentBeat.mood ?? 'calido'];
    const speakerPortrait = getSpeakerPortrait(
      currentBeat.speaker,
      currentBeat.mood,
    );
    const activePaperTab =
      currentChapter.newspaperTabs.find((t) => t.id === activePaperTabId) ??
      currentChapter.newspaperTabs[0];

    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0c0a08] text-[#f5efe4] flex flex-col justify-between select-none">
        {renderBackdropLayer(currentBeat.backdrop, currentBeat.backdropCaption)}

        <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 pt-3.5 pb-2.5 bg-black/55 border-b border-amber-400/20">
          <div className="flex items-center gap-3 min-w-0">
            {hasSeenChapter ? (
              <button
                type="button"
                onClick={() => setSubView('hub')}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg bg-black/80 hover:bg-zinc-900 border border-amber-400/40 text-xs font-semibold text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Línea Histórica
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg bg-black/80 hover:bg-zinc-900 border border-white/25 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Menú Principal
              </button>
            )}

            <div className="min-w-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              <div className="text-[11px] font-semibold text-amber-300 tracking-wide truncate">
                {currentChapter.decadeLabel} · {currentBeat.sceneTitle}
              </div>
              <h1 className="font-display text-base sm:text-xl font-bold text-white tracking-wide truncate">
                {currentChapter.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 max-w-full">
            <nav
              aria-label="Escenas de la década"
              className="flex items-center gap-1 p-1 rounded-lg bg-black/80 border border-amber-400/25 overflow-x-auto max-w-[290px] sm:max-w-none"
            >
              {currentChapter.beats.map((b, idx) => {
                const lockedStep = !hasSeenChapter && idx > maxReachedBeat;
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={lockedStep}
                    aria-label={`Escena ${idx + 1} de ${currentChapter.beats.length}`}
                    onClick={() => {
                      if (lockedStep) return;
                      soundFx.menuHover(localSound);
                      setBeatIndex(idx);
                    }}
                    className={`px-2 sm:px-2.5 py-1 min-h-[30px] rounded text-xs font-bold tabular-nums transition-colors whitespace-nowrap ${
                      idx === beatIndex
                        ? 'bg-amber-400 text-black'
                        : lockedStep
                          ? 'text-zinc-600 cursor-not-allowed'
                          : 'text-zinc-200 hover:text-white hover:bg-white/10 cursor-pointer'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </nav>

            {hasSeenChapter && (
              <button
                type="button"
                data-testid="skip-revisited-chapter-btn"
                onClick={finishChapterIntro}
                className="px-3 py-2 min-h-[40px] rounded-lg bg-black/80 hover:bg-zinc-900 border border-white/25 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap hidden sm:inline-flex items-center"
              >
                Ir a la Línea
              </button>
            )}

            <button
              type="button"
              aria-label={localSound ? 'Silenciar efectos' : 'Activar efectos'}
              onClick={() => setLocalSound((s) => !s)}
              className="p-2.5 min-w-[40px] min-h-[40px] rounded-lg bg-black/80 border border-amber-400/30 text-amber-200 hover:bg-zinc-900 cursor-pointer flex items-center justify-center"
            >
              {localSound ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        <main className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-3 sm:px-8 py-4 flex flex-col justify-between gap-4">
          {/* Comic Speech Bubble with Expressive Character Portrait */}
          <section
            aria-label="Globo de diálogo"
            className={`w-full flex ${isAbueloSpeaking ? 'justify-start' : 'justify-end'}`}
          >
            <div className="relative w-full max-w-[560px]">
              <div className="relative bg-[#fbf5e8] text-[#1c140d] rounded-2xl border-2 border-[#23170d] shadow-[0_20px_48px_rgba(0,0,0,0.82)] p-4 sm:p-5">
                <div className="flex items-start gap-3 sm:gap-4 pb-2.5 border-b border-[#b99b6b]/45">
                  <img
                    src={speakerPortrait}
                    alt={currentBeat.speakerName}
                    referrerPolicy="no-referrer"
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover object-top border-2 ${moodMeta.ringClass} shadow-md shrink-0`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-lg sm:text-xl font-bold uppercase tracking-wide truncate ${
                          isAbueloSpeaking ? 'text-[#92400e]' : 'text-[#075985]'
                        }`}
                      >
                        {currentBeat.speakerName}
                      </span>
                      <span className="text-xs font-bold text-[#6c5234] tabular-nums shrink-0">
                        Escena {beatIndex + 1}/{currentChapter.beats.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-xs font-medium text-[#6c5234]">
                        {currentBeat.speakerRole}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${moodMeta.tagClass}`}
                      >
                        {moodMeta.label}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-sm sm:text-[15px] text-[#1f160f] leading-relaxed font-medium min-h-[84px]">
                  {activeDialogueText.slice(0, revealedChars)}
                  {!isTypingDone && (
                    <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#92400e]" />
                  )}
                </p>

                <div className="mt-3.5 pt-2.5 border-t border-[#b99b6b]/35 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={beatIndex === 0}
                      onClick={() => {
                        soundFx.menuHover(localSound);
                        setBeatIndex((p) => Math.max(0, p - 1));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-lg bg-[#eadbc0] hover:bg-[#dfc9a2] text-[#2b1d10] text-xs font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Anterior
                    </button>
                    {isLastBeat && (
                      <button
                        type="button"
                        onClick={() => setBeatIndex(0)}
                        className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-lg bg-[#eadbc0] hover:bg-[#dfc9a2] text-[#2b1d10] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Releer
                      </button>
                    )}
                  </div>

                  {!isLastBeat ? (
                    <button
                      type="button"
                      data-testid="chapter-story-next-btn"
                      onClick={() => {
                        if (!isTypingDone) {
                          setRevealedChars(activeDialogueText.length);
                        } else {
                          soundFx.cardDraw(localSound);
                          const next = beatIndex + 1;
                          setBeatIndex(next);
                          setMaxReachedBeat((prev) => Math.max(prev, next));
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[44px] rounded-lg bg-[#1f150c] hover:bg-[#382616] text-[#fde68a] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shadow-md"
                    >
                      {isTypingDone ? 'Continuar' : 'Completar'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="finish-chapter-story-btn"
                      onClick={finishChapterIntro}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[46px] rounded-lg bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shadow-lg"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Entrar a la Línea Histórica
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Stage Props */}
          <section className="w-full flex flex-col gap-3">
            {currentBeat.stageProp === 'figuritas_fan' && (
              <div className="w-full max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-2.5">
                {currentChapter.figuritas.map((fig, idx) => (
                  <div
                    key={fig.id}
                    className={`parchment-surface rounded-xl p-2.5 border-2 border-[#bfa477] shadow-2xl ${
                      idx % 2 === 0 ? 'md:-rotate-1' : 'md:rotate-1'
                    }`}
                  >
                    <div
                      className="h-1.5 rounded-sm mb-1.5"
                      style={{
                        background: `linear-gradient(90deg, ${fig.primaryColor} 0%, ${fig.secondaryColor} 100%)`,
                      }}
                    />
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6e512c] truncate">
                      {fig.clubName} · {fig.year}
                    </div>
                    <div className="font-display text-base font-bold text-[#1e150e] leading-tight truncate">
                      {fig.playerName}
                    </div>
                    <p className="text-[11px] text-[#4a3925] mt-0.5 truncate">
                      {fig.role}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {currentBeat.stageProp === 'newspaper_clipping' && activePaperTab && (
              <div
                className={`w-full max-w-[700px] parchment-surface rounded-xl border-2 border-[#8c724d] shadow-[0_22px_52px_rgba(0,0,0,0.85)] p-4 sm:p-5 text-[#1e1610] ${
                  isAbueloSpeaking ? 'ml-auto' : 'mr-auto'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3a2c1c]/60">
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-[#4a2f14] shrink-0" />
                    <div>
                      <div className="font-display text-base sm:text-lg font-bold uppercase text-[#1f160e] leading-none">
                        Archivo del Periodista · {currentChapter.decade}s
                      </div>
                      <div className="text-[11px] font-medium text-[#5c452c]">
                        {activePaperTab.dateLine}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1" role="tablist">
                    {currentChapter.newspaperTabs.map((tab) => {
                      const selected = tab.id === activePaperTab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            soundFx.menuHover(localSound);
                            setActivePaperTabId(tab.id);
                          }}
                          className={`px-2.5 py-1.5 min-h-[32px] rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-[#2b1d0e] text-[#f7ecd7]'
                              : 'bg-[#e1cfa9] text-[#3a2a18] hover:bg-[#d3be91]'
                          }`}
                        >
                          {tab.tabLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="pt-3 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7c2d12]">
                    {activePaperTab.clubTag}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold uppercase text-[#1c130c] leading-tight text-balance">
                    {activePaperTab.headline}
                  </h2>
                  <p className="text-xs font-semibold text-[#5e3d1a]">
                    {activePaperTab.subheadline}
                  </p>
                  <p className="text-xs sm:text-sm text-[#2c2117] leading-relaxed">
                    {activePaperTab.body}
                  </p>
                  <div className="pt-2 border-t border-[#8a704d]/40 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-[#3f2c17]">
                    <span className="uppercase tracking-wider text-[#6e4a20]">
                      Figuras:
                    </span>
                    {activePaperTab.keyFigures.map((fig, idx) => (
                      <React.Fragment key={fig}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{fig}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isLastBeat && (
              <div className="w-full max-w-2xl ml-auto rounded-xl bg-black/84 border border-sky-400/40 px-4 py-3 text-xs text-sky-100 shadow-2xl">
                <span className="font-bold text-sky-300 uppercase tracking-wider block mb-0.5">
                  Rincón Celeste y Blanco de Horacio
                </span>
                {currentChapter.seleccionSpotlight}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 text-[11px] text-amber-100/85 drop-shadow">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {currentBeat.backdropCaption}
              </span>
              <span className="hidden sm:inline text-zinc-300">
                {hasSeenChapter
                  ? 'Podés navegar entre escenas con ← →'
                  : 'Leé la historia completa para abrir la línea histórica'}
              </span>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // ============================================================================
  // 3. MULTI-SCREEN PRE-MATCH CHARLA (Unskippable 4 Scenes on First Visit)
  // ============================================================================
  if (subView === 'club_briefing' && activeNode) {
    const clubTheme = getClubTheme(activeNode.clubId, activeNode.club);
    const beats = activeBriefing?.beats ?? [];
    const fallbackBeat = {
      speaker: 'abuelo' as const,
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista deportivo',
      mood: 'calido' as StoryMood,
      backdrop: 'locker_room_tunnel' as StoryBackdropKey,
      dialogue: activeNode.season.summary,
    };
    const currentBriefBeat = beats[briefingBeatIndex] ?? fallbackBeat;
    const isLastBriefBeat = briefingBeatIndex >= Math.max(0, beats.length - 1);
    const isAbueloSpeaking = currentBriefBeat.speaker === 'abuelo';
    const hasSeenBriefing =
      seenBriefingIds.has(activeNode.seasonId) || activeNode.status === 'cleared';
    const moodMeta = MOOD_STYLES[currentBriefBeat.mood ?? 'picaro'];
    const speakerPortrait = getSpeakerPortrait(
      currentBriefBeat.speaker,
      currentBriefBeat.mood,
    );

    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0c0a08] text-[#f5efe4] flex flex-col justify-between">
        {renderBackdropLayer(
          currentBriefBeat.backdrop,
          `${activeNode.club.name} ${activeNode.season.label}`,
        )}

        <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 pt-3.5 pb-2.5 bg-black/60 border-b border-amber-400/20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSubView('hub')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg bg-black/80 hover:bg-zinc-900 border border-amber-400/40 text-xs font-semibold text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Línea Histórica
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <ClubCrest club={activeNode.club} size={36} />
              <div className="min-w-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                <div className="text-[11px] font-semibold text-amber-300 truncate">
                  Fecha {activeNode.globalStep} de {progress.totalNodes} ·{' '}
                  {activeBriefing?.eraBadge ?? activeNode.season.label}
                </div>
                <h1 className="font-display text-base sm:text-xl font-bold text-white truncate">
                  {activeNode.club.name} · DT {activeNode.coach.name}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <nav
              aria-label="Escenas previas al partido"
              className="flex items-center gap-1 p-1 rounded-lg bg-black/80 border border-amber-400/25"
            >
              {beats.map((b, idx) => {
                const lockedBeat = !hasSeenBriefing && idx > maxReachedBriefBeat;
                return (
                  <button
                    key={`${activeNode.seasonId}-beat-${idx}`}
                    type="button"
                    disabled={lockedBeat}
                    aria-label={`Escena ${idx + 1} de ${beats.length}`}
                    onClick={() => {
                      if (lockedBeat) return;
                      soundFx.menuHover(localSound);
                      setBriefingBeatIndex(idx);
                    }}
                    className={`px-2.5 py-1 min-h-[30px] rounded text-xs font-bold tabular-nums transition-colors ${
                      idx === briefingBeatIndex
                        ? 'bg-amber-400 text-black'
                        : lockedBeat
                          ? 'text-zinc-600 cursor-not-allowed'
                          : 'text-zinc-200 hover:text-white hover:bg-white/10 cursor-pointer'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </nav>

            {hasSeenBriefing && !isLastBriefBeat && (
              <button
                type="button"
                data-testid="skip-revisited-briefing-btn"
                onClick={() => {
                  soundFx.menuConfirm(localSound);
                  onStartStoryMatch(activeNode.seasonId, campaign.difficulty);
                }}
                className="px-3 py-2 min-h-[40px] rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Ir directo al partido
              </button>
            )}
          </div>
        </header>

        <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-3 sm:px-8 py-4 sm:py-6 flex flex-col justify-center gap-4">
          {/* Expressive Multi-Scene Charla Card */}
          <section
            aria-label="Charla previa al partido"
            className={`w-full flex ${isAbueloSpeaking ? 'justify-start' : 'justify-end'}`}
          >
            <div className="w-full max-w-[680px] bg-[#fbf5e8] text-[#1c140d] rounded-2xl border-2 border-[#23170d] shadow-[0_22px_50px_rgba(0,0,0,0.86)] p-4 sm:p-6">
              <div className="flex items-start gap-3.5 sm:gap-4 pb-3 border-b border-[#b99b6b]/45">
                <img
                  src={speakerPortrait}
                  alt={currentBriefBeat.speakerName}
                  referrerPolicy="no-referrer"
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover object-top border-2 ${moodMeta.ringClass} shadow-md shrink-0`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-lg sm:text-xl font-bold uppercase tracking-wide truncate ${
                        isAbueloSpeaking ? 'text-[#92400e]' : 'text-[#075985]'
                      }`}
                    >
                      {currentBriefBeat.speakerName}
                    </span>
                    <span className="text-xs font-bold text-[#6c5234] tabular-nums shrink-0">
                      Charla {briefingBeatIndex + 1}/{beats.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="text-xs font-medium text-[#6c5234]">
                      {currentBriefBeat.speakerRole}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${moodMeta.tagClass}`}
                    >
                      {moodMeta.label}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3.5 text-sm sm:text-base text-[#1f160f] leading-relaxed font-medium min-h-[88px]">
                {activeDialogueText.slice(0, revealedChars)}
                {!isTypingDone && (
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#92400e]" />
                )}
              </p>

              <div className="mt-4 pt-3 border-t border-[#b99b6b]/35 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={briefingBeatIndex === 0}
                  onClick={() => {
                    soundFx.menuHover(localSound);
                    setBriefingBeatIndex((p) => Math.max(0, p - 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-[#eadbc0] hover:bg-[#dfc9a2] text-[#2b1d10] text-xs font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Anterior
                </button>

                {!isLastBriefBeat ? (
                  <button
                    type="button"
                    data-testid="briefing-next-btn"
                    onClick={() => {
                      if (!isTypingDone) {
                        setRevealedChars(activeDialogueText.length);
                      } else {
                        soundFx.cardDraw(localSound);
                        const next = briefingBeatIndex + 1;
                        setBriefingBeatIndex(next);
                        setMaxReachedBriefBeat((prev) => Math.max(prev, next));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[44px] rounded-lg bg-[#1f150c] hover:bg-[#382616] text-[#fde68a] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shadow-md"
                  >
                    {isTypingDone ? 'Siguiente escena' : 'Completar'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : !isTypingDone ? (
                  <button
                    type="button"
                    onClick={() => setRevealedChars(activeDialogueText.length)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-[#1f150c] hover:bg-[#382616] text-[#fde68a] text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Completar texto
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7c2d12]">
                    <Flame className="w-4 h-4 text-amber-600" />
                    ¡Previa completa! Elegí cuándo salir al verde césped
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Final Match Card: Revealed on Last Scene (or immediately on already-seen revisits) */}
          {(isLastBriefBeat || hasSeenBriefing) && (
            <section
              data-testid="briefing-match-card"
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
            >
              <div className="lg:col-span-7 parchment-surface rounded-2xl border-2 border-[#8c724d] p-4 sm:p-5 text-[#1c130c] shadow-2xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8c724d]/40 pb-2">
                  <h2 className="font-display text-lg sm:text-xl font-bold uppercase text-[#1b120a] leading-tight">
                    {activeBriefing?.headline ?? activeNode.season.tagline}
                  </h2>
                  <span className="text-xs font-bold text-[#7c2d12]">
                    {activeNode.club.stadiumName}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#2c2117] leading-relaxed">
                  <strong className="text-[#5e3d1a]">Crónica de la temporada: </strong>
                  {activeBriefing?.historicalFact ?? activeNode.season.summary}
                </p>
                <p className="text-xs sm:text-sm text-[#2c2117] leading-relaxed italic">
                  <strong className="not-italic text-[#7c2d12]">Picardía de vestuario: </strong>
                  {activeBriefing?.picardiaNote ?? activeNode.coach.powerDescription}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#4a3219]">
                  <span className="uppercase tracking-wider text-[11px] text-[#7c2d12]">
                    Protagonistas:
                  </span>
                  {(activeBriefing?.featuredIcons ?? [`DT ${activeNode.coach.name}`]).map(
                    (item, idx) => (
                      <React.Fragment key={item}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{item}</span>
                      </React.Fragment>
                    ),
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 bg-black/90 border-2 border-amber-400/55 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-2xl">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 pb-2 border-b border-white/10">
                    <ClubCrest club={activeNode.club} size={42} />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Duelo Visitante · 30 Puntos de Gol
                      </div>
                      <div className="font-display text-lg font-bold text-white truncate">
                        vs {activeNode.club.shortName} ({activeNode.season.label})
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-300">
                    <span className="text-zinc-400 font-semibold">Tu Plantel: </span>
                    <strong className="text-white">
                      {activeDeckResolved.deck?.name ?? 'Plantel Titular'} · DT {activeDeckResolved.coach.name}
                    </strong>
                  </div>

                  <p className={`text-xs font-semibold ${clubTheme.accentText}`}>
                    Premio: elegís 1 carta de {activeNode.club.shortName} {activeNode.season.label} regalada por el Abuelo.
                  </p>
                </div>

                {isLastBriefBeat ? (
                  <button
                    type="button"
                    data-start="true"
                    data-testid="launch-story-match-btn"
                    onClick={() => {
                      soundFx.menuConfirm(localSound);
                      void onMarkBriefingSeen?.(activeNode.seasonId);
                      onStartStoryMatch(activeNode.seasonId, campaign.difficulty);
                    }}
                    className="w-full py-3.5 min-h-[50px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-display text-xl font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(245,158,11,0.45)]"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    ¡Saltar a la Cancha!
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="briefing-jump-match-btn"
                    onClick={() => {
                      soundFx.menuConfirm(localSound);
                      onStartStoryMatch(activeNode.seasonId, campaign.difficulty);
                    }}
                    className="w-full py-3 min-h-[46px] rounded-xl bg-zinc-800 hover:bg-amber-500 hover:text-stone-950 text-amber-200 border border-amber-400/50 font-display text-lg font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Saltar Directo al Partido
                  </button>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  // ============================================================================
  // 4. HORIZONTAL "LÍNEA HISTÓRICA" HUB (Replaces 8-Card Grid Menu)
  // ============================================================================
  const diffMeta = STORY_DIFFICULTY_META[campaign.difficulty];
  const focusedNode =
    currentDecadeProgress.nodes.find(
      (n) => n.seasonId === selectedTimelineSeasonId && n.status !== 'locked',
    ) ??
    currentDecadeProgress.nodes.find((n) => n.status === 'available') ??
    currentDecadeProgress.nodes[0] ??
    progress.nextPlayableNode;

  const focusedBriefing = focusedNode
    ? getStoryBriefingForSeason(focusedNode.seasonId)
    : undefined;
  const focusedClearedCount = currentDecadeProgress.clearedCount;
  const railPercent = Math.min(
    100,
    Math.round((focusedClearedCount / Math.max(1, currentDecadeProgress.totalCount)) * 100),
  );

  const outcomeClub = lastStoryOutcome
    ? catalog.seasons.find((s) => s.id === lastStoryOutcome.seasonId)
    : undefined;
  const outcomeClubMeta = outcomeClub
    ? catalog.clubs.find((c) => c.id === outcomeClub.clubId)
    : undefined;

  const scrollTimelineBy = (deltaPx: number) => {
    const el = timelineTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: deltaPx, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0b0907] text-[#f5efe4] flex flex-col">
      {renderBackdropLayer(
        currentChapter.closingBackdrop,
        currentChapter.title,
      )}

      {/* Top Editorial Bar */}
      <header className="relative z-20 border-b border-amber-400/20 bg-black/80 px-4 sm:px-8 py-3">
        <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-amber-400/40 text-xs font-semibold text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Menú Principal
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-amber-300 tracking-wide">
                Modo Historia · Línea Histórica de Horacio
              </div>
              <h1 className="font-display text-lg sm:text-2xl font-bold text-white truncate">
                50 Años de Fútbol Argentino (1970–2019)
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            <div className="text-zinc-200">
              <span className="text-zinc-400">Dificultad: </span>
              <span className="text-amber-300 font-bold">{diffMeta.label}</span>
            </div>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <div className="text-zinc-200">
              Clubes:{' '}
              <strong className="text-white">
                {progress.totalCleared}/{progress.totalNodes}
              </strong>
            </div>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <div className="text-zinc-200">
              Trofeos:{' '}
              <strong className="text-amber-300">
                {progress.decades.filter((d) => d.trophyUnlocked).length}/5
              </strong>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-3 sm:px-8 py-4 sm:py-5 space-y-4">
        {/* Post-Match Abuelo Reaction Banner */}
        {lastStoryOutcome && (
          <section
            data-testid="story-postmatch-banner"
            className={`rounded-2xl border-2 p-3.5 sm:p-4 flex items-start gap-3 shadow-xl ${
              lastStoryOutcome.won
                ? 'bg-emerald-950/90 border-emerald-400/60'
                : 'bg-[#26180c]/95 border-amber-400/55'
            }`}
          >
            <img
              src={
                lastStoryOutcome.won
                  ? GAME_ASSETS.storyAbueloApasionado
                  : GAME_ASSETS.storyAbueloCalido
              }
              alt="Abuelo Horacio"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover object-top border border-amber-300/60 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {lastStoryOutcome.won
                  ? 'Abuelo Horacio · ¡Punto Ganado en la Línea!'
                  : 'Abuelo Horacio · Revancha en la Cocina'}
              </div>
              <p className="text-xs sm:text-sm text-zinc-100 mt-0.5 leading-snug">
                {lastStoryOutcome.won
                  ? `¡Qué triunfo ante ${outcomeClubMeta?.name ?? 'el rival'} (${outcomeClub?.label ?? ''})! Ya pegamos el cromo en la línea y nos preparamos para la fecha que viene.`
                  : `No pasa nada, pibe: contra ${outcomeClubMeta?.name ?? 'ese cuadro'} también se perdía jugando lindo. Ajustá el mazo o volvé a charlar antes de pedir la revancha.`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar mensaje del Abuelo"
              onClick={() => onDismissStoryOutcome?.()}
              className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </section>
        )}

        {/* Compact 5-Decade Ribbon */}
        <section
          aria-label="Capítulos por década"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {progress.decades.map((dec) => {
            const isSelected = dec.meta.decade === activeDecade;
            return (
              <button
                key={dec.meta.decade}
                type="button"
                disabled={!dec.unlocked}
                data-testid={`decade-tab-${dec.meta.decade}`}
                onClick={() => {
                  soundFx.menuHover(localSound);
                  setActiveDecade(dec.meta.decade);
                  setSelectedTimelineSeasonId('');
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 min-h-[54px] border transition-all flex items-center gap-2.5 text-left ${
                  !dec.unlocked
                    ? 'bg-[#0b0907]/92 border-zinc-800 opacity-80 cursor-not-allowed'
                    : isSelected
                      ? 'bg-[#251a0c] border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.28)] cursor-pointer'
                      : 'bg-black/85 border-zinc-800 hover:border-amber-400/50 cursor-pointer'
                }`}
              >
                <StoryTrophySvg
                  decade={dec.meta.decade}
                  unlocked={dec.trophyUnlocked}
                  size={30}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wide whitespace-nowrap">
                    Años {dec.meta.decade}
                  </div>
                  <div className="text-xs font-semibold text-zinc-200 tabular-nums whitespace-nowrap flex items-center gap-1">
                    {dec.unlocked ? (
                      <>
                        <span>
                          {dec.clearedCount}/{dec.totalCount}
                        </span>
                        {dec.trophyUnlocked && (
                          <span className="text-emerald-400">· Trofeo</span>
                        )}
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <Lock className="w-3 h-3" /> Cerrada
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* HORIZONTAL STORY TIMELINE ("LÍNEA HISTÓRICA") */}
        <section className="bg-black/84 border border-amber-400/35 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {currentChapter.decadeLabel} · {currentDecadeProgress.meta.eraLabel}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight truncate">
                {currentChapter.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Desplazar línea hacia la izquierda"
                onClick={() => scrollTimelineBy(-260)}
                className="p-2 min-w-[40px] min-h-[40px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/30 text-amber-200 cursor-pointer flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Desplazar línea hacia la derecha"
                onClick={() => scrollTimelineBy(260)}
                className="p-2 min-w-[40px] min-h-[40px] rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-400/30 text-amber-200 cursor-pointer flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Continuous Horizontal Timeline Rail */}
          <div
            ref={timelineTrackRef}
            data-testid="story-timeline-track"
            className="w-full overflow-x-auto scroll-smooth pb-2"
          >
            <div className="relative inline-flex items-stretch min-w-max px-2 sm:px-4 py-3 gap-3 sm:gap-5">
              {/* Background Track Rail */}
              <div
                aria-hidden="true"
                className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-zinc-800"
              />
              {focusedClearedCount > 0 && (
                <div
                  aria-hidden="true"
                  style={{ width: `${Math.min(88, railPercent * 0.88)}%` }}
                  className="absolute left-12 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-300 transition-all duration-500"
                />
              )}

              {currentDecadeProgress.nodes.map((node) => {
                const isCleared = node.status === 'cleared';
                const isAvailable = node.status === 'available';
                const isLocked = node.status === 'locked';
                const isFocused = focusedNode?.seasonId === node.seasonId;

                return (
                  <button
                    key={node.seasonId}
                    ref={(el) => {
                      nodeButtonRefs.current[node.seasonId] = el;
                    }}
                    type="button"
                    disabled={isLocked}
                    data-testid={`story-node-${node.seasonId}`}
                    onClick={() => {
                      if (isLocked) return;
                      soundFx.menuHover(localSound);
                      setSelectedTimelineSeasonId(node.seasonId);
                    }}
                    className={`relative z-10 w-[142px] sm:w-[156px] shrink-0 rounded-xl border-2 p-3 flex flex-col items-center text-center gap-2 transition-all ${
                      isLocked
                        ? 'bg-[#0e0b08]/92 border-zinc-800 opacity-80 cursor-not-allowed'
                        : isFocused
                          ? 'bg-[#2a1d0d] border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.34)] -translate-y-1 cursor-pointer'
                          : isAvailable
                            ? 'bg-[#21170c] border-amber-500/75 hover:border-amber-300 cursor-pointer'
                            : 'bg-emerald-950/90 border-emerald-500/55 hover:border-emerald-300 cursor-pointer'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] font-bold tabular-nums">
                      <span className="text-amber-300">Fecha #{node.globalStep}</span>
                      {isCleared ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : isAvailable ? (
                        <span className="text-amber-200 uppercase">Ahora</span>
                      ) : (
                        <Lock className="w-3 h-3 text-zinc-500" />
                      )}
                    </div>

                    <ClubCrest club={node.club} size={42} />

                    <div className="min-w-0 w-full">
                      <div className="font-display text-sm font-bold text-white truncate">
                        {node.club.shortName}
                      </div>
                      <div className="text-[11px] font-medium text-zinc-400 truncate">
                        {node.season.label}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* 9th Station on the Rail: Decade Trophy Pedestal */}
              <div
                data-testid={`timeline-trophy-end-${activeDecade}`}
                className={`relative z-10 w-[148px] shrink-0 rounded-xl border-2 p-3 flex flex-col items-center justify-center text-center gap-2 ${
                  currentDecadeProgress.trophyUnlocked
                    ? 'bg-amber-950/85 border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.28)]'
                    : 'bg-zinc-950/90 border-dashed border-amber-500/35'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Cierre {activeDecade}s
                </div>
                <StoryTrophySvg
                  decade={activeDecade}
                  unlocked={currentDecadeProgress.trophyUnlocked}
                  size={44}
                />
                <div className="font-display text-xs font-bold text-white leading-tight line-clamp-2">
                  {currentDecadeProgress.meta.trophy.name}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SINGLE HERO FOCUS CARD FOR THE SELECTED STATION */}
        {focusedNode && (
          <section
            data-testid="story-hero-spotlight"
            className="bg-gradient-to-r from-[#24180c]/95 via-[#15100b]/95 to-black/95 border-2 border-amber-400/60 rounded-2xl p-4 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.85)] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="shrink-0 hidden sm:block">
                <ClubCrest club={focusedNode.club} size={62} />
              </div>
              <div className="shrink-0 sm:hidden">
                <ClubCrest club={focusedNode.club} size={46} />
              </div>
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <span>
                    Fecha {focusedNode.globalStep} de {progress.totalNodes} · Paso {focusedNode.stepInDecade} de 8
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="text-amber-200/90">{focusedNode.club.stadiumName}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight text-balance">
                  vs {focusedNode.club.name} ({focusedNode.season.label})
                </h2>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed max-w-2xl">
                  <strong className="text-amber-300">DT Rival: {focusedNode.coach.name}</strong> —{' '}
                  {focusedBriefing?.headline ?? focusedNode.season.tagline}
                </p>
                <div className="pt-1 flex items-start gap-2 text-xs text-zinc-300">
                  <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Jugás con <strong className="text-white">{activeDeckResolved.deck?.name ?? 'Plantel Titular'}</strong> · Premio: 1 carta rival
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                type="button"
                data-testid="open-decade-story-btn"
                onClick={() => openDecadeStory(activeDecade)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-zinc-900/95 hover:bg-zinc-800 border border-amber-400/50 text-amber-200 text-xs font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                Revivir Crónica ({currentChapter.beats.length})
              </button>

              <button
                type="button"
                data-story-play="true"
                data-start="true"
                data-testid="story-continue-next-btn"
                onClick={() => openClubBriefing(focusedNode)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-display text-lg font-black uppercase tracking-wider cursor-pointer shadow-lg whitespace-nowrap"
              >
                {focusedNode.status === 'cleared' ? (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    Revivir Previa y Revancha
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Continuar Historia
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Completed all 40 seasons celebration card */}
        {progress.completedAll40 && !progress.nextPlayableNode && (
          <section className="rounded-2xl bg-gradient-to-r from-amber-950/90 via-[#1f160c]/95 to-black/95 border-2 border-amber-400 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Trophy className="w-9 h-9 text-amber-300 shrink-0" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Álbum Completo · 40 de 40 Temporadas
                </div>
                <p className="text-sm text-zinc-100">
                  Completaste toda la historia junto al Abuelo Horacio. Podés elegir cualquier fecha de la línea para revivir su charla o jugar la revancha.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Newly Unlocked Decade Trophy Celebration Modal */}
      {recentUnlockedTrophy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trofeo de Década Desbloqueado"
          data-testid="story-trophy-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
        >
          <div className="max-w-lg w-full rounded-2xl bg-[#18120b] border-2 border-amber-400 p-6 sm:p-7 text-center space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.95)]">
            <div className="flex justify-center">
              <div className="p-4 rounded-2xl bg-black/60 border border-amber-400/40">
                <StoryTrophySvg
                  decade={recentUnlockedTrophy.decade}
                  unlocked
                  size={84}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Award className="w-4 h-4" />
                Trofeo de Década Desbloqueado · {recentUnlockedTrophy.eraBadge}
              </div>
              <h2 className="font-display text-3xl font-bold text-white">
                {recentUnlockedTrophy.name}
              </h2>
              <p className="text-xs text-amber-200 font-medium">
                {recentUnlockedTrophy.inscription}
              </p>
            </div>

            <div className="bg-[#fbf5e8] text-[#1c140d] rounded-xl p-4 text-left border border-[#8c724d]">
              <div className="text-xs font-bold uppercase text-[#92400e] mb-1">
                Abuelo Horacio · Cierre de Capítulo
              </div>
              <p className="text-xs sm:text-sm leading-relaxed font-medium">
                {STORY_CHAPTERS_BY_DECADE[recentUnlockedTrophy.decade]?.closingSpeech}
              </p>
            </div>

            <button
              type="button"
              data-testid="dismiss-story-trophy-btn"
              onClick={() => {
                soundFx.menuConfirm(localSound);
                onDismissTrophy?.();
              }}
              className="w-full py-3.5 min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-display text-lg font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Guardar Trofeo y Seguir Historia
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
