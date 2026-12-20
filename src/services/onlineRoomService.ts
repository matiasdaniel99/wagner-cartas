import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  advanceOnlineTurn,
  applyGuestJoinToRoom,
  applyOnlineForfeit,
  applyOnlineLobbyDeckUpdate,
  applyOnlineLobbyReadyToggle,
  applyOnlineMulliganChoice,
  applyOnlineTurnStartDraw,
  buildDealtOnlineCards,
  buildOnlineRematchResetRoom,
  canClaimOpponentAbandonment,
  createOnlineRoomDraft,
  extractOnlineRoomUpdateFromMatchState,
  generateRoomCode,
  isEligibleOnlineTurnTimeout,
  isValidRoomCode,
  normalizeRoomCode,
  ONLINE_MAX_TURNS,
  OnlineDeckOption,
  OnlinePublicParticipant,
  OnlineRoomEvent,
  OnlineRoomPrivateState,
  OnlineRoomPublicDoc,
  truncateUtf8,
} from '../engine/onlineRoomEngine';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebaseClient';
import { CatalogData, CombatLogEntry, MatchState, MatchUnit } from '../types/game';

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      return value;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeIdField(raw: string, maxLen: number, fallback: string): string {
  const cleaned = String(raw ?? '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeMatchUnit(u: MatchUnit): MatchUnit {
  return {
    instanceId: u.instanceId,
    templateId: u.templateId,
    clubId: u.clubId ?? 'nob',
    name: u.name,
    position: u.position,
    baseAura: u.baseAura,
    baseAttack: u.baseAttack,
    baseDefense: u.baseDefense,
    tempAttackMod: u.tempAttackMod,
    tempDefenseMod: u.tempDefenseMod,
    persistentAttackBuff: u.persistentAttackBuff ?? 0,
    persistentDefenseBuff: u.persistentDefenseBuff ?? 0,
    damageTaken: u.damageTaken,
    effect: u.effect,
    effectDescription: u.effectDescription,
    rarity: u.rarity,
    photoId: u.photoId ?? '',
    summonedTurn: u.summonedTurn,
    hasAttackedThisTurn: u.hasAttackedThisTurn,
  };
}

function sanitizePublicParticipant(p: OnlinePublicParticipant): OnlinePublicParticipant {
  return {
    uid: p.uid,
    name: truncateUtf8(String(p.name ?? '').trim(), 24, 'Jugador'),
    clubId: sanitizeIdField(p.clubId, 32, 'nob'),
    seasonId: sanitizeIdField(p.seasonId, 48, 'nob-1990'),
    coachId: sanitizeIdField(p.coachId, 64, 'coach-nob-1990'),
    deckName: truncateUtf8(String(p.deckName ?? '').trim(), 32, 'Plantel Titular'),
    golPoints: Math.max(0, Math.min(30, Math.floor(p.golPoints))),
    maxGolPoints: 30,
    armor: Math.max(0, Math.min(50, Math.floor(p.armor))),
    aura: Math.max(0, Math.min(20, Math.floor(p.aura))),
    maxAura: Math.max(1, Math.min(10, Math.floor(p.maxAura))),
    pitch: p.pitch.slice(0, 7).map(sanitizeMatchUnit),
    handCount: Math.max(0, Math.min(10, Math.floor(p.handCount))),
    deckCount: Math.max(0, Math.min(30, Math.floor(p.deckCount))),
    graveyardCount: Math.max(0, Math.min(60, Math.floor(p.graveyardCount))),
    usedCoachArmorThisTurn: Boolean(p.usedCoachArmorThisTurn),
    usedCoachAttackThisTurn: Boolean(p.usedCoachAttackThisTurn),
  };
}

function sanitizeCombatLog(entries: CombatLogEntry[]): CombatLogEntry[] {
  return entries.slice(0, 40).map((e) => ({
    id: truncateUtf8(String(e.id || 'log'), 64, 'log'),
    turn: Math.max(1, Math.floor(e.turn)),
    side: e.side,
    message: truncateUtf8(String(e.message ?? ''), 240, ''),
  }));
}

function sanitizeEvent(ev: OnlineRoomEvent | null): OnlineRoomEvent | null {
  if (!ev) return null;
  return {
    seq: Math.max(0, Math.floor(ev.seq)),
    bySide: ev.bySide,
    kind: ev.kind,
    templateId: truncateUtf8(ev.templateId ?? '', 64, ''),
    attackerId: truncateUtf8(ev.attackerId ?? '', 64, ''),
    targetId: truncateUtf8(ev.targetId ?? '', 64, ''),
    damage: Math.max(0, Math.min(99, Math.floor(ev.damage ?? 0))),
    summary: truncateUtf8(ev.summary ?? '', 160, ''),
  };
}

export function sanitizeRoomForWrite(room: OnlineRoomPublicDoc): Record<string, unknown> {
  return stripUndefinedDeep({
    code: room.code,
    matchId: truncateUtf8(room.matchId, 64, `online-${room.code}`),
    status: room.status,
    seq: Math.max(0, Math.min(100000, Math.floor(room.seq))),
    hostUid: room.hostUid,
    guestUid: room.guestUid,
    stadiumClubId: sanitizeIdField(room.stadiumClubId, 32, 'nob'),
    turnNumber: Math.max(1, Math.min(ONLINE_MAX_TURNS, Math.floor(room.turnNumber))),
    maxTurns: ONLINE_MAX_TURNS,
    activeSide: room.activeSide,
    pendingTurnDraw: Boolean(room.pendingTurnDraw),
    turnDeadlineMs: Math.max(0, Math.floor(room.turnDeadlineMs)),
    hostReady: Boolean(room.hostReady),
    guestReady: Boolean(room.guestReady),
    hostMulliganDone: Boolean(room.hostMulliganDone),
    guestMulliganDone: Boolean(room.guestMulliganDone),
    hostRematch: Boolean(room.hostRematch),
    guestRematch: Boolean(room.guestRematch),
    hostLastSeenMs: Math.max(0, Math.floor(room.hostLastSeenMs)),
    guestLastSeenMs: Math.max(0, Math.floor(room.guestLastSeenMs)),
    winner: room.winner,
    endReason: truncateUtf8(room.endReason ?? '', 240, ''),
    cardsPlayedCount: Math.max(0, Math.min(200, Math.floor(room.cardsPlayedCount))),
    aiCardsPlayedCount: Math.max(0, Math.min(200, Math.floor(room.aiCardsPlayedCount))),
    damageDealtToRival: Math.max(0, Math.min(200, Math.floor(room.damageDealtToRival))),
    damageDealtToPlayer: Math.max(0, Math.min(200, Math.floor(room.damageDealtToPlayer))),
    playerGoalsByTemplate: room.playerGoalsByTemplate ?? {},
    ...(room.lastGoalScorer
      ? {
          lastGoalScorer: {
            templateId: truncateUtf8(String(room.lastGoalScorer.templateId ?? ''), 64, ''),
            name: truncateUtf8(String(room.lastGoalScorer.name ?? ''), 64, ''),
            side: room.lastGoalScorer.side,
            goals: Math.max(0, Math.min(50, Math.floor(room.lastGoalScorer.goals ?? 0))),
          },
        }
      : {}),
    combatLog: sanitizeCombatLog(room.combatLog),
    hostParticipant: sanitizePublicParticipant(room.hostParticipant),
    ...(room.guestParticipant
      ? { guestParticipant: sanitizePublicParticipant(room.guestParticipant) }
      : {}),
    ...(room.lastEvent ? { lastEvent: sanitizeEvent(room.lastEvent) } : {}),
  });
}

export function sanitizePrivateForWrite(priv: OnlineRoomPrivateState): Record<string, unknown> {
  return {
    ...stripUndefinedDeep({
      uid: priv.uid,
      roomCode: priv.roomCode,
      matchId: truncateUtf8(priv.matchId, 64, `online-${priv.roomCode}`),
      side: priv.side,
      deckIds: priv.deckIds.slice(0, 30),
      deck: priv.deck.slice(0, 30),
      hand: priv.hand.slice(0, 10),
    }),
    updatedAt: serverTimestamp(),
  };
}

function hydrateRoomDoc(raw: Record<string, unknown>): OnlineRoomPublicDoc {
  const docObj = raw as unknown as OnlineRoomPublicDoc;
  return {
    ...docObj,
    guestParticipant: docObj.guestParticipant ?? null,
    lastGoalScorer: docObj.lastGoalScorer ?? null,
    lastEvent: docObj.lastEvent ?? null,
  };
}

export async function createOnlineRoom(params: {
  hostUid: string;
  hostName: string;
  hostSeasonId: string;
  deckOption: OnlineDeckOption;
  stadiumClubId: string;
  catalog: CatalogData;
}): Promise<{ code: string; room: OnlineRoomPublicDoc; privateState: OnlineRoomPrivateState }> {
  let chosenCode = '';
  let lastReadError: unknown = null;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generateRoomCode();
    const ref = doc(db, 'onlineRooms', candidate);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        chosenCode = candidate;
        break;
      }
    } catch (err) {
      lastReadError = err;
      // If read returned permission-denied because an active full room already exists with that code, retry another code
      continue;
    }
  }
  if (!chosenCode) {
    const errCode =
      typeof lastReadError === 'object' && lastReadError !== null && 'code' in lastReadError
        ? String((lastReadError as { code?: unknown }).code)
        : '';
    if (errCode === 'unavailable' || errCode === 'failed-precondition') {
      throw new Error('Sin conexión con el servidor. Verificá tu internet e intentá de nuevo.');
    }
    if (errCode === 'unauthenticated' || errCode === 'permission-denied') {
      throw new Error(
        'No se pudo validar tu cuenta para generar un código de sala. Cerrá sesión, volvé a entrar con Google y probá de nuevo.',
      );
    }
    throw new Error('No se pudo generar un código de sala libre. Probá de nuevo.');
  }

  const draft = createOnlineRoomDraft({
    code: chosenCode,
    hostUid: params.hostUid,
    hostName: params.hostName,
    hostSeasonId: params.hostSeasonId,
    deckOption: params.deckOption,
    stadiumClubId: params.stadiumClubId,
    catalog: params.catalog,
  });

  const roomPath = `onlineRooms/${chosenCode}`;
  const privPath = `onlineRooms/${chosenCode}/privateState/${params.hostUid}`;
  const roomRef = doc(db, 'onlineRooms', chosenCode);
  const privRef = doc(db, 'onlineRooms', chosenCode, 'privateState', params.hostUid);
  const roomPayload = {
    ...sanitizeRoomForWrite(draft.room),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const privPayload = sanitizePrivateForWrite(draft.hostPrivateState);

  try {
    await setDoc(roomRef, roomPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, roomPath);
  }

  try {
    await setDoc(privRef, privPayload);
    return {
      code: chosenCode,
      room: draft.room,
      privateState: draft.hostPrivateState,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, privPath);
  }
}

