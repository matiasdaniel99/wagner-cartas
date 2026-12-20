import { findAnyCoach, getAllPlayableCards } from '../data/kioscoCatalog';
import {
  CatalogData,
  Coach,
  CombatLogEntry,
  CustomDeck,
  MatchDeckCard,
  MatchGoalScorerStat,
  MatchHandCard,
  MatchParticipant,
  MatchState,
  MatchUnit,
  Profile,
} from '../types/game';
import {
  DECK_SIZE,
  resolveActiveDeck,
  validateCustomDeck,
} from './deckBuilder';
import {
  MAX_AURA,
  MAX_HAND_SIZE,
  RngFn,
  STARTING_AURA,
  STARTING_GOL_POINTS,
  buildDeckFrom30Ids,
  shuffleArray,
} from './matchEngine';

export const ONLINE_ROOM_CODE_LENGTH = 6;
export const ONLINE_TURN_SECONDS = 45;
export const ONLINE_TURN_MS = ONLINE_TURN_SECONDS * 1000;
export const ONLINE_ABANDON_MS = 60 * 1000;
export const ONLINE_MAX_TURNS = 30;

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type OnlineRoomStatus =
  | 'waiting'
  | 'mulligan'
  | 'playing'
  | 'finished'
  | 'abandoned';

export type OnlineEventKind =
  | 'mulligan'
  | 'summon'
  | 'spell'
  | 'attack'
  | 'coach_armor'
  | 'coach_attack'
  | 'end_turn'
  | 'timeout_end_turn'
  | 'forfeit'
  | 'rematch';

export interface OnlineRoomEvent {
  seq: number;
  bySide: 'player' | 'ai';
  kind: OnlineEventKind;
  templateId: string;
  attackerId: string;
  targetId: string;
  damage: number;
  summary: string;
}

export interface OnlinePublicParticipant {
  uid: string;
  name: string;
  clubId: string;
  seasonId: string;
  coachId: string;
  deckName: string;
  golPoints: number;
  maxGolPoints: number;
  armor: number;
  aura: number;
  maxAura: number;
  pitch: MatchUnit[];
  handCount: number;
  deckCount: number;
  graveyardCount: number;
  usedCoachArmorThisTurn: boolean;
  usedCoachAttackThisTurn: boolean;
}

export interface OnlineRoomPublicDoc {
  code: string;
  matchId: string;
  status: OnlineRoomStatus;
  seq: number;
  hostUid: string;
  guestUid: string;
  stadiumClubId: string;
  turnNumber: number;
  maxTurns: number;
  activeSide: 'player' | 'ai';
  pendingTurnDraw: boolean;
  turnDeadlineMs: number;
  hostReady: boolean;
  guestReady: boolean;
  hostMulliganDone: boolean;
  guestMulliganDone: boolean;
  hostRematch: boolean;
  guestRematch: boolean;
  hostLastSeenMs: number;
  guestLastSeenMs: number;
  winner: 'player' | 'ai' | 'draw' | '';
  endReason: string;
  cardsPlayedCount: number;
  aiCardsPlayedCount: number;
  damageDealtToRival: number;
  damageDealtToPlayer: number;
  playerGoalsByTemplate: Record<string, MatchGoalScorerStat>;
  lastGoalScorer: {
    templateId: string;
    name: string;
    side: 'player' | 'ai';
    goals: number;
  } | null;
  combatLog: CombatLogEntry[];
  hostParticipant: OnlinePublicParticipant;
  guestParticipant: OnlinePublicParticipant | null;
  lastEvent: OnlineRoomEvent | null;
}

export interface OnlineRoomPrivateState {
  uid: string;
  roomCode: string;
  matchId: string;
  side: 'player' | 'ai';
  deckIds: string[];
  deck: MatchDeckCard[];
  hand: MatchHandCard[];
}

export interface OnlineDeckOption {
  id: string;
  name: string;
  coach: Coach;
  clubId: string;
  cardTemplateIds: string[];
  isValid: boolean;
  validationErrors: string[];
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ONLINE_ROOM_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}

export function generateRoomCode(rng: RngFn = Math.random): string {
  let out = '';
  for (let i = 0; i < ONLINE_ROOM_CODE_LENGTH; i += 1) {
    const idx = Math.floor(rng() * ROOM_CODE_ALPHABET.length);
    out += ROOM_CODE_ALPHABET[Math.min(ROOM_CODE_ALPHABET.length - 1, Math.max(0, idx))];
  }
  return out;
}

const utf8Encoder = new TextEncoder();

export function truncateUtf8(raw: string, maxBytes: number, fallback = ''): string {
  const source = raw ?? '';
  if (maxBytes <= 0) return fallback;
  if (utf8Encoder.encode(source).length <= maxBytes) {
    return source.length > 0 ? source : fallback;
  }
  let out = '';
  let usedBytes = 0;
  for (const ch of source) {
    const chBytes = utf8Encoder.encode(ch).length;
    if (usedBytes + chBytes > maxBytes) break;
    out += ch;
    usedBytes += chBytes;
  }
  return out.length > 0 ? out : fallback;
}

