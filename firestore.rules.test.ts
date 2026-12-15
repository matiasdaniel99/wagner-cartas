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

function validateUserWrite(
  auth: MockAuth | null,
  userId: string,
  data: Record<string, unknown>,
  operation: 'create' | 'update',
  existingData?: Record<string, unknown>,
): boolean {
  if (!auth || !auth.emailVerified || auth.uid !== userId || !isValidId(userId)) {
    return false;
  }
  const allowed = [
    'uid',
    'email',
    'displayName',
    'soundEnabled',
    'activeProfileId',
    'createdAt',
    'updatedAt',
  ];
  const keys = Object.keys(data);
  if (!allowed.every((k) => keys.includes(k)) || !keys.every((k) => allowed.includes(k))) {
    return false;
  }
  if (
    data.uid !== auth.uid ||
    data.email !== auth.email ||
    typeof data.displayName !== 'string' ||
    data.displayName.length < 1 ||
    data.displayName.length > 100 ||
    typeof data.soundEnabled !== 'boolean' ||
    typeof data.activeProfileId !== 'string' ||
    !/^(slot-[123])?$/.test(data.activeProfileId)
  ) {
    return false;
  }
  if (operation === 'create') {
    return data.createdAt === SERVER_TIME && data.updatedAt === SERVER_TIME;
  }
  if (!existingData) return false;
  return (
    data.uid === existingData.uid &&
    data.email === existingData.email &&
    data.createdAt === existingData.createdAt &&
    data.updatedAt === SERVER_TIME
  );
}

function validateProfileCreate(
  auth: MockAuth | null,
  userId: string,
  slotId: string,
  data: Record<string, unknown>,
  parentUserExists: boolean,
): boolean {
  if (
    !auth ||
    !auth.emailVerified ||
    auth.uid !== userId ||
    !isValidId(userId) ||
    !isValidSlotId(slotId) ||
    !parentUserExists
  ) {
    return false;
  }
  const required = [
    'uid',
    'id',
    'slotNumber',
    'name',
    'clubId',
    'seasonId',
    'unlockedCardIds',
    'unlockedCoachIds',
    'decks',
    'activeDeckId',
    'towerClearedSeasonIds',
    'tutorialCompleted',
    'tutorialTrophyUnlocked',
    'stats',
    'matchHistory',
    'chronicles',
    'createdAt',
    'updatedAt',
  ];
  const allowed = [...required, 'avatarPhotoId', 'favoriteScope', 'storyCampaign', 'kiosco'];
  const keys = Object.keys(data);
  if (!required.every((k) => keys.includes(k)) || !keys.every((k) => allowed.includes(k))) {
    return false;
  }
  if (data.uid !== auth.uid || data.id !== slotId) return false;
  if (typeof data.name !== 'string' || data.name.length < 2 || data.name.length > 24) {
    return false;
  }
  if (typeof data.avatarPhotoId === 'string' && data.avatarPhotoId.length > 64) {
    return false;
  }
  if (
    !Array.isArray(data.unlockedCardIds) ||
    data.unlockedCardIds.length > 1200 ||
    !Array.isArray(data.matchHistory) ||
    data.matchHistory.length > 30
  ) {
    return false;
  }
  if ('kiosco' in data) {
    const k = data.kiosco as Record<string, unknown> | undefined;
    if (!k || typeof k !== 'object' || Array.isArray(k)) return false;
    const kReq = [
      'coins',
      'totalCoinsEarned',
      'firstWinHistoriaIds',
      'firstWinTorreIds',
      'claimedStoryClubIds',
      'claimedMilestoneIds',
      'ownedKioscoCardIds',
      'matchesSinceLaunch',
      'winsSinceLaunch',
    ];
    const kAllowed = [...kReq, 'trackedCardId'];
    const kKeys = Object.keys(k);
    if (!kReq.every((f) => kKeys.includes(f)) || !kKeys.every((f) => kAllowed.includes(f))) {
      return false;
    }
    if (
      typeof k.coins !== 'number' ||
      !Number.isInteger(k.coins) ||
      k.coins < 0 ||
      k.coins > 1000000 ||
      typeof k.totalCoinsEarned !== 'number' ||
      !Number.isInteger(k.totalCoinsEarned) ||
      k.totalCoinsEarned < 0 ||
      k.totalCoinsEarned > 1000000 ||
      k.coins > k.totalCoinsEarned
    ) {
      return false;
    }
  }
  return data.createdAt === SERVER_TIME && data.updatedAt === SERVER_TIME;
}

