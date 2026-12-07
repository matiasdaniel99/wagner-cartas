import React, { useEffect, useRef, useState } from 'react';
import {
  Flag,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { GAME_ASSETS, getClubAssets } from '../data/assets';
import { EFFECT_CATALOG } from '../data/newellsCatalog';
import { pickLiveAbueloComment } from '../data/storyLiveComments';
import { buildMatchChronicle } from '../engine/chronicleGenerator';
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
  MatchChronicle,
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
import { PitchToken } from './PitchToken';
import { ClaimedRewardSelection, RewardPickerModal } from './RewardPickerModal';
import { RulesGuideModal, TutorialAnatomyModal } from './RulesGuideModal';
import { StoryTrophySvg } from './StoryTrophySvg';

interface MatchScreenProps {
  catalog: CatalogData;
  initialMatch: MatchState;
  photos: Record<string, string>;
  soundEnabled: boolean;
  nextEditionNumber?: number;
  unlockedCardIds?: string[];
  unlockedCoachIds?: string[];
  onClaimMatchReward?: (selection: ClaimedRewardSelection) => Promise<void> | void;
  onMatchUpdate: (match: MatchState) => void;
  onMatchFinished: (match: MatchState, chronicle?: MatchChronicle) => void;
  onExitToMenu: () => void;
  onRestartMatch: () => void;
  onNewDraft?: () => void;
}

type RevealPayload =
  | { kind: 'player'; template: PlayerCardTemplate }
  | { kind: 'coach'; coach: Coach; actionLabel: string; actionDetail: string };

type IntroStage =
  | 'vs'
  | 'mulligan_p1'
  | 'handoff_mulligan_p2'
  | 'mulligan_p2'
  | 'handoff_start'
  | 'live';

export const MatchScreen: React.FC<MatchScreenProps> = ({
  catalog,
  initialMatch,
  photos,
  soundEnabled,
  nextEditionNumber = 1,
  unlockedCardIds = [],
  unlockedCoachIds = [],
  onClaimMatchReward,
  onMatchUpdate,
  onMatchFinished,
  onExitToMenu,
  onRestartMatch,
  onNewDraft,
}) => {
  const [match, setMatch] = useState<MatchState>(initialMatch);
  const isFreshMatch =
    initialMatch.turnNumber === 1 &&
    initialMatch.cardsPlayedCount === 0 &&
    initialMatch.combatLog.length <= 1;

  const [introStage, setIntroStage] = useState<IntroStage>(
    isFreshMatch && !initialMatch.isTutorial ? 'vs' : 'live',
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
  const [hoveredHistoryId, setHoveredHistoryId] = useState<string | null>(null);
  const [inspectedCard, setInspectedCard] = useState<PlayerCardTemplate | null>(null);
  const [mobileSelectedHandIdx, setMobileSelectedHandIdx] = useState<number | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [rivalSpotlight, setRivalSpotlight] = useState<string | null>(null);
  const [rivalReveal, setRivalReveal] = useState<RevealPayload | null>(null);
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
  const [abueloLiveComment, setAbueloLiveComment] = useState<{
    kind: 'player_big_goal' | 'ai_big_goal';
    text: string;
  } | null>(null);
  const prevSideRef = useRef(initialMatch.activeSide);
  const isDraggingAttackRef = useRef(false);
  const justSelectedViaPointerDownRef = useRef<string | null>(null);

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
    setAbueloLiveComment({ kind, text });
    window.setTimeout(() => {
      setAbueloLiveComment((curr) => (curr?.text === text ? null : curr));
    }, 4600);
  };

  // Quick VS Intro transition into Mulligan
  useEffect(() => {
    if (introStage !== 'vs') return;
    const t = window.setTimeout(() => setIntroStage('mulligan_p1'), 850);
    return () => window.clearTimeout(t);
  }, [introStage]);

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
      if (match.winner === 'player' || match.isLocalPvp) {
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

  // Turn transition banner + sound (solo vs AI; PvP uses handoff curtain)
  useEffect(() => {
    setMobileSelectedHandIdx(null);
    if (introStage !== 'live' || match.isLocalPvp) return;
    if (prevSideRef.current !== match.activeSide && !match.winner) {
      prevSideRef.current = match.activeSide;
      setTurnBanner(match.activeSide);
      if (match.activeSide === 'player') {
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
  }, [introStage, match, soundEnabled]);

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

  // Live Hearthstone red targeting arrow tracking pointer move + drag release
  useEffect(() => {
    if (!selectedAttackerId) {
      setAttackLine(null);
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      setAttackLine((prev) =>
        prev ? { ...prev, x2: e.clientX, y2: e.clientY } : null,
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDraggingAttackRef.current) return;
      isDraggingAttackRef.current = false;
      const hitEl = document.elementFromPoint(e.clientX, e.clientY);
      const targetEl = hitEl?.closest('[data-attack-target]') as HTMLElement | null;
      const targetId = targetEl?.dataset.attackTarget;
      if (targetId && targetId !== selectedAttackerId) {
        // Trigger attack via synthetic dispatch handled below
        targetEl.click();
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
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

  // Step-by-step Rival AI Turn Execution + Big Left Card Reveal (disabled in Local 1v1 PvP)
  useEffect(() => {
    if (
      match.isLocalPvp ||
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
        const tpl = catalog.players.find((p) => p.id === nextAction.templateId);
        if (tpl) {
          setRivalReveal({ kind: 'player', template: tpl });
          window.setTimeout(() => setRivalReveal(null), 1150);
        }
        const isHighRarity =
          tpl?.rarity === 'epica' || tpl?.rarity === 'legendaria';
        soundFx.summon(soundEnabled, isHighRarity);
        if (tpl && tpl.effect !== 'E0') {
          window.setTimeout(() => soundFx.effectTrigger(soundEnabled), 180);
        }
        if (res.summonedUnitId) {
          setLastSummonedId(res.summonedUnitId);
          window.setTimeout(() => setLastSummonedId(null), 700);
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
      } else if (nextAction.type === 'coach_armor') {
        setRivalReveal({
          kind: 'coach',
          coach: match.ai.coach,
          actionLabel: '+1 Armadura (1 Aura)',
          actionDetail: 'El DT rival suma +1 de Armadura acumulable.',
        });
        window.setTimeout(() => setRivalReveal(null), 1150);
        soundFx.coachPower(soundEnabled);
        triggerFloatingPop('top_dt', '+1 ARM');
        showSpeech('ai', '+1 Armadura');
      } else if (nextAction.type === 'coach_attack') {
        const targetPopKey =
          nextAction.targetId === 'rival_dt' ? 'bottom_dt' : nextAction.targetId;
        setImpactTargetId(targetPopKey);
        setRivalReveal({
          kind: 'coach',
          coach: match.ai.coach,
          actionLabel: 'Ataque del DT (1 Aura)',
          actionDetail: nextAction.description,
        });
        window.setTimeout(() => setRivalReveal(null), 1150);
        showSpeech('ai', '¡Ataque directo!');

        if (nextAction.targetId === 'rival_dt') {
          soundFx.gol(soundEnabled);
          setGoalFlashSide('player');
          window.setTimeout(() => setGoalFlashSide(null), 900);
          triggerFloatingPop('bottom_dt', '-1 GOL');
          if (res.state.winner) {
            setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'player' });
          }
        } else {
          soundFx.attack(soundEnabled);
          triggerFloatingPop(targetPopKey, '-1');
          if (afterPitchCount < prevPitchCount) {
            window.setTimeout(() => soundFx.unitDestroyed(soundEnabled), 160);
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

        if (nextAction.targetId === 'rival_dt') {
          soundFx.gol(soundEnabled);
          setGoalFlashSide('player');
          window.setTimeout(() => setGoalFlashSide(null), 900);
          triggerFloatingPop('bottom_dt', `-${res.damageDealt ?? 0} GOL`);
          if ((res.damageDealt ?? 0) >= 4 || Boolean(res.state.winner)) {
            setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'player' });
          }
          if ((res.damageDealt ?? 0) >= 4) {
            const aiUnit = match.ai.pitch.find(
              (u) => u.instanceId === nextAction.attackerInstanceId,
            );
            triggerAbueloLiveComment(
              'ai_big_goal',
              res.damageDealt ?? 4,
              aiUnit?.name ?? match.ai.coach.name,
            );
          }
        } else {
          soundFx.attack(soundEnabled);
          triggerFloatingPop(targetPopKey, `-${res.damageDealt ?? 0}`);
          if (afterPitchCount < prevPitchCount) {
            window.setTimeout(() => soundFx.unitDestroyed(soundEnabled), 160);
          }
        }

        window.setTimeout(() => {
          setActiveAttackerId(null);
          setImpactTargetId(null);
        }, 500);
      } else if (nextAction.type === 'end_turn') {
        setRivalSpotlight(null);
        setRivalReveal(null);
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

  // Dynamic Perspective: in Local 1v1 PvP, active player is always at the bottom
  const bottomSide: 'player' | 'ai' = match.isLocalPvp ? match.activeSide : 'player';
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

  const isHumanControlledTurn =
    introStage === 'live' &&
    !match.winner &&
    !paused &&
    !handoffSide &&
    (match.isLocalPvp ? true : match.activeSide === 'player');

  const validAttackTargets =
    (selectedAttackerId || match.phase === 'targeting_coach_attack') && isHumanControlledTurn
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
      soundFx.turnStartPlayer(soundEnabled);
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

  const handlePlayHandCard = (handIndex: number) => {
    if (!isHumanControlledTurn) {
      return;
    }
    setMobileSelectedHandIdx(null);
    setSelectedAttackerId(null);
    setAttackLine(null);

    const card = bottomParticipant.hand[handIndex];
    const tpl = catalog.players.find((p) => p.id === card?.templateId);

    const res = playCardFromHand(match, catalog, bottomSide, handIndex);
    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.needsTarget) {
      setMatch(res.state);
      showToast(
        res.needsTarget === 'E4'
          ? 'Elegí un futbolista aliado en cancha para darle +1 Ataque.'
          : 'Elegí un futbolista aliado en cancha para darle +1 Defensa.',
      );
      return;
    }

    const isHighRarity = tpl?.rarity === 'epica' || tpl?.rarity === 'legendaria';
    soundFx.summon(soundEnabled, isHighRarity);
    if (tpl && tpl.effect !== 'E0') {
      window.setTimeout(() => soundFx.effectTrigger(soundEnabled), 180);
    }
    if (isHighRarity && tpl) {
      showSpeech(bottomSide, `¡Entra ${tpl.name}!`);
    }
    if (res.summonedUnitId) {
      setLastSummonedId(res.summonedUnitId);
      window.setTimeout(() => setLastSummonedId(null), 700);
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
    setMatch(res.state);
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

    // 1. Targeting for Grito E4 / E5
    if (
      (match.phase === 'targeting_ally_atk' || match.phase === 'targeting_ally_def') &&
      match.pendingCardTarget
    ) {
      const targetEffect = match.pendingCardTarget.effect;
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
      soundFx.summon(soundEnabled);
      soundFx.effectTrigger(soundEnabled);
      triggerFloatingPop(unitInstanceId, targetEffect === 'E4' ? '+1 ATQ' : '+1 DEF');
      if (res.summonedUnitId) {
        setLastSummonedId(res.summonedUnitId);
        window.setTimeout(() => setLastSummonedId(null), 700);
      }
      if (match.isTutorial) {
        setTutorialStep((prev) => resolveNextTutorialStep(prev, 'summon', res.state));
      }
      setMatch(res.state);
      return;
    }

    // 2. Selecting / toggling attacker
    if (justSelectedViaPointerDownRef.current === unitInstanceId) {
      justSelectedViaPointerDownRef.current = null;
      return;
    }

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

  const handleAttackTarget = (targetId: string) => {
    if (!selectedAttackerId || !isHumanControlledTurn) {
      return;
    }

    const prevCount = match.player.pitch.length + match.ai.pitch.length;
    const res = resolveAttack(match, bottomSide, selectedAttackerId, targetId);
    if (res.error) {
      showToast(res.error);
      return;
    }
    const afterCount = res.state.player.pitch.length + res.state.ai.pitch.length;

    setActiveAttackerId(selectedAttackerId);
    setImpactTargetId(targetId === 'rival_dt' ? 'top_dt' : targetId);

    if (targetId === 'rival_dt') {
      soundFx.gol(soundEnabled);
      setGoalFlashSide('ai');
      window.setTimeout(() => setGoalFlashSide(null), 900);
      triggerFloatingPop('top_dt', `-${res.damageDealt ?? 0} ¡GOL!`);
      // 3D Ball, Goal Net Shake, Camera Shake & Confetti ONLY on >=4 Gol OR lethal DT win!
      if ((res.damageDealt ?? 0) >= 4 || Boolean(res.state.winner)) {
        showSpeech(bottomSide, '¡GOOOOOLAZO!');
        setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'ai' });
      }
      if ((res.damageDealt ?? 0) >= 4) {
        const atkUnit = bottomParticipant.pitch.find(
          (u) => u.instanceId === selectedAttackerId,
        );
        triggerAbueloLiveComment(
          'player_big_goal',
          res.damageDealt ?? 4,
          atkUnit?.name ?? bottomParticipant.coach.name,
        );
      }
    } else {
      soundFx.attack(soundEnabled);
      triggerFloatingPop(targetId, `-${res.damageDealt ?? 0}`);
      if (afterCount < prevCount) {
        window.setTimeout(() => soundFx.unitDestroyed(soundEnabled), 150);
      }
    }

    window.setTimeout(() => {
      setActiveAttackerId(null);
      setImpactTargetId(null);
    }, 500);

    setMatch(res.state);
    setSelectedAttackerId(null);
    setAttackLine(null);
    if (match.isTutorial) {
      setTutorialStep((prev) =>
        resolveNextTutorialStep(prev, 'attack', res.state, targetId),
      );
    }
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

    setImpactTargetId(targetId === 'rival_dt' ? 'top_dt' : targetId);

    if (targetId === 'rival_dt') {
      soundFx.gol(soundEnabled);
      setGoalFlashSide('ai');
      window.setTimeout(() => setGoalFlashSide(null), 900);
      triggerFloatingPop('top_dt', '-1 ¡GOL!');
      showSpeech(bottomSide, '¡Gol del DT!');
      if (res.state.winner) {
        setGoalShotEvent({ id: ++goalEventIdRef.current, side: 'ai' });
      }
    } else {
      soundFx.attack(soundEnabled);
      triggerFloatingPop(targetId, '-1');
      showSpeech(bottomSide, '¡Ataque del DT!');
      if (afterCount < prevCount) {
        window.setTimeout(() => soundFx.unitDestroyed(soundEnabled), 150);
      }
    }

    window.setTimeout(() => {
      setImpactTargetId(null);
    }, 500);

    if (match.isTutorial) {
      setTutorialStep((prev) => resolveNextTutorialStep(prev, 'coach', res.state));
    }
    setMatch(res.state);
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
    setMatch(res.state);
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

  const handleEndTurn = () => {
    if (!isHumanControlledTurn) {
      return;
    }
    setMobileSelectedHandIdx(null);
    setSelectedAttackerId(null);
    setAttackLine(null);
    soundFx.turnEnd(soundEnabled);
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
    match.phase === 'targeting_ally_atk' || match.phase === 'targeting_ally_def';

  const isTargetingEnemy = match.phase === 'targeting_coach_attack';

  const isTargetingMode = isTargetingAlly || isTargetingEnemy;

  const hasPlayableHandCard =
    isHumanControlledTurn &&
    bottomParticipant.pitch.length < MAX_PITCH_SIZE &&
    bottomParticipant.hand.some((c) => {
      const tpl = catalog.players.find((p) => p.id === c.templateId);
      return tpl ? tpl.aura <= bottomParticipant.aura : false;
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

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#07090c] select-none">
      {/* 3D Stadium Arena (adapts to stadiumClubId: Coloso or Gigante de Arroyito) */}
      <ColosoStadiumBoard
        stadiumClubId={stadiumClubId}
        goalFlashSide={goalFlashSide}
        goalShotEvent={goalShotEvent}
        soundEnabled={soundEnabled}
      />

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

      {/* Stage 0: Hearthstone-style "VS" Intro Screen */}
      {introStage === 'vs' && (
        <div className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center px-6">
          <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-12">
            <div className="flex flex-col items-center text-center">
              <div className={`w-28 h-32 rounded-[50%_50%_42%_42%] border-4 overflow-hidden shadow-2xl ${p1Theme.isCentral ? 'border-yellow-400' : 'border-amber-400'}`}>
                <img
                  src={p1CoachPhoto}
                  alt={match.player.coach.name}
                  decoding="async"
                  referrerPolicy={isExternalHttpUrl(p1CoachPhoto) ? 'no-referrer' : undefined}
                  onError={(e) => {
                    const fallback = resolveCoachFallbackPortrait(
                      match.player.coach.id,
                      getClubAssets(match.player.clubId).defaultCoachPortrait,
                    );
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-2 font-display text-xl font-black text-white">
                {match.player.coach.name}
              </div>
              <div className="text-xs text-amber-300 uppercase tracking-wider">
                {match.player.name}
              </div>
            </div>

            <div className={`font-display text-5xl sm:text-6xl font-black italic ${stadiumTheme.accentText}`}>
              VS
            </div>

            <div className="flex flex-col items-center text-center">
              <div className={`w-28 h-32 rounded-[50%_50%_42%_42%] border-4 overflow-hidden shadow-2xl ${p2Theme.isCentral ? 'border-blue-500' : 'border-red-500'}`}>
                <img
                  src={p2CoachPhoto}
                  alt={match.ai.coach.name}
                  decoding="async"
                  referrerPolicy={isExternalHttpUrl(p2CoachPhoto) ? 'no-referrer' : undefined}
                  onError={(e) => {
                    const fallback = resolveCoachFallbackPortrait(
                      match.ai.coach.id,
                      getClubAssets(match.ai.clubId).defaultCoachPortrait,
                    );
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-2 font-display text-xl font-black text-white">
                {match.ai.coach.name}
              </div>
              <div className="text-xs text-zinc-300 uppercase tracking-wider">
                {match.ai.name}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stage 1A: Opening Mulligan P1 */}
      {introStage === 'mulligan_p1' && (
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
              const tpl = catalog.players.find((p) => p.id === hc.templateId);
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
                    photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                    fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                    club={catalog.clubs.find((c) => c.id === tpl.clubId) ?? p1Club}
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
              const tpl = catalog.players.find((p) => p.id === hc.templateId);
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
                    photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                    fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                    club={catalog.clubs.find((c) => c.id === tpl.clubId) ?? p2Club}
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
                soundFx.turnStartPlayer(soundEnabled);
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
              turnBanner === 'player'
                ? 'bg-gradient-to-r from-amber-600/95 via-amber-500/95 to-amber-600/95 border-amber-200'
                : 'bg-gradient-to-r from-zinc-900/95 via-black/95 to-zinc-900/95 border-red-500/80'
            }`}
          >
            <div
              className={`font-display text-3xl lg:text-4xl font-black uppercase tracking-widest text-center ${
                turnBanner === 'player' ? 'text-stone-950' : 'text-white'
              }`}
            >
              {match.isLocalPvp
                ? `¡TURNO DE ${match[turnBanner].name.toUpperCase()}!`
                : turnBanner === 'player'
                  ? '¡TU TURNO!'
                  : 'TURNO DEL RIVAL'}
            </div>
            <div
              className={`text-xs font-bold text-center mt-0.5 ${
                turnBanner === 'player' ? 'text-stone-900' : 'text-amber-300'
              }`}
            >
              {match.isLocalPvp || turnBanner === 'player'
                ? `Turno ${match.turnNumber} · ${match[turnBanner].aura} Aura disponible`
                : `${match.ai.coach.name} toma el control`}
            </div>
          </div>
        </div>
      )}

      {/* TOP ZONE: Rival Card Backs + Compact Hearthstone Arched Rival Hero Crest */}
      <header className="relative z-20 flex items-start justify-between gap-2 px-2 sm:px-3 lg:px-5 pt-1.5 sm:pt-1 mobile-land:pt-0.5 pb-0.5 mobile-land:pb-0 shrink-0">
        {/* Top-left Mode Plaque */}
        <div className="hidden desktop-tall:flex items-center gap-2 obsidian-panel rounded-xl px-2.5 py-1">
          <ClubCrest club={stadiumClub} size={22} />
          <div>
            <div className="font-display text-[11px] font-bold text-white uppercase tracking-wide leading-tight">
              {match.isTutorial
                ? 'Debut Guiado'
                : match.mode === 'historia'
                  ? `Modo Historia${match.aiDifficulty ? ` · ${match.aiDifficulty === 'dificil' ? 'Difícil' : match.aiDifficulty === 'facil' ? 'Fácil' : 'Mediano'}` : ''}`
                  : match.mode === 'torre'
                    ? 'Modo Torre'
                    : match.mode === 'draft'
                      ? 'Draft 1 vs 1'
                      : 'Partido Amistoso'}
            </div>
            <div className="text-[10px] text-zinc-400">
              Turno {match.turnNumber}/{match.maxTurns}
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
                    {match.isLocalPvp ? topParticipant.name : topParticipant.coach.name}
                  </span>
                  {validAttackTargets.includes('rival_dt') && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[9px] font-black uppercase animate-pulse shrink-0">
                      {isTargetingEnemy ? '-1 ¡Gol!' : '¡Gol!'}
                    </span>
                  )}
                </div>
                <div className="text-[9px] sm:text-[10px] text-zinc-400 whitespace-nowrap">
                  {match.mode === 'draft' ? `DT ${topParticipant.coach.name}` : topSeason?.label ?? ''} · A
                  {topParticipant.aura}/{topParticipant.maxAura}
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

      {/* Rival Action Spotlight OR Alert Toast (suppressed while targeting banner is active) */}
      {(!match.isLocalPvp && match.activeSide === 'ai' && rivalSpotlight) ||
      (!isTargetingMode && bannerMessage) ? (
        <div className="pointer-events-none fixed top-[74px] sm:top-[90px] left-1/2 -translate-x-1/2 z-40 px-3 sm:px-4 py-1 rounded-full bg-black/92 border border-amber-400/80 text-amber-200 text-[11px] sm:text-xs font-bold shadow-[0_0_24px_rgba(245,158,11,0.45)] flex items-center gap-2 max-w-[calc(100vw-16px)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            {!match.isLocalPvp && match.activeSide === 'ai' && rivalSpotlight
              ? rivalSpotlight
              : bannerMessage}
          </span>
        </div>
      ) : null}

      {/* MIDDLE BATTLEFIELD: Left History Rail + Wide Unobstructed Pitches + Right End-Turn/Decks */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-between px-1.5 sm:px-2 lg:px-4 gap-2">
        {/* LEFT RAIL: Compact Hearthstone History Strip + Floating Rival Card Reveal / Hover Card Preview */}
        <aside className="hidden desktop-tall:flex flex-col items-start gap-2 w-14 shrink-0 relative z-30">
          <div className="flex flex-col gap-1.5 bg-black/75 border border-amber-400/30 rounded-xl p-1.5 shadow-xl">
            {match.combatLog.slice(0, 6).map((entry) => {
              const isAi = entry.side === 'ai';
              const isPlayer = entry.side === 'player';
              return (
                <div
                  key={entry.id}
                  onMouseEnter={() => setHoveredHistoryId(entry.id)}
                  onMouseLeave={() => setHoveredHistoryId(null)}
                  className={`relative w-9 h-9 rounded-lg border flex items-center justify-center cursor-help transition-transform hover:scale-110 ${
                    isAi
                      ? 'bg-red-950/90 border-red-400/60 text-red-200'
                      : isPlayer
                        ? 'bg-sky-950/90 border-sky-400/60 text-sky-200'
                        : 'bg-zinc-900 border-amber-400/50 text-amber-300'
                  }`}
                >
                  {entry.message.includes('Gol') || entry.message.includes('Remate') ? (
                    <Swords className="w-4 h-4" />
                  ) : entry.message.includes('activó') ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Flag className="w-4 h-4" />
                  )}

                  {hoveredHistoryId === entry.id && (
                    <div className="pointer-events-none absolute left-11 top-1/2 -translate-y-1/2 w-64 px-3 py-2 rounded-xl bg-black/95 border border-amber-400/70 text-[11px] text-zinc-100 shadow-2xl z-50">
                      <span className="font-bold text-amber-400">T{entry.turn}: </span>
                      {entry.message}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Big Hearthstone Rival Card Reveal (when AI plays a card or Coach Power!) */}
          {rivalReveal && (
            <div className="pointer-events-none fixed left-20 top-1/2 -translate-y-1/2 z-40 anim-reveal-card">
              {rivalReveal.kind === 'player' ? (
                <div className="flex flex-col items-center gap-1">
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase shadow-lg ${topTheme.softBadge}`}>
                    Jugada Rival
                  </span>
                  <FootballCard
                    size="md"
                    name={rivalReveal.template.name}
                    position={rivalReveal.template.position}
                    aura={rivalReveal.template.aura}
                    attack={rivalReveal.template.attack}
                    defense={rivalReveal.template.defense}
                    effect={rivalReveal.template.effect}
                    effectDescription={rivalReveal.template.effectDescription}
                    rarity={rivalReveal.template.rarity}
                    photoUrl={getPlayerPhoto(
                      rivalReveal.template.id,
                      rivalReveal.template.photoId,
                      topParticipant.clubId,
                    )}
                    fallbackPhotoUrl={getPlayerFallback(
                      rivalReveal.template.id,
                      topParticipant.clubId,
                    )}
                    club={topClub}
                    showDescription
                  />
                </div>
              ) : (
                <div className={`obsidian-panel w-56 rounded-2xl p-3 border-2 shadow-2xl text-center ${topTheme.accentBorder}`}>
                  <div className={`text-[10px] font-black uppercase mb-1 ${topTheme.accentText}`}>
                    Orden del DT Rival
                  </div>
                  <img
                    src={topCoachPhoto}
                    alt={rivalReveal.coach.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover mx-auto border border-amber-400/60"
                  />
                  <div className="font-display text-base font-bold text-white mt-1.5">
                    {rivalReveal.actionLabel}
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-1 leading-snug">
                    {rivalReveal.actionDetail}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Non-blocking Hover Card Effect Preview (appears when inspecting a unit/card) */}
          {!rivalReveal && hoveredCardInfo && (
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
          aria-label="Cancha de juego"
          className="relative flex-1 min-w-0 h-full min-h-0 flex flex-col items-center justify-center gap-1 mobile-land:gap-0.5 py-1 mobile-land:py-0 max-w-4xl mx-auto"
        >
          {isTargetingMode && (
            <div className="z-30 flex flex-wrap items-center justify-center gap-2 px-3 py-1 rounded-xl bg-amber-950/95 border border-amber-400 text-amber-100 text-[11px] sm:text-xs font-semibold shadow-lg shrink-0 max-w-full">
              <span className="text-center">
                {isTargetingEnemy
                  ? 'Elegí una carta rival en cancha o el DT rival para atacar con 1 de daño.'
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
                const isTarget = validAttackTargets.includes(unit.instanceId);
                const animClass =
                  lastSummonedId === unit.instanceId
                    ? 'anim-card-slam'
                    : activeAttackerId === unit.instanceId
                      ? 'anim-attack-lunge'
                      : impactTargetId === unit.instanceId
                        ? 'anim-combat-shake'
                        : '';
                return (
                  <div key={unit.instanceId} data-attack-target={unit.instanceId}>
                    <PitchToken
                      instanceId={unit.instanceId}
                      clubId={unit.clubId ?? topParticipant.clubId}
                      name={unit.name}
                      position={unit.position}
                      attack={getEffectiveAttack(unit)}
                      defense={getRemainingDefense(unit)}
                      maxDefense={getMaxEffectiveDefense(unit)}
                      damageTaken={unit.damageTaken}
                      attackBuffed={unit.tempAttackMod > 0}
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
                      onClick={() => handleClickTopPitchUnit(unit.instanceId)}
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
                Tu Cancha · Jugá una carta para convocar
              </span>
            ) : (
              bottomParticipant.pitch.map((unit) => {
                const attackable =
                  isHumanControlledTurn && canUnitAttack(unit, match.turnNumber);
                const sleeping = unit.summonedTurn === match.turnNumber && unit.effect !== 'E2';
                const animClass =
                  lastSummonedId === unit.instanceId
                    ? 'anim-card-slam'
                    : activeAttackerId === unit.instanceId
                      ? 'anim-attack-lunge'
                      : impactTargetId === unit.instanceId
                        ? 'anim-combat-shake'
                        : '';
                return (
                  <PitchToken
                    key={unit.instanceId}
                    instanceId={unit.instanceId}
                    clubId={unit.clubId ?? bottomParticipant.clubId}
                    name={unit.name}
                    position={unit.position}
                    attack={getEffectiveAttack(unit)}
                    defense={getRemainingDefense(unit)}
                    maxDefense={getMaxEffectiveDefense(unit)}
                    damageTaken={unit.damageTaken}
                    attackBuffed={unit.tempAttackMod > 0}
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
                    isAllyTarget={isTargetingAlly}
                    justSummoned={lastSummonedId === unit.instanceId}
                    animClass={animClass}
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
                      if (attackable && !isTargetingMode && selectedAttackerId !== unit.instanceId) {
                        isDraggingAttackRef.current = true;
                        justSelectedViaPointerDownRef.current = unit.instanceId;
                        const rect = e.currentTarget.getBoundingClientRect();
                        startAttackerTargeting(unit.instanceId, rect, e.clientX, e.clientY);
                      } else if (attackable && !isTargetingMode && selectedAttackerId === unit.instanceId) {
                        isDraggingAttackRef.current = true;
                      }
                    }}
                    onClick={(e) => handleClickBottomPitchUnit(unit.instanceId, e)}
                  />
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
            const tpl = catalog.players.find((p) => p.id === selectedHc.templateId);
            if (!tpl) return null;
            const isPlayable =
              isHumanControlledTurn &&
              bottomParticipant.aura >= tpl.aura &&
              bottomParticipant.pitch.length < MAX_PITCH_SIZE;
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
                      {tpl.attack}/{tpl.defense}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300 truncate mt-0.5">
                    {EFFECT_CATALOG[tpl.effect].name}: {tpl.effectDescription}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInspectedCard(tpl)}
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
                    {isPlayable ? 'Jugar' : 'Sin Aura'}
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
          data-testid="player-hand"
          aria-label={`Tu mano: ${bottomParticipant.hand.length} cartas`}
          className={`pointer-events-auto relative flex items-end gap-1.5 desktop-tall:gap-0 px-3 sm:px-4 pt-2 mobile-land:pt-0.5 pb-0.5 mobile-land:pb-0 max-w-full overflow-x-auto desktop-tall:overflow-visible no-scrollbar snap-x ${
            bottomParticipant.hand.length >= 4
              ? 'justify-start mobile-land:justify-center desktop-tall:justify-center'
              : 'justify-center'
          }`}
        >
          {!handoffSide &&
            bottomParticipant.hand.map((handCard, idx) => {
              const tpl = catalog.players.find((p) => p.id === handCard.templateId);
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
              const isPlayable =
                isHumanControlledTurn &&
                bottomParticipant.aura >= tpl.aura &&
                bottomParticipant.pitch.length < MAX_PITCH_SIZE;
              const isMobileSelected = mobileSelectedHandIdx === idx;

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
                  style={{
                    transform: isMobileSelected
                      ? 'translateY(-8px) scale(1.04)'
                      : isDesktopViewport
                        ? `rotate(${rotDeg}deg) translateY(${dropPx}px)`
                        : undefined,
                  }}
                  className={`relative group snap-start desktop-tall:-mx-1 mobile-land:w-[68px] mobile-land:h-[94px] shrink-0 transition-all duration-150 desktop-tall:hover:-translate-y-12 desktop-tall:hover:scale-[1.24] desktop-tall:hover:rotate-0 hover:z-50 desktop-tall:focus-within:-translate-y-12 desktop-tall:focus-within:scale-[1.24] desktop-tall:focus-within:rotate-0 focus-within:z-50 ${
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
                      photoUrl={getPlayerPhoto(tpl.id, tpl.photoId, tpl.clubId)}
                      fallbackPhotoUrl={getPlayerFallback(tpl.id, tpl.clubId)}
                      club={catalog.clubs.find((c) => c.id === tpl.clubId) ?? bottomClub}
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
                      setInspectedCard(tpl);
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

      {/* Card Inspector Modal */}
      {inspectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectedCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="obsidian-panel max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-5"
          >
            <FootballCard
              size="md"
              name={inspectedCard.name}
              position={inspectedCard.position}
              aura={inspectedCard.aura}
              attack={inspectedCard.attack}
              defense={inspectedCard.defense}
              effect={inspectedCard.effect}
              effectDescription={inspectedCard.effectDescription}
              rarity={inspectedCard.rarity}
              photoUrl={getPlayerPhoto(inspectedCard.id, inspectedCard.photoId, inspectedCard.clubId)}
              fallbackPhotoUrl={getPlayerFallback(inspectedCard.id, inspectedCard.clubId)}
              club={catalog.clubs.find((c) => c.id === inspectedCard.clubId) ?? bottomClub}
              showDescription
              holo
            />
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {inspectedCard.name}
                  </h3>
                  <p className={`text-xs font-medium ${bottomTheme.accentText}`}>
                    {inspectedCard.position}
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
                  {EFFECT_CATALOG[inspectedCard.effect].name}
                </strong>
                {inspectedCard.effectDescription}
              </div>
              <p className="text-xs text-zinc-400 italic">{inspectedCard.historicalNote}</p>
            </div>
          </div>
        </div>
      )}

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
              <button
                type="button"
                onClick={onRestartMatch}
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {match.mode === 'draft' ? 'Jugar Revancha (Mismos Planteles)' : 'Reiniciar Duelo'}
              </button>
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
                {match.mode === 'historia' ? 'Volver a la Historia' : 'Volver al Menú Principal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Mid-Match Abuelo Horacio Commentary Bubble (Story Mode 4+ Gol Hits) */}
      {abueloLiveComment && !match.winner && (
        <aside
          aria-live="polite"
          data-testid="abuelo-live-comment-bubble"
          className="pointer-events-auto fixed bottom-32 inset-x-2 sm:inset-x-auto sm:bottom-24 sm:left-6 z-40 sm:max-w-sm anim-speech-pop"
        >
          <div className="bg-[#fbf5e8] text-[#1c140d] rounded-2xl border-2 border-[#23170d] shadow-[0_18px_40px_rgba(0,0,0,0.8)] p-2.5 sm:p-3 flex items-start gap-2.5 sm:gap-3">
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
            <div className="min-w-0 flex-1">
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

      {/* Post-Victory 1-of-16 Reward Picker Modal (skipped in Tutorial: reward is the Trophy!) */}
      {match.winner === 'player' &&
        !match.isTutorial &&
        !match.isLocalPvp &&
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
        !showTutorialTrophyModal && (
          <ElGraficoModal
            chronicle={finishedChronicle}
            catalog={catalog}
            photos={photos}
            canClaimReward={
              match.winner === 'player' &&
              !match.isTutorial &&
              !match.isLocalPvp &&
              match.mode !== 'draft' &&
              Boolean(onClaimMatchReward)
            }
            claimedRewardName={claimedRewardName}
            onOpenRewardPicker={() => setShowRewardPicker(true)}
            onRestartMatch={onRestartMatch}
            onExitToMenu={onExitToMenu}
          />
        )}
    </div>
  );
};
