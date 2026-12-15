import {
  CatalogData,
  Coach,
  MatchDeckCard,
  MatchHandCard,
  MatchParticipant,
  MatchState,
  MatchUnit,
  PlayerCardTemplate,
  StoryDifficulty,
} from '../types/game';
import {
  findAnyCoach,
  findAnyPlayableCard,
  isSummoningSpell,
} from '../data/kioscoCatalog';
import { EFFECT_CATALOG } from '../data/effectCatalog';

export const STARTING_GOL_POINTS = 30;
export const STARTING_AURA = 1;
export const MAX_AURA = 10;
export const MAX_PITCH_SIZE = 7;
export const MAX_HAND_SIZE = 10;
export const MAX_TURNS = 90;
export const OPENING_HAND_SIZE = 3;
export const MIN_EFFECTIVE_STAT = 0;
export const MAX_EFFECTIVE_STAT = 12;
export const COACH_ARMOR_COST = 1;
export const COACH_ATTACK_COST = 1;

export type RngFn = () => number;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function shuffleArray<T>(items: T[], rng: RngFn = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildSeasonDeck(
  players: PlayerCardTemplate[],
  seasonId: string,
  rng: RngFn = Math.random,
): MatchDeckCard[] {
  const seasonPlayers = players.filter((p) => p.seasonId === seasonId);
  const cards: MatchDeckCard[] = [];
  for (const player of seasonPlayers) {
    cards.push({ deckCardId: `${player.id}-a`, templateId: player.id });
    cards.push({ deckCardId: `${player.id}-b`, templateId: player.id });
  }
  return shuffleArray(cards, rng);
}

export type DraftLine = 'ARQ' | 'DEF' | 'VOL' | 'DEL';

export const DRAFT_LINE_LABELS: Record<DraftLine, string> = {
  ARQ: 'Arqueros',
  DEF: 'Defensores',
  VOL: 'Mediocampistas / Volantes',
  DEL: 'Delanteros y Enganches',
};

// 15 picks per player: 1 Arquero + 4 Defensores + 5 Volantes + 5 Delanteros (x2 = 30 cards)
export const DRAFT_ROUND_SEQUENCE: DraftLine[] = [
  'ARQ',
  'DEF',
  'DEF',
  'DEF',
  'DEF',
  'VOL',
  'VOL',
  'VOL',
  'VOL',
  'VOL',
  'DEL',
  'DEL',
  'DEL',
  'DEL',
  'DEL',
];

export function getPositionLine(position: string): DraftLine {
  const p = position.toLowerCase();
  if (p.includes('arquero')) return 'ARQ';
  if (
    p.includes('defensor') ||
    p.includes('lateral') ||
    p.includes('marcador') ||
    p.includes('líbero') ||
    p.includes('libero')
  ) {
    return 'DEF';
  }
  if (p.includes('volante') || p.includes('mediocampista')) {
    return 'VOL';
  }
  return 'DEL';
}

export function generateDraftChoicesForLine(
  players: PlayerCardTemplate[],
  line: DraftLine,
  alreadyPickedIds: string[],
  rng: RngFn = Math.random,
): PlayerCardTemplate[] {
  const pickedSet = new Set(alreadyPickedIds);
  const linePool = players.filter((p) => getPositionLine(p.position) === line);
  const freshLinePool = linePool.filter((p) => !pickedSet.has(p.id));

  let candidates = shuffleArray(freshLinePool, rng);
  if (candidates.length < 3) {
    const remainingLine = shuffleArray(
      linePool.filter((p) => !candidates.some((c) => c.id === p.id)),
      rng,
    );
    candidates = [...candidates, ...remainingLine];
  }
  if (candidates.length < 3) {
    const anyFresh = shuffleArray(
      players.filter((p) => !candidates.some((c) => c.id === p.id)),
      rng,
    );
    candidates = [...candidates, ...anyFresh];
  }
  return candidates.slice(0, 3);
}

export function buildDraftDeckFromPicks(
  templateIds: string[],
  rng: RngFn = Math.random,
): MatchDeckCard[] {
  const cards: MatchDeckCard[] = [];
  for (let i = 0; i < templateIds.length; i += 1) {
    const templateId = templateIds[i];
    cards.push({ deckCardId: `draft-${i}-${templateId}-a`, templateId });
    cards.push({ deckCardId: `draft-${i}-${templateId}-b`, templateId });
  }
  return shuffleArray(cards, rng);
}

export function buildDeckFrom30Ids(
  templateIds: string[],
  rng: RngFn = Math.random,
): MatchDeckCard[] {
  const cards: MatchDeckCard[] = templateIds.map((templateId, idx) => ({
    deckCardId: `custom-${idx}-${templateId}`,
    templateId,
  }));
  return shuffleArray(cards, rng);
}

export function getEffectiveAttack(unit: MatchUnit): number {
  return clamp(
    unit.baseAttack + unit.tempAttackMod + (unit.persistentAttackBuff ?? 0),
    MIN_EFFECTIVE_STAT,
    MAX_EFFECTIVE_STAT,
  );
}

export function getMaxEffectiveDefense(unit: MatchUnit): number {
  return clamp(
    unit.baseDefense + unit.tempDefenseMod + (unit.persistentDefenseBuff ?? 0),
    MIN_EFFECTIVE_STAT,
    MAX_EFFECTIVE_STAT,
  );
}

export function getRemainingDefense(unit: MatchUnit): number {
  return Math.max(0, getMaxEffectiveDefense(unit) - unit.damageTaken);
}

export function canUnitAttack(unit: MatchUnit, turnNumber: number): boolean {
  if (unit.hasAttackedThisTurn) return false;
  if (getRemainingDefense(unit) <= 0) return false;
  if (getEffectiveAttack(unit) <= 0) return false;
  if (unit.summonedTurn === turnNumber && unit.effect !== 'E2') return false;
  return true;
}

export function getValidAttackTargets(defender: MatchParticipant): string[] {
  const provokers = defender.pitch.filter(
    (u) => u.effect === 'E1' && getRemainingDefense(u) > 0,
  );
  if (provokers.length > 0) {
    return provokers.map((u) => u.instanceId);
  }
  const targets = defender.pitch
    .filter((u) => getRemainingDefense(u) > 0)
    .map((u) => u.instanceId);
  targets.push('rival_dt');
  return targets;
}

export function createInitialMatch(params: {
  catalog: CatalogData;
  playerName: string;
  playerClubId: string;
  playerSeasonId: string;
  rivalSeasonId: string;
  mode: 'amistoso' | 'torre' | 'draft' | 'historia';
  isLocalPvp?: boolean;
  aiDifficulty?: StoryDifficulty;
  stadiumClubId?: string;
  rivalName?: string;
  rivalClubId?: string;
  playerCoachId?: string;
  rivalCoachId?: string;
  customPlayerTemplateIds?: string[];
  customAiTemplateIds?: string[];
  customPlayerFullDeckIds?: string[];
  customAiFullDeckIds?: string[];
  rng?: RngFn;
}): MatchState {
  const {
    catalog,
    playerName,
    playerClubId,
    playerSeasonId,
    rivalSeasonId,
    mode,
    isLocalPvp = false,
    aiDifficulty = 'mediano',
    stadiumClubId,
    rivalName,
    rivalClubId,
    playerCoachId,
    rivalCoachId,
    customPlayerTemplateIds,
    customAiTemplateIds,
    customPlayerFullDeckIds,
    customAiFullDeckIds,
    rng = Math.random,
  } = params;

  const playerSeason = catalog.seasons.find((s) => s.id === playerSeasonId);
  const rivalSeason = catalog.seasons.find((s) => s.id === rivalSeasonId);

  const playerCoach: Coach =
    (playerCoachId && findAnyCoach(catalog, playerCoachId)) ||
    catalog.coaches.find((c) => c.id === playerSeason?.coachId) ||
    catalog.coaches[0];
  const rivalCoach: Coach =
    (rivalCoachId && findAnyCoach(catalog, rivalCoachId)) ||
    catalog.coaches.find((c) => c.id === rivalSeason?.coachId) ||
    catalog.coaches[1] ||
    catalog.coaches[0];

  const playerDeckAll =
    customPlayerFullDeckIds && customPlayerFullDeckIds.length > 0
      ? buildDeckFrom30Ids(customPlayerFullDeckIds, rng)
      : customPlayerTemplateIds && customPlayerTemplateIds.length > 0
        ? buildDraftDeckFromPicks(customPlayerTemplateIds, rng)
        : buildSeasonDeck(catalog.players, playerSeasonId, rng);
  const rivalDeckAll =
    customAiFullDeckIds && customAiFullDeckIds.length > 0
      ? buildDeckFrom30Ids(customAiFullDeckIds, rng)
      : customAiTemplateIds && customAiTemplateIds.length > 0
        ? buildDraftDeckFromPicks(customAiTemplateIds, rng)
        : buildSeasonDeck(catalog.players, rivalSeasonId, rng);

  const playerHand: MatchHandCard[] = playerDeckAll
    .splice(0, OPENING_HAND_SIZE)
    .map((d) => ({ handCardId: nextUid('hand-p'), templateId: d.templateId }));

  const rivalHand: MatchHandCard[] = rivalDeckAll
    .splice(0, OPENING_HAND_SIZE)
    .map((d) => ({ handCardId: nextUid('hand-a'), templateId: d.templateId }));

  const player: MatchParticipant = {
    name: playerName || 'Jugador 1',
    clubId: playerClubId,
    seasonId: playerSeasonId,
    coach: playerCoach,
    golPoints: STARTING_GOL_POINTS,
    maxGolPoints: STARTING_GOL_POINTS,
    armor: 0,
    aura: STARTING_AURA,
    maxAura: STARTING_AURA,
    deck: playerDeckAll,
    hand: playerHand,
    pitch: [],
    graveyardCount: 0,
    usedCoachArmorThisTurn: false,
    usedCoachAttackThisTurn: false,
  };

  const ai: MatchParticipant = {
    name: rivalName?.trim() || `DT ${rivalCoach.name}`,
    clubId: rivalClubId ?? rivalSeason?.clubId ?? playerClubId,
    seasonId: rivalSeasonId,
    coach: rivalCoach,
    golPoints: STARTING_GOL_POINTS,
    maxGolPoints: STARTING_GOL_POINTS,
    armor: 0,
    aura: STARTING_AURA,
    maxAura: STARTING_AURA,
    deck: rivalDeckAll,
    hand: rivalHand,
    pitch: [],
    graveyardCount: 0,
    usedCoachArmorThisTurn: false,
    usedCoachAttackThisTurn: false,
  };

  const resolvedStadiumClubId = stadiumClubId ?? playerClubId;
  const stadiumClub = catalog.clubs.find((c) => c.id === resolvedStadiumClubId);
  const stadiumShortTitle =
    resolvedStadiumClubId === 'carc'
      ? 'El Gigante de Arroyito'
      : resolvedStadiumClubId === 'nob'
        ? 'El Coloso del Parque'
        : stadiumClub?.stadiumName ?? 'El Coloso del Parque';

  const introLabel = isLocalPvp
    ? `Comienza el Draft 1v1 en ${stadiumShortTitle}: ${player.name} (${playerCoach.name}) vs ${ai.name} (${rivalCoach.name}).`
    : `Comienza el partido en ${stadiumShortTitle}: ${playerCoach.name} (${playerSeason?.label ?? ''}) vs ${rivalCoach.name} (${rivalSeason?.label ?? ''}).`;

  return {
    id: nextUid('match'),
    mode,
    isLocalPvp,
    aiDifficulty,
    stadiumClubId: resolvedStadiumClubId,
    towerSeasonId: mode === 'torre' ? rivalSeasonId : undefined,
    storySeasonId: mode === 'historia' ? rivalSeasonId : undefined,
    turnNumber: 1,
    maxTurns: MAX_TURNS,
    activeSide: 'player',
    phase: 'playing',
    pendingCardTarget: null,
    player,
    ai,
    combatLog: [
      {
        id: nextUid('log'),
        turn: 1,
        side: 'system',
        message: introLabel,
      },
    ],
    winner: null,
    endReason: null,
    cardsPlayedCount: 0,
    aiCardsPlayedCount: 0,
    damageDealtToRival: 0,
    damageDealtToPlayer: 0,
    playerGoalsByTemplate: {},
    lastGoalScorer: null,
  };
}

export function replaceOpeningHandCards(
  state: MatchState,
  side: 'player' | 'ai',
  replaceIndices: number[],
  rng: RngFn = Math.random,
): MatchState {
  const uniqueIndices = Array.from(
    new Set(replaceIndices.filter((i) => i >= 0 && i < state[side].hand.length)),
  ).sort((a, b) => a - b);

  if (uniqueIndices.length === 0) {
    return state;
  }

  const participant = state[side];
  let poolDeck = [...participant.deck];
  const returnedToDeck: MatchDeckCard[] = [];
  const nextHand = [...participant.hand];

  for (const idx of uniqueIndices) {
    if (poolDeck.length === 0) break;
    const oldCard = nextHand[idx];
    const [drawn, ...rest] = poolDeck;
    poolDeck = rest;
    returnedToDeck.push({
      deckCardId: nextUid('deck-mulligan'),
      templateId: oldCard.templateId,
    });
    nextHand[idx] = {
      handCardId: nextUid('hand-mulligan'),
      templateId: drawn.templateId,
    };
  }

  const reshuffledDeck = shuffleArray([...poolDeck, ...returnedToDeck], rng);

  const nextState: MatchState = {
    ...state,
    [side]: {
      ...participant,
      hand: nextHand,
      deck: reshuffledDeck,
    },
  };

  return appendLog(
    nextState,
    side,
    `${participant.name} reemplazó ${uniqueIndices.length} carta${uniqueIndices.length === 1 ? '' : 's'} en la mano inicial.`,
    { actionKind: 'system' },
  );
}

function appendLog(
  state: MatchState,
  side: 'player' | 'ai' | 'system',
  message: string,
  meta?: { actionKind?: MatchState['combatLog'][number]['actionKind']; templateId?: string },
): MatchState {
  const entry = {
    id: nextUid('log'),
    turn: state.turnNumber,
    side,
    message,
    ...(meta?.actionKind ? { actionKind: meta.actionKind } : {}),
    ...(meta?.templateId ? { templateId: meta.templateId } : {}),
  };
  return {
    ...state,
    combatLog: [entry, ...state.combatLog].slice(0, 40),
  };
}

function drawCardForParticipant(
  participant: MatchParticipant,
): {
  participant: MatchParticipant;
  drawnName?: string;
  burned?: boolean;
  emptyDeck?: boolean;
} {
  if (participant.deck.length === 0) {
    return { participant, emptyDeck: true };
  }
  const [top, ...restDeck] = participant.deck;
  if (participant.hand.length >= MAX_HAND_SIZE) {
    return {
      participant: {
        ...participant,
        deck: restDeck,
        graveyardCount: participant.graveyardCount + 1,
      },
      burned: true,
    };
  }
  return {
    participant: {
      ...participant,
      deck: restDeck,
      hand: [
        ...participant.hand,
        { handCardId: nextUid('hand'), templateId: top.templateId },
      ],
    },
    drawnName: top.templateId,
  };
}

function applyDamageToParticipant(
  participant: MatchParticipant,
  amount: number,
): MatchParticipant {
  if (amount <= 0) return participant;
  const absorbedByArmor = Math.min(participant.armor, amount);
  const remaining = amount - absorbedByArmor;
  return {
    ...participant,
    armor: participant.armor - absorbedByArmor,
    golPoints: Math.max(0, participant.golPoints - remaining),
  };
}

function checkMatchEnd(state: MatchState): MatchState {
  if (state.winner) return state;

  if (state.ai.golPoints <= 0 && state.player.golPoints <= 0) {
    return {
      ...state,
      winner: 'draw',
      phase: 'draw',
      endReason: 'Ambos equipos quedaron sin puntos de Gol al mismo tiempo.',
    };
  }
  if (state.ai.golPoints <= 0) {
    const clubVictoryLabel: Record<string, string> = {
      nob: '¡Victoria Leprosa!',
      carc: '¡Victoria Canalla!',
      carp: '¡Victoria Millonaria!',
      cabj: '¡Victoria Xeneize!',
      cai: '¡Victoria del Rojo!',
      rac: '¡Victoria Académica!',
      edlp: '¡Victoria Pincharrata!',
      vel: '¡Victoria del Fortín!',
    };
    const victoryPrefix =
      clubVictoryLabel[state.player.clubId] ?? '¡Victoria en la Cancha!';
    return {
      ...state,
      winner: 'player',
      phase: 'victory',
      endReason:
        state.isLocalPvp || state.isOnline
          ? `¡Victoria de ${state.player.name}! Derribó los 30 puntos de Gol de ${state.ai.name}.`
          : `${victoryPrefix} Derribaste los 30 puntos de Gol del rival.`,
    };
  }
  if (state.player.golPoints <= 0) {
    return {
      ...state,
      winner: 'ai',
      phase: 'defeat',
      endReason:
        state.isLocalPvp || state.isOnline
          ? `¡Victoria de ${state.ai.name}! Derribó los 30 puntos de Gol de ${state.player.name}.`
          : 'El rival alcanzó tus 30 puntos de Gol.',
    };
  }
  if (state.turnNumber > state.maxTurns) {
    const playerScore = state.player.golPoints + state.player.armor;
    const aiScore = state.ai.golPoints + state.ai.armor;
    if (playerScore > aiScore) {
      return {
        ...state,
        winner: 'player',
        phase: 'victory',
        endReason: `Límite de ${state.maxTurns} turnos alcanzado. Ganaste por ventaja de Gol (${playerScore} a ${aiScore}).`,
      };
    }
    if (aiScore > playerScore) {
      return {
        ...state,
        winner: 'ai',
        phase: 'defeat',
        endReason: `Límite de ${state.maxTurns} turnos alcanzado. El rival ganó por ventaja de Gol (${aiScore} a ${playerScore}).`,
      };
    }
    return {
      ...state,
      winner: 'draw',
      phase: 'draw',
      endReason: `Empate reglamentario tras ${state.maxTurns} turnos.`,
    };
  }
  return state;
}

export function playCardFromHand(
  state: MatchState,
  catalog: CatalogData,
  side: 'player' | 'ai',
  handIndex: number,
  targetAllyInstanceId?: string,
  rng: RngFn = Math.random,
): {
  state: MatchState;
  needsTarget?: 'E4' | 'E5' | 'SPELL_ALLY' | 'SPELL_ENEMY';
  summonedUnitId?: string;
  castSpellTemplateId?: string;
  error?: string;
} {
  if (state.winner) return { state, error: 'La partida ya finalizó.' };
  if (state.activeSide !== side) return { state, error: 'No es tu turno.' };

  const actor = side === 'player' ? state.player : state.ai;
  const rivalSide: 'player' | 'ai' = side === 'player' ? 'ai' : 'player';
  const rival = state[rivalSide];
  const handCard = actor.hand[handIndex];
  if (!handCard) return { state, error: 'Carta inexistente en mano.' };

  const template = findAnyPlayableCard(catalog, handCard.templateId);
  if (!template) return { state, error: 'Plantilla de carta no encontrada.' };

  if (actor.aura < template.aura) {
    return { state, error: `Aura insuficiente (requiere ${template.aura}).` };
  }

  // Spell resolution (instant spells go to graveyard; summoning spells enter pitch with stats)
  if (template.cardKind === 'hechizo') {
    const spell = template.spellEffect ?? {
      kind: 'gain_armor',
      value: 2,
    };
    const summonsSelf = isSummoningSpell(template);
    if (summonsSelf && actor.pitch.length >= MAX_PITCH_SIZE) {
      return { state, error: 'La cancha ya tiene el máximo de 7 futbolistas.' };
    }

    const needsAllyTarget =
      spell.requiresTarget === 'ally' || spell.kind === 'buff_ally';
    const needsEnemyTarget =
      spell.requiresTarget === 'enemy' ||
      spell.kind === 'damage_enemy_unit' ||
      spell.kind === 'silence_enemy_unit' ||
      spell.kind === 'bounce_enemy_unit' ||
      spell.kind === 'debuff_enemy_attack';

    if (needsAllyTarget && actor.pitch.length === 0) {
      return {
        state,
        error: 'Necesitás al menos un futbolista propio en cancha para lanzar este hechizo.',
      };
    }
    if (needsEnemyTarget && rival.pitch.length === 0) {
      return {
        state,
        error: 'No hay un futbolista rival en cancha para recibir este hechizo.',
      };
    }

    if ((side === 'player' || state.isLocalPvp || state.isOnline) && !targetAllyInstanceId) {
      if (needsAllyTarget) {
        return {
          state: {
            ...state,
            phase: 'targeting_spell_ally',
            pendingCardTarget: {
              handIndex,
              templateId: template.id,
              effect: 'SPELL_ALLY',
            },
          },
          needsTarget: 'SPELL_ALLY',
        };
      }
      if (needsEnemyTarget) {
        return {
          state: {
            ...state,
            phase: 'targeting_spell_enemy',
            pendingCardTarget: {
              handIndex,
              templateId: template.id,
              effect: 'SPELL_ENEMY',
            },
          },
          needsTarget: 'SPELL_ENEMY',
        };
      }
    }

    let nextActor: MatchParticipant = {
      ...actor,
      aura: actor.aura - template.aura,
      hand: actor.hand.filter((_, idx) => idx !== handIndex),
      graveyardCount: summonsSelf ? actor.graveyardCount : actor.graveyardCount + 1,
    };
    let nextRival: MatchParticipant = { ...rival };
    let extraLog = '';
    let damageToEnemyDt = 0;

    switch (spell.kind) {
      case 'heal_gol': {
        const before = nextActor.golPoints;
        nextActor.golPoints = Math.min(nextActor.maxGolPoints, before + spell.value);
        const healed = nextActor.golPoints - before;
        const bonusDraw = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let drawn = 0;
        for (let i = 0; i < bonusDraw; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = ` Recupera +${healed} Gol.${
          bonusDraw > 0 ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'} extra.` : ''
        }`;
        break;
      }
      case 'gain_armor': {
        nextActor.armor += spell.value;
        const bonusDraw = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let drawn = 0;
        for (let i = 0; i < bonusDraw; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = ` +${spell.value} Armadura al DT (${nextActor.armor} total).${
          bonusDraw > 0 ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.` : ''
        }`;
        break;
      }
      case 'buff_ally': {
        const resolvedId =
          targetAllyInstanceId ??
          nextActor.pitch[Math.floor(rng() * nextActor.pitch.length)].instanceId;
        const atkBoost = spell.value;
        const defBoost = spell.secondaryValue ?? 0;
        nextActor = {
          ...nextActor,
          pitch: nextActor.pitch.map((u) =>
            u.instanceId === resolvedId
              ? {
                  ...u,
                  persistentAttackBuff: (u.persistentAttackBuff ?? 0) + atkBoost,
                  persistentDefenseBuff: (u.persistentDefenseBuff ?? 0) + defBoost,
                }
              : u,
          ),
        };
        const targetName =
          nextActor.pitch.find((u) => u.instanceId === resolvedId)?.name ?? 'aliado';
        extraLog = ` ${targetName} recibe +${atkBoost} ATQ${
          defBoost > 0 ? ` y +${defBoost} DEF` : ''
        } fijo${defBoost > 0 ? 's' : ''}.`;
        break;
      }
      case 'buff_all_allies': {
        const atkBoost = spell.value;
        const defBoost = spell.secondaryValue ?? 0;
        const otherAlliesCount = nextActor.pitch.length;
        nextActor = {
          ...nextActor,
          pitch: nextActor.pitch.map((u) => ({
            ...u,
            persistentAttackBuff: (u.persistentAttackBuff ?? 0) + atkBoost,
            persistentDefenseBuff: (u.persistentDefenseBuff ?? 0) + defBoost,
          })),
        };
        extraLog =
          otherAlliesCount > 0
            ? ` ${otherAlliesCount} compañero${
                otherAlliesCount === 1 ? '' : 's'
              } en cancha gana${otherAlliesCount === 1 ? '' : 'n'} +${atkBoost} ATQ${
                defBoost > 0 ? ` y +${defBoost} DEF` : ''
              } fijo${defBoost > 0 ? 's' : ''}.`
            : ` Sin otros compañeros en cancha para potenciar.`;
        break;
      }
      case 'damage_enemy_unit': {
        const resolvedId =
          targetAllyInstanceId ??
          nextRival.pitch[Math.floor(rng() * nextRival.pitch.length)].instanceId;
        const victimName =
          nextRival.pitch.find((u) => u.instanceId === resolvedId)?.name ?? 'rival';
        nextRival = {
          ...nextRival,
          pitch: nextRival.pitch.map((u) =>
            u.instanceId === resolvedId
              ? { ...u, damageTaken: u.damageTaken + spell.value }
              : u,
          ),
        };
        const bonusDraw = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let drawn = 0;
        for (let i = 0; i < bonusDraw; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = ` Inflige ${spell.value} de daño a ${victimName}.${
          bonusDraw > 0 ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.` : ''
        }`;
        break;
      }
      case 'damage_all_units': {
        const dmg = Math.max(1, Math.floor(spell.value));
        nextActor = {
          ...nextActor,
          pitch: nextActor.pitch.map((u) => ({
            ...u,
            damageTaken: u.damageTaken + dmg,
          })),
        };
        nextRival = {
          ...nextRival,
          pitch: nextRival.pitch.map((u) => ({
            ...u,
            damageTaken: u.damageTaken + dmg,
          })),
        };
        const affected = nextActor.pitch.length + nextRival.pitch.length;
        extraLog =
          affected > 0
            ? ` Inflige ${dmg} de daño a los ${affected} futbolistas en cancha (propios y rivales).`
            : ` Barrida global de ${dmg} de daño (sin futbolistas en cancha).`;
        break;
      }
      case 'damage_rival_dt': {
        nextRival = applyDamageToParticipant(nextRival, spell.value);
        damageToEnemyDt = spell.value;
        extraLog = ` Impacto directo de ${spell.value} Gol sobre ${nextRival.name}.`;
        break;
      }
      case 'draw_cards': {
        const count = Math.max(1, Math.floor(spell.value));
        let drawn = 0;
        for (let i = 0; i < count; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.`;
        break;
      }
      case 'destroy_high_attack_units': {
        const threshold = Math.max(1, Math.floor(spell.value));
        let destroyed = 0;
        nextActor = {
          ...nextActor,
          pitch: nextActor.pitch.map((u) => {
            if (getEffectiveAttack(u) >= threshold) {
              destroyed += 1;
              return {
                ...u,
                damageTaken: Math.max(u.damageTaken, getMaxEffectiveDefense(u)),
              };
            }
            return u;
          }),
        };
        nextRival = {
          ...nextRival,
          pitch: nextRival.pitch.map((u) => {
            if (getEffectiveAttack(u) >= threshold) {
              destroyed += 1;
              return {
                ...u,
                damageTaken: Math.max(u.damageTaken, getMaxEffectiveDefense(u)),
              };
            }
            return u;
          }),
        };
        extraLog =
          destroyed > 0
            ? ` Destruye ${destroyed} carta${
                destroyed === 1 ? '' : 's'
              } en cancha con ${threshold}+ ATQ.`
            : ` Ninguna carta en cancha tenía ${threshold}+ ATQ.`;
        break;
      }
      case 'drain_gol': {
        const dmg = Math.max(0, Math.floor(spell.value));
        const healAmt = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        nextRival = applyDamageToParticipant(nextRival, dmg);
        damageToEnemyDt = dmg;
        const beforeGol = nextActor.golPoints;
        nextActor.golPoints = Math.min(nextActor.maxGolPoints, beforeGol + healAmt);
        const healed = nextActor.golPoints - beforeGol;
        extraLog = ` Inflige ${dmg} de daño directo a ${nextRival.name} y restaura +${healed} Gol.`;
        break;
      }
      case 'grant_aura_coin': {
        const coinCount = Math.max(1, Math.floor(spell.value));
        let added = 0;
        for (let i = 0; i < coinCount; i += 1) {
          if (nextActor.hand.length < MAX_HAND_SIZE) {
            nextActor = {
              ...nextActor,
              hand: [
                ...nextActor.hand,
                {
                  handCardId: nextUid('hand-coin'),
                  templateId: 'token-moneda-paty',
                },
              ],
            };
            added += 1;
          }
        }
        extraLog =
          added > 0
            ? ` Suma ${added} Moneda de Paty (0 Aura: +1 Aura) a la mano.`
            : ` Mano llena (${MAX_HAND_SIZE}), sin espacio para la Moneda.`;
        break;
      }
      case 'gain_temp_aura': {
        const bonusAura = Math.max(1, Math.floor(spell.value));
        nextActor = {
          ...nextActor,
          aura: nextActor.aura + bonusAura,
        };
        extraLog = ` Otorga +${bonusAura} Aura extra este turno (${nextActor.aura}/${nextActor.maxAura}).`;
        break;
      }
      case 'damage_all_enemies': {
        const dmg = Math.max(1, Math.floor(spell.value));
        nextRival = {
          ...nextRival,
          pitch: nextRival.pitch.map((u) => ({
            ...u,
            damageTaken: u.damageTaken + dmg,
          })),
        };
        const healAmt = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let healed = 0;
        if (healAmt > 0) {
          const beforeGol = nextActor.golPoints;
          nextActor.golPoints = Math.min(nextActor.maxGolPoints, beforeGol + healAmt);
          healed = nextActor.golPoints - beforeGol;
        }
        extraLog = ` Inflige ${dmg} de daño a los ${nextRival.pitch.length} futbolistas rivales.${
          healAmt > 0 ? ` Restaura +${healed} Gol.` : ''
        }`;
        break;
      }
      case 'destroy_high_attack_enemy': {
        const threshold = Math.max(1, Math.floor(spell.value));
        const targets = nextRival.pitch.filter((u) => getEffectiveAttack(u) >= threshold);
        if (targets.length > 0) {
          const strongest = [...targets].sort(
            (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
          )[0];
          nextRival = {
            ...nextRival,
            pitch: nextRival.pitch.map((u) =>
              u.instanceId === strongest.instanceId
                ? {
                    ...u,
                    damageTaken: Math.max(u.damageTaken, getMaxEffectiveDefense(u)),
                  }
                : u,
            ),
          };
          extraLog = ` Expulsa a ${strongest.name} (${getEffectiveAttack(strongest)} ATQ).`;
        } else {
          extraLog = ` Sin rivales con ${threshold}+ ATQ en cancha.`;
        }
        break;
      }
      case 'silence_enemy_unit': {
        const resolvedId =
          targetAllyInstanceId ??
          nextRival.pitch[Math.floor(rng() * nextRival.pitch.length)]?.instanceId;
        const targetName =
          nextRival.pitch.find((u) => u.instanceId === resolvedId)?.name ?? 'rival';
        if (resolvedId) {
          nextRival = {
            ...nextRival,
            pitch: nextRival.pitch.map((u) =>
              u.instanceId === resolvedId
                ? {
                    ...u,
                    effect: 'E0',
                    effectDescription: EFFECT_CATALOG.E0.description,
                  }
                : u,
            ),
          };
        }
        const bonusDraw = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let drawn = 0;
        for (let i = 0; i < bonusDraw; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = resolvedId
          ? ` Anula la habilidad especial de ${targetName}.${
              bonusDraw > 0 ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.` : ''
            }`
          : bonusDraw > 0
            ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.`
            : ' Sin rival para silenciar.';
        break;
      }
      case 'bounce_enemy_unit': {
        const resolvedId =
          targetAllyInstanceId ??
          nextRival.pitch[Math.floor(rng() * nextRival.pitch.length)]?.instanceId;
        const bounced = resolvedId
          ? nextRival.pitch.find((u) => u.instanceId === resolvedId)
          : undefined;
        if (bounced) {
          const canReturnToHand = nextRival.hand.length < MAX_HAND_SIZE;
          const nextHand = canReturnToHand
            ? [
                ...nextRival.hand,
                {
                  handCardId: nextUid('hand-bounce'),
                  templateId: bounced.templateId,
                },
              ]
            : nextRival.hand;
          nextRival = {
            ...nextRival,
            pitch: nextRival.pitch.filter((u) => u.instanceId !== resolvedId),
            hand: nextHand,
          };
          extraLog = canReturnToHand
            ? ` Devuelve a ${bounced.name} a la mano rival.`
            : ` Saca a ${bounced.name} de la cancha (mano llena).`;
        }
        break;
      }
      case 'debuff_enemy_attack': {
        const resolvedId =
          targetAllyInstanceId ??
          nextRival.pitch[Math.floor(rng() * nextRival.pitch.length)]?.instanceId;
        const debuffAmt = Math.max(1, Math.floor(spell.value));
        const targetName =
          nextRival.pitch.find((u) => u.instanceId === resolvedId)?.name ?? 'rival';
        if (resolvedId) {
          nextRival = {
            ...nextRival,
            pitch: nextRival.pitch.map((u) =>
              u.instanceId === resolvedId
                ? {
                    ...u,
                    persistentAttackBuff: (u.persistentAttackBuff ?? 0) - debuffAmt,
                  }
                : u,
            ),
          };
        }
        const bonusDraw = Math.max(0, Math.floor(spell.secondaryValue ?? 0));
        let drawn = 0;
        for (let i = 0; i < bonusDraw; i += 1) {
          const drawRes = drawCardForParticipant(nextActor);
          nextActor = drawRes.participant;
          if (!drawRes.emptyDeck && !drawRes.burned) drawn += 1;
        }
        extraLog = resolvedId
          ? ` Reduce -${debuffAmt} ATQ fijo a ${targetName}.${
              bonusDraw > 0 ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.` : ''
            }`
          : bonusDraw > 0
            ? ` Roba ${drawn} carta${drawn === 1 ? '' : 's'}.`
            : ' Sin rival en cancha.';
        break;
      }
      case 'summon_juvenil': {
        const jAtk = Math.max(1, Math.floor(spell.value));
        const jDef = Math.max(1, Math.floor(spell.secondaryValue ?? spell.value));
        const maxRoom = summonsSelf ? MAX_PITCH_SIZE - 1 : MAX_PITCH_SIZE;
        if (nextActor.pitch.length < maxRoom) {
          const juvenilUnit: MatchUnit = {
            instanceId: nextUid('unit-juv'),
            templateId: template.id,
            clubId: 'hechizos',
            name: 'Juvenil del Semillero',
            position: 'Cantera',
            baseAura: 2,
            baseAttack: jAtk,
            baseDefense: jDef,
            tempAttackMod: 0,
            tempDefenseMod: 0,
            persistentAttackBuff: 0,
            persistentDefenseBuff: 0,
            damageTaken: 0,
            effect: 'E0',
            effectDescription: EFFECT_CATALOG.E0.description,
            rarity: 'comun',
            summonedTurn: state.turnNumber,
            hasAttackedThisTurn: false,
          };
          nextActor = {
            ...nextActor,
            pitch: [...nextActor.pitch, juvenilUnit],
          };
          extraLog = ` Convoca un Juvenil del Semillero (${jAtk}/${jDef}).`;
        } else {
          extraLog = ` Cancha completa para sumar al Juvenil.`;
        }
        break;
      }
    }

    let summonedUnitId: string | undefined;
    if (summonsSelf) {
      const summonedSpellUnit: MatchUnit = {
        instanceId: nextUid('unit'),
        templateId: template.id,
        clubId: template.clubId === 'hechizos' ? 'hechizos' : actor.clubId,
        name: template.name,
        position: template.position,
        baseAura: template.aura,
        baseAttack: template.attack,
        baseDefense: template.defense,
        tempAttackMod: 0,
        tempDefenseMod: 0,
        persistentAttackBuff: 0,
        persistentDefenseBuff: 0,
        damageTaken: 0,
        effect: template.effect,
        effectDescription: template.effectDescription,
        rarity: template.rarity,
        photoId: template.photoId,
        summonedTurn: state.turnNumber,
        hasAttackedThisTurn: false,
      };
      nextActor = {
        ...nextActor,
        pitch: [...nextActor.pitch, summonedSpellUnit],
      };
      summonedUnitId = summonedSpellUnit.instanceId;
      extraLog += ` Queda en cancha (${template.attack}/${template.defense}).`;
    }

    let nextState: MatchState = {
      ...state,
      phase: side === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : state.phase,
      pendingCardTarget: null,
      [side]: nextActor,
      [rivalSide]: nextRival,
      cardsPlayedCount:
        side === 'player' ? state.cardsPlayedCount + 1 : state.cardsPlayedCount,
      aiCardsPlayedCount:
        side === 'ai'
          ? (state.aiCardsPlayedCount ?? 0) + 1
          : state.aiCardsPlayedCount ?? 0,
      damageDealtToRival:
        side === 'player'
          ? state.damageDealtToRival + damageToEnemyDt
          : state.damageDealtToRival,
      damageDealtToPlayer:
        side === 'ai'
          ? (state.damageDealtToPlayer ?? 0) + damageToEnemyDt
          : state.damageDealtToPlayer ?? 0,
    };

    nextState = appendLog(
      nextState,
      side,
      `${actor.name} jugó el hechizo "${template.name}" (Aura ${template.aura}).${extraLog}`,
      { actionKind: 'spell', templateId: template.id },
    );
    nextState = cleanupDeadUnitsAndResolveEstertor(nextState, rng);
    return {
      state: checkMatchEnd(nextState),
      summonedUnitId,
      castSpellTemplateId: template.id,
    };
  }

  if (actor.pitch.length >= MAX_PITCH_SIZE) {
    return { state, error: 'La cancha ya tiene el máximo de 7 futbolistas.' };
  }

  // Interactive targeting for E4 / E5 when active human player already has allies on pitch
  if (
    (side === 'player' || state.isLocalPvp || state.isOnline) &&
    (template.effect === 'E4' || template.effect === 'E5') &&
    actor.pitch.length > 0 &&
    !targetAllyInstanceId
  ) {
    return {
      state: {
        ...state,
        phase: template.effect === 'E4' ? 'targeting_ally_atk' : 'targeting_ally_def',
        pendingCardTarget: {
          handIndex,
          templateId: template.id,
          effect: template.effect,
        },
      },
      needsTarget: template.effect,
    };
  }

  const summonedUnit: MatchUnit = {
    instanceId: nextUid('unit'),
    templateId: template.id,
    clubId: actor.clubId,
    name: template.name,
    position: template.position,
    baseAura: template.aura,
    baseAttack: template.attack,
    baseDefense: template.defense,
    tempAttackMod: 0,
    tempDefenseMod: 0,
    persistentAttackBuff: 0,
    persistentDefenseBuff: 0,
    damageTaken: 0,
    effect: template.effect,
    effectDescription: template.effectDescription,
    rarity: template.rarity,
    photoId: template.photoId,
    summonedTurn: state.turnNumber,
    hasAttackedThisTurn: false,
  };

  const nextHand = actor.hand.filter((_, idx) => idx !== handIndex);
  let nextPitch = [...actor.pitch];
  let nextArmor = actor.armor;
  let extraLog = '';

  // Apply Grito effects
  if (template.effect === 'E4' && nextPitch.length > 0) {
    const resolvedTargetId =
      targetAllyInstanceId ??
      nextPitch[Math.floor(rng() * nextPitch.length)].instanceId;
    nextPitch = nextPitch.map((u) =>
      u.instanceId === resolvedTargetId
        ? { ...u, tempAttackMod: u.tempAttackMod + 1 }
        : u,
    );
    const buffedName =
      nextPitch.find((u) => u.instanceId === resolvedTargetId)?.name ?? 'un aliado';
    extraLog = ` Grito: +1 Ataque a ${buffedName}.`;
  } else if (template.effect === 'E5' && nextPitch.length > 0) {
    const resolvedTargetId =
      targetAllyInstanceId ??
      nextPitch[Math.floor(rng() * nextPitch.length)].instanceId;
    nextPitch = nextPitch.map((u) =>
      u.instanceId === resolvedTargetId
        ? { ...u, tempDefenseMod: u.tempDefenseMod + 1 }
        : u,
    );
    const buffedName =
      nextPitch.find((u) => u.instanceId === resolvedTargetId)?.name ?? 'un aliado';
    extraLog = ` Grito: +1 Defensa a ${buffedName}.`;
  } else if (template.effect === 'E7') {
    nextArmor += 2;
    extraLog = ' Grito: +2 Armadura al DT.';
  }

  nextPitch.push(summonedUnit);

  let updatedActor: MatchParticipant = {
    ...actor,
    aura: actor.aura - template.aura,
    armor: nextArmor,
    hand: nextHand,
    pitch: nextPitch,
  };

  if (template.effect === 'E3') {
    const drawRes = drawCardForParticipant(updatedActor);
    updatedActor = drawRes.participant;
    extraLog = drawRes.emptyDeck
      ? ' Grito: sin cartas en el mazo para robar.'
      : drawRes.burned
        ? ' Grito: mano llena (10), carta descartada.'
        : ' Grito: robó una carta adicional.';
  }

  let nextState: MatchState = {
    ...state,
    phase: side === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : state.phase,
    pendingCardTarget: null,
    [side]: updatedActor,
    cardsPlayedCount:
      side === 'player' ? state.cardsPlayedCount + 1 : state.cardsPlayedCount,
    aiCardsPlayedCount:
      side === 'ai'
        ? (state.aiCardsPlayedCount ?? 0) + 1
        : state.aiCardsPlayedCount ?? 0,
  };

  nextState = appendLog(
    nextState,
    side,
    `${actor.name} convocó a ${template.name} (${template.attack}/${template.defense}, Aura ${template.aura}).${extraLog}`,
    { actionKind: 'summon', templateId: template.id },
  );

  return { state: nextState, summonedUnitId: summonedUnit.instanceId };
}

export function cancelPendingTarget(state: MatchState): MatchState {
  return {
    ...state,
    phase: 'playing',
    pendingCardTarget: null,
  };
}

function cleanupDeadUnitsAndResolveEstertor(
  state: MatchState,
  rng: RngFn = Math.random,
): MatchState {
  let nextState = { ...state };

  const processSideDeaths = (deadSide: 'player' | 'ai') => {
    const otherSide: 'player' | 'ai' = deadSide === 'player' ? 'ai' : 'player';
    const currentDeadSideActor = nextState[deadSide];
    const survivors: MatchUnit[] = [];
    const died: MatchUnit[] = [];

    for (const unit of currentDeadSideActor.pitch) {
      if (getRemainingDefense(unit) <= 0) {
        died.push(unit);
      } else {
        survivors.push(unit);
      }
    }

    if (died.length === 0) return;

    nextState = {
      ...nextState,
      [deadSide]: {
        ...currentDeadSideActor,
        pitch: survivors,
        graveyardCount: currentDeadSideActor.graveyardCount + died.length,
      },
    };

    for (const unit of died) {
      nextState = appendLog(
        nextState,
        deadSide,
        `${unit.name} salió lesionado/expulsado de la cancha.`,
        { actionKind: 'duel', templateId: unit.templateId },
      );

      if (unit.effect === 'E6') {
        const enemyActor = nextState[otherSide];
        if (enemyActor.pitch.length > 0) {
          const idx = Math.floor(rng() * enemyActor.pitch.length);
          const victim = enemyActor.pitch[idx];
          const updatedEnemyPitch = enemyActor.pitch.map((u, i) =>
            i === idx ? { ...u, damageTaken: u.damageTaken + 1 } : u,
          );
          nextState = {
            ...nextState,
            [otherSide]: {
              ...enemyActor,
              pitch: updatedEnemyPitch,
            },
          };
          nextState = appendLog(
            nextState,
            deadSide,
            `Estertor de ${unit.name}: inflige 1 daño a ${victim.name}.`,
            { actionKind: 'duel', templateId: unit.templateId },
          );
        } else {
          nextState = {
            ...nextState,
            [otherSide]: applyDamageToParticipant(enemyActor, 1),
          };
          nextState = appendLog(
            nextState,
            deadSide,
            `Estertor de ${unit.name}: inflige 1 daño directo al DT rival.`,
            { actionKind: 'gol', templateId: unit.templateId },
          );
        }
      }
    }
  };

  for (let pass = 0; pass < 3; pass += 1) {
    const prevDeadCount =
      nextState.player.graveyardCount + nextState.ai.graveyardCount;
    processSideDeaths('player');
    processSideDeaths('ai');
    const afterDeadCount =
      nextState.player.graveyardCount + nextState.ai.graveyardCount;
    if (prevDeadCount === afterDeadCount) break;
  }

  return nextState;
}

export function resolveAttack(
  state: MatchState,
  attackerSide: 'player' | 'ai',
  attackerInstanceId: string,
  targetId: string,
  rng: RngFn = Math.random,
): { state: MatchState; damageDealt?: number; error?: string } {
  if (state.winner) return { state, error: 'La partida ya finalizó.' };
  if (state.activeSide !== attackerSide) return { state, error: 'No es tu turno.' };

  const defenderSide: 'player' | 'ai' = attackerSide === 'player' ? 'ai' : 'player';
  const attackerActor = state[attackerSide];
  const defenderActor = state[defenderSide];

  const attacker = attackerActor.pitch.find((u) => u.instanceId === attackerInstanceId);
  if (!attacker) return { state, error: 'Atacante no encontrado en cancha.' };
  if (!canUnitAttack(attacker, state.turnNumber)) {
    return { state, error: 'Este futbolista no puede atacar este turno.' };
  }

  const validTargets = getValidAttackTargets(defenderActor);
  if (!validTargets.includes(targetId)) {
    return {
      state,
      error: 'Debés priorizar a los futbolistas con Provocar en la cancha rival.',
    };
  }

  const atkPower = getEffectiveAttack(attacker);

  let nextState: MatchState = {
    ...state,
    [attackerSide]: {
      ...attackerActor,
      pitch: attackerActor.pitch.map((u) =>
        u.instanceId === attackerInstanceId ? { ...u, hasAttackedThisTurn: true } : u,
      ),
    },
  };

  if (targetId === 'rival_dt') {
    const updatedDefender = applyDamageToParticipant(defenderActor, atkPower);
    const prevScorers = nextState.playerGoalsByTemplate ?? {};
    const prevEntry = prevScorers[attacker.templateId];
    const updatedScorers =
      attackerSide === 'player' || nextState.isLocalPvp || nextState.isOnline
        ? {
            ...prevScorers,
            [attacker.templateId]: {
              templateId: attacker.templateId,
              name: attacker.name,
              clubId: attackerActor.clubId,
              goals: (prevEntry?.goals ?? 0) + atkPower,
            },
          }
        : prevScorers;

    nextState = {
      ...nextState,
      [defenderSide]: updatedDefender,
      damageDealtToRival:
        attackerSide === 'player'
          ? nextState.damageDealtToRival + atkPower
          : nextState.damageDealtToRival,
      damageDealtToPlayer:
        attackerSide === 'ai'
          ? (nextState.damageDealtToPlayer ?? 0) + atkPower
          : nextState.damageDealtToPlayer ?? 0,
      playerGoalsByTemplate: updatedScorers,
      lastGoalScorer: {
        templateId: attacker.templateId,
        name: attacker.name,
        side: attackerSide,
        goals: atkPower,
      },
    };
    nextState = appendLog(
      nextState,
      attackerSide,
      `¡Remate directo! ${attacker.name} convierte ${atkPower} de daño sobre ${defenderActor.name}.`,
      { actionKind: 'gol', templateId: attacker.templateId },
    );
    return { state: checkMatchEnd(nextState), damageDealt: atkPower };
  }

  const defenderUnit = defenderActor.pitch.find((u) => u.instanceId === targetId);
  if (!defenderUnit) return { state, error: 'Objetivo rival no encontrado.' };

  const defCounterAttack = getEffectiveAttack(defenderUnit);

  nextState = {
    ...nextState,
    [attackerSide]: {
      ...nextState[attackerSide],
      pitch: nextState[attackerSide].pitch.map((u) =>
        u.instanceId === attackerInstanceId
          ? { ...u, damageTaken: u.damageTaken + defCounterAttack }
          : u,
      ),
    },
    [defenderSide]: {
      ...nextState[defenderSide],
      pitch: nextState[defenderSide].pitch.map((u) =>
        u.instanceId === targetId
          ? { ...u, damageTaken: u.damageTaken + atkPower }
          : u,
      ),
    },
  };

  nextState = appendLog(
    nextState,
    attackerSide,
    `Duelo en cancha: ${attacker.name} (${atkPower} ATQ) choca con ${defenderUnit.name} (${defCounterAttack} ATQ).`,
    { actionKind: 'duel', templateId: attacker.templateId },
  );

  nextState = cleanupDeadUnitsAndResolveEstertor(nextState, rng);
  return { state: checkMatchEnd(nextState), damageDealt: atkPower };
}

export function activateCoachArmor(
  state: MatchState,
  side: 'player' | 'ai',
): {
  state: MatchState;
  error?: string;
} {
  if (state.winner) return { state, error: 'La partida ya finalizó.' };
  if (state.activeSide !== side) return { state, error: 'No es tu turno.' };

  const actor = state[side];
  if (actor.usedCoachArmorThisTurn) {
    return {
      state,
      error: 'Ya usaste +1 Armadura del Director Técnico este turno.',
    };
  }
  if (actor.aura < COACH_ARMOR_COST) {
    return { state, error: `Requiere ${COACH_ARMOR_COST} de Aura.` };
  }

  const nextActor: MatchParticipant = {
    ...actor,
    aura: actor.aura - COACH_ARMOR_COST,
    armor: actor.armor + 1,
    usedCoachArmorThisTurn: true,
  };

  let nextState: MatchState = {
    ...state,
    phase: side === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : state.phase,
    pendingCardTarget: null,
    [side]: nextActor,
  };

  nextState = appendLog(
    nextState,
    side,
    `${actor.coach.name} ordenó +1 Armadura al DT (${nextActor.armor} total).`,
    { actionKind: 'coach' },
  );

  return { state: nextState };
}

export function activateCoachAttack(
  state: MatchState,
  side: 'player' | 'ai',
  targetId?: string,
  rng: RngFn = Math.random,
): {
  state: MatchState;
  needsTarget?: boolean;
  damageDealt?: number;
  targetId?: string;
  error?: string;
} {
  if (state.winner) return { state, error: 'La partida ya finalizó.' };
  if (state.activeSide !== side) return { state, error: 'No es tu turno.' };

  const actor = state[side];
  const rivalSide: 'player' | 'ai' = side === 'player' ? 'ai' : 'player';
  const rival = state[rivalSide];

  if (actor.usedCoachAttackThisTurn) {
    return {
      state,
      error: 'Ya usaste el ataque del Director Técnico este turno.',
    };
  }
  if (actor.aura < COACH_ATTACK_COST) {
    return { state, error: `Requiere ${COACH_ATTACK_COST} de Aura.` };
  }

  const validTargets = getValidAttackTargets(rival);

  if ((side === 'player' || state.isLocalPvp || state.isOnline) && !targetId) {
    return {
      state: {
        ...state,
        phase: 'targeting_coach_attack',
        pendingCardTarget: null,
      },
      needsTarget: true,
    };
  }

  const resolvedTarget = targetId ?? validTargets[0];
  if (!validTargets.includes(resolvedTarget)) {
    return {
      state,
      error: 'Debés priorizar a los futbolistas con Provocar en la cancha rival.',
    };
  }

  const nextActor: MatchParticipant = {
    ...actor,
    aura: actor.aura - COACH_ATTACK_COST,
    usedCoachAttackThisTurn: true,
  };

  if (resolvedTarget === 'rival_dt') {
    const updatedRival = applyDamageToParticipant(rival, 1);
    let nextState: MatchState = {
      ...state,
      phase: side === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : state.phase,
      pendingCardTarget: null,
      [side]: nextActor,
      [rivalSide]: updatedRival,
      damageDealtToRival:
        side === 'player' ? state.damageDealtToRival + 1 : state.damageDealtToRival,
      damageDealtToPlayer:
        side === 'ai'
          ? (state.damageDealtToPlayer ?? 0) + 1
          : state.damageDealtToPlayer ?? 0,
      lastGoalScorer: {
        templateId: '',
        name: `DT ${actor.coach.name}`,
        side,
        goals: 1,
      },
    };
    nextState = appendLog(
      nextState,
      side,
      `¡Remate del DT! ${actor.coach.name} convierte 1 de daño sobre ${rival.name}.`,
      { actionKind: 'gol' },
    );
    return {
      state: checkMatchEnd(nextState),
      damageDealt: 1,
      targetId: 'rival_dt',
    };
  }

  const targetUnit = rival.pitch.find((u) => u.instanceId === resolvedTarget);
  if (!targetUnit) {
    return { state, error: 'Objetivo rival no encontrado.' };
  }

  const updatedRival: MatchParticipant = {
    ...rival,
    pitch: rival.pitch.map((u) =>
      u.instanceId === resolvedTarget ? { ...u, damageTaken: u.damageTaken + 1 } : u,
    ),
  };

  let nextState: MatchState = {
    ...state,
    phase: side === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : state.phase,
    pendingCardTarget: null,
    [side]: nextActor,
    [rivalSide]: updatedRival,
  };

  nextState = appendLog(
    nextState,
    side,
    `Ataque del DT: ${actor.coach.name} inflige 1 daño a ${targetUnit.name}.`,
    { actionKind: 'coach' },
  );
  nextState = cleanupDeadUnitsAndResolveEstertor(nextState, rng);
  return {
    state: checkMatchEnd(nextState),
    damageDealt: 1,
    targetId: resolvedTarget,
  };
}

export function endTurn(state: MatchState): MatchState {
  if (state.winner) return state;

  const endingSide = state.activeSide;
  const nextSide: 'player' | 'ai' = endingSide === 'player' ? 'ai' : 'player';
  const nextTurnNumber = nextSide === 'player' ? state.turnNumber + 1 : state.turnNumber;

  const cleanedEndingActor: MatchParticipant = {
    ...state[endingSide],
    pitch: state[endingSide].pitch.map((u) => ({
      ...u,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      hasAttackedThisTurn: false,
    })),
  };

  if (nextTurnNumber > state.maxTurns) {
    return checkMatchEnd({
      ...state,
      turnNumber: nextTurnNumber,
      [endingSide]: cleanedEndingActor,
    });
  }

  const nextActorBase = state[nextSide];
  const nextMaxAura = Math.min(
    MAX_AURA,
    nextActorBase.maxAura + (state.turnNumber === 1 && nextSide === 'ai' ? 0 : 1),
  );
  const refreshedActor: MatchParticipant = {
    ...nextActorBase,
    maxAura: nextMaxAura,
    aura: nextMaxAura,
    usedCoachArmorThisTurn: false,
    usedCoachAttackThisTurn: false,
    pitch: nextActorBase.pitch.map((u) => ({
      ...u,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      hasAttackedThisTurn: false,
    })),
  };

  const drawRes = drawCardForParticipant(refreshedActor);

  let nextState: MatchState = {
    ...state,
    turnNumber: nextTurnNumber,
    activeSide: nextSide,
    phase: nextSide === 'player' || state.isLocalPvp || state.isOnline ? 'playing' : 'ai_thinking',
    pendingCardTarget: null,
    [endingSide]: cleanedEndingActor,
    [nextSide]: drawRes.participant,
  };

  nextState = appendLog(
    nextState,
    nextSide,
    `Turno ${nextTurnNumber}/${state.maxTurns} — Turno de ${drawRes.participant.name} (${nextMaxAura} Aura).`,
    { actionKind: 'system' },
  );

  return checkMatchEnd(nextState);
}

export type AiStepAction =
  | {
      type: 'summon';
      handIndex: number;
      templateId: string;
      allyInstanceId?: string;
      description: string;
    }
  | {
      type: 'coach_attack';
      targetId: string;
      description: string;
    }
  | {
      type: 'coach_armor';
      description: string;
    }
  | {
      type: 'attack';
      attackerInstanceId: string;
      targetId: string;
      description: string;
    }
  | {
      type: 'end_turn';
      description: string;
    };

export function computeNextAiAction(
  state: MatchState,
  catalog: CatalogData,
  explicitDifficulty?: StoryDifficulty,
): AiStepAction {
  if (state.winner || state.activeSide !== 'ai') {
    return { type: 'end_turn', description: 'Turno finalizado.' };
  }

  // Scripted Turn 1 response in Guided Tutorial: plays E1 Provocar wall + DT armor so Turn 2 teaches Muro
  if (state.isTutorial && state.turnNumber === 1) {
    if (state.ai.pitch.length === 0) {
      const wallIdx = state.ai.hand.findIndex((card) => {
        const tpl = catalog.players.find((p) => p.id === card.templateId);
        return tpl && tpl.effect === 'E1' && tpl.aura <= state.ai.aura;
      });
      if (wallIdx >= 0) {
        const tpl = catalog.players.find(
          (p) => p.id === state.ai.hand[wallIdx].templateId,
        )!;
        return {
          type: 'summon',
          handIndex: wallIdx,
          templateId: tpl.id,
          description: `Rival convoca un Muro con Provocar: ${tpl.name} (${tpl.attack}/${tpl.defense})`,
        };
      }
    }
    if (!state.ai.usedCoachArmorThisTurn && state.ai.aura >= COACH_ARMOR_COST) {
      return {
        type: 'coach_armor',
        description: `${state.ai.coach.name} suma +1 Armadura`,
      };
    }
    return {
      type: 'end_turn',
      description: 'El rival termina su turno para enseñarte cómo romper un Muro.',
    };
  }

  const difficulty: StoryDifficulty =
    explicitDifficulty ?? state.aiDifficulty ?? 'mediano';

  const validTargets = getValidAttackTargets(state.player);
  const readyAttackers = state.ai.pitch.filter((u) =>
    canUnitAttack(u, state.turnNumber),
  );
  const readyBoardDamage = readyAttackers.reduce(
    (acc, u) => acc + getEffectiveAttack(u),
    0,
  );
  const canCoachPing =
    !state.ai.usedCoachAttackThisTurn && state.ai.aura >= COACH_ATTACK_COST;
  const playerEffectiveHp = state.player.golPoints + state.player.armor;
  const hasDirectGoalLethal =
    difficulty === 'dificil' &&
    validTargets.includes('rival_dt') &&
    readyBoardDamage + (canCoachPing ? 1 : 0) >= playerEffectiveHp;

  // Hard mode lethal check: grab immediate E4 +1 ATK buff or strike straight at goal
  if (hasDirectGoalLethal) {
    if (state.ai.pitch.length < MAX_PITCH_SIZE && readyAttackers.length > 0) {
      const e4Card = state.ai.hand
        .map((card, index) => ({
          index,
          template: catalog.players.find((p) => p.id === card.templateId),
        }))
        .find(
          (item) =>
            item.template &&
            item.template.effect === 'E4' &&
            item.template.aura <= state.ai.aura,
        );
      if (e4Card?.template) {
        return {
          type: 'summon',
          handIndex: e4Card.index,
          templateId: e4Card.template.id,
          allyInstanceId: readyAttackers[0].instanceId,
          description: `Rival convoca a ${e4Card.template.name} para potenciar el remate final`,
        };
      }
    }

    if (readyAttackers.length > 0) {
      const strongest = [...readyAttackers].sort(
        (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
      )[0];
      const dmg = getEffectiveAttack(strongest);
      return {
        type: 'attack',
        attackerInstanceId: strongest.instanceId,
        targetId: 'rival_dt',
        description: `${strongest.name} remata directo al arco (-${dmg} Gol)`,
      };
    }

    if (canCoachPing) {
      return {
        type: 'coach_attack',
        targetId: 'rival_dt',
        description: `${state.ai.coach.name} define directo a tu arco (-1 Gol)`,
      };
    }
  }

  // 1. Summon playable footballer from hand
  if (state.ai.pitch.length < MAX_PITCH_SIZE) {
    const playable = state.ai.hand
      .map((card, index) => ({
        index,
        template: findAnyPlayableCard(catalog, card.templateId),
      }))
      .filter((item) => {
        if (!item.template || item.template.aura > state.ai.aura) return false;
        if (item.template.cardKind !== 'hechizo') return true;
        if (!isSummoningSpell(item.template)) return false;
        const se = item.template.spellEffect;
        const needsAlly = se?.requiresTarget === 'ally' || se?.kind === 'buff_ally';
        const needsEnemy =
          se?.requiresTarget === 'enemy' ||
          se?.kind === 'damage_enemy_unit' ||
          se?.kind === 'silence_enemy_unit' ||
          se?.kind === 'bounce_enemy_unit' ||
          se?.kind === 'debuff_enemy_attack';
        if (needsAlly && state.ai.pitch.length === 0) return false;
        if (needsEnemy && state.player.pitch.length === 0) return false;
        return true;
      });

    if (playable.length > 0) {
      let chosen = playable[0];

      if (difficulty === 'facil') {
        // Easy AI summons lower-cost units first and leaves heavy threats waiting
        playable.sort((a, b) => (a.template?.aura ?? 0) - (b.template?.aura ?? 0));
        chosen = playable[0];
      } else if (difficulty === 'dificil') {
        // Hard AI evaluates board state, E2 Carga tempo, E1 Provocar defense, E4/E5 buffs
        const enemyThreatSum = state.player.pitch.reduce(
          (acc, u) => acc + getEffectiveAttack(u),
          0,
        );
        const underPressure =
          state.ai.golPoints <= 12 || enemyThreatSum >= state.ai.golPoints * 0.5;

        playable.sort((a, b) => {
          const ta = a.template!;
          const tb = b.template!;
          const scoreCard = (t: PlayerCardTemplate) => {
            let score = t.aura * 3 + t.attack * 2 + t.defense * 1.4;
            if (t.effect === 'E2') score += 4.5; // Immediate board tempo
            if (t.effect === 'E1' && underPressure) score += 5.5;
            if (t.effect === 'E3' && state.player.golPoints <= 10) score += 4;
            if (t.effect === 'E6' && state.ai.hand.length <= 2) score += 3.5;
            if (t.effect === 'E4' && readyAttackers.length > 0) score += 4;
            if (t.effect === 'E5' && state.ai.pitch.some((u) => u.effect === 'E1')) {
              score += 3;
            }
            return score;
          };
          return scoreCard(tb) - scoreCard(ta);
        });
        chosen = playable[0];
      } else {
        playable.sort((a, b) => (b.template?.aura ?? 0) - (a.template?.aura ?? 0));
        chosen = playable[0];
      }

      if (chosen.template) {
        const tpl = chosen.template;
        let allyId = state.ai.pitch[0]?.instanceId;
        if (difficulty === 'dificil' && state.ai.pitch.length > 0) {
          if (tpl.effect === 'E4') {
            const bestAtkTarget =
              [...readyAttackers].sort(
                (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
              )[0] ??
              [...state.ai.pitch].sort(
                (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
              )[0];
            allyId = bestAtkTarget?.instanceId;
          } else if (tpl.effect === 'E5') {
            const bestDefTarget =
              state.ai.pitch
                .filter((u) => u.effect === 'E1')
                .sort((a, b) => getRemainingDefense(b) - getRemainingDefense(a))[0] ??
              [...state.ai.pitch].sort(
                (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
              )[0];
            allyId = bestDefTarget?.instanceId;
          }
        }
        return {
          type: 'summon',
          handIndex: chosen.index,
          templateId: tpl.id,
          allyInstanceId: allyId,
          description: `Rival convoca a ${tpl.name} (${tpl.attack}/${tpl.defense})`,
        };
      }
    }
  }

  // 2. Try DT Attack (1 Aura, once per turn)
  if (canCoachPing) {
    const killableUnit = state.player.pitch
      .filter(
        (u) => validTargets.includes(u.instanceId) && getRemainingDefense(u) === 1,
      )
      .sort((a, b) => getEffectiveAttack(b) - getEffectiveAttack(a))[0];

    const shouldSkipForEasy =
      difficulty === 'facil' && !killableUnit && state.ai.aura < 2;

    if (!shouldSkipForEasy) {
      let chosenTarget = validTargets.includes('rival_dt') ? 'rival_dt' : validTargets[0];
      if (killableUnit) {
        chosenTarget = killableUnit.instanceId;
      } else if (difficulty === 'dificil') {
        // Check if softening an enemy Provoker enables a ready AI unit to kill it cleanly
        const setupProvoker = state.player.pitch.find(
          (u) =>
            validTargets.includes(u.instanceId) &&
            u.effect === 'E1' &&
            readyAttackers.some(
              (atk) => getEffectiveAttack(atk) >= getRemainingDefense(u) - 1,
            ),
        );
        if (setupProvoker) {
          chosenTarget = setupProvoker.instanceId;
        } else if (!validTargets.includes('rival_dt')) {
          const weakestProvoker = state.player.pitch
            .filter((u) => validTargets.includes(u.instanceId))
            .sort((a, b) => getRemainingDefense(a) - getRemainingDefense(b))[0];
          if (weakestProvoker) chosenTarget = weakestProvoker.instanceId;
        }
      } else if (!validTargets.includes('rival_dt')) {
        const weakestProvoker = state.player.pitch
          .filter((u) => validTargets.includes(u.instanceId))
          .sort((a, b) => getRemainingDefense(a) - getRemainingDefense(b))[0];
        if (weakestProvoker) chosenTarget = weakestProvoker.instanceId;
      }

      const targetUnit = state.player.pitch.find((u) => u.instanceId === chosenTarget);
      const targetLabel =
        chosenTarget === 'rival_dt'
          ? 'tu arco (-1 Gol)'
          : `${targetUnit?.name ?? 'tu defensor'} (-1)`;

      return {
        type: 'coach_attack',
        targetId: chosenTarget,
        description: `${state.ai.coach.name} ataca a ${targetLabel}`,
      };
    }
  }

  // 3. Try DT +1 Armadura (1 Aura, once per turn)
  if (!state.ai.usedCoachArmorThisTurn && state.ai.aura >= COACH_ARMOR_COST) {
    const useArmor =
      difficulty !== 'facil' || state.ai.golPoints <= 15 || state.ai.aura >= 2;
    if (useArmor) {
      return {
        type: 'coach_armor',
        description: `${state.ai.coach.name} suma +1 Armadura`,
      };
    }
  }

  // 4. Try attacking with ready units on the rival pitch
  const readyAttacker =
    difficulty === 'dificil'
      ? [...readyAttackers].sort(
          (a, b) => getEffectiveAttack(b) - getEffectiveAttack(a),
        )[0]
      : readyAttackers[0];

  if (readyAttacker && validTargets.length > 0) {
    let chosenTarget = validTargets[0];

    if (difficulty === 'facil') {
      // Easy AI hits enemy pitch units first without optimizing survival
      const enemyTargets = state.player.pitch.filter((u) =>
        validTargets.includes(u.instanceId),
      );
      if (enemyTargets.length > 0) {
        chosenTarget = enemyTargets[0].instanceId;
      } else if (validTargets.includes('rival_dt')) {
        chosenTarget = 'rival_dt';
      }
    } else if (difficulty === 'dificil') {
      if (validTargets.includes('rival_dt')) {
        const myAtk = getEffectiveAttack(readyAttacker);
        const myDef = getRemainingDefense(readyAttacker);
        // Clean value trade or neutralizing a dangerous >=4 ATK threat
        const highValueTrades = state.player.pitch
          .filter((enemy) => {
            if (!validTargets.includes(enemy.instanceId)) return false;
            const eDef = getRemainingDefense(enemy);
            const eAtk = getEffectiveAttack(enemy);
            const cleanKill = eDef <= myAtk && eAtk < myDef;
            const highThreatKill =
              eDef <= myAtk && eAtk >= 4 && state.ai.golPoints <= 16;
            return cleanKill || highThreatKill;
          })
          .sort(
            (a, b) =>
              getEffectiveAttack(b) * 2 +
              getRemainingDefense(b) -
              (getEffectiveAttack(a) * 2 + getRemainingDefense(a)),
          );
        chosenTarget = highValueTrades[0]?.instanceId ?? 'rival_dt';
      } else {
        // Must clear Provoker(s): pick exact lethal or highest-threat Provoker
        const provokers = state.player.pitch
          .filter((u) => validTargets.includes(u.instanceId))
          .sort((a, b) => {
            const aKillable = getRemainingDefense(a) <= getEffectiveAttack(readyAttacker);
            const bKillable = getRemainingDefense(b) <= getEffectiveAttack(readyAttacker);
            if (aKillable !== bKillable) return aKillable ? -1 : 1;
            return getEffectiveAttack(b) - getEffectiveAttack(a);
          });
        chosenTarget = provokers[0]?.instanceId ?? validTargets[0];
      }
    } else {
      if (validTargets.includes('rival_dt')) {
        const favorableUnit = state.player.pitch.find(
          (enemy) =>
            validTargets.includes(enemy.instanceId) &&
            getRemainingDefense(enemy) <= getEffectiveAttack(readyAttacker) &&
            getEffectiveAttack(enemy) < getRemainingDefense(readyAttacker),
        );
        chosenTarget = favorableUnit ? favorableUnit.instanceId : 'rival_dt';
      } else {
        const provokers = state.player.pitch
          .filter((u) => validTargets.includes(u.instanceId))
          .sort((a, b) => getRemainingDefense(a) - getRemainingDefense(b));
        chosenTarget = provokers[0]?.instanceId ?? validTargets[0];
      }
    }

    const targetUnit = state.player.pitch.find((u) => u.instanceId === chosenTarget);
    const atkDmg = getEffectiveAttack(readyAttacker);
    const targetLabel =
      chosenTarget === 'rival_dt'
        ? `tu arco (-${atkDmg} Gol)`
        : `${targetUnit?.name ?? 'tu defensor'} (-${atkDmg})`;

    return {
      type: 'attack',
      attackerInstanceId: readyAttacker.instanceId,
      targetId: chosenTarget,
      description: `${readyAttacker.name} ataca a ${targetLabel}`,
    };
  }

  return {
    type: 'end_turn',
    description: 'El rival finaliza su turno.',
  };
}

export function applyAiStepAction(
  state: MatchState,
  catalog: CatalogData,
  action: AiStepAction,
  rng: RngFn = Math.random,
): {
  state: MatchState;
  summonedUnitId?: string;
  attackerInstanceId?: string;
  attackTargetId?: string;
  damageDealt?: number;
} {
  if (action.type === 'summon') {
    const res = playCardFromHand(
      state,
      catalog,
      'ai',
      action.handIndex,
      action.allyInstanceId,
      rng,
    );
    return {
      state: res.state,
      summonedUnitId: res.summonedUnitId,
    };
  }
  if (action.type === 'coach_attack') {
    const res = activateCoachAttack(state, 'ai', action.targetId, rng);
    return {
      state: res.state,
      attackTargetId: action.targetId,
      damageDealt: res.damageDealt,
    };
  }
  if (action.type === 'coach_armor') {
    const res = activateCoachArmor(state, 'ai');
    return { state: res.state };
  }
  if (action.type === 'attack') {
    const atkRes = resolveAttack(
      state,
      'ai',
      action.attackerInstanceId,
      action.targetId,
      rng,
    );
    return {
      state: atkRes.state,
      attackerInstanceId: action.attackerInstanceId,
      attackTargetId: action.targetId,
      damageDealt: atkRes.damageDealt,
    };
  }
  return {
    state: state.winner ? state : endTurn(state),
  };
}

export function runAiTurn(
  initialState: MatchState,
  catalog: CatalogData,
  rng: RngFn = Math.random,
): MatchState {
  let state = initialState;
  if (state.winner || state.activeSide !== 'ai') return state;

  for (let step = 0; step < 25; step += 1) {
    if (state.winner || state.activeSide !== 'ai') break;
    const nextAction = computeNextAiAction(state, catalog);
    const res = applyAiStepAction(state, catalog, nextAction, rng);
    state = res.state;
    if (nextAction.type === 'end_turn') break;
  }

  return state;
}
