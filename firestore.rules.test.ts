import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'),
);

const SERVER_TIME = Symbol('SERVER_TIME');

interface MockAuth {
  uid: string;
  email: string;
  emailVerified: boolean;
}

const VALID_AUTH: MockAuth = {
  uid: 'user_123',
  email: 'dt@wagnercartas.com',
  emailVerified: true,
};

function isValidId(id: unknown): id is string {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= 128 &&
    /^[a-zA-Z0-9_-]+$/.test(id)
  );
}

function isValidSlotId(id: unknown): id is string {
  return typeof id === 'string' && id.length === 6 && /^slot-[123]$/.test(id);
}

function validateCloudVaultWrite(
  auth: MockAuth | null,
  userId: string,
  data: Record<string, unknown>,
  operation: 'create' | 'update',
  existingData?: Record<string, unknown>,
): boolean {
  if (!auth || !auth.emailVerified || auth.uid !== userId || !isValidId(userId)) {
    return false;
  }
  const required = ['uid', 'soundEnabled', 'activeProfileId', 'slots', 'createdAt', 'updatedAt'];
  const keys = Object.keys(data);
  if (!required.every((k) => keys.includes(k)) || !keys.every((k) => required.includes(k))) {
    return false;
  }
  if (
    data.uid !== auth.uid ||
    typeof data.soundEnabled !== 'boolean' ||
    typeof data.activeProfileId !== 'string' ||
    !/^(slot-[123])?$/.test(data.activeProfileId) ||
    !data.slots ||
    typeof data.slots !== 'object' ||
    Array.isArray(data.slots)
  ) {
    return false;
  }

  const slots = data.slots as Record<string, unknown>;
  const slotKeys = Object.keys(slots);
  if (!slotKeys.every((k) => ['slot-1', 'slot-2', 'slot-3'].includes(k))) {
    return false;
  }
  for (const sk of slotKeys) {
    const slot = slots[sk] as Record<string, unknown> | undefined;
    if (!slot || typeof slot !== 'object' || Array.isArray(slot)) return false;
    const reqSlot = [
      'id',
      'slotNumber',
      'name',
      'unlockedCardIds',
      'unlockedCoachIds',
      'decks',
      'towerClearedSeasonIds',
      'matchHistory',
      'chronicles',
    ];
    if (!reqSlot.every((k) => k in slot)) return false;
    if (slot.id !== sk || ![1, 2, 3].includes(Number(slot.slotNumber))) return false;
    if (typeof slot.name !== 'string' || slot.name.length < 1 || slot.name.length > 32) {
      return false;
    }
    if (typeof slot.avatarPhotoId === 'string' && slot.avatarPhotoId.length > 64) {
      return false;
    }
    if (
      !Array.isArray(slot.unlockedCardIds) ||
      slot.unlockedCardIds.length > 1200 ||
      !Array.isArray(slot.unlockedCoachIds) ||
      slot.unlockedCoachIds.length > 120 ||
      !Array.isArray(slot.decks) ||
      slot.decks.length > 15 ||
      !Array.isArray(slot.towerClearedSeasonIds) ||
      slot.towerClearedSeasonIds.length > 120 ||
      !Array.isArray(slot.matchHistory) ||
      slot.matchHistory.length > 30 ||
      !Array.isArray(slot.chronicles) ||
      slot.chronicles.length > 10
    ) {
      return false;
    }
  }

  if (operation === 'create') {
    return data.createdAt === SERVER_TIME && data.updatedAt === SERVER_TIME;
  }
  if (!existingData) return false;
  return (
    data.uid === existingData.uid &&
    data.createdAt === existingData.createdAt &&
    data.updatedAt === SERVER_TIME
  );
}

function buildValidSlot(): Record<string, unknown> {
  return {
    id: 'slot-1',
    slotNumber: 1,
    name: 'Campeon',
    clubId: 'nob',
    seasonId: 'nob-1990',
    unlockedCardIds: ['nob-1990-01'],
    unlockedCoachIds: ['coach-nob-1990'],
    decks: [{ id: 'd1', name: 'Titular', coachId: 'coach-nob-1990', cardTemplateIds: [] }],
    activeDeckId: 'd1',
    towerClearedSeasonIds: [],
    tutorialCompleted: false,
    tutorialTrophyUnlocked: false,
    stats: {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
    },
    matchHistory: [],
    chronicles: [],
  };
}

function buildValidVault(): Record<string, unknown> {
  return {
    uid: VALID_AUTH.uid,
    soundEnabled: true,
    activeProfileId: 'slot-1',
    slots: { 'slot-1': buildValidSlot() },
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };
}

test('Blueprint defines CloudVault v2 under /cloudVault/{userId}', () => {
  assert.ok(blueprint.entities.CloudVault);
  assert.ok(blueprint.firestore['/cloudVault/{userId}']);
});

test('Dirty Dozen #1-#6: unauthenticated, unverified email, cross-tenant, UID spoofing, ghost field, and extra slot keys are denied', () => {
  const validVault = buildValidVault();
  assert.equal(validateCloudVaultWrite(VALID_AUTH, VALID_AUTH.uid, validVault, 'create'), true);
  assert.equal(validateCloudVaultWrite(null, VALID_AUTH.uid, validVault, 'create'), false);
  assert.equal(
    validateCloudVaultWrite({ ...VALID_AUTH, emailVerified: false }, VALID_AUTH.uid, validVault, 'create'),
    false,
  );
  assert.equal(validateCloudVaultWrite(VALID_AUTH, 'other_user', validVault, 'create'), false);
  assert.equal(
    validateCloudVaultWrite(VALID_AUTH, VALID_AUTH.uid, { ...validVault, uid: 'other_user' }, 'create'),
    false,
  );
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validVault, isAdmin: true },
      'update',
      validVault,
    ),
    false,
  );
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validVault, slots: { 'slot-99': { ...buildValidSlot(), id: 'slot-99' } } },
      'update',
      validVault,
    ),
    false,
  );
});