function buildValidProfile(): Record<string, unknown> {
  return {
    uid: VALID_AUTH.uid,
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
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };
}

test('Blueprint defines CloudUserAccount and CloudProfileSave under /users/{userId}', () => {
  assert.ok(blueprint.entities.CloudUserAccount);
  assert.ok(blueprint.entities.CloudProfileSave);
  assert.ok(blueprint.firestore['/users/{userId}']);
  assert.ok(blueprint.firestore['/users/{userId}/profiles/{slotId}']);
});

test('Dirty Dozen #1-#6: unauthenticated, unverified email, cross-tenant, identity/email spoofing, and ghost field are denied', () => {
  const validUser = {
    uid: VALID_AUTH.uid,
    email: VALID_AUTH.email,
    displayName: 'Matías',
    soundEnabled: true,
    activeProfileId: 'slot-1',
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };

  assert.equal(validateUserWrite(null, VALID_AUTH.uid, validUser, 'create'), false);
  assert.equal(
    validateUserWrite({ ...VALID_AUTH, emailVerified: false }, VALID_AUTH.uid, validUser, 'create'),
    false,
  );
  assert.equal(validateUserWrite(VALID_AUTH, 'other_user', validUser, 'create'), false);
  assert.equal(
    validateUserWrite(VALID_AUTH, VALID_AUTH.uid, { ...validUser, uid: 'other_user' }, 'create'),
    false,
  );
  assert.equal(
    validateUserWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validUser, email: 'spoof@example.com' },
      'create',
    ),
    false,
  );
  assert.equal(
    validateUserWrite(
      VALID_AUTH,
      VALID_AUTH.uid,
      { ...validUser, isAdmin: true },
      'update',
      validUser,
    ),
    false,
  );
});

test('Dirty Dozen #7-#11: orphaned write, ID poisoning, array exhaustion, base64 injection, and timestamp forgery are denied', () => {
  const base = buildValidProfile();
  assert.equal(validateProfileCreate(VALID_AUTH, VALID_AUTH.uid, 'slot-1', base, true), true);

  // Orphaned subcollection write (parent missing)
  assert.equal(validateProfileCreate(VALID_AUTH, VALID_AUTH.uid, 'slot-1', base, false), false);
  // ID poisoning
  assert.equal(
    validateProfileCreate(VALID_AUTH, VALID_AUTH.uid, 'slot-99', { ...base, id: 'slot-99' }, true),
    false,
  );
  // Array exhaustion
  assert.equal(
    validateProfileCreate(
      VALID_AUTH,
      VALID_AUTH.uid,
      'slot-1',
      { ...base, unlockedCardIds: Array.from({ length: 1201 }, (_, i) => `c-${i}`) },
      true,
    ),
    false,
  );
  // Base64 / long string injection
  assert.equal(
    validateProfileCreate(
      VALID_AUTH,
      VALID_AUTH.uid,
      'slot-1',
      { ...base, avatarPhotoId: 'data:image/png;base64,' + 'A'.repeat(200) },
      true,
    ),
    false,
  );
  // Timestamp forgery
  assert.equal(
    validateProfileCreate(
      VALID_AUTH,
      VALID_AUTH.uid,
      'slot-1',
      { ...base, createdAt: '2026-01-01T00:00:00Z' },
      true,
    ),
    false,
  );
});

