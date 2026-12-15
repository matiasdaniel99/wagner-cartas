import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Flag,
  HelpCircle,
  History,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import { GAME_ASSETS, getClubAssets } from '../data/assets';
import {
  findAnyCoach,
  findAnyPlayableCard,
  isSummoningSpell,
  resolveCardClub,
  resolveClubWithSpecial,
} from '../data/kioscoCatalog';
import { EFFECT_CATALOG } from '../data/newellsCatalog';
import { pickLiveAbueloComment } from '../data/storyLiveComments';
import { buildMatchChronicle } from '../engine/chronicleGenerator';
import { TrackedCardProgress } from '../engine/kioscoEngine';
import {
  buildBigGoalBanner,
  buildLegendariaBanner,
  evaluateHandDragIntent,
  isAttackDragGesture,
  isPointInsideRect,
  LONG_PRESS_HOLD_MS,
  MatchCinematicBanner,
  shouldCancelLongPress,
} from '../engine/matchInteractions';
import { computeMatchTensionLevel } from '../engine/matchTension';
import {
  GuidedTutorialStep,
  resolveNextTutorialStep,
  TUTORIAL_STEP_COPY,
  TUTORIAL_TROPHY,
} from '../engine/tutorialEngine';
import {
  activateCoachArmor,
  activateCoachAttack,
  applyAiStepAction,
  cancelPendingTarget,
  canUnitAttack,
  COACH_ARMOR_COST,
  COACH_ATTACK_COST,
  computeNextAiAction,
  endTurn,
  getEffectiveAttack,
  getMaxEffectiveDefense,
  getRemainingDefense,
  getValidAttackTargets,
  MAX_AURA,
  MAX_PITCH_SIZE,
  playCardFromHand,
  replaceOpeningHandCards,
  resolveAttack,
} from '../engine/matchEngine';
import {
  CatalogData,
  Coach,
  EffectCode,
  MatchChronicle,
  MatchCoinBreakdown,
  MatchState,
  PlayerCardTemplate,
} from '../types/game';
import { getClubTheme } from '../utils/clubTheme';
import {
  isExternalHttpUrl,
  resolveCoachFallbackPortrait,
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { soundFx } from '../utils/soundFx';
import { ClubCrest } from './ClubCrest';
import { ColosoStadiumBoard } from './ColosoStadiumBoard';
import { ElGraficoModal } from './ElGraficoModal';
import { FootballCard } from './FootballCard';
import {
  MatchCardRevealOverlay,
  MatchCinematicBannerOverlay,
  MatchHistoryRail,
  MatchRevealPayload,
  MatchVersusOverlay,
  MobileHistoryDrawer,
} from './MatchBroadcastOverlays';
import {
  PitchEffectKind,
  PitchEffectsLayer,
  PitchParticleBurst,
} from './PitchEffectsLayer';
import { PitchToken } from './PitchToken';
import { ClaimedRewardSelection, RewardPickerModal } from './RewardPickerModal';
import { RulesGuideModal, TutorialAnatomyModal } from './RulesGuideModal';
import { StoryTrophySvg } from './StoryTrophySvg';
import {
  buildLocalMatchStateFromOnlineRoom,
  canClaimOpponentAbandonment,
  getTurnSecondsRemaining,
  isEligibleOnlineTurnTimeout,
  ONLINE_TURN_SECONDS,
  OnlineRoomEvent,
  OnlineRoomPrivateState,
  OnlineRoomPublicDoc,
} from '../engine/onlineRoomEngine';
import {
  claimOnlineAbandonmentVictory,
  claimOnlineTurnStartDraw,
  claimOnlineTurnTimeout,
  commitOnlineMatchAction,
  dealOnlineRematchPrivateCards,
  forfeitOnlineRoom,
  sendOnlineHeartbeat,
  submitOnlineEndTurn,
  submitOnlineMulligan,
  subscribeToOnlinePrivateState,
  subscribeToOnlineRoom,
  voteOnlineRematch,
} from '../services/onlineRoomService';

export interface OnlineMatchSessionConfig {
  roomCode: string;
  uid: string;
  initialRoom: OnlineRoomPublicDoc;
  initialPrivateState: OnlineRoomPrivateState;
}

interface MatchScreenProps {
  catalog: CatalogData;
  initialMatch: MatchState;
  photos: Record<string, string>;
  soundEnabled: boolean;
  nextEditionNumber?: number;
  unlockedCardIds?: string[];
  unlockedCoachIds?: string[];
  needsStarterDraftAfterTutorial?: boolean;
  coinBreakdown?: MatchCoinBreakdown | null;
  trackedKioscoProgress?: TrackedCardProgress | null;
  claimableMilestonesCount?: number;
  onlineSession?: OnlineMatchSessionConfig | null;
  onOpenKiosco?: () => void;
  onClaimMatchReward?: (selection: ClaimedRewardSelection) => Promise<void> | void;
  onMatchUpdate: (match: MatchState) => void;
  onMatchFinished: (match: MatchState, chronicle?: MatchChronicle) => void;
  onExitToMenu: () => void;
  onRestartMatch: () => void;
  onNewDraft?: () => void;
}

type IntroStage =
  | 'vs'
  | 'mulligan_p1'
  | 'handoff_mulligan_p2'
  | 'mulligan_p2'
  | 'handoff_start'
  | 'live';

interface InspectedCardState {
  template: PlayerCardTemplate;
  liveAttack?: number;
  liveDefense?: number;
  liveEffect?: EffectCode;
  liveEffectDescription?: string;
}

interface HandDragPreview {
  handIndex: number;
  tpl: PlayerCardTemplate;
  currentX: number;
  currentY: number;
  hoverTargetId: string | null;
  overPitch: boolean;
}

export const MatchScreen: React.FC<MatchScreenProps> = ({
  catalog,
  initialMatch,
  photos,
  soundEnabled,
  nextEditionNumber = 1,
  unlockedCardIds = [],
  unlockedCoachIds = [],
  needsStarterDraftAfterTutorial = false,
  coinBreakdown = null,
  trackedKioscoProgress = null,
  claimableMilestonesCount = 0,
  onlineSession = null,
  onOpenKiosco,
  onClaimMatchReward,
  onMatchUpdate,
  onMatchFinished,
  onExitToMenu,
  onRestartMatch,
  onNewDraft,
}) => {
  const [match, setMatch] = useState<MatchState>(initialMatch);
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoomPublicDoc | null>(
    () => onlineSession?.initialRoom ?? null,
  );
  const [onlinePriv, setOnlinePriv] = useState<OnlineRoomPrivateState | null>(
    () => onlineSession?.initialPrivateState ?? null,
  );
  const [submittingOnlineMove, setSubmittingOnlineMove] = useState(false);
  const [remainingTurnSeconds, setRemainingTurnSeconds] = useState<number>(
    ONLINE_TURN_SECONDS,
  );
  const [clockTick, setClockTick] = useState<number>(() => Date.now());

  const isFreshMatch =
    initialMatch.turnNumber === 1 &&
    initialMatch.cardsPlayedCount === 0 &&
    initialMatch.combatLog.length <= 1;

  const [introStage, setIntroStage] = useState<IntroStage>(
    initialMatch.isOnline
      ? 'live'
      : isFreshMatch && !initialMatch.isTutorial
        ? 'vs'
        : 'live',
  );
  const [tutorialStep, setTutorialStep] = useState<GuidedTutorialStep>(() =>
    initialMatch.isTutorial ? 'anatomy' : 'completed',
  );
  const [tutorialDismissed, setTutorialDismissed] = useState(false);
  const [showTutorialTrophyModal, setShowTutorialTrophyModal] = useState(false);
  const [rulesGuideTab, setRulesGuideTab] = useState<'reglas' | 'habilidades' | null>(
    null,
  );
  const [mulliganSelected, setMulliganSelected] = useState<number[]>([]);
  const [handoffSide, setHandoffSide] = useState<'player' | 'ai' | null>(null);
  const [selectedAttackerId, setSelectedAttackerId] = useState<string | null>(null);
  const [attackLine, setAttackLine] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const [hoveredCardInfo, setHoveredCardInfo] = useState<{
    name: string;
    position: string;
    effect: keyof typeof EFFECT_CATALOG;
    effectDescription: string;
    aura: number;
    attack: number;
    defense: number;
    rarity: PlayerCardTemplate['rarity'];
    photoUrl?: string;
  } | null>(null);
  const [showOnlineVsIntro, setShowOnlineVsIntro] = useState(
    () => Boolean(initialMatch.isOnline && isFreshMatch),
  );
  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const [inspectedCard, setInspectedCard] = useState<InspectedCardState | null>(null);
  const [mobileSelectedHandIdx, setMobileSelectedHandIdx] = useState<number | null>(null);
  const [handDrag, setHandDrag] = useState<HandDragPreview | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [cinematicBanner, setCinematicBanner] = useState<MatchCinematicBanner | null>(null);
  const [rivalSpotlight, setRivalSpotlight] = useState<string | null>(null);
  const [cardReveal, setCardReveal] = useState<MatchRevealPayload | null>(null);
  const [turnBanner, setTurnBanner] = useState<'player' | 'ai' | null>(null);
  const [dtBubble, setDtBubble] = useState<{
    side: 'player' | 'ai';
    text: string;
  } | null>(null);
  const [lastSummonedId, setLastSummonedId] = useState<string | null>(null);
  const [activeAttackerId, setActiveAttackerId] = useState<string | null>(null);
  const [impactTargetId, setImpactTargetId] = useState<string | null>(null);
  const [floatingDamages, setFloatingDamages] = useState<Record<string, string>>({});
  const [goalFlashSide, setGoalFlashSide] = useState<'player' | 'ai' | null>(null);
  const [goalShotEvent, setGoalShotEvent] = useState<{
    id: number;
    side: 'player' | 'ai';
  } | null>(null);
  const goalEventIdRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [reportedFinish, setReportedFinish] = useState(false);
  const [finishedChronicle, setFinishedChronicle] = useState<MatchChronicle | null>(null);
  const [showRewardPicker, setShowRewardPicker] = useState(false);
  const [claimedRewardName, setClaimedRewardName] = useState<string | null>(null);
  const [boardImpactPulse, setBoardImpactPulse] = useState(false);
  const [lungeState, setLungeState] = useState<{
    unitId: string;
    dx: number;
    dy: number;
  } | null>(null);
  const [particleBursts, setParticleBursts] = useState<PitchParticleBurst[]>([]);
  const [flashEventId, setFlashEventId] = useState(0);
  const particleBurstIdRef = useRef(0);
  const [abueloLiveComment, setAbueloLiveComment] = useState<{
    id: number;
    kind: 'player_big_goal' | 'ai_big_goal';
    text: string;
  } | null>(null);
  const [abueloHovered, setAbueloHovered] = useState(false);
  const abueloIdRef = useRef(0);
  const abueloRemainingMsRef = useRef(10000);
  const abueloStartedAtRef = useRef(0);
  const prevSideRef = useRef(initialMatch.activeSide);
  const pitchSectionRef = useRef<HTMLElement | null>(null);
  const handTrayRef = useRef<HTMLDivElement | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const cinematicTimerRef = useRef<number | null>(null);
  const cinematicIdRef = useRef(0);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const suppressHandClickRef = useRef(false);
  const suppressPitchClickRef = useRef<string | null>(null);
  const handDragCandidateRef = useRef<{
    handIndex: number;
    tpl: PlayerCardTemplate;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    pointerType: string;
    pointerId: number;
    engaged: boolean;
    cancelledForScroll: boolean;
  } | null>(null);
  const attackPressRef = useRef<{
    unitId: string;
    startX: number;
    startY: number;
    rect: DOMRect;
    movedPastThreshold: boolean;
  } | null>(null);
  const lastProcessedSeqRef = useRef<number>(onlineSession?.initialRoom.seq ?? 0);
  const timeoutClaimedSeqRef = useRef<number>(-1);
  const turnDrawClaimedSeqRef = useRef<number>(-1);
  const rematchDealMatchIdRef = useRef<string>('');
  const prevOnlineMatchIdRef = useRef<string>(initialMatch.id);

  const showCardReveal = (payload: MatchRevealPayload, durationMs = 1550) => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    setCardReveal(payload);
    revealTimerRef.current = window.setTimeout(() => {
      setCardReveal(null);
      revealTimerRef.current = null;
    }, durationMs);
  };

  const showCinematicBanner = (banner: MatchCinematicBanner | null, durationMs = 1850) => {
    if (!banner) return;
    if (cinematicTimerRef.current !== null) {
      window.clearTimeout(cinematicTimerRef.current);
    }
    setCinematicBanner(banner);
    cinematicTimerRef.current = window.setTimeout(() => {
      setCinematicBanner(null);
      cinematicTimerRef.current = null;
    }, durationMs);
  };

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  };

  const triggerBoardImpact = () => {
    setBoardImpactPulse(false);
    window.requestAnimationFrame(() => {
      setBoardImpactPulse(true);
    });
    window.setTimeout(() => setBoardImpactPulse(false), 350);
  };

  const getTargetElement = (key: string): HTMLElement | null => {
    if (key === 'top_dt' || key === 'rival_dt') {
      return document.querySelector('[data-testid="rival-dt-shield"]');
    }
    if (key === 'bottom_dt' || key === 'player_dt') {
      return document.querySelector('[data-testid="player-dt-shield"]');
    }
    return document.querySelector(`[data-unit-id="${key}"]`);
  };

  const getRectCenter = (key: string): { x: number; y: number } | null => {
    const el = getTargetElement(key);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const spawnPitchBurst = (
    kind: PitchEffectKind,
    targetKey: string,
    fromKey?: string,
  ) => {
    const to = getRectCenter(targetKey);
    if (!to) return;
    const from = fromKey ? getRectCenter(fromKey) : null;
    const id = ++particleBurstIdRef.current;
    setParticleBursts((prev) => [
      ...prev.slice(-10),
      {
        id,
        kind,
        x: to.x,
        y: to.y,
        fromX: from?.x,
        fromY: from?.y,
      },
    ]);
    window.setTimeout(() => {
      setParticleBursts((prev) => prev.filter((b) => b.id !== id));
    }, 660);
  };

  const triggerPhysicalLunge = (attackerId: string, targetKey: string) => {
    const from = getRectCenter(attackerId);
    const to = getRectCenter(targetKey);
    if (from && to) {
      setLungeState({
        unitId: attackerId,
        dx: Math.round((to.x - from.x) * 0.88),
        dy: Math.round((to.y - from.y) * 0.88),
      });
    } else {
      setLungeState({ unitId: attackerId, dx: 0, dy: -48 });
    }
    window.setTimeout(() => {
      setLungeState((curr) => (curr?.unitId === attackerId ? null : curr));
    }, 480);
  };

  const mapEffectToBurstKind = (effect?: EffectCode): PitchEffectKind | null => {
    switch (effect) {
      case 'E1':
        return 'provocar';
      case 'E2':
        return 'carga';
      case 'E3':
      case 'E4':
      case 'E5':
      case 'E7':
        return 'grito';
      case 'E6':
        return 'estertor';
      default:
        return null;
    }
  };

  const triggerSummonParticles = (
    unitId: string,
    rarity?: PlayerCardTemplate['rarity'],
    effect?: EffectCode,
  ) => {
    const burstKind =
      rarity === 'legendaria' ? 'legendaria' : mapEffectToBurstKind(effect);
    if (rarity === 'legendaria') {
      setFlashEventId((n) => n + 1);
    }
    if (!burstKind) return;
    window.setTimeout(() => {
      spawnPitchBurst(burstKind, unitId);
    }, 55);
  };

  const emitKoAndEstertorEffects = (beforeState: MatchState, afterState: MatchState) => {
    const afterIds = new Set([
      ...afterState.player.pitch.map((u) => u.instanceId),
      ...afterState.ai.pitch.map((u) => u.instanceId),
    ]);
    const fallen = [
      ...beforeState.player.pitch,
      ...beforeState.ai.pitch,
    ].filter((u) => !afterIds.has(u.instanceId));
    if (fallen.length === 0) return;
    for (const u of fallen) {
      spawnPitchBurst(u.effect === 'E6' ? 'estertor' : 'ko', u.instanceId);
    }
    const hasEstertor = fallen.some((u) => u.effect === 'E6');
    window.setTimeout(() => {
      soundFx.unitDestroyed(soundEnabled);
      if (hasEstertor) {
        soundFx.abilityTrigger('E6', soundEnabled);
      }
    }, 150);
  };

  const triggerAbueloLiveComment = (
    kind: 'player_big_goal' | 'ai_big_goal',
    damage: number,
    attackerName: string,
  ) => {
    if (match.mode !== 'historia') return;
    const rivalClubObj =
      catalog.clubs.find((c) => c.id === match.ai.clubId) ?? catalog.clubs[0];
    const rivalSeasonObj = catalog.seasons.find(
      (s) => s.id === match.ai.seasonId,
    );
    const text = pickLiveAbueloComment({
      kind,
      damage,
      attackerName,
      rivalClubName: rivalClubObj?.name ?? 'el rival',
      decade: rivalSeasonObj?.decadeStart,
    });
    abueloRemainingMsRef.current = 10000;
    abueloStartedAtRef.current = Date.now();
    setAbueloHovered(false);
    setAbueloLiveComment({
      id: ++abueloIdRef.current,
      kind,
      text,
    });
  };

  // Manage 10s Abuelo Horacio commentary auto-dismissal with hover/touch pause support
  useEffect(() => {
    if (!abueloLiveComment) return;
    if (abueloHovered) {
      const elapsed = Date.now() - abueloStartedAtRef.current;
      abueloRemainingMsRef.current = Math.max(
        600,
        abueloRemainingMsRef.current - elapsed,
      );
      return;
    }
    abueloStartedAtRef.current = Date.now();
    const commentId = abueloLiveComment.id;
    const timer = window.setTimeout(() => {
      setAbueloLiveComment((curr) => (curr?.id === commentId ? null : curr));
    }, abueloRemainingMsRef.current);
    return () => window.clearTimeout(timer);
  }, [abueloLiveComment, abueloHovered]);

  // Broadcast VS Intro transition into Mulligan (2.0s + crowd roar, click-to-skip supported)
  useEffect(() => {
    if (introStage !== 'vs') return;
    soundFx.crowdRoar(soundEnabled);
    const t = window.setTimeout(() => setIntroStage('mulligan_p1'), 2000);
    return () => window.clearTimeout(t);
  }, [introStage, soundEnabled]);

  useEffect(() => {
    if (!showOnlineVsIntro) return;
    soundFx.crowdRoar(soundEnabled);
    const t = window.setTimeout(() => setShowOnlineVsIntro(false), 2000);
    return () => window.clearTimeout(t);
  }, [showOnlineVsIntro, soundEnabled]);

  // Sync body state for accessibility / verification
  useEffect(() => {
    if (match.winner) {
      document.body.dataset.state = 'gameover';
    } else if (paused) {
      document.body.dataset.state = 'paused';
    } else {
      document.body.dataset.state = 'playing';
    }
    return () => {
      document.body.dataset.state = 'menu';
    };
  }, [match.winner, paused]);

  // Persist match progress automatically & generate El Gráfico cover on match end
  useEffect(() => {
    onMatchUpdate(match);
    if (match.winner && !reportedFinish) {
      setReportedFinish(true);
      const chronicle = buildMatchChronicle({
        match,
        catalog,
        editionNumber: nextEditionNumber,
      });
      setFinishedChronicle(chronicle);
      const localWinSide = match.onlineLocalSide ?? 'player';
      if (match.winner === localWinSide || match.isLocalPvp) {
        soundFx.victory(soundEnabled);
      } else {
        soundFx.defeat(soundEnabled);
      }
      if (
        match.winner === 'player' &&
        match.isTutorial
      ) {
        setShowTutorialTrophyModal(true);
      } else if (
        match.winner === 'player' &&
        !match.isLocalPvp &&
        !match.isOnline &&
        match.mode !== 'draft' &&
        onClaimMatchReward
      ) {
        setShowRewardPicker(true);
      }
      onMatchFinished(match, chronicle);
    }
  }, [
    match,
    catalog,
    nextEditionNumber,
    onClaimMatchReward,
    onMatchUpdate,
    onMatchFinished,
    reportedFinish,
    soundEnabled,
  ]);

  // Turn transition banner + sound (solo vs AI + online; PvP uses handoff curtain)
  useEffect(() => {
    setMobileSelectedHandIdx(null);
    if (introStage !== 'live' || match.isLocalPvp) return;
    if (match.isOnline && onlineRoom?.status !== 'playing') return;
    const localSide = match.onlineLocalSide ?? 'player';
    if (prevSideRef.current !== match.activeSide && !match.winner) {
      prevSideRef.current = match.activeSide;
      setTurnBanner(match.activeSide);
      if (match.activeSide === localSide) {
        soundFx.turnStartPlayer(soundEnabled);
        soundFx.cardDraw(soundEnabled);
        if (match.isTutorial && match.turnNumber >= 2) {
          setTutorialStep((prev) =>
            resolveNextTutorialStep(prev, 'turn_started', match),
          );
        }
      }
      const timer = window.setTimeout(() => setTurnBanner(null), 1150);
      return () => window.clearTimeout(timer);
    }
  }, [introStage, match, onlineRoom?.status, soundEnabled]);

  // Online Firestore room & private state subscriptions
  useEffect(() => {
    if (!onlineSession) return;
    const { roomCode, uid } = onlineSession;
    const unsubRoom = subscribeToOnlineRoom(
      roomCode,
      (room) => {
        if (room) setOnlineRoom(room);
      },
      (err) => {
        setBannerMessage(err.message || 'Error de conexión con la sala.');
      },
    );
    const unsubPriv = subscribeToOnlinePrivateState(
      roomCode,
      uid,
      (priv) => {
        if (priv) setOnlinePriv(priv);
      },
      (err) => {
        setBannerMessage(err.message || 'Error leyendo tu mano privada.');
      },
    );
    return () => {
      unsubRoom();
      unsubPriv();
    };
  }, [onlineSession]);

  // Reconstruct MatchState whenever online room or private state updates + handle rematch / draw / remote animations
  useEffect(() => {
    if (!onlineSession || !onlineRoom || !onlinePriv) return;
    const localSide = onlinePriv.side;

    // 1. Rematch private card re-deal when matchId advances
    if (
      onlineRoom.matchId !== onlinePriv.matchId &&
      rematchDealMatchIdRef.current !== onlineRoom.matchId
    ) {
      rematchDealMatchIdRef.current = onlineRoom.matchId;
      dealOnlineRematchPrivateCards({
        code: onlineRoom.code,
        uid: onlineSession.uid,
        targetMatchId: onlineRoom.matchId,
      }).catch(() => {
        rematchDealMatchIdRef.current = '';
      });
      return;
    }

    // 2. Claim turn-start card draw atomically when active player starts a new turn
    if (
      onlineRoom.status === 'playing' &&
      onlineRoom.pendingTurnDraw &&
      onlineRoom.activeSide === localSide &&
      onlineRoom.matchId === onlinePriv.matchId &&
      turnDrawClaimedSeqRef.current !== onlineRoom.seq
    ) {
      turnDrawClaimedSeqRef.current = onlineRoom.seq;
      claimOnlineTurnStartDraw(onlineRoom.code, onlineSession.uid).catch(() => {
        turnDrawClaimedSeqRef.current = -1;
      });
    }

    // 3. Reset end-of-match UI flags cleanly when entering a rematch round
    if (prevOnlineMatchIdRef.current !== onlineRoom.matchId) {
      prevOnlineMatchIdRef.current = onlineRoom.matchId;
      setReportedFinish(false);
      setFinishedChronicle(null);
      setClaimedRewardName(null);
      setMulliganSelected([]);
      setPaused(false);
      setSelectedAttackerId(null);
      setAttackLine(null);
      lastProcessedSeqRef.current = onlineRoom.seq;
    }

    // 4. Sync MatchState
    setMatch((prev) =>
      buildLocalMatchStateFromOnlineRoom({
        room: onlineRoom,
        myPrivateState: onlinePriv,
        catalog,
        existingLocalMatch: prev,
      }),
    );

    // 5. Play remote animations / SFX / custom audio when rival emits a new event
    const ev = onlineRoom.lastEvent;
    if (ev && ev.seq > lastProcessedSeqRef.current) {
      lastProcessedSeqRef.current = ev.seq;
      if (ev.bySide !== localSide) {
        const tpl = ev.templateId
          ? findAnyPlayableCard(catalog, ev.templateId)
          : undefined;
        const rivalDisplayName =
          (localSide === 'player'
            ? onlineRoom.guestParticipant?.name
            : onlineRoom.hostParticipant?.name) ?? 'Rival';
        const rivalClubObj = catalog.clubs.find(
          (c) =>
            c.id ===
            (localSide === 'player'
              ? onlineRoom.guestParticipant?.clubId
              : onlineRoom.hostParticipant?.clubId),
        );
        if (ev.kind === 'summon') {
          if (tpl) {
            showCardReveal(
              {
                kind: 'player',
                template: tpl,
                actorLabel: `Jugada de ${rivalDisplayName}`,
                club: rivalClubObj,
              },
              1450,
            );
            if (tpl.rarity === 'legendaria') {
              showCinematicBanner(
                buildLegendariaBanner(++cinematicIdRef.current, tpl),
              );
            }
          }
          const isHigh = tpl?.rarity === 'epica' || tpl?.rarity === 'legendaria';
          soundFx.summon(soundEnabled, isHigh, tpl?.effect);
          if (tpl?.audioId && photos[tpl.audioId]) {
            soundFx.playCustomAudio(photos[tpl.audioId], soundEnabled);
          }
          if (ev.targetId) {
            setLastSummonedId(ev.targetId);
            window.setTimeout(() => setLastSummonedId(null), 700);
            triggerSummonParticles(ev.targetId, tpl?.rarity, tpl?.effect);
          }
        } else if (ev.kind === 'spell') {
          if (tpl) {
            showCardReveal(
              {
                kind: 'player',
                template: tpl,
                actorLabel: `Hechizo de ${rivalDisplayName}`,
                isSpell: true,
                club: rivalClubObj,
              },
              1650,
            );
          }
          const customAudio =
            (tpl?.audioId && photos[tpl.audioId]) || tpl?.spellEffect?.audioPath;
          if (customAudio) {
            soundFx.playCustomAudio(customAudio, soundEnabled);
          } else {
            soundFx.spellCast(soundEnabled);
          }
          if (
            ev.damage > 0 &&
            (tpl?.spellEffect?.kind === 'damage_rival_dt' ||
              tpl?.spellEffect?.kind === 'drain_gol')
          ) {
            soundFx.gol(soundEnabled);
            setGoalFlashSide(localSide);
            spawnPitchBurst('gol', 'bottom_dt', 'top_dt');
            triggerFloatingPop('bottom_dt', `-${ev.damage} ¡GOL!`);
            if (ev.damage >= 5) {
              showCinematicBanner(
                buildBigGoalBanner(
                  ++cinematicIdRef.current,
                  ev.damage,
                  tpl?.name ?? rivalDisplayName,
                ),
              );
            }
            window.setTimeout(() => setGoalFlashSide(null), 900);
          } else if (ev.targetId) {
            spawnPitchBurst('tackle', ev.targetId, 'top_dt');
            if (ev.damage > 0) triggerFloatingPop(ev.targetId, `-${ev.damage}`);
          }
        } else if (ev.kind === 'attack') {
          const targetPopKey = ev.targetId === 'rival_dt' ? 'bottom_dt' : ev.targetId;
          if (ev.attackerId) {
            setActiveAttackerId(ev.attackerId);
            triggerPhysicalLunge(ev.attackerId, targetPopKey);
          }
          setImpactTargetId(targetPopKey);
          if (ev.targetId === 'rival_dt') {
            soundFx.gol(soundEnabled);
            setGoalFlashSide(localSide);
            triggerBoardImpact();
            setFlashEventId((n) => n + 1);
            spawnPitchBurst('gol', 'bottom_dt', ev.attackerId || 'top_dt');
            window.setTimeout(() => setGoalFlashSide(null), 900);
            triggerFloatingPop('bottom_dt', `-${ev.damage} GOL`);
            if (ev.damage >= 4 || Boolean(onlineRoom.winner)) {
              setGoalShotEvent({ id: ++goalEventIdRef.current, side: localSide });
            }
            if (ev.damage >= 5) {
              showCinematicBanner(
                buildBigGoalBanner(
                  ++cinematicIdRef.current,
                  ev.damage,
                  rivalDisplayName,
                ),
              );
            }
          } else {
            soundFx.attack(soundEnabled, ev.damage >= 3 ? 1.5 : 1);
            spawnPitchBurst('tackle', targetPopKey, ev.attackerId || 'top_dt');
            if (ev.damage >= 3) triggerBoardImpact();
            triggerFloatingPop(targetPopKey, `-${ev.damage}`);
          }
          window.setTimeout(() => {
            setActiveAttackerId(null);
            setImpactTargetId(null);
          }, 500);
        } else if (ev.kind === 'coach_armor') {
          const rivalCoach =
            findAnyCoach(
              catalog,
              (localSide === 'player'
                ? onlineRoom.guestParticipant
                : onlineRoom.hostParticipant
              )?.coachId,
            ) ?? match.ai.coach;
          const rivalCoachImg = resolveCoachPortrait(
            photos,
            rivalCoach.id,
            rivalCoach.photoId,
            getClubAssets(rivalClubObj?.id).defaultCoachPortrait,
          );
          showCardReveal(
            {
              kind: 'coach',
              coach: rivalCoach,
              coachPhoto: rivalCoachImg,
              actionLabel: '+1 Armadura (1 Aura)',
              actionDetail: 'El DT rival suma +1 de Armadura acumulable.',
              actorLabel: `Orden de ${rivalDisplayName}`,
              theme: getClubTheme(rivalClubObj?.id, rivalClubObj),
            },
            1350,
          );
          soundFx.coachPower(soundEnabled);
          triggerFloatingPop('top_dt', '+1 ARM');
        } else if (ev.kind === 'coach_attack') {
          const targetPopKey = ev.targetId === 'rival_dt' ? 'bottom_dt' : ev.targetId;
          setImpactTargetId(targetPopKey);
          if (ev.targetId === 'rival_dt') {
            soundFx.gol(soundEnabled);
            setGoalFlashSide(localSide);
            spawnPitchBurst('gol', 'bottom_dt', 'top_dt');
            triggerFloatingPop('bottom_dt', '-1 GOL');
            window.setTimeout(() => setGoalFlashSide(null), 900);
          } else {
            soundFx.attack(soundEnabled);
            spawnPitchBurst('tackle', targetPopKey, 'top_dt');
            triggerFloatingPop(targetPopKey, '-1');
          }
          window.setTimeout(() => setImpactTargetId(null), 500);
        } else if (ev.kind === 'timeout_end_turn') {
          setBannerMessage('Tiempo cumplido (45s). Cambio de turno.');
          window.setTimeout(() => setBannerMessage(null), 2400);
        }
      }
    }
  }, [onlineSession, onlineRoom, onlinePriv, catalog, photos, soundEnabled]);

  // 45-second Turn Timer + Auto-Timeout Claim in Online Mode
  useEffect(() => {
    if (!onlineSession || !onlineRoom) return;
    if (onlineRoom.status !== 'playing' || onlineRoom.winner) return;

    const updateTimer = () => {
      const now = Date.now();
      setClockTick(now);
      setRemainingTurnSeconds(getTurnSecondsRemaining(onlineRoom.turnDeadlineMs, now));
      if (
        isEligibleOnlineTurnTimeout({ room: onlineRoom, nowMs: now }) &&
        timeoutClaimedSeqRef.current !== onlineRoom.seq
      ) {
        timeoutClaimedSeqRef.current = onlineRoom.seq;
        claimOnlineTurnTimeout(onlineRoom.code, onlineSession.uid).catch(() => {
          timeoutClaimedSeqRef.current = -1;
        });
      }
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 500);
    return () => window.clearInterval(interval);
  }, [onlineSession, onlineRoom]);

  // 15-second Online Presence Heartbeat
  useEffect(() => {
    if (!onlineSession || !onlineRoom || !onlinePriv) return;
    if (onlineRoom.status !== 'mulligan' && onlineRoom.status !== 'playing') return;
    sendOnlineHeartbeat(onlineRoom.code, onlineSession.uid, onlinePriv.side);
    const interval = window.setInterval(() => {
      sendOnlineHeartbeat(onlineRoom.code, onlineSession.uid, onlinePriv.side);
    }, 15000);
    return () => window.clearInterval(interval);
  }, [onlineSession, onlineRoom?.code, onlineRoom?.status, onlinePriv?.side]);

  const showSpeech = (side: 'player' | 'ai', text: string) => {
    setDtBubble({ side, text });
    window.setTimeout(() => {
      setDtBubble((curr) => (curr?.text === text ? null : curr));
    }, 1900);
  };

  const triggerFloatingPop = (targetKey: string, label: string) => {
    setFloatingDamages((prev) => ({ ...prev, [targetKey]: label }));
    window.setTimeout(() => {
      setFloatingDamages((prev) => {
        const next = { ...prev };
        delete next[targetKey];
        return next;
      });
    }, 1050);
  };

  const openInspectTemplate = (tpl: PlayerCardTemplate) => {
    setInspectedCard({ template: tpl });
  };

  const openInspectUnit = (unit: MatchState['player']['pitch'][number]) => {
    const baseTpl: PlayerCardTemplate = findAnyPlayableCard(catalog, unit.templateId) ?? {
      id: unit.templateId,
      clubId: unit.clubId ?? bottomParticipant.clubId,
      seasonId: bottomParticipant.seasonId,
      numberInSeason: 0,
      name: unit.name,
      position: unit.position,
      aura: unit.baseAura,
      attack: unit.baseAttack,
      defense: unit.baseDefense,
      effect: unit.effect,
      effectDescription: unit.effectDescription,
      rarity: unit.rarity,
      historicalNote: 'Jugador convocado en cancha.',
      photoId: unit.photoId,
    };
    setInspectedCard({
      template: baseTpl,
      liveAttack: getEffectiveAttack(unit),
      liveDefense: getRemainingDefense(unit),
      liveEffect: unit.effect,
      liveEffectDescription: unit.effectDescription,
    });
  };

  const startLongPress = (x: number, y: number, onHold: () => void) => {
    clearLongPressTimer();
    longPressOriginRef.current = { x, y };
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      longPressOriginRef.current = null;
      onHold();
    }, LONG_PRESS_HOLD_MS);
  };

  const latestInteractionRef = useRef({
    playHandCard: (_idx: number, _targetId?: string) => {},
    attackWithUnit: (_attackerId: string, _targetId: string) => {},
    cancelTargeting: () => {},
    showBlockedToast: () => {},
    bottomPitchIds: new Set<string>(),
    topPitchIds: new Set<string>(),
    possibleAttackTargets: [] as string[],
    selectedAttackerId: null as string | null,
  });

  // Global Pointer Coordinator: Drag-to-Play, Drag-to-Attack (with tap fallback), and Long-Press cancel
  useEffect(() => {
    const resolveHoverTargetForCard = (
      tpl: PlayerCardTemplate,
      x: number,
      y: number,
    ): string | null => {
      const hitEl = document.elementFromPoint(x, y);
      const unitEl = hitEl?.closest('[data-unit-id]') as HTMLElement | null;
      const unitId = unitEl?.dataset.unitId ?? null;
      if (!unitId) return null;
      const isAllyTargeted =
        tpl.effect === 'E4' ||
        tpl.effect === 'E5' ||
        tpl.spellEffect?.requiresTarget === 'ally';
      if (isAllyTargeted && latestInteractionRef.current.bottomPitchIds.has(unitId)) {
        return unitId;
      }
      if (
        tpl.spellEffect?.requiresTarget === 'enemy' &&
        latestInteractionRef.current.topPitchIds.has(unitId)
      ) {
        return unitId;
      }
      return null;
    };

    const isOverPitchDropZone = (x: number, y: number): boolean => {
      const pitchRect = pitchSectionRef.current?.getBoundingClientRect();
      if (isPointInsideRect(x, y, pitchRect)) return true;
      const handRect = handTrayRef.current?.getBoundingClientRect();
      return Boolean(handRect && y < handRect.top - 12);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        longPressOriginRef.current &&
        shouldCancelLongPress(
          e.clientX - longPressOriginRef.current.x,
          e.clientY - longPressOriginRef.current.y,
        )
      ) {
        clearLongPressTimer();
      }

      const cand = handDragCandidateRef.current;
      if (cand && !cand.cancelledForScroll) {
        cand.currentX = e.clientX;
        cand.currentY = e.clientY;
        const dx = e.clientX - cand.startX;
        const dy = e.clientY - cand.startY;
        if (!cand.engaged) {
          const intent = evaluateHandDragIntent({
            pointerType: cand.pointerType,
            dx,
            dy,
          });
          if (intent === 'scroll') {
            cand.cancelledForScroll = true;
            handDragCandidateRef.current = null;
          } else if (intent === 'drag') {
            cand.engaged = true;
            clearLongPressTimer();
            suppressHandClickRef.current = true;
            setMobileSelectedHandIdx(null);
            setHoveredCardInfo(null);
          }
        }
        if (cand.engaged) {
          setHandDrag({
            handIndex: cand.handIndex,
            tpl: cand.tpl,
            currentX: e.clientX,
            currentY: e.clientY,
            hoverTargetId: resolveHoverTargetForCard(cand.tpl, e.clientX, e.clientY),
            overPitch: isOverPitchDropZone(e.clientX, e.clientY),
          });
        }
      }

      const atk = attackPressRef.current;
      if (atk) {
        const dx = e.clientX - atk.startX;
        const dy = e.clientY - atk.startY;
        if (!atk.movedPastThreshold && isAttackDragGesture(dx, dy)) {
          atk.movedPastThreshold = true;
          clearLongPressTimer();
          suppressPitchClickRef.current = atk.unitId;
          setSelectedAttackerId(atk.unitId);
          setAttackLine({
            x1: atk.rect.left + atk.rect.width / 2,
            y1: atk.rect.top + atk.rect.height / 2,
            x2: e.clientX,
            y2: e.clientY,
          });
        } else if (atk.movedPastThreshold) {
          setAttackLine((prev) =>
            prev ? { ...prev, x2: e.clientX, y2: e.clientY } : null,
          );
        }
      } else if (latestInteractionRef.current.selectedAttackerId) {
        setAttackLine((prev) =>
          prev ? { ...prev, x2: e.clientX, y2: e.clientY } : null,
        );
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      clearLongPressTimer();

      const cand = handDragCandidateRef.current;
      handDragCandidateRef.current = null;
      if (cand?.engaged) {
        setHandDrag(null);
        const directTargetId = resolveHoverTargetForCard(
          cand.tpl,
          e.clientX,
          e.clientY,
        );
        if (directTargetId) {
          latestInteractionRef.current.playHandCard(cand.handIndex, directTargetId);
        } else if (isOverPitchDropZone(e.clientX, e.clientY)) {
          latestInteractionRef.current.playHandCard(cand.handIndex);
        }
      }

      const atk = attackPressRef.current;
      attackPressRef.current = null;
      if (atk?.movedPastThreshold) {
        const hitEl = document.elementFromPoint(e.clientX, e.clientY);
        const targetEl = hitEl?.closest('[data-attack-target]') as HTMLElement | null;
        const targetId = targetEl?.dataset.attackTarget;
        if (targetId && targetId !== atk.unitId) {
          if (latestInteractionRef.current.possibleAttackTargets.includes(targetId)) {
            latestInteractionRef.current.attackWithUnit(atk.unitId, targetId);
          } else {
            latestInteractionRef.current.showBlockedToast();
            latestInteractionRef.current.cancelTargeting();
          }
        } else {
          latestInteractionRef.current.cancelTargeting();
        }
      }
    };

    const onPointerCancel = () => {
      clearLongPressTimer();
      handDragCandidateRef.current = null;
      setHandDrag(null);
      if (attackPressRef.current?.movedPastThreshold) {
        latestInteractionRef.current.cancelTargeting();
      }
      attackPressRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, []);

  useEffect(() => {
    if (!selectedAttackerId) {
      setAttackLine(null);
    }
  }, [selectedAttackerId]);

  // Keyboard shortcuts (Escape / P for pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedAttackerId) {
          setSelectedAttackerId(null);
          setAttackLine(null);
        } else if (match.phase !== 'playing' && !match.winner) {
          setMatch((prev) => cancelPendingTarget(prev));
        } else if (!match.winner && introStage === 'live') {
          setPaused((p) => !p);
        }
      } else if ((e.key === 'p' || e.key === 'P') && !match.winner && introStage === 'live') {
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introStage, match.phase, match.winner, selectedAttackerId]);

  // Step-by-step Rival AI Turn Execution + Big Card/Spell Reveal (disabled in Local 1v1 PvP & Online)
  useEffect(() => {
    if (
      match.isLocalPvp ||
      match.isOnline ||
      introStage !== 'live' ||
      match.winner ||
      match.activeSide !== 'ai' ||
      paused ||
      handoffSide
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const nextAction = computeNextAiAction(match, catalog, match.aiDifficulty);
      setRivalSpotlight(nextAction.description);

      const prevPitchCount = match.player.pitch.length + match.ai.pitch.length;
      const res = applyAiStepAction(match, catalog, nextAction);
      const afterPitchCount = res.state.player.pitch.length + res.state.ai.pitch.length;

      if (nextAction.type === 'summon') {
        const tpl = findAnyPlayableCard(catalog, nextAction.templateId);
        const isSpellCard = tpl?.cardKind === 'hechizo';
        if (tpl) {
          showCardReveal(
            {
              kind: 'player',
              template: tpl,
              actorLabel: isSpellCard
                ? `Hechizo de ${match.ai.name}`
                : 'Jugada Rival',
              isSpell: isSpellCard,
              club: topClub,
            },
            isSpellCard ? 1650 : 1400,
          );
        }

        if (isSpellCard && tpl) {
          const customAudio =
            (tpl.audioId && photos[tpl.audioId]) || tpl.spellEffect?.audioPath;
          if (customAudio) {
            soundFx.playCustomAudio(customAudio, soundEnabled);
          } else {
            soundFx.spellCast(soundEnabled);
          }
          showSpeech('ai', `¡${tpl.name}!`);
          const eff = tpl.spellEffect;
          if (eff?.kind === 'heal_gol') {
            triggerFloatingPop('top_dt', `+${eff.value} GOL`);
          } else if (eff?.kind === 'gain_armor') {
            triggerFloatingPop('top_dt', `+${eff.value} ARM`);
          } else if (eff?.kind === 'buff_all_allies') {
            for (const ally of match.ai.pitch) {
              spawnPitchBurst('grito', ally.instanceId);
              triggerFloatingPop(ally.instanceId, `+${eff.value} ATQ`);
            }
          } else if (eff?.kind === 'damage_rival_dt' || eff?.kind === 'drain_gol') {
            soundFx.gol(soundEnabled);
            setGoalFlashSide('player');
            spawnPitchBurst('gol', 'bottom_dt', 'top_dt');
            triggerFloatingPop('bottom_dt', `-${eff.value} ¡GOL!`);
            if (eff.value >= 5) {
              triggerBoardImpact();
              showCinematicBanner(
                buildBigGoalBanner(++cinematicIdRef.current, eff.value, tpl.name),
              );
            }
            window.setTimeout(() => setGoalFlashSide(null), 900);
          } else if (eff?.kind === 'damage_all_units' || eff?.kind === 'damage_all_enemies') {
            const targets =
              eff.kind === 'damage_all_units'
                ? [...match.player.pitch, ...match.ai.pitch]
                : match.player.pitch;
            for (const u of targets) {
              spawnPitchBurst('tackle', u.instanceId);
              triggerFloatingPop(u.instanceId, `-${eff.value}`);
            }
            if (targets.length > 0) triggerBoardImpact();
          }
          if (afterPitchCount < prevPitchCount) {
            emitKoAndEstertorEffects(match, res.state);
          }
          if (res.summonedUnitId) {
            setLastSummonedId(res.summonedUnitId);
            window.setTimeout(() => setLastSummonedId(null), 700);
            triggerSummonParticles(res.summonedUnitId, tpl.rarity, tpl.effect);
          }
        } else {
          const isHighRarity =
            tpl?.rarity === 'epica' || tpl?.rarity === 'legendaria';
          soundFx.summon(soundEnabled, isHighRarity, tpl?.effect);
          if (tpl?.rarity === 'legendaria') {
            showCinematicBanner(
              buildLegendariaBanner(++cinematicIdRef.current, tpl),
            );
          }
          if (res.summonedUnitId) {
            setLastSummonedId(res.summonedUnitId);
            window.setTimeout(() => setLastSummonedId(null), 700);
            triggerSummonParticles(res.summonedUnitId, tpl?.rarity, tpl?.effect);
            if (tpl?.effect === 'E1') {
              triggerFloatingPop(res.summonedUnitId, 'MURO');
            } else if (tpl?.effect === 'E2') {
              triggerFloatingPop(res.summonedUnitId, '¡CARGA!');
            } else if (tpl?.effect === 'E3') {
              triggerFloatingPop(res.summonedUnitId, '+1 CARTA');
            } else if (tpl?.effect === 'E6') {
              triggerFloatingPop(res.summonedUnitId, 'ESTERTOR');
            } else if (tpl?.effect === 'E7') {
              triggerFloatingPop(res.summonedUnitId, 'GRITO');
              triggerFloatingPop('top_dt', '+2 ARM');
            }
          }
        }
      } else if (nextAction.type === 'coach_armor') {
        showCardReveal(
          {
            kind: 'coach',
            coach: match.ai.coach,
            coachPhoto: topCoachPhoto,
            actionLabel: '+1 Armadura (1 Aura)',
            actionDetail: 'El DT rival suma +1 de Armadura acumulable.',
            actorLabel: 'Orden del DT Rival',
            theme: topTheme,
          },
          1350,
        );
        soundFx.coachPower(soundEnabled);
        triggerFloatingPop('top_dt', '+1 ARM');
        showSpeech('ai', '+1 Armadura');
      } else if (nextAction.type === 'coach_attack') {
        const targetPopKey =
          nextAction.targetId === 'rival_dt' ? 'bottom_dt' : nextAction.targetId;
        setImpactTargetId(targetPopKey);
        showCardReveal(
          {
            kind: 'coach',
            coach: match.ai.coach,
            coachPhoto: topCoachPhoto,
            actionLabel: 'Ataque del DT (1 Aura)',
            actionDetail: nextAction.description,
            actorLabel: 'Orden del DT Rival',
            theme: topTheme,
          },
          1350,
        );
        showSpeech('ai', '¡Ataque directo!');

        if (nextAction.targetId === 'rival_dt') {
          soundFx.gol(soundEnabled);
          setGoalFlashSide('player');
          setFlashEventId((n) => n + 1);
          spawnPitchBurst('gol', 'bottom_dt', 'top_dt');
          window.setTimeout(() => setGoalFlashSide(null), 900);
          triggerFloatingPop('bottom_dt', '-1 GOL');
          if (res.state.winner) {
            setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'player' });
          }
        } else {
          soundFx.attack(soundEnabled);
          spawnPitchBurst('tackle', targetPopKey, 'top_dt');
          triggerFloatingPop(targetPopKey, '-1');
          if (afterPitchCount < prevPitchCount) {
            emitKoAndEstertorEffects(match, res.state);
          }
        }

        window.setTimeout(() => {
          setImpactTargetId(null);
        }, 500);
      } else if (nextAction.type === 'attack') {
        setActiveAttackerId(nextAction.attackerInstanceId);
        const targetPopKey =
          nextAction.targetId === 'rival_dt' ? 'bottom_dt' : nextAction.targetId;
        setImpactTargetId(targetPopKey);
        triggerPhysicalLunge(nextAction.attackerInstanceId, targetPopKey);

        if (nextAction.targetId === 'rival_dt') {
          const aiUnit = match.ai.pitch.find(
            (u) => u.instanceId === nextAction.attackerInstanceId,
          );
          soundFx.gol(soundEnabled);
          setGoalFlashSide('player');
          triggerBoardImpact();
          setFlashEventId((n) => n + 1);
          spawnPitchBurst('gol', 'bottom_dt', nextAction.attackerInstanceId);
          window.setTimeout(() => setGoalFlashSide(null), 900);
          triggerFloatingPop('bottom_dt', `-${res.damageDealt ?? 0} GOL`);
          if ((res.damageDealt ?? 0) >= 4 || Boolean(res.state.winner)) {
            setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'player' });
          }
          if ((res.damageDealt ?? 0) >= 5) {
            showCinematicBanner(
              buildBigGoalBanner(
                ++cinematicIdRef.current,
                res.damageDealt ?? 5,
                aiUnit?.name ?? match.ai.coach.name,
              ),
            );
          }
          if ((res.damageDealt ?? 0) >= 4) {
            triggerAbueloLiveComment(
              'ai_big_goal',
              res.damageDealt ?? 4,
              aiUnit?.name ?? match.ai.coach.name,
            );
          }
        } else {
          soundFx.attack(soundEnabled, (res.damageDealt ?? 0) >= 3 ? 1.5 : 1);
          spawnPitchBurst('tackle', targetPopKey, nextAction.attackerInstanceId);
          if ((res.damageDealt ?? 0) >= 3 || afterPitchCount < prevPitchCount) {
            triggerBoardImpact();
          }
          triggerFloatingPop(targetPopKey, `-${res.damageDealt ?? 0}`);
          if (afterPitchCount < prevPitchCount) {
            emitKoAndEstertorEffects(match, res.state);
          }
        }

        window.setTimeout(() => {
          setActiveAttackerId(null);
          setImpactTargetId(null);
        }, 500);
      } else if (nextAction.type === 'end_turn') {
        setRivalSpotlight(null);
        setCardReveal(null);
      }

      setMatch(res.state);
      setSelectedAttackerId(null);
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [introStage, match, catalog, paused, handoffSide, soundEnabled]);

  const showToast = (msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  // Dynamic Perspective: in Local 1v1 PvP active player is bottom; in Online local user side is always bottom
  const bottomSide: 'player' | 'ai' = match.isLocalPvp
    ? match.activeSide
    : (match.onlineLocalSide ?? 'player');
  const topSide: 'player' | 'ai' = bottomSide === 'player' ? 'ai' : 'player';
  const bottomParticipant = match[bottomSide];
  const topParticipant = match[topSide];

  const bottomClub =
    catalog.clubs.find((c) => c.id === bottomParticipant.clubId) ?? catalog.clubs[0];
  const topClub =
    catalog.clubs.find((c) => c.id === topParticipant.clubId) ?? catalog.clubs[0];
  const stadiumClubId = match.stadiumClubId ?? match.player.clubId;
  const stadiumClub =
    catalog.clubs.find((c) => c.id === stadiumClubId) ?? bottomClub;

  const bottomTheme = getClubTheme(bottomClub?.id, bottomClub);
  const topTheme = getClubTheme(topClub?.id, topClub);
  const stadiumTheme = getClubTheme(stadiumClub?.id, stadiumClub);

  const bottomAssets = getClubAssets(bottomParticipant.clubId);
  const topAssets = getClubAssets(topParticipant.clubId);

  const bottomSeason = catalog.seasons.find((s) => s.id === bottomParticipant.seasonId);
  const topSeason = catalog.seasons.find((s) => s.id === topParticipant.seasonId);

  const onlineReadyToAct =
    !match.isOnline ||
    (onlineRoom?.status === 'playing' &&
      !onlineRoom.pendingTurnDraw &&
      !submittingOnlineMove &&
      onlineRoom.matchId === onlinePriv?.matchId);

  const isHumanControlledTurn =
    (match.isOnline ? onlineRoom?.status === 'playing' : introStage === 'live') &&
    !match.winner &&
    (!paused || Boolean(match.isOnline)) &&
    !handoffSide &&
    onlineReadyToAct &&
    (match.isLocalPvp ? true : match.activeSide === (match.onlineLocalSide ?? 'player'));

  const canClaimOnlineAbandon = Boolean(
    match.isOnline &&
      onlineRoom &&
      onlinePriv &&
      canClaimOpponentAbandonment({
        room: onlineRoom,
        mySide: onlinePriv.side,
        nowMs: clockTick,
      }),
  );

  const validAttackTargets =
    isHumanControlledTurn && match.phase === 'targeting_spell_enemy'
      ? topParticipant.pitch.map((u) => u.instanceId)
      : (selectedAttackerId || match.phase === 'targeting_coach_attack') && isHumanControlledTurn
        ? getValidAttackTargets(topParticipant)
        : [];

  const getPlayerPhoto = (templateId: string, photoId?: string, clubId?: string) =>
    resolvePlayerPortrait(
      photos,
      templateId,
      photoId,
      getClubAssets(clubId ?? bottomParticipant.clubId).defaultPlayerPortrait,
    );

  const getPlayerFallback = (templateId: string, clubId?: string) =>
    resolvePlayerFallbackPortrait(
      templateId,
      getClubAssets(clubId ?? bottomParticipant.clubId).defaultPlayerPortrait,
    );

  const bottomCoachPhoto = resolveCoachPortrait(
    photos,
    bottomParticipant.coach.id,
    bottomParticipant.coach.photoId,
    bottomAssets.defaultCoachPortrait,
  );
  const topCoachPhoto = resolveCoachPortrait(
    photos,
    topParticipant.coach.id,
    topParticipant.coach.photoId,
    topAssets.defaultCoachPortrait,
  );

  const p1Club = catalog.clubs.find((c) => c.id === match.player.clubId) ?? catalog.clubs[0];
  const p2Club = catalog.clubs.find((c) => c.id === match.ai.clubId) ?? catalog.clubs[0];
  const p1Theme = getClubTheme(p1Club?.id, p1Club);
  const p2Theme = getClubTheme(p2Club?.id, p2Club);
  const p1CoachPhoto = resolveCoachPortrait(
    photos,
    match.player.coach.id,
    match.player.coach.photoId,
    getClubAssets(match.player.clubId).defaultCoachPortrait,
  );
  const p2CoachPhoto = resolveCoachPortrait(
    photos,
    match.ai.coach.id,
    match.ai.coach.photoId,
    getClubAssets(match.ai.clubId).defaultCoachPortrait,
  );

  const commitOnlineMove = (
    nextState: MatchState,
    eventMeta: Omit<OnlineRoomEvent, 'seq' | 'bySide'>,
  ) => {
    setMatch(nextState);
    if (!match.isOnline || !onlineSession || !onlineRoom) return;
    setSubmittingOnlineMove(true);
    commitOnlineMatchAction({
      code: onlineSession.roomCode,
      uid: onlineSession.uid,
      expectedSeq: onlineRoom.seq,
      nextMatch: nextState,
      eventMeta,
    })
      .then((ok) => {
        if (!ok) {
          showToast('Sincronizando jugada con la sala...');
        }
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Error sincronizando jugada.');
      })
      .finally(() => {
        setSubmittingOnlineMove(false);
      });
  };

  const handleConfirmOnlineMulligan = async () => {
    if (!onlineSession || !onlineRoom) return;
    setSubmittingOnlineMove(true);
    if (mulliganSelected.length > 0) {
      soundFx.mulliganSwap(soundEnabled);
    } else {
      soundFx.cardDraw(soundEnabled);
    }
    try {
      await submitOnlineMulligan({
        code: onlineSession.roomCode,
        uid: onlineSession.uid,
        replaceIndices: mulliganSelected,
      });
      setMulliganSelected([]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error confirmando mano inicial.');
    } finally {
      setSubmittingOnlineMove(false);
    }
  };

  const handleConfirmMulliganP1 = () => {
    const updated = replaceOpeningHandCards(match, 'player', mulliganSelected);
    if (mulliganSelected.length > 0) {
      soundFx.mulliganSwap(soundEnabled);
    } else {
      soundFx.cardDraw(soundEnabled);
    }
    setMatch(updated);
    setMulliganSelected([]);

    if (updated.isLocalPvp) {
      setIntroStage('handoff_mulligan_p2');
    } else {
      setIntroStage('live');
      setTurnBanner('player');
      soundFx.kickoff(soundEnabled);
      showSpeech('player', '¡Vamos a la cancha!');
      window.setTimeout(() => setTurnBanner(null), 1150);
    }
  };

  const handleConfirmMulliganP2 = () => {
    const updated = replaceOpeningHandCards(match, 'ai', mulliganSelected);
    if (mulliganSelected.length > 0) {
      soundFx.mulliganSwap(soundEnabled);
    } else {
      soundFx.cardDraw(soundEnabled);
    }
    setMatch(updated);
    setMulliganSelected([]);
    setIntroStage('handoff_start');
  };

  const handlePlayHandCard = (handIndex: number, directTargetId?: string) => {
    if (!isHumanControlledTurn) {
      return;
    }
    setMobileSelectedHandIdx(null);
    setSelectedAttackerId(null);
    setAttackLine(null);

    const card = bottomParticipant.hand[handIndex];
    const tpl = card ? findAnyPlayableCard(catalog, card.templateId) : undefined;

    const res = playCardFromHand(
      match,
      catalog,
      bottomSide,
      handIndex,
      directTargetId,
    );
    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.needsTarget) {
      setMatch(res.state);
      showToast(
        res.needsTarget === 'E4'
          ? 'Elegí un futbolista aliado en cancha para darle +1 Ataque.'
          : res.needsTarget === 'E5'
            ? 'Elegí un futbolista aliado en cancha para darle +1 Defensa.'
            : res.needsTarget === 'SPELL_ALLY'
              ? `Elegí un futbolista aliado en cancha para lanzar ${tpl?.name ?? 'el hechizo'}.`
              : `Elegí un futbolista rival en cancha para lanzar ${tpl?.name ?? 'el hechizo'}.`,
      );
      return;
    }

    if (tpl?.cardKind === 'hechizo') {
      showCardReveal(
        {
          kind: 'player',
          template: tpl,
          actorLabel: `Hechizo de ${bottomParticipant.name}`,
          isSpell: true,
          club: resolveCardClub(catalog, tpl) ?? bottomClub,
        },
        1550,
      );
      const customAudio =
        (tpl.audioId && photos[tpl.audioId]) || tpl.spellEffect?.audioPath;
      if (customAudio) {
        soundFx.playCustomAudio(customAudio, soundEnabled);
      } else {
        soundFx.spellCast(soundEnabled);
      }
      showSpeech(bottomSide, `¡${tpl.name}!`);
      const eff = tpl.spellEffect;
      if (directTargetId && eff?.requiresTarget === 'ally') {
        const atkBoost = eff.value ?? 1;
        const defBoost = eff.secondaryValue ?? 0;
        triggerFloatingPop(
          directTargetId,
          defBoost > 0
            ? `+${atkBoost} ATQ / +${defBoost} DEF`
            : `+${atkBoost} ATQ`,
        );
        spawnPitchBurst('grito', directTargetId);
      } else if (directTargetId && eff?.requiresTarget === 'enemy') {
        const prevCount = match.player.pitch.length + match.ai.pitch.length;
        const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;
        spawnPitchBurst(
          eff.kind === 'bounce_enemy_unit' || eff.kind === 'silence_enemy_unit'
            ? 'grito'
            : 'tackle',
          directTargetId,
        );
        if (eff.kind === 'bounce_enemy_unit') {
          triggerFloatingPop(directTargetId, '¡AL BANCO!');
        } else if (eff.kind === 'silence_enemy_unit') {
          triggerFloatingPop(directTargetId, '¡ANULADO!');
        } else if (eff.kind === 'debuff_enemy_attack') {
          triggerFloatingPop(directTargetId, `-${eff.value ?? 2} ATQ`);
        } else {
          triggerFloatingPop(directTargetId, `-${eff.value ?? 1}`);
        }
        if (afterCount < prevCount && eff.kind !== 'bounce_enemy_unit') {
          emitKoAndEstertorEffects(match, res.state);
        }
      } else if (eff?.kind === 'heal_gol') {
        const drawExtra = Math.max(0, Math.floor(eff.secondaryValue ?? 0));
        triggerFloatingPop(
          'bottom_dt',
          drawExtra > 0
            ? `+${eff.value} GOL · +${drawExtra} CARTA${drawExtra === 1 ? '' : 'S'}`
            : `+${eff.value} GOL`,
        );
      } else if (eff?.kind === 'gain_armor') {
        const drawExtra = Math.max(0, Math.floor(eff.secondaryValue ?? 0));
        triggerFloatingPop(
          'bottom_dt',
          drawExtra > 0
            ? `+${eff.value} ARM · +${drawExtra} CARTA${drawExtra === 1 ? '' : 'S'}`
            : `+${eff.value} ARM`,
        );
      } else if (eff?.kind === 'buff_all_allies') {
        const atkBoost = eff.value;
        const defBoost = eff.secondaryValue ?? 0;
        const popLabel =
          defBoost > 0 ? `+${atkBoost} ATQ / +${defBoost} DEF` : `+${atkBoost} ATQ`;
        if (bottomParticipant.pitch.length > 0) {
          for (const ally of bottomParticipant.pitch) {
            spawnPitchBurst('grito', ally.instanceId);
            triggerFloatingPop(ally.instanceId, popLabel);
          }
        } else {
          spawnPitchBurst('grito', 'bottom_dt');
        }
      } else if (eff?.kind === 'damage_rival_dt') {
        soundFx.gol(soundEnabled);
        setGoalFlashSide('ai');
        spawnPitchBurst('gol', 'top_dt', 'bottom_dt');
        triggerFloatingPop('top_dt', `-${eff.value} ¡GOL!`);
        if (eff.value >= 5) {
          triggerBoardImpact();
          showCinematicBanner(
            buildBigGoalBanner(++cinematicIdRef.current, eff.value, tpl.name),
          );
        }
        window.setTimeout(() => setGoalFlashSide(null), 900);
      } else if (eff?.kind === 'damage_all_units') {
        const allPitchUnits = [...match.player.pitch, ...match.ai.pitch];
        for (const u of allPitchUnits) {
          spawnPitchBurst('tackle', u.instanceId);
          triggerFloatingPop(u.instanceId, `-${eff.value}`);
        }
        if (allPitchUnits.length > 0) {
          triggerBoardImpact();
        }
        const prevCount = match.player.pitch.length + match.ai.pitch.length;
        const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;
        if (afterCount < prevCount) {
          emitKoAndEstertorEffects(match, res.state);
        }
      } else if (eff?.kind === 'damage_all_enemies') {
        for (const u of topParticipant.pitch) {
          spawnPitchBurst('tackle', u.instanceId);
          triggerFloatingPop(u.instanceId, `-${eff.value}`);
        }
        if (topParticipant.pitch.length > 0) {
          triggerBoardImpact();
        }
        if ((eff.secondaryValue ?? 0) > 0) {
          triggerFloatingPop('bottom_dt', `+${eff.secondaryValue} GOL`);
        }
        if (
          res.state.ai.pitch.length < match.ai.pitch.length ||
          res.state.player.pitch.length < match.player.pitch.length
        ) {
          emitKoAndEstertorEffects(match, res.state);
        }
      } else if (eff?.kind === 'destroy_high_attack_units') {
        const threshold = Math.max(1, Math.floor(eff.value));
        const doomed = [...match.player.pitch, ...match.ai.pitch].filter(
          (u) => getEffectiveAttack(u) >= threshold,
        );
        for (const u of doomed) {
          spawnPitchBurst('tackle', u.instanceId);
          triggerFloatingPop(u.instanceId, '¡EXPULSADO!');
        }
        if (doomed.length > 0) {
          triggerBoardImpact();
          emitKoAndEstertorEffects(match, res.state);
        }
      } else if (eff?.kind === 'destroy_high_attack_enemy') {
        const threshold = Math.max(1, Math.floor(eff.value));
        const targets = topParticipant.pitch.filter(
          (u) => getEffectiveAttack(u) >= threshold,
        );
        if (targets.length > 0) {
          const strongest = [...targets].sort(
            (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
          )[0];
          spawnPitchBurst('tackle', strongest.instanceId);
          triggerFloatingPop(strongest.instanceId, '¡EXPULSADO!');
          triggerBoardImpact();
          emitKoAndEstertorEffects(match, res.state);
        }
      } else if (eff?.kind === 'drain_gol') {
        if (!customAudio) {
          soundFx.gol(soundEnabled);
        }
        setGoalFlashSide('ai');
        spawnPitchBurst('gol', 'top_dt', 'bottom_dt');
        triggerFloatingPop('top_dt', `-${eff.value} ¡GOL!`);
        if (eff.value >= 5) {
          triggerBoardImpact();
          showCinematicBanner(
            buildBigGoalBanner(++cinematicIdRef.current, eff.value, tpl.name),
          );
        }
        if ((eff.secondaryValue ?? 0) > 0) {
          triggerFloatingPop('bottom_dt', `+${eff.secondaryValue} GOL`);
        }
        window.setTimeout(() => setGoalFlashSide(null), 900);
      } else if (eff?.kind === 'grant_aura_coin') {
        spawnPitchBurst('grito', 'bottom_dt');
        triggerFloatingPop('bottom_dt', eff.value > 1 ? `+${eff.value} MONEDAS` : '+1 MONEDA');
      } else if (eff?.kind === 'gain_temp_aura') {
        spawnPitchBurst('grito', 'bottom_dt');
        triggerFloatingPop('bottom_dt', `+${eff.value} AURA`);
      } else if (eff?.kind === 'draw_cards') {
        triggerFloatingPop('bottom_dt', `+${eff.value} CARTA${eff.value === 1 ? '' : 'S'}`);
      } else if (eff?.kind === 'summon_juvenil') {
        spawnPitchBurst('grito', 'bottom_dt');
        triggerFloatingPop('bottom_dt', `+JUVENIL ${eff.value}/${eff.secondaryValue ?? eff.value}`);
      }
      if (res.summonedUnitId) {
        setLastSummonedId(res.summonedUnitId);
        window.setTimeout(() => setLastSummonedId(null), 700);
        triggerSummonParticles(res.summonedUnitId, tpl.rarity, tpl.effect);
      }
      commitOnlineMove(res.state, {
        kind: 'spell',
        templateId: tpl.id,
        attackerId: '',
        targetId: directTargetId ?? res.summonedUnitId ?? '',
        damage:
          eff?.kind === 'damage_rival_dt' || eff?.kind === 'drain_gol'
            ? eff.value
            : 0,
        summary: `${bottomParticipant.name} lanzó ${tpl.name}`,
      });
      return;
    }

    const isHighRarity = tpl?.rarity === 'epica' || tpl?.rarity === 'legendaria';
    soundFx.summon(soundEnabled, isHighRarity, tpl?.effect);
    if (tpl?.audioId && photos[tpl.audioId]) {
      soundFx.playCustomAudio(photos[tpl.audioId], soundEnabled);
    }
    if (tpl?.rarity === 'legendaria') {
      showCinematicBanner(
        buildLegendariaBanner(++cinematicIdRef.current, tpl),
      );
    }
    if (isHighRarity && tpl) {
      showSpeech(bottomSide, `¡Entra ${tpl.name}!`);
    }
    if (directTargetId && (tpl?.effect === 'E4' || tpl?.effect === 'E5')) {
      triggerFloatingPop(directTargetId, tpl.effect === 'E4' ? '+1 ATQ' : '+1 DEF');
      spawnPitchBurst('grito', directTargetId);
    }
    if (res.summonedUnitId) {
      setLastSummonedId(res.summonedUnitId);
      window.setTimeout(() => setLastSummonedId(null), 700);
      triggerSummonParticles(res.summonedUnitId, tpl?.rarity, tpl?.effect);
      if (tpl?.effect === 'E1') {
        triggerFloatingPop(res.summonedUnitId, 'MURO');
      } else if (tpl?.effect === 'E2') {
        triggerFloatingPop(res.summonedUnitId, '¡CARGA!');
      } else if (tpl?.effect === 'E3') {
        triggerFloatingPop(res.summonedUnitId, '+1 CARTA');
      } else if (tpl?.effect === 'E6') {
        triggerFloatingPop(res.summonedUnitId, 'ESTERTOR');
      } else if (tpl?.effect === 'E7') {
        triggerFloatingPop(res.summonedUnitId, 'GRITO');
        triggerFloatingPop('bottom_dt', '+2 ARM');
      }
    }
    if (match.isTutorial) {
      setTutorialStep((prev) => resolveNextTutorialStep(prev, 'summon', res.state));
    }
    commitOnlineMove(res.state, {
      kind: 'summon',
      templateId: tpl?.id ?? '',
      attackerId: '',
      targetId: res.summonedUnitId ?? '',
      damage: 0,
      summary: `${bottomParticipant.name} convocó a ${tpl?.name ?? 'un jugador'}`,
    });
  };

  const startAttackerTargeting = (
    unitInstanceId: string,
    rect: DOMRect,
    clientX: number,
    clientY: number,
  ) => {
    const unit = bottomParticipant.pitch.find((u) => u.instanceId === unitInstanceId);
    if (!unit) return;
    if (!canUnitAttack(unit, match.turnNumber)) {
      showToast(
        unit.hasAttackedThisTurn
          ? `${unit.name} ya atacó este turno.`
          : `${unit.name} recién ingresó y podrá atacar el próximo turno.`,
      );
      return;
    }
    soundFx.targetLock(soundEnabled);
    setSelectedAttackerId(unitInstanceId);
    setAttackLine({
      x1: rect.left + rect.width / 2,
      y1: rect.top + rect.height / 2,
      x2: clientX || rect.left + rect.width / 2,
      y2: clientY || rect.top + rect.height / 2,
    });
  };

  const handleClickBottomPitchUnit = (
    unitInstanceId: string,
    e?: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (!isHumanControlledTurn) {
      return;
    }

    // 1. Targeting for Grito E4 / E5 or Ally Spell
    if (
      (match.phase === 'targeting_ally_atk' ||
        match.phase === 'targeting_ally_def' ||
        match.phase === 'targeting_spell_ally') &&
      match.pendingCardTarget
    ) {
      const targetEffect = match.pendingCardTarget.effect;
      const pendingHandCard = bottomParticipant.hand[match.pendingCardTarget.handIndex];
      const pendingTpl = pendingHandCard
        ? findAnyPlayableCard(catalog, pendingHandCard.templateId)
        : undefined;
      const isHighRarity =
        pendingTpl?.rarity === 'epica' || pendingTpl?.rarity === 'legendaria';
      const res = playCardFromHand(
        match,
        catalog,
        bottomSide,
        match.pendingCardTarget.handIndex,
        unitInstanceId,
      );
      if (res.error) {
        showToast(res.error);
        return;
      }
      if (targetEffect === 'SPELL_ALLY') {
        const customAudio =
          (pendingTpl?.audioId && photos[pendingTpl.audioId]) ||
          pendingTpl?.spellEffect?.audioPath;
        if (customAudio) {
          soundFx.playCustomAudio(customAudio, soundEnabled);
        } else {
          soundFx.spellCast(soundEnabled);
        }
        const atkBoost = pendingTpl?.spellEffect?.value ?? 1;
        const defBoost = pendingTpl?.spellEffect?.secondaryValue ?? 0;
        triggerFloatingPop(
          unitInstanceId,
          defBoost > 0
            ? `+${atkBoost} ATQ / +${defBoost} DEF`
            : `+${atkBoost} ATQ`,
        );
        spawnPitchBurst('grito', unitInstanceId);
        if (res.summonedUnitId) {
          setLastSummonedId(res.summonedUnitId);
          window.setTimeout(() => setLastSummonedId(null), 700);
          triggerSummonParticles(res.summonedUnitId, pendingTpl?.rarity, pendingTpl?.effect);
        }
        commitOnlineMove(res.state, {
          kind: 'spell',
          templateId: pendingTpl?.id ?? '',
          attackerId: '',
          targetId: unitInstanceId,
          damage: 0,
          summary: `${bottomParticipant.name} lanzó ${pendingTpl?.name ?? 'hechizo'}`,
        });
        return;
      }

      soundFx.summon(
        soundEnabled,
        isHighRarity,
        targetEffect === 'E4' || targetEffect === 'E5' ? targetEffect : undefined,
      );
      triggerFloatingPop(unitInstanceId, targetEffect === 'E4' ? '+1 ATQ' : '+1 DEF');
      spawnPitchBurst('grito', unitInstanceId);
      if (res.summonedUnitId) {
        setLastSummonedId(res.summonedUnitId);
        window.setTimeout(() => setLastSummonedId(null), 700);
        triggerSummonParticles(res.summonedUnitId, pendingTpl?.rarity);
      }
      if (match.isTutorial) {
        setTutorialStep((prev) => resolveNextTutorialStep(prev, 'summon', res.state));
      }
      commitOnlineMove(res.state, {
        kind: 'summon',
        templateId: pendingTpl?.id ?? '',
        attackerId: '',
        targetId: res.summonedUnitId ?? unitInstanceId,
        damage: 0,
        summary: `${bottomParticipant.name} convocó a ${pendingTpl?.name ?? 'un jugador'}`,
      });
      return;
    }

    // 2. Selecting / toggling attacker
    if (selectedAttackerId === unitInstanceId) {
      setSelectedAttackerId(null);
      setAttackLine(null);
      return;
    }

    const targetEl = e?.currentTarget;
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      startAttackerTargeting(unitInstanceId, rect, e.clientX, e.clientY);
    }
  };

  const handleAttackTarget = (targetId: string, attackerOverrideId?: string) => {
    const attackerId = attackerOverrideId ?? selectedAttackerId;
    if (!attackerId || !isHumanControlledTurn) {
      return;
    }

    const prevCount = match.player.pitch.length + match.ai.pitch.length;
    const res = resolveAttack(match, bottomSide, attackerId, targetId);
    if (res.error) {
      showToast(res.error);
      return;
    }
    const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;
    const targetKey = targetId === 'rival_dt' ? 'top_dt' : targetId;

    setActiveAttackerId(attackerId);
    setImpactTargetId(targetKey);
    triggerPhysicalLunge(attackerId, targetKey);

    if (targetId === 'rival_dt') {
      const atkUnit = bottomParticipant.pitch.find(
        (u) => u.instanceId === attackerId,
      );
      soundFx.gol(soundEnabled);
      setGoalFlashSide('ai');
      triggerBoardImpact();
      setFlashEventId((n) => n + 1);
      spawnPitchBurst('gol', 'top_dt', attackerId);
      window.setTimeout(() => setGoalFlashSide(null), 900);
      triggerFloatingPop('top_dt', `-${res.damageDealt ?? 0} ¡GOL!`);
      // 3D Ball, Goal Net Shake, Camera Shake & Confetti ONLY on >=4 Gol OR lethal DT win!
      if ((res.damageDealt ?? 0) >= 4 || Boolean(res.state.winner)) {
        showSpeech(bottomSide, '¡GOOOOOLAZO!');
        setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'ai' });
      }
      if ((res.damageDealt ?? 0) >= 5) {
        showCinematicBanner(
          buildBigGoalBanner(
            ++cinematicIdRef.current,
            res.damageDealt ?? 5,
            atkUnit?.name ?? bottomParticipant.coach.name,
          ),
        );
      }
      if ((res.damageDealt ?? 0) >= 4) {
        triggerAbueloLiveComment(
          'player_big_goal',
          res.damageDealt ?? 4,
          atkUnit?.name ?? bottomParticipant.coach.name,
        );
      }
    } else {
      soundFx.attack(soundEnabled, (res.damageDealt ?? 0) >= 3 ? 1.5 : 1);
      spawnPitchBurst('tackle', targetKey, attackerId);
      if ((res.damageDealt ?? 0) >= 3 || afterCount < prevCount) {
        triggerBoardImpact();
      }
      triggerFloatingPop(targetId, `-${res.damageDealt ?? 0}`);
      if (afterCount < prevCount) {
        emitKoAndEstertorEffects(match, res.state);
      }
    }

    window.setTimeout(() => {
      setActiveAttackerId(null);
      setImpactTargetId(null);
    }, 500);

    commitOnlineMove(res.state, {
      kind: 'attack',
      templateId: '',
      attackerId,
      targetId,
      damage: res.damageDealt ?? 0,
      summary:
        targetId === 'rival_dt'
          ? `¡Gol de ${bottomParticipant.name} (-${res.damageDealt ?? 0})!`
          : `Duelo en cancha (-${res.damageDealt ?? 0})`,
    });
    setSelectedAttackerId(null);
    setAttackLine(null);
    if (match.isTutorial) {
      setTutorialStep((prev) =>
        resolveNextTutorialStep(prev, 'attack', res.state, targetId),
      );
    }
  };

  latestInteractionRef.current = {
    playHandCard: handlePlayHandCard,
    attackWithUnit: (attackerId, targetId) => handleAttackTarget(targetId, attackerId),
    cancelTargeting: () => {
      setSelectedAttackerId(null);
      setAttackLine(null);
    },
    showBlockedToast: () =>
      showToast('Debés atacar primero a los futbolistas con Provocar en cancha.'),
    bottomPitchIds: new Set(bottomParticipant.pitch.map((u) => u.instanceId)),
    topPitchIds: new Set(topParticipant.pitch.map((u) => u.instanceId)),
    possibleAttackTargets: isHumanControlledTurn
      ? getValidAttackTargets(topParticipant)
      : [],
    selectedAttackerId,
  };

  const executeCoachAttackTarget = (targetId: string) => {
    if (!isHumanControlledTurn || match.phase !== 'targeting_coach_attack') {
      return;
    }

    const prevCount = match.player.pitch.length + match.ai.pitch.length;
    const res = activateCoachAttack(match, bottomSide, targetId);
    if (res.error) {
      showToast(res.error);
      return;
    }
    const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;
    const targetKey = targetId === 'rival_dt' ? 'top_dt' : targetId;

    setImpactTargetId(targetKey);

    if (targetId === 'rival_dt') {
      soundFx.gol(soundEnabled);
      setGoalFlashSide('ai');
      setFlashEventId((n) => n + 1);
      spawnPitchBurst('gol', 'top_dt', 'bottom_dt');
      window.setTimeout(() => setGoalFlashSide(null), 900);
      triggerFloatingPop('top_dt', '-1 ¡GOL!');
      showSpeech(bottomSide, '¡Gol del DT!');
      if (res.state.winner) {
        setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'ai' });
      }
    } else {
      soundFx.attack(soundEnabled);
      spawnPitchBurst('tackle', targetKey, 'bottom_dt');
      triggerFloatingPop(targetId, '-1');
      showSpeech(bottomSide, '¡Ataque del DT!');
      if (afterCount < prevCount) {
        emitKoAndEstertorEffects(match, res.state);
      }
    }

    window.setTimeout(() => {
      setImpactTargetId(null);
    }, 500);

    if (match.isTutorial) {
      setTutorialStep((prev) => resolveNextTutorialStep(prev, 'coach', res.state));
    }
    commitOnlineMove(res.state, {
      kind: 'coach_attack',
      templateId: '',
      attackerId: '',
      targetId,
      damage: 1,
      summary: `DT ${bottomParticipant.coach.name} atacó (-1)`,
    });
  };

  const handleCoachArmor = () => {
    if (!isHumanControlledTurn) {
      return;
    }
    setSelectedAttackerId(null);
    setAttackLine(null);
    const res = activateCoachArmor(match, bottomSide);
    if (res.error) {
      showToast(res.error);
      return;
    }
    soundFx.coachPower(soundEnabled);
    triggerFloatingPop('bottom_dt', '+1 ARM');
    showSpeech(bottomSide, '+1 Armadura');
    if (match.isTutorial) {
      setTutorialStep((prev) => resolveNextTutorialStep(prev, 'coach', res.state));
    }
    commitOnlineMove(res.state, {
      kind: 'coach_armor',
      templateId: '',
      attackerId: '',
      targetId: '',
      damage: 0,
      summary: `DT ${bottomParticipant.coach.name} sumó +1 Armadura`,
    });
  };

  const handleCoachAttack = () => {
    if (!isHumanControlledTurn) {
      return;
    }
    if (match.phase === 'targeting_coach_attack') {
      setMatch((prev) => cancelPendingTarget(prev));
      return;
    }
    setSelectedAttackerId(null);
    setAttackLine(null);
    const res = activateCoachAttack(match, bottomSide);
    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.needsTarget) {
      soundFx.targetLock(soundEnabled);
      setBannerMessage(null);
      setMatch(res.state);
      return;
    }
    setMatch(res.state);
  };

  const handleClickTopPitchUnit = (unitInstanceId: string) => {
    if (!isHumanControlledTurn) return;

    if (match.phase === 'targeting_spell_enemy' && match.pendingCardTarget) {
      const pendingHandCard = bottomParticipant.hand[match.pendingCardTarget.handIndex];
      const pendingTpl = pendingHandCard
        ? findAnyPlayableCard(catalog, pendingHandCard.templateId)
        : undefined;
      const prevCount = match.player.pitch.length + match.ai.pitch.length;
      const res = playCardFromHand(
        match,
        catalog,
        bottomSide,
        match.pendingCardTarget.handIndex,
        unitInstanceId,
      );
      if (res.error) {
        showToast(res.error);
        return;
      }
      const customAudio =
        (pendingTpl?.audioId && photos[pendingTpl.audioId]) ||
        pendingTpl?.spellEffect?.audioPath;
      if (customAudio) {
        soundFx.playCustomAudio(customAudio, soundEnabled);
      } else {
        soundFx.spellCast(soundEnabled);
      }
      const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;
      const spellKind = pendingTpl?.spellEffect?.kind;
      spawnPitchBurst(
        spellKind === 'bounce_enemy_unit' || spellKind === 'silence_enemy_unit' ? 'grito' : 'tackle',
        unitInstanceId,
      );
      if (spellKind === 'bounce_enemy_unit') {
        triggerFloatingPop(unitInstanceId, '¡AL BANCO!');
      } else if (spellKind === 'silence_enemy_unit') {
        triggerFloatingPop(unitInstanceId, '¡ANULADO!');
      } else if (spellKind === 'debuff_enemy_attack') {
        triggerFloatingPop(unitInstanceId, `-${pendingTpl?.spellEffect?.value ?? 2} ATQ`);
      } else {
        triggerFloatingPop(unitInstanceId, `-${pendingTpl?.spellEffect?.value ?? 1}`);
      }
      if (afterCount < prevCount && spellKind !== 'bounce_enemy_unit') {
        emitKoAndEstertorEffects(match, res.state);
      }
      if (res.summonedUnitId) {
        setLastSummonedId(res.summonedUnitId);
        window.setTimeout(() => setLastSummonedId(null), 700);
        triggerSummonParticles(res.summonedUnitId, pendingTpl?.rarity, pendingTpl?.effect);
      }
      commitOnlineMove(res.state, {
        kind: 'spell',
        templateId: pendingTpl?.id ?? '',
        attackerId: '',
        targetId: unitInstanceId,
        damage: spellKind === 'damage_enemy_unit' ? (pendingTpl?.spellEffect?.value ?? 1) : 0,
        summary: `${bottomParticipant.name} lanzó ${pendingTpl?.name ?? 'hechizo'}`,
      });
      return;
    }

    if (match.phase === 'targeting_coach_attack') {
      if (validAttackTargets.includes(unitInstanceId)) {
        executeCoachAttackTarget(unitInstanceId);
      } else {
        showToast('Debés atacar primero a los futbolistas con Provocar en cancha.');
      }
      return;
    }

    if (validAttackTargets.includes(unitInstanceId)) {
      handleAttackTarget(unitInstanceId);
    } else if (selectedAttackerId) {
      showToast('Debés atacar primero a los futbolistas con Provocar en cancha.');
    }
  };

  const handleEndTurn = async () => {
    if (!isHumanControlledTurn) {
      return;
    }
    setMobileSelectedHandIdx(null);
    setSelectedAttackerId(null);
    setAttackLine(null);
    soundFx.turnEnd(soundEnabled);

    if (match.isOnline && onlineSession && onlineRoom) {
      setSubmittingOnlineMove(true);
      try {
        const ok = await submitOnlineEndTurn({
          code: onlineSession.roomCode,
          uid: onlineSession.uid,
          expectedSeq: onlineRoom.seq,
        });
        if (!ok) {
          showToast('No se pudo cerrar el turno, sincronizando...');
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error cerrando turno.');
      } finally {
        setSubmittingOnlineMove(false);
      }
      return;
    }

    const nextState = endTurn(match);
    setMatch(nextState);
    if (!nextState.winner) {
      if (nextState.isLocalPvp) {
        setHandoffSide(nextState.activeSide);
      } else {
        setRivalSpotlight('El rival analiza su jugada...');
      }
    }
  };

  const isTargetingAlly =
    match.phase === 'targeting_ally_atk' ||
    match.phase === 'targeting_ally_def' ||
    match.phase === 'targeting_spell_ally';

  const isTargetingSpellEnemy = match.phase === 'targeting_spell_enemy';
  const isTargetingEnemy = match.phase === 'targeting_coach_attack';

  const isTargetingMode = isTargetingAlly || isTargetingEnemy || isTargetingSpellEnemy;

  const hasPlayableHandCard =
    isHumanControlledTurn &&
    bottomParticipant.hand.some((c) => {
      const tpl = findAnyPlayableCard(catalog, c.templateId);
      if (!tpl || tpl.aura > bottomParticipant.aura) return false;
      const needsPitchSlot = tpl.cardKind !== 'hechizo' || isSummoningSpell(tpl);
      return !needsPitchSlot || bottomParticipant.pitch.length < MAX_PITCH_SIZE;
    });

  const hasReadyAttacker =
    isHumanControlledTurn &&
    bottomParticipant.pitch.some((u) => canUnitAttack(u, match.turnNumber));

  const canUseCoachArmor =
    isHumanControlledTurn &&
    !bottomParticipant.usedCoachArmorThisTurn &&
    bottomParticipant.aura >= COACH_ARMOR_COST;

  const canUseCoachAttack =
    isHumanControlledTurn &&
    !bottomParticipant.usedCoachAttackThisTurn &&
    bottomParticipant.aura >= COACH_ATTACK_COST;

  const jobsDone =
    isHumanControlledTurn &&
    !hasPlayableHandCard &&
    !hasReadyAttacker &&
    !canUseCoachArmor &&
    !canUseCoachAttack;

  const isTutorialLive =
    match.isTutorial &&
    !tutorialDismissed &&
    !match.winner &&
    introStage === 'live';

  const tutorialHasPlayableE1 =
    isTutorialLive &&
    tutorialStep === 'summon_wall_end' &&
    bottomParticipant.pitch.every((u) => u.effect !== 'E1') &&
    bottomParticipant.hand.some((c) => {
      const t = catalog.players.find((p) => p.id === c.templateId);
      return Boolean(t && t.effect === 'E1' && t.aura <= bottomParticipant.aura);
    });

  const tutorialShouldEndTurn =
    isTutorialLive &&
    tutorialStep === 'summon_wall_end' &&
    !tutorialHasPlayableE1 &&
    isHumanControlledTurn;

  const sampleGuideCard =
    catalog.players.find(
      (p) =>
        p.id === bottomParticipant.hand[0]?.templateId ||
        p.id === bottomParticipant.pitch[0]?.templateId,
    ) ??
    catalog.players.find((p) => p.effect === 'E2') ??
    catalog.players[0];

  const sampleGuideClub =
    catalog.clubs.find((c) => c.id === sampleGuideCard.clubId) ?? bottomClub;

  const tensionLevel = computeMatchTensionLevel(match);

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#07090c] select-none ${
        boardImpactPulse ? 'anim-board-impact' : ''
      }`}
    >
      {/* 3D Stadium Arena (adapts to stadiumClubId: Coloso or Gigante de Arroyito) */}
      <ColosoStadiumBoard
        stadiumClubId={stadiumClubId}
        goalFlashSide={goalFlashSide}
        goalShotEvent={goalShotEvent}
        tensionLevel={tensionLevel}
        flashEventId={flashEventId}
        soundEnabled={soundEnabled}
      />

      {/* Dynamic Pitch Impact Beams, Sparks, Ability Bursts & Clutch Edge Vignette */}
      <PitchEffectsLayer bursts={particleBursts} tensionLevel={tensionLevel} />

      {/* Interactive Red Hearthstone Targeting Laser Arrow */}
      {selectedAttackerId && attackLine && (
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 w-full h-full"
        >
          <defs>
            <marker
              id="hs-arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 8 3.5, 0 7" fill="#ef4444" />
            </marker>
          </defs>
          <line
            x1={attackLine.x1}
            y1={attackLine.y1}
            x2={attackLine.x2}
            y2={attackLine.y2}
            stroke="rgba(239,68,68,0.88)"
            strokeWidth="5"
            strokeDasharray="10 6"
            markerEnd="url(#hs-arrowhead)"
          />
          <circle
            cx={attackLine.x2}
            cy={attackLine.y2}
            r="14"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <circle cx={attackLine.x2} cy={attackLine.y2} r="4" fill="#ef4444" />
        </svg>
      )}

      {/* Stage 0: Broadcast "VS" Intro Screen */}
      {(introStage === 'vs' || showOnlineVsIntro) && (
        <MatchVersusOverlay
          p1Name={match.player.name}
          p1Coach={match.player.coach}
          p1Club={p1Club}
          p1Theme={p1Theme}
          p1CoachPhoto={p1CoachPhoto}
          p2Name={match.ai.name}
          p2Coach={match.ai.coach}
          p2Club={p2Club}
          p2Theme={p2Theme}
          p2CoachPhoto={p2CoachPhoto}
          stadiumClub={stadiumClub}
          modeLabel={
            match.isOnline
              ? `Duelo Online · ${match.onlineRoomCode}`
              : match.mode === 'historia'
                ? 'Modo Historia'
                : match.mode === 'torre'
                  ? 'La Torre Histórica'
                  : match.mode === 'draft'
                    ? 'Draft 1 vs 1'
                    : match.isLocalPvp
                      ? 'Duelo Local 1 vs 1'
                      : 'Partido Amistoso'
          }
          onSkip={() => {
            if (showOnlineVsIntro) setShowOnlineVsIntro(false);
            if (introStage === 'vs') setIntroStage('mulligan_p1');
          }}
        />
      )}

      {/* Broadcast Cinematics & Card/Spell Reveals (Desktop + Mobile) */}
      <MatchCinematicBannerOverlay banner={cinematicBanner} />
      <MatchCardRevealOverlay
        reveal={cardReveal}
        catalog={catalog}
        photos={photos}
        fallbackClub={topClub}
      />

      {/* Online Match Independent Mulligan / Waiting Overlay */}
      {match.isOnline && onlineRoom && onlineRoom.status === 'mulligan' && (() => {
        const myMulliganDone =
          bottomSide === 'player'
            ? onlineRoom.hostMulliganDone
            : onlineRoom.guestMulliganDone;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mano inicial Online"
            data-testid="online-mulligan-modal"
            className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center px-3 sm:px-4 py-4 overflow-y-auto"
          >
            {myMulliganDone ? (
              <div className="obsidian-panel max-w-md w-full rounded-2xl p-6 sm:p-8 text-center space-y-4 border-2 border-emerald-400/60">
                <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                  Sala Online · {onlineRoom.code}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
                  ¡Mano Confirmada!
                </h2>
                <p className="text-sm text-zinc-300">
                  Esperando a que <strong className="text-amber-300">{topParticipant.name}</strong> elija sus cartas iniciales...
                </p>
                {canClaimOnlineAbandon && onlineSession && (
                  <button
                    type="button"
                    onClick={() => claimOnlineAbandonmentVictory(onlineSession.roomCode, onlineSession.uid)}
                    className="w-full py-2.5 rounded-xl bg-amber-500 text-stone-950 font-display text-sm font-black uppercase cursor-pointer"
                  >
                    Rival desconectado · Reclamar Victoria
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="text-center mb-3 sm:mb-5">
                  <div className="inline-block px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
                    Sala Online {onlineRoom.code} · {bottomParticipant.name} vs {topParticipant.name}
                  </div>
                  <h2 className="font-display text-2xl sm:text-4xl font-black text-white uppercase tracking-wider drop-shadow">
                    Mano inicial
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-200 mt-1">
                    Conservá o tocá las cartas que quieras reemplazar antes del pitazo inicial.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-4 sm:mb-5 max-h-[60dvh] overflow-y-auto px-2 py-1">
                  {bottomParticipant.hand.map((hc, idx) => {
                    const tpl = findAnyPlayableCard(catalog, hc.templateId);
                    if (!tpl) return null;
                    const marked = mulliganSelected.includes(idx);
                    return (
                      <div key={hc.handCardId} className="relative">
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
                          photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                          fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                          club={resolveCardClub(catalog, tpl) ?? bottomClub}
                          showDescription
                          selected={!marked}
                          onClick={() =>
                            setMulliganSelected((prev) =>
                              prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                            )
                          }
                          ariaLabel={`${tpl.name}: ${marked ? 'Marcada para reemplazar' : 'Conservar'}`}
                        />
                        {marked && (
                          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-red-950/65 border-2 border-red-400 flex flex-col items-center justify-center z-30">
                            <X className="w-10 h-10 text-red-400 drop-shadow-lg" />
                            <span className="px-2.5 py-0.5 rounded bg-red-700 text-white text-[11px] font-black uppercase tracking-wider shadow">
                              Reemplazar
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={submittingOnlineMove}
                  onClick={handleConfirmOnlineMulligan}
                  className="px-9 py-3 min-h-[48px] rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:brightness-110 border-2 border-emerald-200 text-stone-950 font-display text-lg font-black uppercase tracking-wider shadow-xl cursor-pointer disabled:opacity-60"
                >
                  {submittingOnlineMove ? 'Confirmando...' : 'Confirmar Mano'}
                </button>
              </>
            )}
          </div>
        );
      })()}

      {/* Stage 1A: Opening Mulligan P1 */}
      {!match.isOnline && introStage === 'mulligan_p1' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mano inicial"
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center px-3 sm:px-4 py-4 overflow-y-auto"
        >
          <div className="text-center mb-3 sm:mb-5">
            {match.isLocalPvp && (
              <div className="inline-block px-3 py-0.5 rounded-full bg-sky-500/20 border border-sky-400 text-sky-300 text-xs font-bold uppercase tracking-wider mb-1">
                Solo mira: {match.player.name}
              </div>
            )}
            <h2 className="font-display text-2xl sm:text-4xl font-black text-white uppercase tracking-wider drop-shadow">
              Mano inicial{match.isLocalPvp ? ` · ${match.player.name}` : ''}
            </h2>
            <p className="text-xs sm:text-sm text-amber-200 mt-1">
              Conservá o tocá las cartas que quieras reemplazar antes del pitazo inicial.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-4 sm:mb-5 max-h-[60dvh] overflow-y-auto px-2 py-1">
            {match.player.hand.map((hc, idx) => {
              const tpl = findAnyPlayableCard(catalog, hc.templateId);
              if (!tpl) return null;
              const marked = mulliganSelected.includes(idx);
              return (
                <div key={hc.handCardId} className="relative">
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
                    photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                    fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                    club={resolveCardClub(catalog, tpl) ?? p1Club}
                    showDescription
                    selected={!marked}
                    onClick={() =>
                      setMulliganSelected((prev) =>
                        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                      )
                    }
                    ariaLabel={`${tpl.name}: ${marked ? 'Marcada para reemplazar' : 'Conservar'}`}
                  />
                  {marked && (
                    <div className="pointer-events-none absolute inset-0 rounded-2xl bg-red-950/65 border-2 border-red-400 flex flex-col items-center justify-center z-30">
                      <X className="w-10 h-10 text-red-400 drop-shadow-lg" />
                      <span className="px-2.5 py-0.5 rounded bg-red-700 text-white text-[11px] font-black uppercase tracking-wider shadow">
                        Reemplazar
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleConfirmMulliganP1}
            className="px-9 py-3 min-h-[48px] rounded-xl bg-gradient-to-b from-sky-500 to-blue-700 hover:from-sky-400 hover:to-blue-600 border-2 border-sky-200 text-white font-display text-lg font-black uppercase tracking-wider shadow-[0_0_28px_rgba(56,189,248,0.65)] cursor-pointer transition-transform active:scale-95 shrink-0"
          >
            Confirmar
          </button>
        </div>
      )}

      {/* Stage 1B (Local 1v1 Privacy Curtain before P2 Mulligan) */}
      {introStage === 'handoff_mulligan_p2' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cambio de jugador para mano inicial"
          className="fixed inset-0 z-50 bg-[#07090c] flex flex-col items-center justify-center px-6 text-center"
        >
          <div className={`obsidian-panel max-w-md w-full rounded-2xl p-8 space-y-5 border-2 ${p2Theme.accentBorder}`}>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Draft 1 vs 1 · Cambio de Turno Privado
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase">
              Pasale el control a {match.ai.name}
            </h2>
            <p className="text-sm text-zinc-300">
              {match.player.name} ya eligió su mano inicial. Asegurate de que no mire la pantalla antes de continuar.
            </p>
            <button
              type="button"
              onClick={() => setIntroStage('mulligan_p2')}
              className={`w-full py-3.5 rounded-xl font-display text-lg font-black uppercase tracking-wider shadow-xl cursor-pointer ${p2Theme.primaryBtn}`}
            >
              Soy {match.ai.name} · Ver mi Mano Inicial
            </button>
          </div>
        </div>
      )}

      {/* Stage 1C (Local 1v1 P2 Opening Mulligan) */}
      {introStage === 'mulligan_p2' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Mano inicial de ${match.ai.name}`}
          className="fixed inset-0 z-50 bg-black/94 flex flex-col items-center justify-center px-4"
        >
          <div className="text-center mb-5">
            <div className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-1 ${p2Theme.softBadge}`}>
              Solo mira: {match.ai.name}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-wider drop-shadow">
              Mano inicial · {match.ai.name}
            </h2>
            <p className="text-xs sm:text-sm text-amber-200 mt-1">
              Conservá o tocá las cartas que quieras reemplazar antes de empezar el partido.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-5 max-h-[60vh] overflow-y-auto px-2 py-1">
            {match.ai.hand.map((hc, idx) => {
              const tpl = findAnyPlayableCard(catalog, hc.templateId);
              if (!tpl) return null;
              const marked = mulliganSelected.includes(idx);
              return (
                <div key={hc.handCardId} className="relative">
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
                    photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                    fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                    club={resolveCardClub(catalog, tpl) ?? p2Club}
                    showDescription
                    selected={!marked}
                    onClick={() =>
                      setMulliganSelected((prev) =>
                        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                      )
                    }
                    ariaLabel={`${tpl.name}: ${marked ? 'Marcada para reemplazar' : 'Conservar'}`}
                  />
                  {marked && (
                    <div className="pointer-events-none absolute inset-0 rounded-2xl bg-zinc-950/75 border-2 border-amber-400 flex flex-col items-center justify-center z-30">
                      <X className="w-10 h-10 text-amber-400 drop-shadow-lg" />
                      <span className="px-2.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[11px] font-black uppercase tracking-wider shadow">
                        Reemplazar
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleConfirmMulliganP2}
            className={`px-9 py-3 rounded-xl font-display text-lg font-black uppercase tracking-wider shadow-xl cursor-pointer transition-transform active:scale-95 ${p2Theme.primaryBtn}`}
          >
            Confirmar Mano
          </button>
        </div>
      )}

      {/* Stage 1D (Local 1v1 Privacy Curtain right before Turn 1 kickoff) */}
      {introStage === 'handoff_start' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inicio del partido"
          className="fixed inset-0 z-50 bg-[#07090c] flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="obsidian-panel max-w-md w-full rounded-2xl p-8 space-y-5 border-2 border-amber-400/75">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Todo listo para el pitazo inicial
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase">
              Arranca {match.player.name}
            </h2>
            <p className="text-sm text-zinc-300">
              {match.ai.name} ya dejó lista su mano. Pasale el control a {match.player.name} para comenzar el Turno 1.
            </p>
            <button
              type="button"
              onClick={() => {
                setIntroStage('live');
                setTurnBanner('player');
                soundFx.kickoff(soundEnabled);
                showSpeech('player', '¡Vamos a la cancha!');
                window.setTimeout(() => setTurnBanner(null), 1150);
              }}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-display text-lg font-black uppercase tracking-wider shadow-xl cursor-pointer"
            >
              Soy {match.player.name} · ¡Empezar Turno 1!
            </button>
          </div>
        </div>
      )}

      {/* Local 1v1 Turn Privacy Handoff Curtain (prevents peeking between turns!) */}
      {introStage === 'live' && match.isLocalPvp && handoffSide && !match.winner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Cambio de turno hacia ${match[handoffSide].name}`}
          data-testid="pvp-handoff-curtain"
          className="fixed inset-0 z-50 bg-[#07090c] flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="obsidian-panel max-w-md w-full rounded-2xl p-8 space-y-5 border-2 border-amber-400/70">
            <div className="text-xs font-bold uppercase tracking-widest text-sky-300 tabular-nums">
              Turno {match.turnNumber}/{match.maxTurns} · {match[handoffSide].aura} Aura
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase">
              Turno de {match[handoffSide].name}
            </h2>
            <p className="text-sm text-zinc-300">
              Las cartas están ocultas. Pasale la pantalla a{' '}
              <strong className="text-amber-300">{match[handoffSide].name}</strong> antes de mostrar su mano.
            </p>
            <button
              type="button"
              onClick={() => {
                const active = handoffSide;
                setHandoffSide(null);
                setTurnBanner(active);
                soundFx.turnStartPlayer(soundEnabled);
                soundFx.cardDraw(soundEnabled);
                window.setTimeout(() => setTurnBanner(null), 1150);
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:brightness-110 text-stone-950 font-display text-lg font-black uppercase tracking-wider shadow-xl cursor-pointer"
            >
              Listo, ver mis cartas ({match[handoffSide].hand.length})
            </button>
          </div>
        </div>
      )}

      {/* Center Hearthstone Turn Transition Flash */}
      {introStage === 'live' && turnBanner && !handoffSide && !match.winner && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <div
            className={`anim-turn-banner px-10 py-3.5 rounded-2xl border-2 shadow-[0_0_50px_rgba(0,0,0,0.9)] ${
              turnBanner === (match.onlineLocalSide ?? 'player')
                ? 'bg-gradient-to-r from-amber-600/95 via-amber-500/95 to-amber-600/95 border-amber-200'
                : 'bg-gradient-to-r from-zinc-900/95 via-black/95 to-zinc-900/95 border-red-500/80'
            }`}
          >
            <div
              className={`font-display text-3xl lg:text-4xl font-black uppercase tracking-widest text-center ${
                turnBanner === (match.onlineLocalSide ?? 'player') ? 'text-stone-950' : 'text-white'
              }`}
            >
              {match.isLocalPvp
                ? `¡TURNO DE ${match[turnBanner].name.toUpperCase()}!`
                : turnBanner === (match.onlineLocalSide ?? 'player')
                  ? '¡TU TURNO!'
                  : 'TURNO DEL RIVAL'}
            </div>
            <div
              className={`text-xs font-bold text-center mt-0.5 ${
                turnBanner === (match.onlineLocalSide ?? 'player') ? 'text-stone-900' : 'text-amber-300'
              }`}
            >
              {match.isLocalPvp || turnBanner === (match.onlineLocalSide ?? 'player')
                ? `Turno ${match.turnNumber} · ${match[turnBanner].aura} Aura disponible`
                : `${match[turnBanner].name} toma el control`}
            </div>
          </div>
        </div>
      )}

      {/* TOP ZONE: Rival Card Backs + Compact Hearthstone Arched Rival Hero Crest */}
      <header className="relative z-20 flex items-start justify-between gap-2 px-2 sm:px-3 lg:px-5 pt-1.5 sm:pt-1 mobile-land:pt-0.5 pb-0.5 mobile-land:pb-0 shrink-0">
        {/* Top-left Mobile History Button + Desktop Mode Plaque */}
        <button
          type="button"
          data-testid="mobile-history-btn"
          onClick={() => setShowMobileHistory(true)}
          aria-label="Abrir historial de jugadas"
          className="desktop-tall:hidden obsidian-panel min-w-[40px] min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-semibold text-amber-200 hover:border-amber-400/70 inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
        >
          <History className="w-4 h-4 text-amber-400" />
        </button>

        <div className="hidden desktop-tall:flex items-center gap-2 obsidian-panel rounded-xl px-2.5 py-1">
          <ClubCrest club={stadiumClub} size={22} />
          <div>
            <div className="font-display text-[11px] font-bold text-white uppercase tracking-wide leading-tight">
              {match.isOnline
                ? `Sala Online · ${match.onlineRoomCode}`
                : match.isTutorial
                  ? 'Debut Guiado'
                  : match.mode === 'historia'
                    ? `Modo Historia${match.aiDifficulty ? ` · ${match.aiDifficulty === 'dificil' ? 'Difícil' : match.aiDifficulty === 'facil' ? 'Fácil' : 'Mediano'}` : ''}`
                    : match.mode === 'torre'
                      ? 'Modo Torre'
                      : match.mode === 'draft'
                        ? 'Draft 1 vs 1'
                        : 'Partido Amistoso'}
            </div>
            <div className="text-[10px] text-zinc-400 flex items-center gap-1.5">
              <span>
                Turno {match.turnNumber}/{match.maxTurns}
              </span>
              {tensionLevel === 'clutch' && !match.winner && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300 text-[9px] font-black uppercase tracking-wider">
                  Final Caliente
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center Top: Top Opponent Hand Backs + Arched Opponent DT Crest */}
        <div className="flex-1 min-w-0 flex flex-col items-center">
          <div
            className="flex mobile-land:hidden desktop-tall:flex items-center justify-center -space-x-2 mb-0.5 sm:mb-1 relative z-10"
            aria-label={`Mano rival: ${topParticipant.hand.length} cartas`}
          >
            {topParticipant.hand.map((c) => (
              <img
                key={c.handCardId}
                src={topAssets.cardBack}
                alt="Carta rival"
                referrerPolicy="no-referrer"
                className="w-4 h-6 sm:w-5 sm:h-7 rounded border border-amber-400/60 object-cover shadow"
              />
            ))}
          </div>

          <div className="relative flex items-center gap-2 max-w-full">
            {floatingDamages.top_dt && (
              <div className="pointer-events-none absolute left-1/2 top-0 z-50 anim-float-damage">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-600 border-2 border-amber-200 text-white font-display text-base font-black shadow-xl whitespace-nowrap">
                  {floatingDamages.top_dt}
                </span>
              </div>
            )}

            {dtBubble?.side === topSide && (
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 sm:translate-x-0 sm:-left-40 top-full sm:top-1 mt-1 sm:mt-0 z-40 anim-speech-pop">
                <div className="px-3 py-1 rounded-xl bg-white text-stone-900 font-bold text-xs shadow-xl border-2 border-stone-300 whitespace-nowrap">
                  {dtBubble.text}
                </div>
              </div>
            )}

            {/* Compact Arched Hearthstone Opponent Hero Shield */}
            <button
              type="button"
              data-attack-target="rival_dt"
              data-testid="rival-dt-shield"
              onClick={() => {
                if (!validAttackTargets.includes('rival_dt')) return;
                if (match.phase === 'targeting_coach_attack') {
                  executeCoachAttackTarget('rival_dt');
                } else {
                  handleAttackTarget('rival_dt');
                }
              }}
              disabled={!validAttackTargets.includes('rival_dt')}
              aria-label={`Rival ${topParticipant.name} (${topParticipant.coach.name}), Gol ${topParticipant.golPoints}, Armadura ${topParticipant.armor}`}
              className={`relative flex items-center gap-1.5 sm:gap-2 bg-gradient-to-b from-zinc-900/95 to-black/95 border-2 rounded-t-[24px] sm:rounded-t-[28px] rounded-b-xl px-2 sm:px-2.5 py-1 mobile-land:py-0.5 shadow-2xl transition-all max-w-full ${
                impactTargetId === 'top_dt' ? 'anim-combat-shake' : ''
              } ${
                validAttackTargets.includes('rival_dt')
                  ? 'border-red-500 ring-3 ring-red-500 shadow-[0_0_26px_rgba(239,68,68,0.9)] cursor-pointer hover:scale-105'
                  : `${topTheme.accentBorder} cursor-default`
              }`}
            >
              <div className={`w-8 h-10 sm:w-10 sm:h-12 mobile-land:w-7 mobile-land:h-8 rounded-t-[16px] sm:rounded-t-[20px] rounded-b-lg border overflow-hidden bg-zinc-950 shrink-0 shadow ${topTheme.accentBorder}`}>
                <img
                  src={topCoachPhoto}
                  alt={topParticipant.coach.name}
                  decoding="async"
                  referrerPolicy={isExternalHttpUrl(topCoachPhoto) ? 'no-referrer' : undefined}
                  onError={(e) => {
                    const fallback = resolveCoachFallbackPortrait(
                      topParticipant.coach.id,
                      topAssets.defaultCoachPortrait,
                    );
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="text-left leading-tight min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-display text-xs sm:text-sm font-bold text-white truncate max-w-[110px] sm:max-w-none">
                    {match.isLocalPvp || match.isOnline
                      ? topParticipant.name
                      : topParticipant.coach.name}
                  </span>
                  {validAttackTargets.includes('rival_dt') && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[9px] font-black uppercase animate-pulse shrink-0">
                      {isTargetingEnemy ? '-1 ¡Gol!' : '¡Gol!'}
                    </span>
                  )}
                </div>
                <div className="text-[9px] sm:text-[10px] text-zinc-400 whitespace-nowrap">
                  {match.mode === 'draft' || match.isOnline
                    ? `DT ${topParticipant.coach.name}`
                    : topSeason?.label ?? ''}{' '}
                  · A{topParticipant.aura}/{topParticipant.maxAura}
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 pl-1.5 sm:pl-2 border-l border-white/15 tabular-nums shrink-0">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border font-display text-xs sm:text-sm font-black text-white shadow ${
                    topTheme.isCentral
                      ? 'bg-gradient-to-b from-blue-500 to-blue-800 border-yellow-300'
                      : 'bg-gradient-to-b from-red-500 to-red-800 border-red-200'
                  }`}
                  title="Puntos de Gol del Rival"
                >
                  {topParticipant.golPoints}
                </span>
                {topParticipant.armor > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-slate-800 border border-sky-300/70 text-sky-200 text-[11px] sm:text-xs font-bold"
                    title="Armadura del DT Rival"
                  >
                    <Shield className="w-3 h-3" />
                    {topParticipant.armor}
                  </span>
                )}
              </div>
            </button>

            {/* Opponent Coach Tactical Coins (1A Armadura / 1A Ataque) */}
            <div className="hidden sm:flex items-center gap-1.5">
              <div
                title="+1 Armadura del DT Rival (1 Aura por turno)"
                className={`w-9 h-9 rounded-full border-2 flex flex-col items-center justify-center shadow-lg ${
                  topParticipant.usedCoachArmorThisTurn
                    ? 'bg-zinc-900/90 border-zinc-700 opacity-55'
                    : 'bg-gradient-to-b from-sky-800/85 to-zinc-950 border-sky-400/75'
                }`}
              >
                <span className="text-[8px] font-black text-sky-300 leading-none">1A</span>
                <Shield className="w-3 h-3 text-sky-200 mt-0.5" />
              </div>
              <div
                title="Ataque +1 del DT Rival (1 Aura por turno)"
                className={`w-9 h-9 rounded-full border-2 flex flex-col items-center justify-center shadow-lg ${
                  topParticipant.usedCoachAttackThisTurn
                    ? 'bg-zinc-900/90 border-zinc-700 opacity-55'
                    : 'bg-gradient-to-b from-amber-700/85 to-zinc-950 border-amber-400/75'
                }`}
              >
                <span className="text-[8px] font-black text-amber-300 leading-none">1A</span>
                <Swords className="w-3 h-3 text-amber-200 mt-0.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Rules + Pause */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="open-rules-guide-btn"
            onClick={() => setRulesGuideTab('reglas')}
            aria-label="Reglas y habilidades"
            className="obsidian-panel min-w-[40px] min-h-[40px] desktop-tall:min-w-0 desktop-tall:min-h-0 px-2.5 py-2 desktop-tall:py-1 rounded-xl text-xs font-semibold text-amber-200 hover:border-amber-400/70 inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
          >
            <HelpCircle className="w-4 h-4 desktop-tall:w-3.5 desktop-tall:h-3.5 text-amber-400" />
            <span className="hidden desktop-tall:inline">Reglas</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused(true)}
            aria-label="Pausar partido"
            className="obsidian-panel min-w-[40px] min-h-[40px] desktop-tall:min-w-0 desktop-tall:min-h-0 px-2.5 py-2 desktop-tall:py-1 rounded-xl text-xs font-semibold text-zinc-200 hover:border-amber-400/60 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Pause className="w-4 h-4 desktop-tall:w-3.5 desktop-tall:h-3.5" />
            <span className="hidden desktop-tall:inline">Pausa</span>
          </button>
        </div>
      </header>

      {/* Guided Multi-Step Pitch Tutorial Banner (in-flow on mobile so pitch cards stay uncovered; left dock on desktop) */}
      {isTutorialLive && tutorialStep !== 'anatomy' && (
        <aside
          aria-live="polite"
          data-testid="tutorial-guide-banner"
          className="pointer-events-auto relative z-30 mx-2 mt-1 shrink-0 sm:mx-0 sm:mt-0 sm:fixed sm:top-14 sm:left-5 sm:max-w-sm"
        >
          {tutorialStep !== 'completed' ? (
            <div className="bg-[#fbf5e8] text-[#1c140d] rounded-2xl border-2 border-amber-500 shadow-[0_14px_32px_rgba(0,0,0,0.85)] p-2 sm:p-3 flex items-start gap-2.5">
              <img
                src={GAME_ASSETS.storyAbueloCalido}
                alt="Abuelo Horacio"
                referrerPolicy="no-referrer"
                className="hidden sm:block w-11 h-11 rounded-xl object-cover object-top border border-[#8c724d] shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-wider">
                    Paso {TUTORIAL_STEP_COPY[tutorialStep].stepNumber} de {TUTORIAL_STEP_COPY[tutorialStep].totalSteps}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="tutorial-open-skills-btn"
                      onClick={() => setRulesGuideTab('habilidades')}
                      className="text-[11px] font-bold text-amber-800 hover:text-stone-950 underline underline-offset-2 cursor-pointer"
                    >
                      Habilidades
                    </button>
                    <button
                      type="button"
                      data-testid="skip-tutorial-btn"
                      onClick={() => {
                        setTutorialStep('completed');
                        setTutorialDismissed(true);
                        showToast('Tutorial saltado. ¡Seguí jugando para ganar la copa!');
                      }}
                      className="text-[11px] font-bold text-[#6c5234] hover:text-[#1c140d] underline underline-offset-2 cursor-pointer"
                    >
                      Saltar
                    </button>
                  </div>
                </div>
                <div className="font-display text-xs sm:text-sm font-black text-[#1c140d] leading-tight">
                  {tutorialShouldEndTurn
                    ? '¡Muro en cancha! Ahora tocá Finalizar'
                    : TUTORIAL_STEP_COPY[tutorialStep].title}
                </div>
                <p className="text-[11px] text-[#3a2a19] leading-snug">
                  {tutorialShouldEndTurn
                    ? 'Fijate que tiene "Zzz": recién ataca el turno que viene. Tocá el botón Finalizar para que juegue el rival.'
                    : TUTORIAL_STEP_COPY[tutorialStep].hint}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-950/95 text-emerald-50 rounded-2xl border-2 border-emerald-400/75 shadow-2xl p-2.5 sm:p-3 flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-black uppercase tracking-wider text-amber-300">
                    ¡Ya sabés jugar Wagner Cartas!
                  </span>
                  <button
                    type="button"
                    onClick={() => setTutorialDismissed(true)}
                    aria-label="Cerrar guía del tutorial"
                    className="text-emerald-200 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-emerald-100 leading-snug mt-0.5">
                  Dejá los Puntos de Gol del rival en 0 para ganar tu{' '}
                  <strong className="text-amber-300">{TUTORIAL_TROPHY.name}</strong>.
                </p>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Rival Action Spotlight OR Online Disconnect Banner OR Alert Toast (suppressed while targeting banner is active) */}
      {canClaimOnlineAbandon && onlineSession && !match.winner ? (
        <div className="fixed top-[74px] sm:top-[90px] left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => claimOnlineAbandonmentVictory(onlineSession.roomCode, onlineSession.uid)}
            className="px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-stone-950 text-xs font-black shadow-2xl cursor-pointer animate-pulse"
          >
            Rival desconectado (+60s) · Reclamar Victoria
          </button>
        </div>
      ) : (!match.isLocalPvp && !match.isOnline && match.activeSide === 'ai' && rivalSpotlight) ||
      (!isTargetingMode && bannerMessage) ? (
        <div className="pointer-events-none fixed top-[74px] sm:top-[90px] left-1/2 -translate-x-1/2 z-40 px-3 sm:px-4 py-1 rounded-full bg-black/92 border border-amber-400/80 text-amber-200 text-[11px] sm:text-xs font-bold shadow-[0_0_24px_rgba(245,158,11,0.45)] flex items-center gap-2 max-w-[calc(100vw-16px)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            {!match.isLocalPvp && !match.isOnline && match.activeSide === 'ai' && rivalSpotlight
              ? rivalSpotlight
              : bannerMessage}
          </span>
        </div>
      ) : null}

      {/* MIDDLE BATTLEFIELD: Left History Rail + Wide Unobstructed Pitches + Right End-Turn/Decks */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-between px-1.5 sm:px-2 lg:px-4 gap-2">
        {/* LEFT RAIL: Compact Visual History Strip + Hover Card Preview */}
        <aside className="hidden desktop-tall:flex flex-col items-start gap-2 w-14 shrink-0 relative z-30">
          <MatchHistoryRail
            entries={match.combatLog}
            catalog={catalog}
            photos={photos}
          />

          {/* Non-blocking Hover Card Effect Preview (appears when inspecting a unit/card) */}
          {!cardReveal && hoveredCardInfo && (
            <div
              data-testid="card-effect-panel"
              className="pointer-events-none fixed left-20 top-1/2 -translate-y-1/2 z-30 w-56 obsidian-panel rounded-xl p-2.5 border border-amber-400/50 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-white truncate">
                  {hoveredCardInfo.name}
                </span>
                <span className="text-[11px] font-bold text-sky-400 tabular-nums shrink-0">
                  A{hoveredCardInfo.aura} · {hoveredCardInfo.attack}/{hoveredCardInfo.defense}
                </span>
              </div>
              <div className="text-[10px] font-semibold text-amber-300">
                {hoveredCardInfo.position}
              </div>
              <div className={`text-[11px] font-bold mt-1 ${bottomTheme.accentText}`}>
                {hoveredCardInfo.effect} — {EFFECT_CATALOG[hoveredCardInfo.effect].name}
              </div>
              <p className="text-[11px] text-zinc-200 leading-snug mt-0.5">
                {hoveredCardInfo.effectDescription}
              </p>
            </div>
          )}
        </aside>

        {/* CENTER BATTLEFIELD: WIDE OPEN SYMMETRICAL PITCHES WITH OVAL TOKENS */}
        <section
          ref={pitchSectionRef}
          aria-label="Cancha de juego"
          className={`relative flex-1 min-w-0 h-full min-h-0 flex flex-col items-center justify-center gap-1 mobile-land:gap-0.5 py-1 mobile-land:py-0 max-w-4xl mx-auto rounded-3xl transition-colors ${
            handDrag?.overPitch
              ? 'ring-2 ring-amber-400/80 bg-amber-400/5 shadow-[inset_0_0_40px_rgba(251,191,36,0.16)]'
              : ''
          }`}
        >
          {isTargetingMode && (
            <div className="z-30 flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-xl bg-amber-950/95 border border-amber-400 text-amber-100 text-[11px] sm:text-xs font-semibold shadow-lg shrink-0 max-w-full">
              <span className="text-center">
                {isTargetingSpellEnemy
                  ? 'Elegí un futbolista rival en cancha para lanzar el hechizo.'
                  : isTargetingEnemy
                    ? 'Elegí una carta rival en cancha o el DT rival para atacar con 1 de daño.'
                    : match.phase === 'targeting_spell_ally'
                      ? 'Elegí un futbolista aliado en cancha para lanzar el hechizo.'
                      : 'Seleccioná un futbolista aliado en cancha para aplicar el efecto.'}
              </span>
              <button
                type="button"
                onClick={() => setMatch((prev) => cancelPendingTarget(prev))}
                className="px-2.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-white cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}

          {/* Opponent Pitch Row */}
          <div
            data-testid="rival-pitch"
            className="w-full flex-1 min-h-0 flex flex-wrap desktop-tall:flex-nowrap items-center content-center justify-center gap-1.5 sm:gap-3.5 px-1.5 sm:px-2 py-1 mobile-land:py-0"
          >
            {topParticipant.pitch.length === 0 ? (
              <span className="px-3 py-0.5 rounded-full bg-black/55 text-[11px] sm:text-xs text-emerald-100/90 font-semibold tracking-wider uppercase shadow">
                Cancha Rival · Vacía
              </span>
            ) : (
              topParticipant.pitch.map((unit) => {
                const isTarget =
                  validAttackTargets.includes(unit.instanceId) ||
                  handDrag?.hoverTargetId === unit.instanceId;
                const isLunging = lungeState?.unitId === unit.instanceId;
                const animClass = isLunging
                  ? 'anim-physical-lunge'
                  : lastSummonedId === unit.instanceId
                    ? 'anim-card-slam'
                    : activeAttackerId === unit.instanceId
                      ? 'anim-attack-lunge'
                      : impactTargetId === unit.instanceId
                        ? 'anim-combat-shake'
                        : '';
                const unitLungeStyle = isLunging
                  ? ({
                      '--lunge-dx': `${lungeState.dx}px`,
                      '--lunge-dy': `${lungeState.dy}px`,
                    } as React.CSSProperties)
                  : undefined;
                return (
                  <div
                    key={unit.instanceId}
                    data-attack-target={unit.instanceId}
                    className="relative"
                  >
                    {impactTargetId === unit.instanceId && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-2 rounded-full border-2 border-amber-300 bg-red-500/25 z-40 anim-impact-flash"
                      />
                    )}
                    <PitchToken
                      instanceId={unit.instanceId}
                      clubId={unit.clubId ?? topParticipant.clubId}
                      name={unit.name}
                      position={unit.position}
                      attack={getEffectiveAttack(unit)}
                      defense={getRemainingDefense(unit)}
                      maxDefense={getMaxEffectiveDefense(unit)}
                      damageTaken={unit.damageTaken}
                      attackBuffed={
                        unit.tempAttackMod > 0 || (unit.persistentAttackBuff ?? 0) > 0
                      }
                      defenseBuffed={
                        unit.tempDefenseMod > 0 || (unit.persistentDefenseBuff ?? 0) > 0
                      }
                      attackDebuffed={getEffectiveAttack(unit) < unit.baseAttack}
                      defenseDebuffed={unit.tempDefenseMod < 0}
                      effect={unit.effect}
                      rarity={unit.rarity}
                      photoUrl={getPlayerPhoto(
                        unit.templateId,
                        unit.photoId,
                        unit.clubId ?? topParticipant.clubId,
                      )}
                      fallbackPhotoUrl={getPlayerFallback(
                        unit.templateId,
                        unit.clubId ?? topParticipant.clubId,
                      )}
                      validTarget={isTarget}
                      justSummoned={lastSummonedId === unit.instanceId}
                      animClass={animClass}
                      lungeStyle={unitLungeStyle}
                      floatingBadge={floatingDamages[unit.instanceId] ?? null}
                      onInspectHover={() =>
                        setHoveredCardInfo({
                          name: unit.name,
                          position: unit.position,
                          effect: unit.effect,
                          effectDescription: unit.effectDescription,
                          aura: unit.baseAura,
                          attack: getEffectiveAttack(unit),
                          defense: getRemainingDefense(unit),
                          rarity: unit.rarity,
                        })
                      }
                      onPointerDown={(e) => {
                        suppressPitchClickRef.current = null;
                        startLongPress(e.clientX, e.clientY, () => {
                          suppressPitchClickRef.current = unit.instanceId;
                          openInspectUnit(unit);
                        });
                      }}
                      onContextMenu={(e) => e.preventDefault()}
                      onClick={() => {
                        if (suppressPitchClickRef.current === unit.instanceId) {
                          suppressPitchClickRef.current = null;
                          return;
                        }
                        handleClickTopPitchUnit(unit.instanceId);
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>

          {/* Subtle Divider Spacing Matching Center Pitch Line */}
          <div className="h-1.5 sm:h-3 mobile-land:h-0.5 shrink-0" />

          {/* Active Bottom Player Pitch Row */}
          <div
            data-testid="player-pitch"
            className="w-full flex-1 min-h-0 flex flex-wrap desktop-tall:flex-nowrap items-center content-center justify-center gap-1.5 sm:gap-3.5 px-1.5 sm:px-2 py-1 mobile-land:py-0"
          >
            {bottomParticipant.pitch.length === 0 ? (
              <span className="px-3 py-0.5 rounded-full bg-black/55 text-[11px] sm:text-xs text-emerald-100/90 font-semibold tracking-wider uppercase shadow">
                Tu Cancha · Jugá o arrastrá una carta para convocar
              </span>
            ) : (
              bottomParticipant.pitch.map((unit) => {
                const attackable =
                  isHumanControlledTurn && canUnitAttack(unit, match.turnNumber);
                const sleeping = unit.summonedTurn === match.turnNumber && unit.effect !== 'E2';
                const isLunging = lungeState?.unitId === unit.instanceId;
                const animClass = isLunging
                  ? 'anim-physical-lunge'
                  : lastSummonedId === unit.instanceId
                    ? 'anim-card-slam'
                    : activeAttackerId === unit.instanceId
                      ? 'anim-attack-lunge'
                      : impactTargetId === unit.instanceId
                        ? 'anim-combat-shake'
                        : '';
                const unitLungeStyle = isLunging
                  ? ({
                      '--lunge-dx': `${lungeState.dx}px`,
                      '--lunge-dy': `${lungeState.dy}px`,
                    } as React.CSSProperties)
                  : undefined;
                return (
                  <div key={unit.instanceId} className="relative">
                    {impactTargetId === unit.instanceId && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-2 rounded-full border-2 border-amber-300 bg-red-500/25 z-40 anim-impact-flash"
                      />
                    )}
                    <PitchToken
                      instanceId={unit.instanceId}
                      clubId={unit.clubId ?? bottomParticipant.clubId}
                      name={unit.name}
                      position={unit.position}
                      attack={getEffectiveAttack(unit)}
                      defense={getRemainingDefense(unit)}
                      maxDefense={getMaxEffectiveDefense(unit)}
                      damageTaken={unit.damageTaken}
                      attackBuffed={
                        unit.tempAttackMod > 0 || (unit.persistentAttackBuff ?? 0) > 0
                      }
                      defenseBuffed={
                        unit.tempDefenseMod > 0 || (unit.persistentDefenseBuff ?? 0) > 0
                      }
                      attackDebuffed={getEffectiveAttack(unit) < unit.baseAttack}
                      defenseDebuffed={unit.tempDefenseMod < 0}
                      effect={unit.effect}
                      rarity={unit.rarity}
                      photoUrl={getPlayerPhoto(
                        unit.templateId,
                        unit.photoId,
                        unit.clubId ?? bottomParticipant.clubId,
                      )}
                      fallbackPhotoUrl={getPlayerFallback(
                        unit.templateId,
                        unit.clubId ?? bottomParticipant.clubId,
                      )}
                      canAttack={attackable}
                      selected={selectedAttackerId === unit.instanceId}
                      sleeping={sleeping}
                      isAllyTarget={
                        isTargetingAlly || handDrag?.hoverTargetId === unit.instanceId
                      }
                      justSummoned={lastSummonedId === unit.instanceId}
                      animClass={animClass}
                      lungeStyle={unitLungeStyle}
                      floatingBadge={floatingDamages[unit.instanceId] ?? null}
                      onInspectHover={() =>
                        setHoveredCardInfo({
                          name: unit.name,
                          position: unit.position,
                          effect: unit.effect,
                          effectDescription: unit.effectDescription,
                          aura: unit.baseAura,
                          attack: getEffectiveAttack(unit),
                          defense: getRemainingDefense(unit),
                          rarity: unit.rarity,
                        })
                      }
                      onPointerDown={(e) => {
                        suppressPitchClickRef.current = null;
                        startLongPress(e.clientX, e.clientY, () => {
                          attackPressRef.current = null;
                          suppressPitchClickRef.current = unit.instanceId;
                          openInspectUnit(unit);
                        });
                        if (attackable && !isTargetingMode) {
                          attackPressRef.current = {
                            unitId: unit.instanceId,
                            startX: e.clientX,
                            startY: e.clientY,
                            rect: e.currentTarget.getBoundingClientRect(),
                            movedPastThreshold: false,
                          };
                        }
                      }}
                      onContextMenu={(e) => e.preventDefault()}
                      onClick={(e) => {
                        if (suppressPitchClickRef.current === unit.instanceId) {
                          suppressPitchClickRef.current = null;
                          return;
                        }
                        handleClickBottomPitchUnit(unit.instanceId, e);
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT RAIL (Desktop >= desktop-tall): Opponent Deck + End Turn Button + Active Player Deck + Aura Crystals */}
        <aside className="hidden desktop-tall:flex flex-col items-center justify-center gap-2.5 w-36 lg:w-44 shrink-0">
          {/* Opponent Deck Stack */}
          <div
            className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-black/70 border border-white/15"
            title={`Cartas en el mazo rival: ${topParticipant.deck.length}`}
          >
            <img
              src={topAssets.cardBack}
              alt="Mazo Rival"
              referrerPolicy="no-referrer"
              className="w-6 h-8 rounded border border-amber-400/50 object-cover"
            />
            <div className="text-left leading-tight">
              <div className="text-[9px] text-zinc-400 uppercase font-bold">Mazo Rival</div>
              <div className="font-display text-sm font-black text-white tabular-nums">
                {topParticipant.deck.length}
              </div>
            </div>
          </div>

          {/* Online 45s Turn Timer Badge (Desktop) */}
          {match.isOnline && onlineRoom?.status === 'playing' && !match.winner && (
            <div
              data-testid="online-turn-timer"
              className={`w-full px-2.5 py-1.5 rounded-xl border text-center font-display text-xs font-black uppercase tracking-wider tabular-nums flex items-center justify-center gap-1.5 ${
                remainingTurnSeconds <= 10
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                  : remainingTurnSeconds <= 15
                    ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                    : 'bg-black/75 border-sky-400/50 text-sky-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{remainingTurnSeconds}s</span>
            </div>
          )}

          {/* Hearthstone End Turn Button */}
          <button
            type="button"
            data-testid="desktop-end-turn-btn"
            onClick={handleEndTurn}
            disabled={!isHumanControlledTurn}
            className={`w-full py-2.5 px-3 rounded-2xl font-display text-base font-black uppercase tracking-wider border-2 transition-all ${
              isHumanControlledTurn
                ? tutorialShouldEndTurn
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-stone-950 ring-4 ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.95)] animate-pulse cursor-pointer hover:scale-[1.03]'
                  : jobsDone
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-700 border-emerald-200 text-stone-950 shadow-[0_0_26px_rgba(52,211,153,0.85)] animate-pulse cursor-pointer hover:scale-[1.03]'
                    : 'bg-gradient-to-b from-amber-400 to-amber-600 border-amber-200 text-stone-950 shadow-[0_0_18px_rgba(251,191,36,0.45)] cursor-pointer hover:brightness-110'
                : 'bg-zinc-900/90 border-zinc-700 text-zinc-400 cursor-not-allowed'
            }`}
          >
            {isHumanControlledTurn
              ? tutorialShouldEndTurn
                ? 'Finalizar Turno'
                : jobsDone
                  ? 'Listo'
                  : 'Finalizar'
              : match.isOnline
                ? `Turno ${topParticipant.name}`
                : 'Esperando...'}
          </button>

          {/* Active Player Deck Stack */}
          <div
            className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-black/70 border border-white/15"
            title={`Cartas en tu mazo: ${bottomParticipant.deck.length}`}
          >
            <img
              src={bottomAssets.cardBack}
              alt="Tu Mazo"
              referrerPolicy="no-referrer"
              className="w-6 h-8 rounded border border-amber-400/50 object-cover"
            />
            <div className="text-left leading-tight">
              <div className="text-[9px] text-zinc-400 uppercase font-bold">Tu Mazo</div>
              <div className="font-display text-sm font-black text-white tabular-nums">
                {bottomParticipant.deck.length}
              </div>
            </div>
          </div>

          {/* Aura Mana Crystals Tray */}
          <div className="w-full obsidian-panel rounded-xl px-2.5 py-1.5">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="text-sky-300 font-bold uppercase tracking-wider">Aura</span>
              <span className="font-display text-sm font-black text-sky-300 tabular-nums">
                {bottomParticipant.aura}/{bottomParticipant.maxAura}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-0.5">
              {Array.from({ length: MAX_AURA }).map((_, idx) => {
                const isUnlocked = idx < bottomParticipant.maxAura;
                const isFilled = idx < bottomParticipant.aura;
                return (
                  <div
                    key={idx}
                    className={`h-2.5 rounded-sm border transition-all ${
                      isFilled
                        ? 'bg-gradient-to-b from-sky-300 to-blue-600 border-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.85)]'
                        : isUnlocked
                          ? 'bg-zinc-900 border-sky-700/70'
                          : 'bg-zinc-950/60 border-zinc-800/60 opacity-40'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* BOTTOM ZONE: Mobile Action Bar + Mobile Card Preview + Player Hero Crest + Fan Hand */}
      <footer className="pointer-events-none relative z-20 flex flex-col items-center justify-end pb-[max(0.4rem,env(safe-area-inset-bottom))] mobile-land:pb-1 desktop-tall:pb-2.5 pt-0.5 mobile-land:pt-0 shrink-0 max-w-full">
        {/* Mobile Tap-to-Preview Card Action Tray (< desktop-tall) */}
        {mobileSelectedHandIdx !== null &&
          bottomParticipant.hand[mobileSelectedHandIdx] &&
          (() => {
            const selectedHc = bottomParticipant.hand[mobileSelectedHandIdx];
            const tpl = findAnyPlayableCard(catalog, selectedHc.templateId);
            if (!tpl) return null;
            const isSpell = tpl.cardKind === 'hechizo';
            const summonsSelf = isSummoningSpell(tpl);
            const needsPitchSlot = !isSpell || summonsSelf;
            const isPlayable =
              isHumanControlledTurn &&
              bottomParticipant.aura >= tpl.aura &&
              (!needsPitchSlot || bottomParticipant.pitch.length < MAX_PITCH_SIZE);
            return (
              <div
                data-testid="mobile-hand-preview-bar"
                className="desktop-tall:hidden pointer-events-auto w-[calc(100vw-16px)] max-w-lg mb-1.5 mobile-land:mb-0.5 rounded-xl bg-zinc-950/95 border border-amber-400/70 px-3 py-2 mobile-land:py-1 shadow-2xl flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white font-display text-[11px] font-black tabular-nums shrink-0">
                      A{tpl.aura}
                    </span>
                    <span className="font-display text-sm font-bold text-white truncate">
                      {tpl.name}
                    </span>
                    <span className="text-[11px] font-bold text-amber-300 tabular-nums shrink-0">
                      {summonsSelf
                        ? `Hechizo ${tpl.attack}/${tpl.defense}`
                        : isSpell
                          ? 'Hechizo'
                          : `${tpl.attack}/${tpl.defense}`}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300 truncate mt-0.5">
                    {isSpell
                      ? tpl.effectDescription
                      : `${EFFECT_CATALOG[tpl.effect].name}: ${tpl.effectDescription}`}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openInspectTemplate(tpl)}
                    aria-label="Ver detalles de la carta"
                    className="min-h-[40px] mobile-land:min-h-[34px] px-2.5 py-1.5 mobile-land:py-1 rounded-lg bg-zinc-800 border border-zinc-600 text-zinc-200 text-xs font-bold cursor-pointer"
                  >
                    Ver
                  </button>
                  <button
                    type="button"
                    data-testid="mobile-play-selected-card-btn"
                    disabled={!isPlayable}
                    onClick={() => {
                      const idxToPlay = mobileSelectedHandIdx;
                      setMobileSelectedHandIdx(null);
                      handlePlayHandCard(idxToPlay);
                    }}
                    className="min-h-[40px] mobile-land:min-h-[34px] px-3.5 py-1.5 mobile-land:py-1 rounded-lg bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-stone-950 font-display text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    {isPlayable
                      ? 'Jugar'
                      : bottomParticipant.aura < tpl.aura
                        ? 'Sin Aura'
                        : 'Cancha Llena'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileSelectedHandIdx(null)}
                    aria-label="Cerrar vista previa"
                    className="min-w-[40px] min-h-[40px] mobile-land:min-w-[34px] mobile-land:min-h-[34px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}

        <div className="pointer-events-none flex flex-col mobile-land:flex-row mobile-land:items-center mobile-land:justify-center mobile-land:gap-2 w-full max-w-full desktop-tall:contents">
          {/* Mobile Compact Aura & End Turn Strip (< desktop-tall) */}
          <div className="desktop-tall:hidden pointer-events-auto w-[calc(100vw-16px)] mobile-land:w-auto max-w-lg mb-1 mobile-land:mb-0 mx-auto mobile-land:mx-0 flex items-center justify-between gap-2 px-2.5 py-1 mobile-land:py-0.5 rounded-xl bg-black/88 border border-white/15 shadow-lg">
            <div className="flex items-center gap-2 text-xs tabular-nums">
              <span className="px-2 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-300 font-display font-black">
                Aura {bottomParticipant.aura}/{bottomParticipant.maxAura}
              </span>
              {match.isOnline && onlineRoom?.status === 'playing' && !match.winner && (
                <span
                  className={`px-1.5 py-0.5 rounded-lg border text-[11px] font-black inline-flex items-center gap-1 ${
                    remainingTurnSeconds <= 10
                      ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-zinc-900 border-sky-400/40 text-sky-200'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  {remainingTurnSeconds}s
                </span>
              )}
              <span className="text-[11px] text-zinc-300 font-semibold whitespace-nowrap">
                Mazo {bottomParticipant.deck.length} · T{match.turnNumber}/{match.maxTurns}
              </span>
            </div>
            <button
              type="button"
              data-testid="mobile-end-turn-btn"
              onClick={handleEndTurn}
              disabled={!isHumanControlledTurn}
              className={`min-h-[38px] mobile-land:min-h-[32px] px-4 mobile-land:px-3 py-1.5 mobile-land:py-1 rounded-xl font-display text-xs font-black uppercase tracking-wider border transition-all ${
                isHumanControlledTurn
                  ? tutorialShouldEndTurn
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-stone-950 ring-2 ring-amber-300 animate-pulse cursor-pointer'
                    : jobsDone
                      ? 'bg-gradient-to-b from-emerald-400 to-emerald-700 border-emerald-200 text-stone-950 animate-pulse cursor-pointer'
                      : 'bg-gradient-to-b from-amber-400 to-amber-600 border-amber-200 text-stone-950 cursor-pointer'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-400 cursor-not-allowed'
              }`}
            >
              {isHumanControlledTurn
                ? tutorialShouldEndTurn
                  ? 'Finalizar'
                  : jobsDone
                    ? 'Listo'
                    : 'Finalizar'
                : 'Rival...'}
            </button>
          </div>

          {/* Bottom DT Hero Crest + Circular Poder del DT */}
          <div
            data-testid="player-dt-shield"
            className="pointer-events-auto relative flex flex-wrap items-center justify-center gap-1 sm:gap-2.5 mb-1 mobile-land:mb-0 max-w-full px-1.5 sm:px-2 mobile-land:px-0"
          >
            {floatingDamages.bottom_dt && (
              <div className="pointer-events-none absolute left-1/2 -top-4 z-50 anim-float-damage">
                <span className="inline-block px-3 py-1 rounded-full bg-red-600 border-2 border-amber-300 text-white font-display text-base font-black shadow-xl whitespace-nowrap">
                  {floatingDamages.bottom_dt}
                </span>
              </div>
            )}

            {dtBubble?.side === bottomSide && (
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 desktop-tall:translate-x-0 desktop-tall:-left-44 -top-12 desktop-tall:-top-2 z-40 anim-speech-pop">
                <div className="px-3 py-1 rounded-xl bg-white text-stone-900 font-bold text-xs shadow-xl border-2 border-stone-300 whitespace-nowrap">
                  {dtBubble.text}
                </div>
              </div>
            )}

            <div
              className={`bg-gradient-to-b from-zinc-900/95 to-black/95 border-2 border-amber-400/75 rounded-t-[20px] sm:rounded-t-[28px] rounded-b-xl px-1.5 sm:px-2.5 py-1 mobile-land:py-0.5 flex items-center gap-1 sm:gap-2 shadow-2xl ${
                impactTargetId === 'bottom_dt' ? 'anim-combat-shake' : ''
              }`}
            >
              <div className="w-7 h-9 sm:w-10 sm:h-12 mobile-land:w-6 mobile-land:h-7 rounded-t-[14px] sm:rounded-t-[20px] rounded-b-lg border border-amber-400/80 overflow-hidden bg-zinc-950 shrink-0 shadow">
                <img
                  src={bottomCoachPhoto}
                  alt={bottomParticipant.coach.name}
                  decoding="async"
                  referrerPolicy={isExternalHttpUrl(bottomCoachPhoto) ? 'no-referrer' : undefined}
                  onError={(e) => {
                    const fallback = resolveCoachFallbackPortrait(
                      bottomParticipant.coach.id,
                      bottomAssets.defaultCoachPortrait,
                    );
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="leading-tight min-w-0">
                <div className="font-display text-xs sm:text-sm font-bold text-white truncate max-w-[66px] sm:max-w-none">
                  {bottomParticipant.name}
                </div>
                <div className="text-[9px] sm:text-[10px] text-amber-300 font-medium truncate max-w-[66px] sm:max-w-[140px] desktop-tall:max-w-none">
                  DT {bottomParticipant.coach.name}
                  <span className="hidden desktop-tall:inline">
                    {' '}
                    · {match.mode === 'draft' ? 'Draft' : bottomSeason?.label}
                  </span>
                </div>
              </div>
              <div className="pl-1 sm:pl-2 border-l border-white/15 flex items-center gap-1 sm:gap-1.5 tabular-nums shrink-0">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border font-display text-xs sm:text-sm font-black text-white shadow ${
                    bottomTheme.isCentral
                      ? 'bg-gradient-to-b from-blue-500 to-blue-800 border-yellow-300'
                      : 'bg-gradient-to-b from-red-500 to-red-800 border-red-200'
                  }`}
                  title="Tus Puntos de Gol"
                >
                  {bottomParticipant.golPoints}
                </span>
                {bottomParticipant.armor > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1 sm:px-1.5 py-0.5 rounded-full bg-slate-800 border border-sky-300/70 text-sky-200 text-[10px] sm:text-xs font-bold"
                    title="Tu Armadura"
                  >
                    <Shield className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    {bottomParticipant.armor}
                  </span>
                )}
              </div>
            </div>

            {/* Two 1-Aura DT Tactical Buttons (+1 Armadura & +1 Ataque) */}
            <div className="relative flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="coach-armor-btn"
                onClick={handleCoachArmor}
                disabled={!canUseCoachArmor}
                aria-label="Orden del DT: +1 Armadura (1 Aura)"
                title="1 Aura (1 vez por turno): suma +1 de Armadura acumulable a tu DT."
                className={`relative px-1.5 sm:px-2.5 h-10 sm:h-11 mobile-land:h-8 rounded-xl border-2 flex items-center gap-1 sm:gap-1.5 transition-all shadow-xl ${
                  canUseCoachArmor
                    ? isTutorialLive && tutorialStep === 'coach_order'
                      ? 'bg-gradient-to-b from-sky-400 to-blue-600 border-amber-300 ring-4 ring-amber-400 text-white cursor-pointer hover:scale-105'
                      : 'bg-gradient-to-b from-sky-500 to-blue-700 border-sky-200 ring-2 ring-sky-400/70 text-white cursor-pointer hover:scale-105'
                    : 'bg-zinc-900/90 border-zinc-700 text-zinc-400 opacity-60 cursor-not-allowed'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <div className="text-left leading-none">
                  <div className="text-[10px] font-black uppercase">+1 Arm</div>
                  <div className="text-[9px] font-bold opacity-90">
                    {bottomParticipant.usedCoachArmorThisTurn ? 'Usado' : '1 Aura'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                data-testid="coach-attack-btn"
                onClick={handleCoachAttack}
                disabled={!canUseCoachAttack && match.phase !== 'targeting_coach_attack'}
                aria-label="Orden del DT: +1 Ataque directo (1 Aura)"
                title="1 Aura (1 vez por turno): ataca con 1 de daño a una carta rival o al DT rival."
                className={`relative px-1.5 sm:px-2.5 h-10 sm:h-11 mobile-land:h-8 rounded-xl border-2 flex items-center gap-1 sm:gap-1.5 transition-all shadow-xl ${
                  match.phase === 'targeting_coach_attack'
                    ? 'bg-gradient-to-b from-red-500 to-red-700 border-amber-300 ring-2 ring-amber-400 text-white cursor-pointer animate-pulse'
                    : canUseCoachAttack
                      ? isTutorialLive && tutorialStep === 'coach_order'
                        ? 'bg-gradient-to-b from-amber-400 to-amber-600 border-amber-200 ring-4 ring-amber-300 text-stone-950 cursor-pointer hover:scale-105'
                        : 'bg-gradient-to-b from-amber-500 to-amber-700 border-emerald-300 ring-2 ring-emerald-400 text-stone-950 cursor-pointer hover:scale-105'
                      : 'bg-zinc-900/90 border-zinc-700 text-zinc-400 opacity-60 cursor-not-allowed'
                }`}
              >
                <Swords className="w-3.5 h-3.5 shrink-0" />
                <div className="text-left leading-none">
                  <div className="text-[10px] font-black uppercase">+1 Atq</div>
                  <div className="text-[9px] font-bold opacity-90">
                    {match.phase === 'targeting_coach_attack'
                      ? 'Elegí'
                      : bottomParticipant.usedCoachAttackThisTurn
                        ? 'Usado'
                        : '1 Aura'}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Tucked Fan Hand (hidden during handoff curtain so opposing player never peeks!) */}
        <div
          ref={handTrayRef}
          data-testid="player-hand"
          onMouseLeave={() => setHoveredCardInfo(null)}
          aria-label={`Tu mano: ${bottomParticipant.hand.length} cartas`}
          className={`pointer-events-auto relative flex items-end gap-1.5 desktop-tall:gap-0 px-3 sm:px-4 pt-2 mobile-land:pt-0.5 pb-0.5 mobile-land:pb-0 max-w-full overflow-x-auto desktop-tall:overflow-visible no-scrollbar snap-x ${
            bottomParticipant.hand.length >= 4
              ? 'justify-start mobile-land:justify-center desktop-tall:justify-center'
              : 'justify-center'
          }`}
        >
          {!handoffSide &&
            bottomParticipant.hand.map((handCard, idx) => {
              const tpl = findAnyPlayableCard(catalog, handCard.templateId);
              if (!tpl) return null;
              const total = bottomParticipant.hand.length;
              const mid = (total - 1) / 2;
              const offset = idx - mid;
              const rotDeg = total > 1 ? offset * 2.4 : 0;
              const dropPx = Math.abs(offset) * 2.5;
              const isDesktopViewport =
                typeof window !== 'undefined' &&
                window.innerWidth >= 768 &&
                window.innerHeight >= 520;
              const isSpell = tpl.cardKind === 'hechizo';
              const needsPitchSlot = !isSpell || isSummoningSpell(tpl);
              const isPlayable =
                isHumanControlledTurn &&
                bottomParticipant.aura >= tpl.aura &&
                (!needsPitchSlot || bottomParticipant.pitch.length < MAX_PITCH_SIZE);
              const isMobileSelected = mobileSelectedHandIdx === idx;
              const isBeingDragged = handDrag?.handIndex === idx;

              const isTutorialTargetCard =
                isTutorialLive &&
                isPlayable &&
                ((tutorialStep === 'summon_charge' &&
                  (tpl.effect === 'E2' || idx === 0)) ||
                  (tutorialStep === 'summon_wall_end' &&
                    tutorialHasPlayableE1 &&
                    tpl.effect === 'E1'));

              return (
                <div
                  key={handCard.handCardId}
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    suppressHandClickRef.current = false;
                    startLongPress(e.clientX, e.clientY, () => {
                      handDragCandidateRef.current = null;
                      suppressHandClickRef.current = true;
                      setHoveredCardInfo(null);
                      openInspectTemplate(tpl);
                    });
                    if (isPlayable) {
                      handDragCandidateRef.current = {
                        handIndex: idx,
                        tpl,
                        startX: e.clientX,
                        startY: e.clientY,
                        currentX: e.clientX,
                        currentY: e.clientY,
                        pointerType: e.pointerType || 'mouse',
                        pointerId: e.pointerId,
                        engaged: false,
                        cancelledForScroll: false,
                      };
                    }
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{
                    transform: isMobileSelected
                      ? 'translateY(-8px) scale(1.04)'
                      : isDesktopViewport
                        ? `rotate(${rotDeg}deg) translateY(${dropPx}px)`
                        : undefined,
                  }}
                  className={`relative group snap-start desktop-tall:-mx-1 mobile-land:w-[68px] mobile-land:h-[94px] shrink-0 transition-all duration-150 desktop-tall:hover:-translate-y-12 desktop-tall:hover:scale-[1.24] desktop-tall:hover:rotate-0 hover:z-50 desktop-tall:focus-within:-translate-y-12 desktop-tall:focus-within:scale-[1.24] desktop-tall:focus-within:rotate-0 focus-within:z-50 ${
                    isBeingDragged ? 'opacity-25 scale-95' : ''
                  } ${
                    isMobileSelected
                      ? 'ring-3 ring-amber-400 rounded-xl z-40 shadow-[0_0_24px_rgba(251,191,36,0.85)]'
                      : isTutorialTargetCard
                        ? 'ring-3 ring-amber-400 rounded-xl shadow-[0_0_24px_rgba(251,191,36,0.75)]'
                        : ''
                  }`}
                >
                  {isTutorialTargetCard && (
                    <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 z-40 px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[9px] font-black uppercase tracking-wider shadow whitespace-nowrap animate-bounce">
                      {tutorialStep === 'summon_wall_end' ? '¡Muro! Bajala' : '¡Carga! Jugala'}
                    </span>
                  )}
                  <div className="mobile-land:w-[96px] mobile-land:origin-top-left mobile-land:scale-[0.69]">
                    <FootballCard
                      size="xs"
                      name={tpl.name}
                      position={tpl.position}
                      aura={tpl.aura}
                      attack={tpl.attack}
                      defense={tpl.defense}
                      effect={tpl.effect}
                      effectDescription={tpl.effectDescription}
                      rarity={tpl.rarity}
                      cardKind={tpl.cardKind}
                      photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                      fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                      club={resolveCardClub(catalog, tpl) ?? bottomClub}
                      playable={isPlayable}
                      onInspectHover={() =>
                        setHoveredCardInfo({
                          name: tpl.name,
                          position: tpl.position,
                          effect: tpl.effect,
                          effectDescription: tpl.effectDescription,
                          aura: tpl.aura,
                          attack: tpl.attack,
                          defense: tpl.defense,
                          rarity: tpl.rarity,
                        })
                      }
                      onClick={() => {
                        if (suppressHandClickRef.current) {
                          suppressHandClickRef.current = false;
                          return;
                        }
                        if (
                          typeof window !== 'undefined' &&
                          (window.innerWidth < 768 || window.innerHeight < 520)
                        ) {
                          if (mobileSelectedHandIdx === idx) {
                            setMobileSelectedHandIdx(null);
                            handlePlayHandCard(idx);
                          } else {
                            setMobileSelectedHandIdx(idx);
                          }
                          return;
                        }
                        handlePlayHandCard(idx);
                      }}
                      ariaLabel={`Jugar ${tpl.name} (Aura ${tpl.aura}, Ataque ${tpl.attack}, Defensa ${tpl.defense})`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openInspectTemplate(tpl);
                    }}
                    aria-label={`Inspeccionar carta ${tpl.name}`}
                    className="hidden desktop-tall:flex items-center justify-center absolute -top-1.5 -right-1.5 z-30 w-5 h-5 rounded-full bg-zinc-900 border border-amber-400/80 text-amber-300 text-[10px] font-bold opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    ?
                  </button>
                </div>
              );
            })}
        </div>
      </footer>

      {/* Floating Ghost Preview for Hand Drag-to-Play */}
      {handDrag && (
        <div
          aria-hidden="true"
          data-testid="hand-drag-ghost"
          style={{
            left: `${handDrag.currentX}px`,
            top: `${handDrag.currentY}px`,
          }}
          className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 z-[55] scale-105 rotate-2 drop-shadow-[0_18px_32px_rgba(0,0,0,0.85)]"
        >
          <FootballCard
            size="xs"
            name={handDrag.tpl.name}
            position={handDrag.tpl.position}
            aura={handDrag.tpl.aura}
            attack={handDrag.tpl.attack}
            defense={handDrag.tpl.defense}
            effect={handDrag.tpl.effect}
            effectDescription={handDrag.tpl.effectDescription}
            rarity={handDrag.tpl.rarity}
            cardKind={handDrag.tpl.cardKind}
            photoUrl={getPlayerPhoto(handDrag.tpl.id, handDrag.tpl.photoId, handDrag.tpl.clubId)}
            fallbackPhotoUrl={getPlayerFallback(handDrag.tpl.id, handDrag.tpl.clubId)}
            club={resolveCardClub(catalog, handDrag.tpl) ?? bottomClub}
            playable={handDrag.overPitch}
          />
          {handDrag.overPitch && (
            <div className="mt-1 text-center">
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[10px] font-black uppercase shadow-lg">
                {handDrag.hoverTargetId ? 'Soltar sobre objetivo' : 'Soltar para jugar'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Mobile Play History Drawer */}
      <MobileHistoryDrawer
        open={showMobileHistory}
        entries={match.combatLog}
        catalog={catalog}
        photos={photos}
        onClose={() => setShowMobileHistory(false)}
      />

      {/* Card Inspector Modal (Long-Press on Mobile/Desktop or '?' Button) */}
      {inspectedCard && (() => {
        const tpl = inspectedCard.template;
        const displayAtk = inspectedCard.liveAttack ?? tpl.attack;
        const displayDef = inspectedCard.liveDefense ?? tpl.defense;
        const displayEff = inspectedCard.liveEffect ?? tpl.effect;
        const displayEffDesc = inspectedCard.liveEffectDescription ?? tpl.effectDescription;
        const audioSrc =
          (tpl.audioId && photos[tpl.audioId]) || tpl.spellEffect?.audioPath;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Inspección de ${tpl.name}`}
            data-testid="card-inspector-modal"
            onClick={() => setInspectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="obsidian-panel max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-5"
            >
              <FootballCard
                size="md"
                name={tpl.name}
                position={tpl.position}
                aura={tpl.aura}
                attack={displayAtk}
                defense={displayDef}
                effect={displayEff}
                effectDescription={displayEffDesc}
                rarity={tpl.rarity}
                cardKind={tpl.cardKind}
                photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                club={resolveCardClub(catalog, tpl) ?? bottomClub}
                showDescription
                holo
              />
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      {tpl.name}
                    </h3>
                    <p className={`text-xs font-medium ${bottomTheme.accentText}`}>
                      {tpl.position} · Aura {tpl.aura}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedCard(null)}
                    aria-label="Cerrar inspección"
                    className="p-1.5 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200">
                  <strong className="text-amber-400 block mb-1">
                    {tpl.cardKind === 'hechizo'
                      ? 'Efecto de Hechizo'
                      : EFFECT_CATALOG[displayEff].name}
                  </strong>
                  {displayEffDesc}
                </div>
                {audioSrc && (
                  <button
                    type="button"
                    onClick={() => soundFx.playPreviewAudio(audioSrc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 text-xs font-bold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Escuchar audio
                  </button>
                )}
                <p className="text-xs text-zinc-400 italic">{tpl.historicalNote}</p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Pause Modal */}
      {paused && !match.winner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Partido en pausa"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="obsidian-panel max-w-sm w-full rounded-2xl p-6 space-y-4 text-center">
            <h2 className="font-display text-3xl font-bold text-white uppercase">
              Partido en Pausa
            </h2>
            <p className="text-sm text-zinc-400 tabular-nums">
              Turno {match.turnNumber}/{match.maxTurns} · {match.player.golPoints} vs{' '}
              {match.ai.golPoints} Puntos de Gol
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className={`w-full py-3 rounded-xl font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${stadiumTheme.primaryBtn}`}
              >
                <Play className="w-4 h-4" />
                Continuar Partido
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setRulesGuideTab('reglas');
                }}
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-400/50 text-amber-300 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                Guía de Reglas y Habilidades
              </button>
              {!match.isOnline ? (
                <button
                  type="button"
                  onClick={onRestartMatch}
                  className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {match.mode === 'draft' ? 'Jugar Revancha (Mismos Planteles)' : 'Reiniciar Duelo'}
                </button>
              ) : (
                onlineSession && (
                  <button
                    type="button"
                    onClick={async () => {
                      setPaused(false);
                      await forfeitOnlineRoom(onlineSession.roomCode, onlineSession.uid);
                    }}
                    className="w-full py-3 rounded-xl bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                    Abandonar Partido (Derrota)
                  </button>
                )
              )}
              {match.mode === 'draft' && onNewDraft && (
                <button
                  type="button"
                  onClick={onNewDraft}
                  className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Nuevo Draft 1 vs 1
                </button>
              )}
              <button
                type="button"
                onClick={onExitToMenu}
                className="w-full py-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                {needsStarterDraftAfterTutorial
                  ? 'Elegir mis 30 Cartas Iniciales'
                  : match.mode === 'historia'
                    ? 'Volver a la Historia'
                    : match.isOnline
                      ? 'Salir de la Sala (Sin abandonar)'
                      : 'Volver al Menú Principal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Mid-Match Abuelo Horacio Commentary Bubble (10s + pause on hover/touch) */}
      {abueloLiveComment && !match.winner && (
        <aside
          aria-live="polite"
          data-testid="abuelo-live-comment-bubble"
          onMouseEnter={() => setAbueloHovered(true)}
          onMouseLeave={() => setAbueloHovered(false)}
          onTouchStart={() => setAbueloHovered(true)}
          onTouchEnd={() => setAbueloHovered(false)}
          className={`pointer-events-auto fixed bottom-32 inset-x-2 sm:inset-x-auto sm:bottom-24 sm:left-6 z-40 sm:max-w-sm anim-abuelo-enter ${
            abueloHovered ? 'abuelo-bubble-paused' : ''
          }`}
        >
          <div className="relative overflow-hidden bg-[#fbf5e8] text-[#1c140d] rounded-2xl border-2 border-[#23170d] shadow-[0_18px_40px_rgba(0,0,0,0.8)] p-2.5 sm:p-3 flex items-start gap-2.5 sm:gap-3">
            <img
              src={
                abueloLiveComment.kind === 'player_big_goal'
                  ? GAME_ASSETS.storyAbueloApasionado
                  : GAME_ASSETS.storyAbueloCalido
              }
              alt="Abuelo Horacio"
              referrerPolicy="no-referrer"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover object-top border border-[#8c724d] shrink-0"
            />
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-[#92400e]">
                  Abuelo Horacio · Relato en vivo
                </span>
                <button
                  type="button"
                  onClick={() => setAbueloLiveComment(null)}
                  aria-label="Cerrar comentario del abuelo"
                  className="text-[#6c5234] hover:text-[#1c140d] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs font-medium text-[#23170d] leading-snug mt-0.5">
                {abueloLiveComment.text}
              </p>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#e5d2aa]">
              <div
                key={abueloLiveComment.id}
                className="h-full bg-[#b45309] anim-abuelo-bar"
              />
            </div>
          </div>
        </aside>
      )}

      {/* Tutorial Step 0: Visual Card Anatomy & Combat Damage Intro Modal */}
      {isTutorialLive && tutorialStep === 'anatomy' && (
        <TutorialAnatomyModal
          sampleCard={sampleGuideCard}
          samplePhotoUrl={getPlayerPhoto(
            sampleGuideCard.id,
            sampleGuideCard.photoId,
            sampleGuideCard.clubId,
          )}
          sampleClub={sampleGuideClub}
          onStartPitch={() =>
            setTutorialStep((prev) =>
              resolveNextTutorialStep(prev, 'start_pitch', match),
            )
          }
          onSkipTutorial={() => {
            setTutorialStep('completed');
            setTutorialDismissed(true);
            showToast('Tutorial saltado. ¡Seguí jugando para ganar la copa!');
          }}
        />
      )}

      {/* Always-accessible In-Match Rules & Abilities Guide Modal */}
      {rulesGuideTab && (
        <RulesGuideModal
          sampleCard={sampleGuideCard}
          samplePhotoUrl={getPlayerPhoto(
            sampleGuideCard.id,
            sampleGuideCard.photoId,
            sampleGuideCard.clubId,
          )}
          sampleClub={sampleGuideClub}
          initialTab={rulesGuideTab}
          onClose={() => setRulesGuideTab(null)}
        />
      )}

      {/* Tutorial Victory Trophy Celebration Modal */}
      {match.winner === 'player' && match.isTutorial && showTutorialTrophyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trofeo de Debutante desbloqueado"
          data-testid="tutorial-trophy-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
        >
          <div className="obsidian-panel max-w-md w-full rounded-3xl border-2 border-amber-400/75 p-6 sm:p-8 text-center space-y-4 shadow-[0_0_50px_rgba(245,158,11,0.35)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
              {TUTORIAL_TROPHY.eraBadge} · Premio Oficial
            </div>
            <div className="flex justify-center">
              <StoryTrophySvg
                decade="debut"
                unlocked
                size={104}
              />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-black text-white uppercase">
                {TUTORIAL_TROPHY.name}
              </h2>
              <p className="text-xs font-semibold text-amber-200">
                {TUTORIAL_TROPHY.inscription}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-zinc-200 italic leading-relaxed bg-black/40 border border-white/10 rounded-xl p-3">
              {TUTORIAL_TROPHY.closingNote}
            </p>
            <button
              type="button"
              data-testid="tutorial-trophy-continue-btn"
              onClick={() => setShowTutorialTrophyModal(false)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 text-stone-950 font-display text-base font-black uppercase tracking-wider shadow-xl cursor-pointer"
            >
              Guardar Trofeo y Ver Tapa
            </button>
          </div>
        </div>
      )}

      {/* Post-Victory 1-of-16 Reward Picker Modal (skipped in Tutorial & Online) */}
      {match.winner === 'player' &&
        !match.isTutorial &&
        !match.isLocalPvp &&
        !match.isOnline &&
        match.mode !== 'draft' &&
        showRewardPicker &&
        onClaimMatchReward && (
          <RewardPickerModal
            catalog={catalog}
            rivalSeasonId={match.ai.seasonId}
            unlockedCardIds={unlockedCardIds}
            unlockedCoachIds={unlockedCoachIds}
            photos={photos}
            isStoryMode={match.mode === 'historia'}
            onClaimReward={async (selection) => {
              await onClaimMatchReward(selection);
              const label =
                selection.kind === 'coach'
                  ? `DT ${selection.coach.name}`
                  : selection.card.name;
              setClaimedRewardName(label);
              setShowRewardPicker(false);
            }}
            onClose={() => setShowRewardPicker(false)}
          />
        )}

      {/* El Gráfico Newspaper Front Page Victory / Match End Modal */}
      {match.winner &&
        finishedChronicle &&
        !showRewardPicker &&
        !showTutorialTrophyModal && (() => {
          const isOnlineMatch = Boolean(match.isOnline && onlineSession && onlineRoom);
          const myRematchVoted = isOnlineMatch
            ? bottomSide === 'player'
              ? onlineRoom!.hostRematch
              : onlineRoom!.guestRematch
            : false;
          const rivalRematchVoted = isOnlineMatch
            ? bottomSide === 'player'
              ? onlineRoom!.guestRematch
              : onlineRoom!.hostRematch
            : false;
          const onlineRematchLabel = !isOnlineMatch
            ? undefined
            : myRematchVoted && rivalRematchVoted
              ? '¡Iniciando revancha!'
              : myRematchVoted
                ? 'Revancha pedida (Esperando rival...)'
                : rivalRematchVoted
                  ? '¡Rival pidió Revancha! Aceptar'
                  : 'Pedir Revancha Online';

          return (
            <ElGraficoModal
              chronicle={finishedChronicle}
              catalog={catalog}
              photos={photos}
              canClaimReward={
                match.winner === 'player' &&
                !match.isTutorial &&
                !match.isLocalPvp &&
                !match.isOnline &&
                match.mode !== 'draft' &&
                Boolean(onClaimMatchReward)
              }
              claimedRewardName={claimedRewardName}
              coinBreakdown={coinBreakdown}
              trackedProgress={trackedKioscoProgress}
              claimableMilestonesCount={claimableMilestonesCount}
              onOpenKiosco={onOpenKiosco}
              onOpenRewardPicker={() => setShowRewardPicker(true)}
              onRestartMatch={
                isOnlineMatch && onlineSession
                  ? () => {
                      voteOnlineRematch(onlineSession.roomCode, onlineSession.uid).catch(
                        (err) => {
                          showToast(
                            err instanceof Error
                              ? err.message
                              : 'No se pudo solicitar revancha.',
                          );
                        },
                      );
                    }
                  : onRestartMatch
              }
              restartButtonLabel={onlineRematchLabel}
              restartButtonDisabled={Boolean(isOnlineMatch && myRematchVoted)}
              exitButtonLabel={
                needsStarterDraftAfterTutorial
                  ? 'Elegir mis 30 Cartas Iniciales'
                  : undefined
              }
              onExitToMenu={onExitToMenu}
            />
          );
        })()}
    </div>
  );
};