export async function joinOnlineRoomByCode(params: {
  rawCode: string;
  guestUid: string;
  guestName: string;
  guestSeasonId: string;
  deckOption: OnlineDeckOption;
}): Promise<{ code: string; room: OnlineRoomPublicDoc; privateState: OnlineRoomPrivateState }> {
  const code = normalizeRoomCode(params.rawCode);
  if (!isValidRoomCode(code)) {
    throw new Error('El código debe tener exactamente 6 letras o números (ej: NOB86X).');
  }

  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  const privRef = doc(db, 'onlineRooms', code, 'privateState', params.guestUid);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error(`No existe ninguna sala activa con el código ${code}.`);
      }
      const existingRoom = hydrateRoomDoc(snap.data());
      if (existingRoom.hostUid === params.guestUid || existingRoom.guestUid === params.guestUid) {
        const privSnap = await tx.get(privRef);
        if (privSnap.exists()) {
          return {
            code,
            room: existingRoom,
            privateState: privSnap.data() as OnlineRoomPrivateState,
          };
        }
        throw new Error('Ya sos el anfitrión de esta sala.');
      }

      const joined = applyGuestJoinToRoom({
        room: existingRoom,
        guestUid: params.guestUid,
        guestName: params.guestName,
        guestSeasonId: params.guestSeasonId,
        deckOption: params.deckOption,
      });

      const payload = sanitizeRoomForWrite(joined.room);
      tx.update(roomRef, {
        guestUid: payload.guestUid,
        guestParticipant: payload.guestParticipant,
        guestLastSeenMs: payload.guestLastSeenMs,
        combatLog: payload.combatLog,
        seq: payload.seq,
        updatedAt: serverTimestamp(),
      });
      tx.set(privRef, sanitizePrivateForWrite(joined.guestPrivateState));
      return {
        code,
        room: joined.room,
        privateState: joined.guestPrivateState,
      };
    });
  } catch (error) {
    if (error instanceof Error && !error.message.startsWith('{')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, roomPath);
  }
}