test('Dirty Dozen #7-#11: ID poisoning, array exhaustion, base64 injection, timestamp forgery, and future story/kiosco evolution work safely', () => {
  const validVault = buildValidVault();
  const baseSlot = buildValidSlot();

  // Slot ID mismatch / poisoning
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validVault, slots: { 'slot-1': { ...baseSlot, id: 'slot-2' } } },
      'create',
    ),
    false,
  );
  // Array exhaustion
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      {
        ...validVault,
        slots: {
          'slot-1': {
            ...baseSlot,
            unlockedCardIds: Array.from({ length: 1201 }, (_, i) => `c-${i}`),
          },
        },
      },
      'create',
    ),
    false,
  );
  // Base64 / long string injection
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      {
        ...validVault,
        slots: {
          'slot-1': {
            ...baseSlot,
            avatarPhotoId: 'data:image/png;base64,' + 'A'.repeat(200),
          },
        },
      },
      'create',
    ),
    false,
  );
  // Timestamp forgery
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validVault, createdAt: '2026-01-01T00:00:00Z' },
      'create',
    ),
    false,
  );
  // Valid update with Kiosco + StoryCampaign + seenBriefingSeasonIds
  assert.equal(
    validateCloudVaultWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      {
        ...validVault,
        slots: {
          'slot-1': {
            ...baseSlot,
            storyCampaign: {
              difficulty: 'mediano',
              startedAt: '2026-12-09T08:16:13.850Z',
              clearedSeasonIds: ['edlp-1970'],
              introSeenDecades: [1970],
              unlockedTrophyIds: [],
              seenBriefingSeasonIds: ['edlp-1970'],
            },
            kiosco: {
              coins: 380,
              totalCoinsEarned: 380,
              matchesSinceLaunch: 2,
              winsSinceLaunch: 2,
            },
          },
        },
      },
      'update',
      validVault,
    ),
    true,
  );
});

function isValidRoomCode(code: unknown): code is string {
  return typeof code === 'string' && code.length === 6 && /^[A-Z0-9]{6}$/.test(code);
}

function canReadOnlineRoom(auth: MockAuth | null, roomCode: string, room: Record<string, unknown> | null): boolean {
  if (!auth || !auth.emailVerified || !isValidRoomCode(roomCode)) return false;
  if (room === null) return true;
  if (room.status === 'waiting' && room.guestUid === '') return true;
  return room.hostUid === auth.uid || (room.guestUid !== '' && room.guestUid === auth.uid);
}

function canAccessPrivateState(
  auth: MockAuth | null,
  roomCode: string,
  targetUid: string,
): boolean {
  if (!auth || !auth.emailVerified || !isValidRoomCode(roomCode) || !isValidId(targetUid)) {
    return false;
  }
  return auth.uid === targetUid;
}

test('Blueprint defines OnlineRoom and OnlineRoomPrivateState paths', () => {
  assert.ok(blueprint.entities.OnlineRoom);
  assert.ok(blueprint.entities.OnlineRoomPrivateState);
  assert.ok(blueprint.firestore['/onlineRooms/{roomCode}']);
  assert.ok(blueprint.firestore['/onlineRooms/{roomCode}/privateState/{uid}']);
});

test('Online rooms isolate secret hands, allow collision checks on unused codes, block 3rd-party reads on active rooms, and validate room codes', () => {
  const hostAuth: MockAuth = { uid: 'host_1', email: 'host@test.com', emailVerified: true };
  const guestAuth: MockAuth = { uid: 'guest_2', email: 'guest@test.com', emailVerified: true };
  const intruderAuth: MockAuth = { uid: 'intruder_3', email: 'other@test.com', emailVerified: true };
  const unverifiedAuth: MockAuth = { uid: 'guest_2', email: 'guest@test.com', emailVerified: false };

  const waitingRoom = { status: 'waiting', hostUid: 'host_1', guestUid: '' };
  const activeRoom = { status: 'playing', hostUid: 'host_1', guestUid: 'guest_2' };

  // Unused room code collision checks (resource == null)
  assert.equal(canReadOnlineRoom(hostAuth, 'NOB86X', null), true);
  assert.equal(canReadOnlineRoom(null, 'NOB86X', null), false);
  assert.equal(canReadOnlineRoom(unverifiedAuth, 'NOB86X', null), false);
  assert.equal(canReadOnlineRoom(hostAuth, 'nob86x', null), false);

  // Room lookup rules
  assert.equal(canReadOnlineRoom(null, 'NOB86X', waitingRoom), false);
  assert.equal(canReadOnlineRoom(unverifiedAuth, 'NOB86X', waitingRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'nob86x', waitingRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'NOB86X', waitingRoom), true);
  assert.equal(canReadOnlineRoom(intruderAuth, 'NOB86X', activeRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'NOB86X', activeRoom), true);

  // Hand/deck privacy isolation (per-owner UID gate)
  assert.equal(canAccessPrivateState(hostAuth, 'NOB86X', 'host_1'), true);
  assert.equal(canAccessPrivateState(hostAuth, 'NOB86X', 'guest_2'), false);
  assert.equal(canAccessPrivateState(guestAuth, 'NOB86X', 'host_1'), false);
  assert.equal(canAccessPrivateState(intruderAuth, 'NOB86X', 'host_1'), false);
  assert.equal(canAccessPrivateState(unverifiedAuth, 'NOB86X', 'guest_2'), false);
});

