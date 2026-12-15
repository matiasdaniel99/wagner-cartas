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

test('buildCloudProfileCreatePayload includes sanitized kiosco defaulting to 0 coins and omits empty trackedCardId', () => {
  const payload = buildCloudProfileCreatePayload('uid_123', makeProfile());
  assert.ok(payload.kiosco);
  assert.equal(payload.kiosco.coins, 0);
  assert.equal(payload.kiosco.totalCoinsEarned, 0);
  assert.equal('trackedCardId' in payload.kiosco, false);
});

test('mergeLocalAndCloudProfiles merges Kiosco coins, earned bonuses, owned cards, and milestones deterministically', () => {
  const local = makeProfile({
    updatedAt: '2026-12-06T12:00:00.000Z',
    kiosco: {
      coins: 90,
      totalCoinsEarned: 240,
      firstWinHistoriaIds: ['nob-1980'],
      firstWinTorreIds: [],
      claimedStoryClubIds: [],
      claimedMilestoneIds: ['m_debut_win'],
      ownedKioscoCardIds: ['arg-messi-test'],
      trackedCardId: 'arg-maradona-test',
      matchesSinceLaunch: 3,
      winsSinceLaunch: 2,
    },
  });
  const cloud = makeProfile({
    updatedAt: '2026-12-05T12:00:00.000Z',
    kiosco: {
      coins: 190,
      totalCoinsEarned: 340,
      firstWinHistoriaIds: [],
      firstWinTorreIds: ['boca-2000'],
      claimedStoryClubIds: [],
      claimedMilestoneIds: ['m_three_matches'],
      ownedKioscoCardIds: ['hechizo-test'],
      matchesSinceLaunch: 4,
      winsSinceLaunch: 1,
    },
  });

  const { mergedProfiles, profilesToUpload } = mergeLocalAndCloudProfiles([local], [cloud]);
  const merged = mergedProfiles[0].kiosco!;
  assert.equal(merged.totalCoinsEarned, 340);
  assert.equal(merged.coins, 190);
  assert.deepEqual(merged.firstWinHistoriaIds, ['nob-1980']);
  assert.deepEqual(merged.firstWinTorreIds, ['boca-2000']);
  assert.deepEqual(merged.claimedMilestoneIds.sort(), ['m_debut_win', 'm_three_matches']);
  assert.deepEqual(merged.ownedKioscoCardIds.sort(), ['arg-messi-test', 'hechizo-test']);
  assert.equal(merged.trackedCardId, 'arg-maradona-test');
  assert.equal(merged.matchesSinceLaunch, 4);
  assert.equal(merged.winsSinceLaunch, 2);
  assert.equal(profilesToUpload.length, 1);
});