export function getOnlineDeckOptions(
  profile: Profile,
  catalog: CatalogData,
): OnlineDeckOption[] {
  const customDecks: CustomDeck[] = profile.decks ?? [];
  const options: OnlineDeckOption[] = customDecks.map((deck) => {
    const coach = findAnyCoach(catalog, deck.coachId) ?? catalog.coaches[0];
    const validation = validateCustomDeck({
      cardTemplateIds: deck.cardTemplateIds,
      coachId: coach.id,
      catalog,
    });
    return {
      id: deck.id,
      name: deck.name,
      coach,
      clubId: coach.clubId || profile.clubId,
      cardTemplateIds: deck.cardTemplateIds,
      isValid: validation.valid,
      validationErrors: validation.errors,
    };
  });

  if (options.some((opt) => opt.isValid)) {
    return options;
  }

  const fallback = resolveActiveDeck(profile, catalog);
  return [
    {
      id: fallback.deck?.id ?? 'active-starter',
      name: fallback.deck?.name ?? 'Plantel Titular',
      coach: fallback.coach,
      clubId: fallback.coach.clubId || profile.clubId,
      cardTemplateIds: fallback.cardTemplateIds.slice(0, DECK_SIZE),
      isValid: fallback.cardTemplateIds.length === DECK_SIZE,
      validationErrors:
        fallback.cardTemplateIds.length === DECK_SIZE
          ? []
          : ['Tu mazo activo necesita 30 cartas válidas.'],
    },
    ...options,
  ];
}

export function buildDealtOnlineCards(params: {
  deckIds: string[];
  side: 'player' | 'ai';
  rng?: RngFn;
}): { deck: MatchDeckCard[]; hand: MatchHandCard[] } {
  const { deckIds, side, rng = Math.random } = params;
  const fullDeck = buildDeckFrom30Ids(deckIds, rng);
  const opening = fullDeck.splice(0, 4);
  const hand: MatchHandCard[] = opening.map((c, idx) => ({
    handCardId: `onl-${side}-h-${idx}-${c.templateId}`,
    templateId: c.templateId,
  }));
  return { deck: fullDeck, hand };
}

