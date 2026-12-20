import assert from 'node:assert/strict';
import test from 'node:test';
import { FieldValue, serverTimestamp } from 'firebase/firestore';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { createOnlineRoomDraft, getOnlineDeckOptions } from '../engine/onlineRoomEngine';
import { Profile } from '../types/game';
import { sanitizePrivateForWrite, sanitizeRoomForWrite } from './onlineRoomService';

const TEST_CATALOG = createDefaultCatalog();

function makeProfile(): Profile {
  const season = TEST_CATALOG.seasons[0];
  const cards = TEST_CATALOG.players
    .filter((p) => p.seasonId === season.id)
    .flatMap((p) => [p.id, p.id])
    .slice(0, 30);
  return {
    id: 'slot-1',
    slotNumber: 1,
    name: 'Campeón Ñuls 🏆🔥',
    clubId: season.clubId,
    seasonId: season.id,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    unlockedCardIds: Array.from(new Set(cards)),
    unlockedCoachIds: [season.coachId],
    decks: [
      {
        id: 'd1',
        name: 'Plantel Campeón Histórico Internacional',
        coachId: season.coachId,
        cardTemplateIds: cards,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ],
    activeDeckId: 'd1',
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

test('sanitizePrivateForWrite preserves Firestore serverTimestamp FieldValue sentinel and enforces exact schema keys', () => {
  const profile = makeProfile();
  const deckOption = getOnlineDeckOptions(profile, TEST_CATALOG)[0];
  const draft = createOnlineRoomDraft({
    code: 'QX3YSZ',
    hostUid: 'iU3R2J7QFJSXioHwWMrPtOAcfW12',
    hostName: profile.name,
    hostSeasonId: profile.seasonId,
    deckOption,
    stadiumClubId: seasonClub(profile.clubId),
    catalog: TEST_CATALOG,
  });

  assert.equal(draft.room.maxTurns, 30);
  const cleanRoom = sanitizeRoomForWrite(draft.room);
  assert.equal(cleanRoom.maxTurns, 30);
  const hostP = cleanRoom.hostParticipant as Record<string, unknown>;
  assert.ok(new TextEncoder().encode(String(hostP.name)).length <= 24);
  assert.ok(new TextEncoder().encode(String(hostP.deckName)).length <= 32);
  assert.equal(Object.keys(cleanRoom).length, 29);
  assert.equal('guestParticipant' in cleanRoom, false);
  assert.equal('lastGoalScorer' in cleanRoom, false);
  assert.equal('lastEvent' in cleanRoom, false);

  const cleanPriv = sanitizePrivateForWrite(draft.hostPrivateState);
  assert.deepEqual(
    Object.keys(cleanPriv).sort(),
    ['deck', 'deckIds', 'hand', 'matchId', 'roomCode', 'side', 'uid', 'updatedAt'],
  );
  assert.ok(
    cleanPriv.updatedAt instanceof FieldValue,
    'updatedAt must remain a genuine Firestore FieldValue sentinel (not a flattened plain object)',
  );
  assert.equal((cleanPriv.updatedAt as FieldValue).isEqual(serverTimestamp()), true);
});

function seasonClub(clubId: string): string {
  return clubId || 'nob';
}
