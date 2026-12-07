import assert from 'node:assert/strict';
import test from 'node:test';
import { Profile } from '../types/game';
import {
  buildCloudProfileCreatePayload,
  mergeLocalAndCloudProfiles,
} from './profileSyncMerge';

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: 'slot-1',
    slotNumber: 1,
    name: 'Matías',
    clubId: 'nob',
    seasonId: 'nob-1990',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    unlockedCardIds: ['nob-1990-01', 'nob-1990-02'],
    unlockedCoachIds: ['coach-nob-1990'],
    decks: [
      {
        id: 'deck-1',
        name: 'Titular',
        coachId: 'coach-nob-1990',
        cardTemplateIds: ['nob-1990-01'],
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    ],
    activeDeckId: 'deck-1',
    towerClearedSeasonIds: [],
    tutorialCompleted: false,
    tutorialTrophyUnlocked: false,
    stats: {
      matchesPlayed: 1,
      wins: 1,
      losses: 0,
      draws: 0,
      totalDamageDealt: 10,
      totalCardsPlayed: 5,
    },
    matchHistory: [],
    chronicles: [],
    ...overrides,
  };
}

test('buildCloudProfileCreatePayload strips base64 avatar URLs and clamps limits', () => {
  const p = makeProfile({
    avatarPhotoId: 'data:image/png;base64,ABC123',
    name: 'M',
  });
  const payload = buildCloudProfileCreatePayload('uid_123', p);
  assert.equal(payload.avatarPhotoId, undefined);
  assert.equal(payload.name, 'M FC');
  assert.equal(payload.id, 'slot-1');
  assert.equal(payload.uid, 'uid_123');
});

test('mergeLocalAndCloudProfiles unions unlocks, tower progress, and picks uploads when local is ahead', () => {
  const local = makeProfile({
    updatedAt: '2026-12-05T12:00:00.000Z',
    unlockedCardIds: ['nob-1990-01', 'carc-1980-03'],
    towerClearedSeasonIds: ['carc-1980'],
    stats: {
      matchesPlayed: 4,
      wins: 3,
      losses: 1,
      draws: 0,
      totalDamageDealt: 55,
      totalCardsPlayed: 22,
    },
  });
  const cloud = makeProfile({
    updatedAt: '2026-12-04T12:00:00.000Z',
    unlockedCardIds: ['nob-1990-01', 'boca-2000-09'],
    towerClearedSeasonIds: ['boca-2000'],
    tutorialCompleted: true,
    stats: {
      matchesPlayed: 2,
      wins: 2,
      losses: 0,
      draws: 0,
      totalDamageDealt: 30,
      totalCardsPlayed: 11,
    },
  });

  const { mergedProfiles, profilesToUpload } = mergeLocalAndCloudProfiles(
    [local],
    [cloud],
  );
  assert.equal(mergedProfiles.length, 1);
  assert.deepEqual(mergedProfiles[0].unlockedCardIds.sort(), [
    'boca-2000-09',
    'carc-1980-03',
    'nob-1990-01',
  ]);
  assert.deepEqual(mergedProfiles[0].towerClearedSeasonIds.sort(), [
    'boca-2000',
    'carc-1980',
  ]);
  assert.equal(mergedProfiles[0].tutorialCompleted, true);
  assert.equal(mergedProfiles[0].stats.matchesPlayed, 4);
  assert.equal(profilesToUpload.length, 1);
});

test('mergeLocalAndCloudProfiles restores cloud-only slots on a fresh device without unnecessary uploads', () => {
  const cloudOnly = makeProfile({ id: 'slot-2', slotNumber: 2, name: 'Horacio' });
  const { mergedProfiles, profilesToUpload } = mergeLocalAndCloudProfiles([], [cloudOnly]);
  assert.equal(mergedProfiles.length, 1);
  assert.equal(mergedProfiles[0].name, 'Horacio');
  assert.equal(profilesToUpload.length, 0);
});