export async function updateOnlineLobbyDeck(params: {
  code: string;
  uid: string;
  deckOption: OnlineDeckOption;
  seasonId: string;
}): Promise<void> {
  const roomPath = `onlineRooms/${params.code}`;
  const roomRef = doc(db, 'onlineRooms', params.code);
  const privRef = doc(db, 'onlineRooms', params.code, 'privateState', params.uid);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('La sala no existe.');
      const room = hydrateRoomDoc(snap.data());
      const res = applyOnlineLobbyDeckUpdate({
        room,
        uid: params.uid,
        deckOption: params.deckOption,
        seasonId: params.seasonId,
      });
      const clean = sanitizeRoomForWrite(res.room);
      if (room.hostUid === params.uid) {
        tx.update(roomRef, {
          hostParticipant: clean.hostParticipant,
          hostReady: clean.hostReady,
          hostLastSeenMs: clean.hostLastSeenMs,
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(roomRef, {
          guestParticipant: clean.guestParticipant,
          guestReady: clean.guestReady,
          guestLastSeenMs: clean.guestLastSeenMs,
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      }
      tx.update(privRef, {
        ...stripUndefinedDeep({
          matchId: truncateUtf8(res.privateState.matchId, 64, `online-${params.code}`),
          deckIds: res.privateState.deckIds.slice(0, 30),
          deck: res.privateState.deck.slice(0, 30),
          hand: res.privateState.hand.slice(0, 10),
        }),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function toggleOnlineReady(params: {
  code: string;
  uid: string;
  ready: boolean;
}): Promise<void> {
  const roomPath = `onlineRooms/${params.code}`;
  const roomRef = doc(db, 'onlineRooms', params.code);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('La sala no existe.');
      const room = hydrateRoomDoc(snap.data());
      const next = applyOnlineLobbyReadyToggle({
        room,
        uid: params.uid,
        ready: params.ready,
      });
      const clean = sanitizeRoomForWrite(next);
      tx.update(roomRef, {
        hostReady: clean.hostReady,
        guestReady: clean.guestReady,
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        status: clean.status,
        combatLog: clean.combatLog,
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function cancelWaitingOnlineRoom(code: string, hostUid: string): Promise<void> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = hydrateRoomDoc(snap.data());
      if (room.hostUid !== hostUid || room.status !== 'waiting') return;
      tx.update(roomRef, {
        status: 'abandoned',
        endReason: 'El anfitrión cerró la sala.',
        seq: room.seq + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function submitOnlineMulligan(params: {
  code: string;
  uid: string;
  replaceIndices: number[];
}): Promise<void> {
  const roomPath = `onlineRooms/${params.code}`;
  const roomRef = doc(db, 'onlineRooms', params.code);
  const privRef = doc(db, 'onlineRooms', params.code, 'privateState', params.uid);

  try {
    await runTransaction(db, async (tx) => {
      const [roomSnap, privSnap] = await Promise.all([
        tx.get(roomRef),
        tx.get(privRef),
      ]);
      if (!roomSnap.exists() || !privSnap.exists()) {
        throw new Error('No se encontró la sala o tu mano privada.');
      }
      const room = hydrateRoomDoc(roomSnap.data());
      const priv = privSnap.data() as OnlineRoomPrivateState;
      const isHost = priv.side === 'player';
      if ((isHost && room.hostMulliganDone) || (!isHost && room.guestMulliganDone)) {
        return;
      }

      const res = applyOnlineMulliganChoice({
        room,
        privateState: priv,
        replaceIndices: params.replaceIndices,
      });
      const clean = sanitizeRoomForWrite(res.room);

      if (isHost) {
        tx.update(roomRef, {
          hostMulliganDone: clean.hostMulliganDone,
          hostParticipant: clean.hostParticipant,
          hostLastSeenMs: clean.hostLastSeenMs,
          status: clean.status,
          turnDeadlineMs: clean.turnDeadlineMs,
          pendingTurnDraw: clean.pendingTurnDraw,
          combatLog: clean.combatLog,
          ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(roomRef, {
          guestMulliganDone: clean.guestMulliganDone,
          guestParticipant: clean.guestParticipant,
          guestLastSeenMs: clean.guestLastSeenMs,
          status: clean.status,
          turnDeadlineMs: clean.turnDeadlineMs,
          pendingTurnDraw: clean.pendingTurnDraw,
          combatLog: clean.combatLog,
          ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(privRef, {
        ...stripUndefinedDeep({
          matchId: truncateUtf8(res.privateState.matchId, 64, `online-${params.code}`),
          deckIds: res.privateState.deckIds.slice(0, 30),
          deck: res.privateState.deck.slice(0, 30),
          hand: res.privateState.hand.slice(0, 10),
        }),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function claimOnlineTurnStartDraw(code: string, uid: string): Promise<void> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  const privRef = doc(db, 'onlineRooms', code, 'privateState', uid);

  try {
    await runTransaction(db, async (tx) => {
      const [roomSnap, privSnap] = await Promise.all([
        tx.get(roomRef),
        tx.get(privRef),
      ]);
      if (!roomSnap.exists() || !privSnap.exists()) return;
      const room = hydrateRoomDoc(roomSnap.data());
      const priv = privSnap.data() as OnlineRoomPrivateState;
      if (
        room.status !== 'playing' ||
        !room.pendingTurnDraw ||
        room.activeSide !== priv.side
      ) {
        return;
      }

      const res = applyOnlineTurnStartDraw({ room, privateState: priv });
      const clean = sanitizeRoomForWrite(res.room);
      if (priv.side === 'player') {
        tx.update(roomRef, {
          pendingTurnDraw: clean.pendingTurnDraw,
          hostParticipant: clean.hostParticipant,
          hostLastSeenMs: clean.hostLastSeenMs,
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(roomRef, {
          pendingTurnDraw: clean.pendingTurnDraw,
          guestParticipant: clean.guestParticipant,
          guestLastSeenMs: clean.guestLastSeenMs,
          seq: clean.seq,
          updatedAt: serverTimestamp(),
        });
      }
      tx.update(privRef, {
        ...stripUndefinedDeep({
          matchId: truncateUtf8(res.privateState.matchId, 64, `online-${code}`),
          deckIds: res.privateState.deckIds.slice(0, 30),
          deck: res.privateState.deck.slice(0, 30),
          hand: res.privateState.hand.slice(0, 10),
        }),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function commitOnlineMatchAction(params: {
  code: string;
  uid: string;
  expectedSeq: number;
  nextMatch: MatchState;
  eventMeta: Omit<OnlineRoomEvent, 'seq' | 'bySide'>;
}): Promise<boolean> {
  const roomPath = `onlineRooms/${params.code}`;
  const roomRef = doc(db, 'onlineRooms', params.code);
  const privRef = doc(db, 'onlineRooms', params.code, 'privateState', params.uid);

  try {
    return await runTransaction(db, async (tx) => {
      const [roomSnap, privSnap] = await Promise.all([
        tx.get(roomRef),
        tx.get(privRef),
      ]);
      if (!roomSnap.exists() || !privSnap.exists()) return false;
      const room = hydrateRoomDoc(roomSnap.data());
      const priv = privSnap.data() as OnlineRoomPrivateState;

      if (
        room.status !== 'playing' ||
        room.seq !== params.expectedSeq ||
        room.activeSide !== priv.side
      ) {
        return false;
      }

      const updated = extractOnlineRoomUpdateFromMatchState({
        prevRoom: room,
        nextMatch: params.nextMatch,
        prevPrivateState: priv,
        eventMeta: params.eventMeta,
      });
      const clean = sanitizeRoomForWrite(updated.room);

      tx.update(roomRef, {
        status: clean.status,
        turnNumber: clean.turnNumber,
        activeSide: clean.activeSide,
        pendingTurnDraw: clean.pendingTurnDraw,
        turnDeadlineMs: clean.turnDeadlineMs,
        winner: clean.winner,
        endReason: clean.endReason,
        cardsPlayedCount: clean.cardsPlayedCount,
        aiCardsPlayedCount: clean.aiCardsPlayedCount,
        damageDealtToRival: clean.damageDealtToRival,
        damageDealtToPlayer: clean.damageDealtToPlayer,
        playerGoalsByTemplate: clean.playerGoalsByTemplate,
        ...(clean.lastGoalScorer ? { lastGoalScorer: clean.lastGoalScorer } : {}),
        combatLog: clean.combatLog,
        hostParticipant: clean.hostParticipant,
        ...(clean.guestParticipant ? { guestParticipant: clean.guestParticipant } : {}),
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });

      tx.update(privRef, {
        ...stripUndefinedDeep({
          matchId: truncateUtf8(updated.privateState.matchId, 64, `online-${params.code}`),
          deckIds: updated.privateState.deckIds.slice(0, 30),
          deck: updated.privateState.deck.slice(0, 30),
          hand: updated.privateState.hand.slice(0, 10),
        }),
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function submitOnlineEndTurn(params: {
  code: string;
  uid: string;
  expectedSeq: number;
}): Promise<boolean> {
  const roomPath = `onlineRooms/${params.code}`;
  const roomRef = doc(db, 'onlineRooms', params.code);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = hydrateRoomDoc(snap.data());
      const mySide: 'player' | 'ai' = room.hostUid === params.uid ? 'player' : 'ai';
      if (
        room.status !== 'playing' ||
        room.seq !== params.expectedSeq ||
        room.activeSide !== mySide
      ) {
        return false;
      }

      const nextRoom = advanceOnlineTurn({ room, bySide: mySide, isTimeout: false });
      const clean = sanitizeRoomForWrite(nextRoom);
      tx.update(roomRef, {
        status: clean.status,
        turnNumber: clean.turnNumber,
        activeSide: clean.activeSide,
        pendingTurnDraw: clean.pendingTurnDraw,
        turnDeadlineMs: clean.turnDeadlineMs,
        winner: clean.winner,
        endReason: clean.endReason,
        combatLog: clean.combatLog,
        hostParticipant: clean.hostParticipant,
        ...(clean.guestParticipant ? { guestParticipant: clean.guestParticipant } : {}),
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function claimOnlineTurnTimeout(code: string, uid: string): Promise<boolean> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = hydrateRoomDoc(snap.data());
      if (!isEligibleOnlineTurnTimeout({ room })) return false;
      const mySide: 'player' | 'ai' = room.hostUid === uid ? 'player' : 'ai';
      const nextRoom = advanceOnlineTurn({ room, bySide: mySide, isTimeout: true });
      const clean = sanitizeRoomForWrite(nextRoom);
      tx.update(roomRef, {
        status: clean.status,
        turnNumber: clean.turnNumber,
        activeSide: clean.activeSide,
        pendingTurnDraw: clean.pendingTurnDraw,
        turnDeadlineMs: clean.turnDeadlineMs,
        winner: clean.winner,
        endReason: clean.endReason,
        combatLog: clean.combatLog,
        hostParticipant: clean.hostParticipant,
        ...(clean.guestParticipant ? { guestParticipant: clean.guestParticipant } : {}),
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function forfeitOnlineRoom(code: string, uid: string): Promise<void> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = hydrateRoomDoc(snap.data());
      if (room.status !== 'mulligan' && room.status !== 'playing') return;
      const mySide: 'player' | 'ai' = room.hostUid === uid ? 'player' : 'ai';
      const winnerSide: 'player' | 'ai' = mySide === 'player' ? 'ai' : 'player';
      const leaverName =
        mySide === 'player'
          ? room.hostParticipant.name
          : room.guestParticipant?.name ?? 'Rival';

      const nextRoom = applyOnlineForfeit({
        room,
        winnerSide,
        bySide: mySide,
        reason: `${leaverName} abandonó el partido.`,
      });
      const clean = sanitizeRoomForWrite(nextRoom);
      tx.update(roomRef, {
        status: clean.status,
        turnNumber: clean.turnNumber,
        activeSide: clean.activeSide,
        pendingTurnDraw: clean.pendingTurnDraw,
        turnDeadlineMs: clean.turnDeadlineMs,
        winner: clean.winner,
        endReason: clean.endReason,
        combatLog: clean.combatLog,
        hostParticipant: clean.hostParticipant,
        ...(clean.guestParticipant ? { guestParticipant: clean.guestParticipant } : {}),
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function claimOnlineAbandonmentVictory(code: string, uid: string): Promise<boolean> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = hydrateRoomDoc(snap.data());
      const mySide: 'player' | 'ai' = room.hostUid === uid ? 'player' : 'ai';
      if (!canClaimOpponentAbandonment({ room, mySide })) return false;

      const rivalName =
        mySide === 'player'
          ? room.guestParticipant?.name ?? 'Rival'
          : room.hostParticipant.name;
      const nextRoom = applyOnlineForfeit({
        room,
        winnerSide: mySide,
        bySide: mySide,
        reason: `Victoria por desconexión prolongada de ${rivalName}.`,
      });
      const clean = sanitizeRoomForWrite(nextRoom);
      tx.update(roomRef, {
        status: clean.status,
        turnNumber: clean.turnNumber,
        activeSide: clean.activeSide,
        pendingTurnDraw: clean.pendingTurnDraw,
        turnDeadlineMs: clean.turnDeadlineMs,
        winner: clean.winner,
        endReason: clean.endReason,
        combatLog: clean.combatLog,
        hostParticipant: clean.hostParticipant,
        ...(clean.guestParticipant ? { guestParticipant: clean.guestParticipant } : {}),
        hostLastSeenMs: clean.hostLastSeenMs,
        guestLastSeenMs: clean.guestLastSeenMs,
        ...(clean.lastEvent ? { lastEvent: clean.lastEvent } : {}),
        seq: clean.seq,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function voteOnlineRematch(code: string, uid: string): Promise<void> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    let shouldReset = false;
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = hydrateRoomDoc(snap.data());
      if (room.status !== 'finished' || !room.guestUid) return;
      const isHost = room.hostUid === uid;
      const nowMs = Date.now();
      if (isHost) {
        tx.update(roomRef, {
          hostRematch: true,
          hostLastSeenMs: nowMs,
          updatedAt: serverTimestamp(),
        });
        shouldReset = Boolean(room.guestRematch);
      } else {
        tx.update(roomRef, {
          guestRematch: true,
          guestLastSeenMs: nowMs,
          updatedAt: serverTimestamp(),
        });
        shouldReset = Boolean(room.hostRematch);
      }
    });

    if (shouldReset) {
      await triggerOnlineRematchReset(code);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function triggerOnlineRematchReset(code: string): Promise<void> {
  const roomPath = `onlineRooms/${code}`;
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = hydrateRoomDoc(snap.data());
      if (
        room.status !== 'finished' ||
        !room.hostRematch ||
        !room.guestRematch ||
        !room.guestParticipant
      ) {
        return;
      }
      const reset = buildOnlineRematchResetRoom({ room });
      const clean = sanitizeRoomForWrite(reset);
      tx.update(roomRef, {
        ...clean,
        ...(clean.lastGoalScorer ? {} : { lastGoalScorer: deleteField() }),
        ...(clean.lastEvent ? {} : { lastEvent: deleteField() }),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export async function dealOnlineRematchPrivateCards(params: {
  code: string;
  uid: string;
  targetMatchId: string;
}): Promise<void> {
  const privPath = `onlineRooms/${params.code}/privateState/${params.uid}`;
  const privRef = doc(db, 'onlineRooms', params.code, 'privateState', params.uid);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(privRef);
      if (!snap.exists()) return;
      const priv = snap.data() as OnlineRoomPrivateState;
      if (priv.matchId === params.targetMatchId) return;
      const dealt = buildDealtOnlineCards({
        deckIds: priv.deckIds,
        side: priv.side,
      });
      tx.update(privRef, {
        ...stripUndefinedDeep({
          matchId: truncateUtf8(params.targetMatchId, 64, `online-${params.code}`),
          deckIds: priv.deckIds.slice(0, 30),
          deck: dealt.deck.slice(0, 30),
          hand: dealt.hand.slice(0, 10),
        }),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, privPath);
  }
}

export async function sendOnlineHeartbeat(
  code: string,
  uid: string,
  side: 'player' | 'ai',
): Promise<void> {
  const roomRef = doc(db, 'onlineRooms', code);
  try {
    await updateDoc(
      roomRef,
      side === 'player'
        ? { hostLastSeenMs: Date.now(), updatedAt: serverTimestamp() }
        : { guestLastSeenMs: Date.now(), updatedAt: serverTimestamp() },
    );
  } catch {
    // Non-fatal background heartbeat
  }
}

export async function fetchOnlinePrivateState(
  code: string,
  uid: string,
): Promise<OnlineRoomPrivateState | null> {
  const privPath = `onlineRooms/${code}/privateState/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'onlineRooms', code, 'privateState', uid));
    return snap.exists() ? (snap.data() as OnlineRoomPrivateState) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privPath);
  }
}

export async function findActiveOnlineRoomsForUser(
  uid: string,
): Promise<OnlineRoomPublicDoc[]> {
  try {
    const [hostSnap, guestSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'onlineRooms'), where('hostUid', '==', uid), limit(5)),
      ),
      getDocs(
        query(collection(db, 'onlineRooms'), where('guestUid', '==', uid), limit(5)),
      ),
    ]);
    const map = new Map<string, OnlineRoomPublicDoc>();
    for (const d of [...hostSnap.docs, ...guestSnap.docs]) {
      const room = hydrateRoomDoc(d.data());
      if (room.status === 'waiting' || room.status === 'mulligan' || room.status === 'playing') {
        map.set(room.code, room);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.hostLastSeenMs - a.hostLastSeenMs);
  } catch {
    return [];
  }
}

export function subscribeToOnlineRoom(
  code: string,
  onRoom: (room: OnlineRoomPublicDoc | null) => void,
  onError?: (err: Error) => void,
): () => void {
  const roomPath = `onlineRooms/${code}`;
  return onSnapshot(
    doc(db, 'onlineRooms', code),
    (snap) => {
      onRoom(snap.exists() ? hydrateRoomDoc(snap.data()) : null);
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        handleFirestoreError(err, OperationType.GET, roomPath);
      }
    },
  );
}

export function subscribeToOnlinePrivateState(
  code: string,
  uid: string,
  onState: (state: OnlineRoomPrivateState | null) => void,
  onError?: (err: Error) => void,
): () => void {
  const privPath = `onlineRooms/${code}/privateState/${uid}`;
  return onSnapshot(
    doc(db, 'onlineRooms', code, 'privateState', uid),
    (snap) => {
      onState(snap.exists() ? (snap.data() as OnlineRoomPrivateState) : null);
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        handleFirestoreError(err, OperationType.GET, privPath);
      }
    },
  );
}
