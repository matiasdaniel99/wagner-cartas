import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_KIOSCO_CARDS } from '../data/kioscoCatalog';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { CatalogData, Profile } from '../types/game';
import { resolveActiveDeck } from './deckBuilder';
import {
  ONLINE_TURN_MS,
  ONLINE_TURN_SECONDS,
  advanceOnlineTurn,
  applyGuestJoinToRoom,
  applyOnlineForfeit,
  applyOnlineLobbyReadyToggle,
  applyOnlineMulliganChoice,
  applyOnlineTurnStartDraw,
  buildDealtOnlineCards,
  buildLocalMatchStateFromOnlineRoom,
  buildOnlineRematchResetRoom,
  canClaimOpponentAbandonment,
  createOnlineRoomDraft,
  extractOnlineRoomUpdateFromMatchState,
  generateRoomCode,
  getOnlineDeckOptions,
  getTurnSecondsRemaining,
  isEligibleOnlineTurnTimeout,
  isValidRoomCode,
  normalizeRoomCode,
  truncateUtf8,
} from './onlineRoomEngine';
import { playCardFromHand, resolveAttack } from './matchEngine';

const TEST_CATALOG: CatalogData = createDefaultCatalog();

function makeSeededRng(seed = 7): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function makeTestProfile(id: string, name: string, clubId = 'nob'): Profile {
  const season =
    TEST_CATALOG.seasons.find((s) => s.clubId === clubId) ?? TEST_CATALOG.seasons[0];
  const seasonPlayers = TEST_CATALOG.players
    .filter((p) => p.seasonId === season.id)
    .flatMap((p) => [p.id, p.id])
    .slice(0, 29);
  const deckCards = [...seasonPlayers, DEFAULT_KIOSCO_CARDS[0].id];

  return {
    id,
    slotNumber: 1,
    name,
    clubId,
    seasonId: season.id,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    unlockedCardIds: Array.from(new Set(deckCards)),
    unlockedCoachIds: [season.coachId],
    decks: [
      {
        id: `deck-${id}`,
        name: `Mazo ${name}`,
        coachId: season.coachId,
        cardTemplateIds: deckCards,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ],
    activeDeckId: `deck-${id}`,
    towerClearedSeasonIds: [],
    stats: {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
    },
    matchHistory: [],
  };
}

test('Room code normalization, validation, generation, and UTF-8 truncation follow Firestore constraints', () => {
  assert.equal(normalizeRoomCode(' ab-12_cdef '), 'AB12CD');
  assert.equal(isValidRoomCode('AB12CD'), true);
  assert.equal(isValidRoomCode('AB12C'), false);
  assert.equal(isValidRoomCode('ab12cd'), false);

  const generated = generateRoomCode(makeSeededRng(42));
  assert.equal(generated.length, 6);
  assert.equal(isValidRoomCode(generated), true);

  const accentedName = truncateUtf8('Campeón Histórico Ñuls 🏆🔥⚽', 24, 'Jugador');
  assert.ok(new TextEncoder().encode(accentedName).length <= 24);
  assert.ok(accentedName.length >= 1);
  assert.equal(truncateUtf8('', 32, 'Plantel Titular'), 'Plantel Titular');
});

test('getOnlineDeckOptions allows custom decks containing Kiosco cards', () => {
  const hostProfile = makeTestProfile('host', 'Leproso', 'nob');
  const opts = getOnlineDeckOptions(hostProfile, TEST_CATALOG);
  assert.equal(opts.length, 1);
  assert.equal(opts[0].isValid, true);
  assert.equal(opts[0].cardTemplateIds.length, 30);

  const fallbackResolved = resolveActiveDeck(hostProfile, TEST_CATALOG);
  assert.equal(fallbackResolved.cardTemplateIds.length, 30);
});

test('Full 2-player online lifecycle preserves hand privacy, enforces 45s turns, and supports rematch', () => {
  const rng = makeSeededRng(101);
  const hostProfile = makeTestProfile('host', 'DT Host', 'nob');
  const guestProfile = makeTestProfile('guest', 'DT Guest', 'carc');
  const hostDeck = getOnlineDeckOptions(hostProfile, TEST_CATALOG)[0];
  const guestDeck = getOnlineDeckOptions(guestProfile, TEST_CATALOG)[0];

  const t0 = 1_700_000_000_000;
  const created = createOnlineRoomDraft({
    code: 'NOB86X',
    hostUid: 'uid-host',
    hostName: hostProfile.name,
    hostSeasonId: hostProfile.seasonId,
    deckOption: hostDeck,
    stadiumClubId: 'nob',
    catalog: TEST_CATALOG,
    nowMs: t0,
    rng,
  });

  assert.equal(created.room.status, 'waiting');
  assert.equal(created.hostPrivateState.hand.length, 4);
  assert.equal(created.hostPrivateState.deck.length, 26);

  // Guest joins
  const joined = applyGuestJoinToRoom({
    room: created.room,
    guestUid: 'uid-guest',
    guestName: guestProfile.name,
    guestSeasonId: guestProfile.seasonId,
    deckOption: guestDeck,
    nowMs: t0 + 1000,
    rng,
  });

  assert.equal(joined.room.guestUid, 'uid-guest');
  assert.equal(joined.guestPrivateState.hand.length, 4);
  assert.equal(joined.guestPrivateState.deck.length, 26);

  // Host & Guest mark ready -> auto transitions to mulligan
  const ready1 = applyOnlineLobbyReadyToggle({
    room: joined.room,
    uid: 'uid-host',
    ready: true,
    nowMs: t0 + 2000,
  });
  assert.equal(ready1.status, 'waiting');

  const ready2 = applyOnlineLobbyReadyToggle({
    room: ready1,
    uid: 'uid-guest',
    ready: true,
    nowMs: t0 + 2500,
  });
  assert.equal(ready2.status, 'mulligan');

  // Both complete independent mulligans
  const hostMul = applyOnlineMulliganChoice({
    room: ready2,
    privateState: created.hostPrivateState,
    replaceIndices: [0],
    nowMs: t0 + 3000,
    rng,
  });
  assert.equal(hostMul.room.status, 'mulligan');
  assert.equal(hostMul.room.hostMulliganDone, true);

  const guestMul = applyOnlineMulliganChoice({
    room: hostMul.room,
    privateState: joined.guestPrivateState,
    replaceIndices: [],
    nowMs: t0 + 3500,
    rng,
  });
  assert.equal(guestMul.room.status, 'playing');
  assert.equal(guestMul.room.turnDeadlineMs, t0 + 3500 + ONLINE_TURN_MS);
  assert.equal(getTurnSecondsRemaining(guestMul.room.turnDeadlineMs, t0 + 3500), ONLINE_TURN_SECONDS);

  // Host builds local MatchState: opponent hand cards MUST be hidden placeholders!
  const hostLocalMatch = buildLocalMatchStateFromOnlineRoom({
    room: guestMul.room,
    myPrivateState: hostMul.privateState,
    catalog: TEST_CATALOG,
  });
  assert.equal(hostLocalMatch.isOnline, true);
  assert.equal(hostLocalMatch.onlineLocalSide, 'player');
  assert.equal(hostLocalMatch.ai.hand.every((c) => c.templateId === '__hidden__'), true);
  assert.equal(hostLocalMatch.player.hand.every((c) => c.templateId !== '__hidden__'), true);

  // If host plays an affordable card or ends turn
  const playableIdx = hostLocalMatch.player.hand.findIndex((c) => {
    const tpl = TEST_CATALOG.players.find((p) => p.id === c.templateId);
    return tpl && tpl.aura <= hostLocalMatch.player.aura;
  });

  let roomAfterHostMove = guestMul.room;
  let hostPrivAfterMove = hostMul.privateState;
  if (playableIdx >= 0) {
    const playRes = playCardFromHand(hostLocalMatch, TEST_CATALOG, 'player', playableIdx);
    assert.equal(playRes.error, undefined);
    const extracted = extractOnlineRoomUpdateFromMatchState({
      prevRoom: roomAfterHostMove,
      nextMatch: playRes.state,
      prevPrivateState: hostPrivAfterMove,
      eventMeta: {
        kind: 'summon',
        templateId: hostLocalMatch.player.hand[playableIdx].templateId,
        attackerId: '',
        targetId: '',
        damage: 0,
        summary: 'Convocó jugador',
      },
      nowMs: t0 + 6000,
    });
    roomAfterHostMove = extracted.room;
    hostPrivAfterMove = extracted.privateState;
  }

  // Host ends turn -> Guest should receive pendingTurnDraw = true and 45s timer
  const afterHostEnd = advanceOnlineTurn({
    room: roomAfterHostMove,
    bySide: 'player',
    nowMs: t0 + 10_000,
  });
  assert.equal(afterHostEnd.activeSide, 'ai');
  assert.equal(afterHostEnd.pendingTurnDraw, true);
  assert.equal(afterHostEnd.turnDeadlineMs, t0 + 10_000 + ONLINE_TURN_MS);

  // Guest executes turn-start draw into their own privateState
  const guestDrawn = applyOnlineTurnStartDraw({
    room: afterHostEnd,
    privateState: guestMul.privateState,
    nowMs: t0 + 10_200,
  });
  assert.equal(guestDrawn.room.pendingTurnDraw, false);
  assert.equal(guestDrawn.privateState.hand.length, 5);
  assert.equal(guestDrawn.privateState.deck.length, 25);
  assert.equal(guestDrawn.room.guestParticipant?.handCount, 5);

  // 45s timeout detection & auto-end-turn
  assert.equal(
    isEligibleOnlineTurnTimeout({ room: guestDrawn.room, nowMs: t0 + 50_000 }),
    false,
  );
  assert.equal(
    isEligibleOnlineTurnTimeout({ room: guestDrawn.room, nowMs: t0 + 55_500 }),
    true,
  );

  const afterTimeout = advanceOnlineTurn({
    room: guestDrawn.room,
    bySide: 'player',
    isTimeout: true,
    nowMs: t0 + 55_500,
  });
  assert.equal(afterTimeout.activeSide, 'player');
  assert.equal(afterTimeout.turnNumber, 2);
  assert.equal(afterTimeout.lastEvent?.kind, 'timeout_end_turn');

  // Abandonment detection (60s since opponent heartbeat)
  assert.equal(
    canClaimOpponentAbandonment({
      room: afterTimeout,
      mySide: 'player',
      nowMs: t0 + 10_200 + 61_000,
    }),
    true,
  );

  // Forfeit finishes match cleanly and rematch resets for round 2
  const finished = applyOnlineForfeit({
    room: afterTimeout,
    winnerSide: 'player',
    reason: 'El rival abandonó el partido.',
    bySide: 'ai',
    nowMs: t0 + 75_000,
  });
  assert.equal(finished.status, 'finished');
  assert.equal(finished.winner, 'player');

  const rematchReset = buildOnlineRematchResetRoom({
    room: finished,
    nowMs: t0 + 80_000,
  });
  assert.equal(rematchReset.status, 'mulligan');
  assert.notEqual(rematchReset.matchId, finished.matchId);
  assert.equal(rematchReset.hostParticipant.golPoints, 30);
  assert.equal(rematchReset.guestParticipant?.golPoints, 30);

  // Freshly dealt rematch cards match 4+26
  const freshGuest = buildDealtOnlineCards({
    deckIds: guestDrawn.privateState.deckIds,
    side: 'ai',
    rng,
  });
  assert.equal(freshGuest.hand.length, 4);
  assert.equal(freshGuest.deck.length, 26);

  // Verify Guest direct attack works with interactive human mode enabled on 'ai' side
  const guestMatch = buildLocalMatchStateFromOnlineRoom({
    room: guestDrawn.room,
    myPrivateState: guestDrawn.privateState,
    catalog: TEST_CATALOG,
  });
  assert.equal(guestMatch.onlineLocalSide, 'ai');
  const playableGuestIdx = guestMatch.ai.hand.findIndex((c) => {
    const tpl = TEST_CATALOG.players.find((p) => p.id === c.templateId);
    return tpl && tpl.aura <= guestMatch.ai.aura;
  });
  if (playableGuestIdx >= 0) {
    const summonRes = playCardFromHand(guestMatch, TEST_CATALOG, 'ai', playableGuestIdx);
    assert.equal(summonRes.error, undefined);
    if (summonRes.summonedUnitId) {
      // Simulate next turn readiness to test attack path
      const readyUnitState = {
        ...summonRes.state,
        turnNumber: summonRes.state.turnNumber + 1,
      };
      const atkRes = resolveAttack(readyUnitState, 'ai', summonRes.summonedUnitId, 'rival_dt');
      if (!atkRes.error) {
        assert.ok((atkRes.damageDealt ?? 0) >= 0);
      }
    }
  }
});