test('Dirty Dozen #12: invalid or forged kiosco payload is denied while valid kiosco passes', () => {
  const base = buildValidProfile();
  const validKiosco = {
    coins: 120,
    totalCoinsEarned: 160,
    firstWinHistoriaIds: ['nob-1980'],
    firstWinTorreIds: [],
    claimedStoryClubIds: [],
    claimedMilestoneIds: ['m_debut_win'],
    ownedKioscoCardIds: [],
    matchesSinceLaunch: 2,
    winsSinceLaunch: 1,
  };
  assert.equal(
    validateProfileCreate(VALID_AUTH, VALID_AUTH.uid, 'slot-1', { ...base, kiosco: validKiosco }, true),
    true,
  );
  // Ghost field in kiosco
  assert.equal(
    validateProfileCreate(
      VALID_AUTH,
      VALID_AUTH.uid,
      'slot-1',
      { ...base, kiosco: { ...validKiosco, freePack: true } },
      true,
    ),
    false,
  );
  // Coins exceeding totalCoinsEarned
  assert.equal(
    validateProfileCreate(
      VALID_AUTH,
      VALID_AUTH.uid,
      'slot-1',
      { ...base, kiosco: { ...validKiosco, coins: 999 } },
      true,
    ),
    false,
  );
});

function isValidRoomCode(code: unknown): code is string {
  return typeof code === 'string' && code.length === 6 && /^[A-Z0-9]{6}$/.test(code);
}

function canReadOnlineRoom(auth: MockAuth | null, roomCode: string, room: Record<string, unknown>): boolean {
  if (!auth || !auth.emailVerified || !isValidRoomCode(roomCode)) return false;
  if (room.status === 'waiting' && room.guestUid === '') return true;
  return room.hostUid === auth.uid || (room.guestUid !== '' && room.guestUid === auth.uid);
}

function canAccessPrivateState(
  auth: MockAuth | null,
  roomCode: string,
  targetUid: string,
  room: { hostUid: string; guestUid: string } | null,
): boolean {
  if (!auth || !auth.emailVerified || !isValidRoomCode(roomCode) || auth.uid !== targetUid || !room) {
    return false;
  }
  return room.hostUid === targetUid || room.guestUid === targetUid;
}

test('Blueprint defines OnlineRoom and OnlineRoomPrivateState paths', () => {
  assert.ok(blueprint.entities.OnlineRoom);
  assert.ok(blueprint.entities.OnlineRoomPrivateState);
  assert.ok(blueprint.firestore['/onlineRooms/{roomCode}']);
  assert.ok(blueprint.firestore['/onlineRooms/{roomCode}/privateState/{uid}']);
});

test('Online rooms isolate secret hands, block 3rd-party reads on active rooms, and validate room codes', () => {
  const hostAuth: MockAuth = { uid: 'host_1', email: 'host@test.com', emailVerified: true };
  const guestAuth: MockAuth = { uid: 'guest_2', email: 'guest@test.com', emailVerified: true };
  const intruderAuth: MockAuth = { uid: 'intruder_3', email: 'other@test.com', emailVerified: true };
  const unverifiedAuth: MockAuth = { uid: 'guest_2', email: 'guest@test.com', emailVerified: false };

  const waitingRoom = { status: 'waiting', hostUid: 'host_1', guestUid: '' };
  const activeRoom = { status: 'playing', hostUid: 'host_1', guestUid: 'guest_2' };

  // Room lookup rules
  assert.equal(canReadOnlineRoom(null, 'NOB86X', waitingRoom), false);
  assert.equal(canReadOnlineRoom(unverifiedAuth, 'NOB86X', waitingRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'nob86x', waitingRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'NOB86X', waitingRoom), true);
  assert.equal(canReadOnlineRoom(intruderAuth, 'NOB86X', activeRoom), false);
  assert.equal(canReadOnlineRoom(guestAuth, 'NOB86X', activeRoom), true);

  // Hand/deck privacy isolation
  assert.equal(canAccessPrivateState(hostAuth, 'NOB86X', 'host_1', activeRoom), true);
  assert.equal(canAccessPrivateState(hostAuth, 'NOB86X', 'guest_2', activeRoom), false);
  assert.equal(canAccessPrivateState(guestAuth, 'NOB86X', 'host_1', activeRoom), false);
  assert.equal(canAccessPrivateState(intruderAuth, 'NOB86X', 'intruder_3', activeRoom), false);
});

