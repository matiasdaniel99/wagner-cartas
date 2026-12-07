import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOCA_JUNIORS_COACH_BIOGRAPHIES,
  BOCA_JUNIORS_PLAYER_BIOGRAPHIES,
} from './bocaJuniorsBiographies';
import {
  BOCA_JUNIORS_COACHES,
  BOCA_JUNIORS_PLAYERS,
} from './bocaJuniorsCatalog';
import {
  RIVER_PLATE_COACH_BIOGRAPHIES,
  RIVER_PLATE_PLAYER_BIOGRAPHIES,
} from './riverPlateBiographies';
import {
  RIVER_PLATE_COACHES,
  RIVER_PLATE_PLAYERS,
} from './riverPlateCatalog';
import { createDefaultCatalog } from './newellsCatalog';
import { BiographyInfo } from '../types/game';

function assertValidBiography(label: string, biography: BiographyInfo | undefined) {
  assert.ok(biography, `Missing biography for ${label}`);
  assert.ok(
    biography.bio.trim().length >= 80,
    `Bio too short for ${label}: ${biography.bio.length}`,
  );
  assert.ok(
    biography.trayectoria.trim().length >= 15,
    `Trayectoria too short for ${label}: ${biography.trayectoria.length}`,
  );
  assert.ok(
    biography.palmares.trim().length >= 15,
    `Palmarés too short for ${label}: ${biography.palmares.length}`,
  );
  assert.ok(
    biography.potreroFact.trim().length >= 30,
    `Potrero fact too short for ${label}: ${biography.potreroFact.length}`,
  );

  const combined = [
    biography.bio,
    biography.trayectoria,
    biography.palmares,
    biography.potreroFact,
  ].join(' ');
  for (const forbidden of [
    'TODO',
    'undefined',
    'Integrante histórico',
    '[[',
    ']]',
    '{{',
    '}}',
  ]) {
    assert.ok(
      !combined.includes(forbidden),
      `Forbidden token "${forbidden}" found in ${label}`,
    );
  }
}

test('all 5 Boca Juniors coaches and 75 Boca Juniors players have complete verified biographies without orphan keys', () => {
  assert.equal(BOCA_JUNIORS_COACHES.length, 5);
  assert.equal(BOCA_JUNIORS_PLAYERS.length, 75);

  const coachIds = new Set(BOCA_JUNIORS_COACHES.map((c) => c.id));
  for (const key of Object.keys(BOCA_JUNIORS_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Boca coach biography key: ${key}`);
  }
  for (const coach of BOCA_JUNIORS_COACHES) {
    assertValidBiography(`cabj-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(BOCA_JUNIORS_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(BOCA_JUNIORS_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Boca player biography key: ${key}`);
  }
  for (const player of BOCA_JUNIORS_PLAYERS) {
    assertValidBiography(`cabj-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 5 River Plate coaches and 75 River Plate players have complete verified biographies without orphan keys', () => {
  assert.equal(RIVER_PLATE_COACHES.length, 5);
  assert.equal(RIVER_PLATE_PLAYERS.length, 75);

  const coachIds = new Set(RIVER_PLATE_COACHES.map((c) => c.id));
  for (const key of Object.keys(RIVER_PLATE_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan River coach biography key: ${key}`);
  }
  for (const coach of RIVER_PLATE_COACHES) {
    assertValidBiography(`carp-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(RIVER_PLATE_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(RIVER_PLATE_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan River player biography key: ${key}`);
  }
  for (const player of RIVER_PLATE_PLAYERS) {
    assertValidBiography(`carp-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Boca Juniors and River Plate biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 10);
});