function makeOnlineMatchId(code: string, seqSeed = 1): string {
  return `online-${code}-${seqSeed}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createOnlineRoomDraft(params: {
  code: string;
  hostUid: string;
  hostName: string;
  hostSeasonId: string;
  deckOption: OnlineDeckOption;
  stadiumClubId: string;
  catalog: CatalogData;
  nowMs?: number;
  rng?: RngFn;
}): {
  room: OnlineRoomPublicDoc;
  hostPrivateState: OnlineRoomPrivateState;
} {
  const {
    code,
    hostUid,
    hostName,
    hostSeasonId,
    deckOption,
    stadiumClubId,
    catalog,
    nowMs = Date.now(),
    rng = Math.random,
  } = params;

  const cleanCode = normalizeRoomCode(code);
  const matchId = makeOnlineMatchId(cleanCode, 1);
  const dealt = buildDealtOnlineCards({
    deckIds: deckOption.cardTemplateIds,
    side: 'player',
    rng,
  });

  const stadiumClub = catalog.clubs.find((c) => c.id === stadiumClubId);
  const stadiumLabel = stadiumClub?.stadiumName ?? 'El Coloso del Parque';

  const room: OnlineRoomPublicDoc = {
    code: cleanCode,
    matchId,
    status: 'waiting',
    seq: 0,
    hostUid,
    guestUid: '',
    stadiumClubId,
    turnNumber: 1,
    maxTurns: ONLINE_MAX_TURNS,
    activeSide: 'player',
    pendingTurnDraw: false,
    turnDeadlineMs: 0,
    hostReady: false,
    guestReady: false,
    hostMulliganDone: false,
    guestMulliganDone: false,
    hostRematch: false,
    guestRematch: false,
    hostLastSeenMs: nowMs,
    guestLastSeenMs: 0,
    winner: '',
    endReason: '',
    cardsPlayedCount: 0,
    aiCardsPlayedCount: 0,
    damageDealtToRival: 0,
    damageDealtToPlayer: 0,
    playerGoalsByTemplate: {},
    lastGoalScorer: null,
    combatLog: [
      {
        id: `onl-log-0`,
        turn: 1,
        side: 'system',
        message: `Sala ${cleanCode} creada en ${stadiumLabel}. Esperando rival...`,
      },
    ],
    hostParticipant: {
      uid: hostUid,
      name: (hostName || 'Jugador 1').slice(0, 24),
      clubId: deckOption.clubId,
      seasonId: hostSeasonId,
      coachId: deckOption.coach.id,
      deckName: deckOption.name.slice(0, 32),
      golPoints: STARTING_GOL_POINTS,
      maxGolPoints: STARTING_GOL_POINTS,
      armor: 0,
      aura: STARTING_AURA,
      maxAura: STARTING_AURA,
      pitch: [],
      handCount: dealt.hand.length,
      deckCount: dealt.deck.length,
      graveyardCount: 0,
      usedCoachArmorThisTurn: false,
      usedCoachAttackThisTurn: false,
    },
    guestParticipant: null,
    lastEvent: null,
  };

  const hostPrivateState: OnlineRoomPrivateState = {
    uid: hostUid,
    roomCode: cleanCode,
    matchId,
    side: 'player',
    deckIds: [...deckOption.cardTemplateIds],
    deck: dealt.deck,
    hand: dealt.hand,
  };

  return { room, hostPrivateState };
}

export function applyGuestJoinToRoom(params: {
  room: OnlineRoomPublicDoc;
  guestUid: string;
  guestName: string;
  guestSeasonId: string;
  deckOption: OnlineDeckOption;
  nowMs?: number;
  rng?: RngFn;
}): {
  room: OnlineRoomPublicDoc;
  guestPrivateState: OnlineRoomPrivateState;
} {
  const {
    room,
    guestUid,
    guestName,
    guestSeasonId,
    deckOption,
    nowMs = Date.now(),
    rng = Math.random,
  } = params;

  if (room.status !== 'waiting' || room.guestUid) {
    throw new Error('La sala ya no está disponible para unirse.');
  }
  if (room.hostUid === guestUid) {
    throw new Error('No podés unirte a tu propia sala con la misma cuenta.');
  }

  const dealt = buildDealtOnlineCards({
    deckIds: deckOption.cardTemplateIds,
    side: 'ai',
    rng,
  });

  const nextSeq = room.seq + 1;
  const nextRoom: OnlineRoomPublicDoc = {
    ...room,
    seq: nextSeq,
    guestUid,
    guestReady: false,
    guestMulliganDone: false,
    guestRematch: false,
    guestLastSeenMs: nowMs,
    guestParticipant: {
      uid: guestUid,
      name: (guestName || 'Jugador 2').slice(0, 24),
      clubId: deckOption.clubId,
      seasonId: guestSeasonId,
      coachId: deckOption.coach.id,
      deckName: deckOption.name.slice(0, 32),
      golPoints: STARTING_GOL_POINTS,
      maxGolPoints: STARTING_GOL_POINTS,
      armor: 0,
      aura: STARTING_AURA,
      maxAura: STARTING_AURA,
      pitch: [],
      handCount: dealt.hand.length,
      deckCount: dealt.deck.length,
      graveyardCount: 0,
      usedCoachArmorThisTurn: false,
      usedCoachAttackThisTurn: false,
    },
    combatLog: [
      {
        id: `onl-log-${nextSeq}`,
        turn: 1,
        side: 'system' as const,
        message: `${(guestName || 'Jugador 2').slice(0, 24)} ingresó a la sala.`,
      },
      ...room.combatLog,
    ].slice(0, 40),
  };

  const guestPrivateState: OnlineRoomPrivateState = {
    uid: guestUid,
    roomCode: room.code,
    matchId: room.matchId,
    side: 'ai',
    deckIds: [...deckOption.cardTemplateIds],
    deck: dealt.deck,
    hand: dealt.hand,
  };

  return { room: nextRoom, guestPrivateState };
}

export function applyOnlineLobbyDeckUpdate(params: {
  room: OnlineRoomPublicDoc;
  uid: string;
  deckOption: OnlineDeckOption;
  seasonId: string;
  nowMs?: number;
  rng?: RngFn;
}): {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
} {
  const { room, uid, deckOption, seasonId, nowMs = Date.now(), rng = Math.random } = params;
  if (room.status !== 'waiting') {
    throw new Error('Solo podés cambiar de mazo antes de comenzar el partido.');
  }
  const isHost = room.hostUid === uid;
  const isGuest = room.guestUid === uid;
  if (!isHost && !isGuest) {
    throw new Error('No pertenecés a esta sala.');
  }
  const side: 'player' | 'ai' = isHost ? 'player' : 'ai';
  const dealt = buildDealtOnlineCards({
    deckIds: deckOption.cardTemplateIds,
    side,
    rng,
  });

  const nextSeq = room.seq + 1;
  if (isHost) {
    return {
      room: {
        ...room,
        seq: nextSeq,
        hostReady: false,
        hostLastSeenMs: nowMs,
        hostParticipant: {
          ...room.hostParticipant,
          clubId: deckOption.clubId,
          seasonId,
          coachId: deckOption.coach.id,
          deckName: deckOption.name.slice(0, 32),
          handCount: dealt.hand.length,
          deckCount: dealt.deck.length,
        },
      },
      privateState: {
        uid,
        roomCode: room.code,
        matchId: room.matchId,
        side: 'player',
        deckIds: [...deckOption.cardTemplateIds],
        deck: dealt.deck,
        hand: dealt.hand,
      },
    };
  }

  return {
    room: {
      ...room,
      seq: nextSeq,
      guestReady: false,
      guestLastSeenMs: nowMs,
      guestParticipant: room.guestParticipant
        ? {
            ...room.guestParticipant,
            clubId: deckOption.clubId,
            seasonId,
            coachId: deckOption.coach.id,
            deckName: deckOption.name.slice(0, 32),
            handCount: dealt.hand.length,
            deckCount: dealt.deck.length,
          }
        : null,
    },
    privateState: {
      uid,
      roomCode: room.code,
      matchId: room.matchId,
      side: 'ai',
      deckIds: [...deckOption.cardTemplateIds],
      deck: dealt.deck,
      hand: dealt.hand,
    },
  };
}

export function applyOnlineLobbyReadyToggle(params: {
  room: OnlineRoomPublicDoc;
  uid: string;
  ready: boolean;
  nowMs?: number;
}): OnlineRoomPublicDoc {
  const { room, uid, ready, nowMs = Date.now() } = params;
  if (room.status !== 'waiting') {
    throw new Error('La sala ya salió del vestíbulo.');
  }
  const isHost = room.hostUid === uid;
  const isGuest = room.guestUid === uid;
  if (!isHost && !isGuest) {
    throw new Error('No pertenecés a esta sala.');
  }

  const nextHostReady = isHost ? ready : room.hostReady;
  const nextGuestReady = isGuest ? ready : room.guestReady;
  const bothReady = Boolean(room.guestUid && room.guestParticipant && nextHostReady && nextGuestReady);
  const nextSeq = room.seq + 1;

  return {
    ...room,
    seq: nextSeq,
    hostReady: nextHostReady,
    guestReady: nextGuestReady,
    hostLastSeenMs: isHost ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: isGuest ? nowMs : room.guestLastSeenMs,
    status: bothReady ? 'mulligan' : 'waiting',
    combatLog: bothReady
      ? [
          {
            id: `onl-log-${nextSeq}`,
            turn: 1,
            side: 'system' as const,
            message: '¡Ambos DTs confirmaron! Comienza la elección de mano inicial.',
          },
          ...room.combatLog,
        ].slice(0, 40)
      : room.combatLog,
  };
}

export function applyOnlineMulliganChoice(params: {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
  replaceIndices: number[];
  nowMs?: number;
  rng?: RngFn;
}): {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
} {
  const { room, privateState, replaceIndices, nowMs = Date.now(), rng = Math.random } = params;
  if (room.status !== 'mulligan') {
    throw new Error('La etapa de mano inicial ya terminó.');
  }
  const side = privateState.side;
  const isHost = side === 'player';

  const uniqueIndices = Array.from(
    new Set(replaceIndices.filter((i) => i >= 0 && i < privateState.hand.length)),
  ).sort((a, b) => a - b);

  let poolDeck = [...privateState.deck];
  const returned: MatchDeckCard[] = [];
  const nextHand = [...privateState.hand];

  for (const idx of uniqueIndices) {
    if (poolDeck.length === 0) break;
    const oldCard = nextHand[idx];
    const [drawn, ...rest] = poolDeck;
    poolDeck = rest;
    returned.push({
      deckCardId: `onl-mul-d-${idx}-${Date.now()}-${oldCard.templateId}`,
      templateId: oldCard.templateId,
    });
    nextHand[idx] = {
      handCardId: `onl-mul-h-${idx}-${Date.now()}-${drawn.templateId}`,
      templateId: drawn.templateId,
    };
  }

  const reshuffledDeck =
    uniqueIndices.length > 0 ? shuffleArray([...poolDeck, ...returned], rng) : poolDeck;

  const nextHostMulligan = isHost ? true : room.hostMulliganDone;
  const nextGuestMulligan = !isHost ? true : room.guestMulliganDone;
  const bothDone = nextHostMulligan && nextGuestMulligan;
  const nextSeq = room.seq + 1;
  const actorName = isHost
    ? room.hostParticipant.name
    : room.guestParticipant?.name ?? 'Rival';

  const logEntries: CombatLogEntry[] = [
    {
      id: `onl-log-${nextSeq}`,
      turn: 1,
      side,
      message:
        uniqueIndices.length > 0
          ? `${actorName} reemplazó ${uniqueIndices.length} carta${uniqueIndices.length === 1 ? '' : 's'} en la mano inicial.`
          : `${actorName} conservó su mano inicial.`,
    },
  ];
  if (bothDone) {
    logEntries.unshift({
      id: `onl-log-${nextSeq}-kickoff`,
      turn: 1,
      side: 'system',
      message: `¡Pitazo inicial! Arranca el Turno 1 de ${room.hostParticipant.name} (45s por turno).`,
    });
  }

  const nextRoom: OnlineRoomPublicDoc = {
    ...room,
    seq: nextSeq,
    status: bothDone ? 'playing' : 'mulligan',
    hostMulliganDone: nextHostMulligan,
    guestMulliganDone: nextGuestMulligan,
    hostLastSeenMs: isHost ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: !isHost ? nowMs : room.guestLastSeenMs,
    turnDeadlineMs: bothDone ? nowMs + ONLINE_TURN_MS : 0,
    pendingTurnDraw: false,
    hostParticipant: isHost
      ? {
          ...room.hostParticipant,
          handCount: nextHand.length,
          deckCount: reshuffledDeck.length,
        }
      : room.hostParticipant,
    guestParticipant:
      !isHost && room.guestParticipant
        ? {
            ...room.guestParticipant,
            handCount: nextHand.length,
            deckCount: reshuffledDeck.length,
          }
        : room.guestParticipant,
    combatLog: [...logEntries, ...room.combatLog].slice(0, 40),
    lastEvent: {
      seq: nextSeq,
      bySide: side,
      kind: 'mulligan',
      templateId: '',
      attackerId: '',
      targetId: '',
      damage: 0,
      summary: bothDone ? '¡Pitazo inicial!' : `${actorName} confirmó mano inicial.`,
    },
  };

  return {
    room: nextRoom,
    privateState: {
      ...privateState,
      deck: reshuffledDeck,
      hand: nextHand,
    },
  };
}

export function applyOnlineTurnStartDraw(params: {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
  nowMs?: number;
}): {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
} {
  const { room, privateState, nowMs = Date.now() } = params;
  if (
    room.status !== 'playing' ||
    !room.pendingTurnDraw ||
    room.activeSide !== privateState.side
  ) {
    return { room, privateState };
  }

  const side = privateState.side;
  const isHost = side === 'player';
  let nextDeck = [...privateState.deck];
  let nextHand = [...privateState.hand];
  let graveyardDelta = 0;

  if (nextDeck.length > 0) {
    const [top, ...rest] = nextDeck;
    nextDeck = rest;
    if (nextHand.length >= MAX_HAND_SIZE) {
      graveyardDelta = 1;
    } else {
      nextHand = [
        ...nextHand,
        {
          handCardId: `onl-${side}-t${room.turnNumber}-${room.seq}-${top.templateId}`,
          templateId: top.templateId,
        },
      ];
    }
  }

  const nextSeq = room.seq + 1;
  const nextRoom: OnlineRoomPublicDoc = {
    ...room,
    seq: nextSeq,
    pendingTurnDraw: false,
    hostLastSeenMs: isHost ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: !isHost ? nowMs : room.guestLastSeenMs,
    hostParticipant: isHost
      ? {
          ...room.hostParticipant,
          handCount: nextHand.length,
          deckCount: nextDeck.length,
          graveyardCount: room.hostParticipant.graveyardCount + graveyardDelta,
        }
      : room.hostParticipant,
    guestParticipant:
      !isHost && room.guestParticipant
        ? {
            ...room.guestParticipant,
            handCount: nextHand.length,
            deckCount: nextDeck.length,
            graveyardCount: room.guestParticipant.graveyardCount + graveyardDelta,
          }
        : room.guestParticipant,
  };

  return {
    room: nextRoom,
    privateState: {
      ...privateState,
      deck: nextDeck,
      hand: nextHand,
    },
  };
}

function toMatchParticipant(params: {
  pub: OnlinePublicParticipant;
  catalog: CatalogData;
  isLocal: boolean;
  privateState?: OnlineRoomPrivateState;
}): MatchParticipant {
  const { pub, catalog, isLocal, privateState } = params;
  const coach = findAnyCoach(catalog, pub.coachId) ?? catalog.coaches[0];
  const deck: MatchDeckCard[] = isLocal && privateState
    ? privateState.deck
    : Array.from({ length: pub.deckCount }, (_, i) => ({
        deckCardId: `hidden-deck-${pub.uid}-${i}`,
        templateId: '__hidden__',
      }));
  const hand: MatchHandCard[] = isLocal && privateState
    ? privateState.hand
    : Array.from({ length: pub.handCount }, (_, i) => ({
        handCardId: `hidden-hand-${pub.uid}-${i}`,
        templateId: '__hidden__',
      }));

  return {
    name: pub.name,
    clubId: pub.clubId,
    seasonId: pub.seasonId,
    coach,
    golPoints: pub.golPoints,
    maxGolPoints: pub.maxGolPoints,
    armor: pub.armor,
    aura: pub.aura,
    maxAura: pub.maxAura,
    deck,
    hand,
    pitch: pub.pitch,
    graveyardCount: pub.graveyardCount,
    usedCoachArmorThisTurn: pub.usedCoachArmorThisTurn,
    usedCoachAttackThisTurn: pub.usedCoachAttackThisTurn,
  };
}

export function buildLocalMatchStateFromOnlineRoom(params: {
  room: OnlineRoomPublicDoc;
  myPrivateState: OnlineRoomPrivateState;
  catalog: CatalogData;
  existingLocalMatch?: MatchState | null;
}): MatchState {
  const { room, myPrivateState, catalog, existingLocalMatch } = params;
  const guestPub: OnlinePublicParticipant = room.guestParticipant ?? {
    uid: '',
    name: 'Rival',
    clubId: catalog.clubs[0]?.id ?? 'nob',
    seasonId: catalog.seasons[0]?.id ?? 'nob-1990',
    coachId: catalog.coaches[1]?.id ?? catalog.coaches[0].id,
    deckName: 'Plantel Rival',
    golPoints: STARTING_GOL_POINTS,
    maxGolPoints: STARTING_GOL_POINTS,
    armor: 0,
    aura: STARTING_AURA,
    maxAura: STARTING_AURA,
    pitch: [],
    handCount: 4,
    deckCount: 26,
    graveyardCount: 0,
    usedCoachArmorThisTurn: false,
    usedCoachAttackThisTurn: false,
  };

  const localSide = myPrivateState.side;
  const preservePendingTargeting =
    existingLocalMatch &&
    existingLocalMatch.activeSide === localSide &&
    room.activeSide === localSide &&
    room.status === 'playing' &&
    !room.winner &&
    (existingLocalMatch.phase === 'targeting_ally_atk' ||
      existingLocalMatch.phase === 'targeting_ally_def' ||
      existingLocalMatch.phase === 'targeting_coach_attack' ||
      existingLocalMatch.phase === 'targeting_spell_ally' ||
      existingLocalMatch.phase === 'targeting_spell_enemy');

  const phase =
    room.winner === 'player'
      ? 'victory'
      : room.winner === 'ai'
        ? 'defeat'
        : room.winner === 'draw'
          ? 'draw'
          : preservePendingTargeting
            ? existingLocalMatch.phase
            : 'playing';

  return {
    id: room.matchId,
    mode: 'amistoso',
    isLocalPvp: false,
    isOnline: true,
    onlineRoomCode: room.code,
    onlineLocalSide: localSide,
    stadiumClubId: room.stadiumClubId,
    turnNumber: room.turnNumber,
    maxTurns: room.maxTurns,
    activeSide: room.activeSide,
    phase,
    pendingCardTarget: preservePendingTargeting
      ? existingLocalMatch.pendingCardTarget
      : null,
    player: toMatchParticipant({
      pub: room.hostParticipant,
      catalog,
      isLocal: localSide === 'player',
      privateState: localSide === 'player' ? myPrivateState : undefined,
    }),
    ai: toMatchParticipant({
      pub: guestPub,
      catalog,
      isLocal: localSide === 'ai',
      privateState: localSide === 'ai' ? myPrivateState : undefined,
    }),
    combatLog: room.combatLog,
    winner: room.winner === '' ? null : room.winner,
    endReason: room.endReason === '' ? null : room.endReason,
    cardsPlayedCount: room.cardsPlayedCount,
    aiCardsPlayedCount: room.aiCardsPlayedCount,
    damageDealtToRival: room.damageDealtToRival,
    damageDealtToPlayer: room.damageDealtToPlayer,
    playerGoalsByTemplate: room.playerGoalsByTemplate,
    lastGoalScorer: room.lastGoalScorer,
  };
}

export function extractOnlineRoomUpdateFromMatchState(params: {
  prevRoom: OnlineRoomPublicDoc;
  nextMatch: MatchState;
  prevPrivateState: OnlineRoomPrivateState;
  eventMeta: Omit<OnlineRoomEvent, 'seq' | 'bySide'>;
  nowMs?: number;
}): {
  room: OnlineRoomPublicDoc;
  privateState: OnlineRoomPrivateState;
} {
  const { prevRoom, nextMatch, prevPrivateState, eventMeta, nowMs = Date.now() } = params;
  const mySide = prevPrivateState.side;
  const isHost = mySide === 'player';
  const nextSeq = prevRoom.seq + 1;

  const hostNext = nextMatch.player;
  const guestNext = nextMatch.ai;

  const nextHostParticipant: OnlinePublicParticipant = {
    ...prevRoom.hostParticipant,
    golPoints: hostNext.golPoints,
    armor: hostNext.armor,
    aura: hostNext.aura,
    maxAura: hostNext.maxAura,
    pitch: hostNext.pitch,
    handCount: isHost ? hostNext.hand.length : prevRoom.hostParticipant.handCount,
    deckCount: isHost ? hostNext.deck.length : prevRoom.hostParticipant.deckCount,
    graveyardCount: hostNext.graveyardCount,
    usedCoachArmorThisTurn: hostNext.usedCoachArmorThisTurn,
    usedCoachAttackThisTurn: hostNext.usedCoachAttackThisTurn,
  };

  const prevGuest = prevRoom.guestParticipant!;
  const nextGuestParticipant: OnlinePublicParticipant = {
    ...prevGuest,
    golPoints: guestNext.golPoints,
    armor: guestNext.armor,
    aura: guestNext.aura,
    maxAura: guestNext.maxAura,
    pitch: guestNext.pitch,
    handCount: !isHost ? guestNext.hand.length : prevGuest.handCount,
    deckCount: !isHost ? guestNext.deck.length : prevGuest.deckCount,
    graveyardCount: guestNext.graveyardCount,
    usedCoachArmorThisTurn: guestNext.usedCoachArmorThisTurn,
    usedCoachAttackThisTurn: guestNext.usedCoachAttackThisTurn,
  };

  const isFinished = Boolean(nextMatch.winner);

  const nextRoom: OnlineRoomPublicDoc = {
    ...prevRoom,
    seq: nextSeq,
    status: isFinished ? 'finished' : 'playing',
    turnNumber: nextMatch.turnNumber,
    activeSide: nextMatch.activeSide,
    pendingTurnDraw: false,
    winner: nextMatch.winner ?? '',
    endReason: nextMatch.endReason ?? '',
    cardsPlayedCount: nextMatch.cardsPlayedCount,
    aiCardsPlayedCount: nextMatch.aiCardsPlayedCount ?? 0,
    damageDealtToRival: nextMatch.damageDealtToRival,
    damageDealtToPlayer: nextMatch.damageDealtToPlayer ?? 0,
    playerGoalsByTemplate: nextMatch.playerGoalsByTemplate ?? {},
    lastGoalScorer: nextMatch.lastGoalScorer ?? null,
    combatLog: nextMatch.combatLog.slice(0, 40),
    hostParticipant: nextHostParticipant,
    guestParticipant: nextGuestParticipant,
    hostLastSeenMs: isHost ? nowMs : prevRoom.hostLastSeenMs,
    guestLastSeenMs: !isHost ? nowMs : prevRoom.guestLastSeenMs,
    lastEvent: {
      ...eventMeta,
      seq: nextSeq,
      bySide: mySide,
    },
  };

  const myMatchSide = nextMatch[mySide];
  const nextPrivateState: OnlineRoomPrivateState = {
    ...prevPrivateState,
    deck: myMatchSide.deck,
    hand: myMatchSide.hand,
  };

  return { room: nextRoom, privateState: nextPrivateState };
}

export function advanceOnlineTurn(params: {
  room: OnlineRoomPublicDoc;
  bySide: 'player' | 'ai';
  isTimeout?: boolean;
  nowMs?: number;
}): OnlineRoomPublicDoc {
  const { room, bySide, isTimeout = false, nowMs = Date.now() } = params;
  if (room.status !== 'playing' || room.winner) {
    return room;
  }

  const endingSide = room.activeSide;
  const nextSide: 'player' | 'ai' = endingSide === 'player' ? 'ai' : 'player';
  const nextTurnNumber = nextSide === 'player' ? room.turnNumber + 1 : room.turnNumber;
  const nextSeq = room.seq + 1;

  const cleanUnits = (units: MatchUnit[]) =>
    units.map((u) => ({
      ...u,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      hasAttackedThisTurn: false,
    }));

  const cleanedHost: OnlinePublicParticipant = {
    ...room.hostParticipant,
    pitch: cleanUnits(room.hostParticipant.pitch),
  };
  const cleanedGuest: OnlinePublicParticipant = {
    ...room.guestParticipant!,
    pitch: cleanUnits(room.guestParticipant!.pitch),
  };

  if (nextTurnNumber > room.maxTurns) {
    const hostScore = cleanedHost.golPoints + cleanedHost.armor;
    const guestScore = cleanedGuest.golPoints + cleanedGuest.armor;
    const winner: 'player' | 'ai' | 'draw' =
      hostScore > guestScore ? 'player' : guestScore > hostScore ? 'ai' : 'draw';
    const endReason =
      winner === 'draw'
        ? `Empate reglamentario tras ${room.maxTurns} turnos (${hostScore} a ${guestScore}).`
        : `Límite de ${room.maxTurns} turnos alcanzado. Ganó ${
            winner === 'player' ? cleanedHost.name : cleanedGuest.name
          } (${Math.max(hostScore, guestScore)} a ${Math.min(hostScore, guestScore)}).`;

    return {
      ...room,
      seq: nextSeq,
      status: 'finished',
      turnNumber: room.maxTurns,
      pendingTurnDraw: false,
      winner,
      endReason,
      hostParticipant: cleanedHost,
      guestParticipant: cleanedGuest,
      hostLastSeenMs: bySide === 'player' ? nowMs : room.hostLastSeenMs,
      guestLastSeenMs: bySide === 'ai' ? nowMs : room.guestLastSeenMs,
      combatLog: [
        {
          id: `onl-log-${nextSeq}`,
          turn: room.maxTurns,
          side: 'system' as const,
          message: endReason,
        },
        ...room.combatLog,
      ].slice(0, 40),
      lastEvent: {
        seq: nextSeq,
        bySide,
        kind: isTimeout ? 'timeout_end_turn' : 'end_turn',
        templateId: '',
        attackerId: '',
        targetId: '',
        damage: 0,
        summary: endReason,
      },
    };
  }

  const nextActor = nextSide === 'player' ? cleanedHost : cleanedGuest;
  const nextMaxAura = Math.min(
    MAX_AURA,
    nextActor.maxAura + (room.turnNumber === 1 && nextSide === 'ai' ? 0 : 1),
  );

  const refreshedNextActor: OnlinePublicParticipant = {
    ...nextActor,
    maxAura: nextMaxAura,
    aura: nextMaxAura,
    usedCoachArmorThisTurn: false,
    usedCoachAttackThisTurn: false,
  };

  const nextHost = nextSide === 'player' ? refreshedNextActor : cleanedHost;
  const nextGuest = nextSide === 'ai' ? refreshedNextActor : cleanedGuest;

  const logMessage = isTimeout
    ? `Tiempo cumplido (45s). Turno ${nextTurnNumber}/${room.maxTurns} — ${refreshedNextActor.name} (${nextMaxAura} Aura).`
    : `Turno ${nextTurnNumber}/${room.maxTurns} — Turno de ${refreshedNextActor.name} (${nextMaxAura} Aura).`;

  return {
    ...room,
    seq: nextSeq,
    turnNumber: nextTurnNumber,
    activeSide: nextSide,
    pendingTurnDraw: true,
    turnDeadlineMs: nowMs + ONLINE_TURN_MS,
    hostParticipant: nextHost,
    guestParticipant: nextGuest,
    hostLastSeenMs: bySide === 'player' ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: bySide === 'ai' ? nowMs : room.guestLastSeenMs,
    combatLog: [
      {
        id: `onl-log-${nextSeq}`,
        turn: nextTurnNumber,
        side: nextSide,
        message: logMessage,
      },
      ...room.combatLog,
    ].slice(0, 40),
    lastEvent: {
      seq: nextSeq,
      bySide,
      kind: isTimeout ? 'timeout_end_turn' : 'end_turn',
      templateId: '',
      attackerId: '',
      targetId: '',
      damage: 0,
      summary: logMessage,
    },
  };
}

export function applyOnlineForfeit(params: {
  room: OnlineRoomPublicDoc;
  winnerSide: 'player' | 'ai';
  reason: string;
  bySide: 'player' | 'ai';
  nowMs?: number;
}): OnlineRoomPublicDoc {
  const { room, winnerSide, reason, bySide, nowMs = Date.now() } = params;
  if (room.status === 'finished' || room.status === 'abandoned') {
    return room;
  }
  const nextSeq = room.seq + 1;
  return {
    ...room,
    seq: nextSeq,
    status: 'finished',
    pendingTurnDraw: false,
    winner: winnerSide,
    endReason: reason,
    hostLastSeenMs: bySide === 'player' ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: bySide === 'ai' ? nowMs : room.guestLastSeenMs,
    combatLog: [
      {
        id: `onl-log-${nextSeq}`,
        turn: room.turnNumber,
        side: 'system' as const,
        message: reason,
      },
      ...room.combatLog,
    ].slice(0, 40),
    lastEvent: {
      seq: nextSeq,
      bySide,
      kind: 'forfeit',
      templateId: '',
      attackerId: '',
      targetId: '',
      damage: 0,
      summary: reason,
    },
  };
}

export function buildOnlineRematchResetRoom(params: {
  room: OnlineRoomPublicDoc;
  nowMs?: number;
}): OnlineRoomPublicDoc {
  const { room, nowMs = Date.now() } = params;
  if (room.status !== 'finished' || !room.guestParticipant) {
    throw new Error('La revancha solo está disponible al terminar un partido.');
  }
  const nextSeq = room.seq + 1;
  const nextMatchId = makeOnlineMatchId(room.code, nextSeq);

  return {
    ...room,
    matchId: nextMatchId,
    seq: nextSeq,
    status: 'mulligan',
    turnNumber: 1,
    activeSide: 'player',
    pendingTurnDraw: false,
    turnDeadlineMs: 0,
    hostReady: true,
    guestReady: true,
    hostMulliganDone: false,
    guestMulliganDone: false,
    hostRematch: false,
    guestRematch: false,
    hostLastSeenMs: nowMs,
    guestLastSeenMs: nowMs,
    winner: '',
    endReason: '',
    cardsPlayedCount: 0,
    aiCardsPlayedCount: 0,
    damageDealtToRival: 0,
    damageDealtToPlayer: 0,
    playerGoalsByTemplate: {},
    lastGoalScorer: null,
    combatLog: [
      {
        id: `onl-log-${nextSeq}`,
        turn: 1,
        side: 'system',
        message: '¡Revancha confirmada! Elijan su mano inicial.',
      },
    ],
    hostParticipant: {
      ...room.hostParticipant,
      golPoints: STARTING_GOL_POINTS,
      maxGolPoints: STARTING_GOL_POINTS,
      armor: 0,
      aura: STARTING_AURA,
      maxAura: STARTING_AURA,
      pitch: [],
      handCount: 4,
      deckCount: 26,
      graveyardCount: 0,
      usedCoachArmorThisTurn: false,
      usedCoachAttackThisTurn: false,
    },
    guestParticipant: {
      ...room.guestParticipant,
      golPoints: STARTING_GOL_POINTS,
      maxGolPoints: STARTING_GOL_POINTS,
      armor: 0,
      aura: STARTING_AURA,
      maxAura: STARTING_AURA,
      pitch: [],
      handCount: 4,
      deckCount: 26,
      graveyardCount: 0,
      usedCoachArmorThisTurn: false,
      usedCoachAttackThisTurn: false,
    },
    lastEvent: {
      seq: nextSeq,
      bySide: 'player',
      kind: 'rematch',
      templateId: '',
      attackerId: '',
      targetId: '',
      damage: 0,
      summary: '¡Comienza la revancha!',
    },
  };
}

export function getTurnSecondsRemaining(
  turnDeadlineMs: number,
  nowMs = Date.now(),
): number {
  if (!turnDeadlineMs || turnDeadlineMs <= 0) return ONLINE_TURN_SECONDS;
  return Math.max(0, Math.ceil((turnDeadlineMs - nowMs) / 1000));
}

export function canClaimOpponentAbandonment(params: {
  room: OnlineRoomPublicDoc;
  mySide: 'player' | 'ai';
  nowMs?: number;
}): boolean {
  const { room, mySide, nowMs = Date.now() } = params;
  if (room.status !== 'playing' && room.status !== 'mulligan') return false;
  const rivalLastSeen =
    mySide === 'player' ? room.guestLastSeenMs : room.hostLastSeenMs;
  if (!rivalLastSeen) return false;
  return nowMs - rivalLastSeen >= ONLINE_ABANDON_MS;
}

export function isEligibleOnlineTurnTimeout(params: {
  room: OnlineRoomPublicDoc;
  nowMs?: number;
}): boolean {
  const { room, nowMs = Date.now() } = params;
  if (room.status !== 'playing' || room.winner) return false;
  if (!room.turnDeadlineMs || room.turnDeadlineMs <= 0) return false;
  return nowMs >= room.turnDeadlineMs;
}

export function getOnlineCatalogCardsSummary(catalog: CatalogData): number {
  return getAllPlayableCards(catalog).length;
}
