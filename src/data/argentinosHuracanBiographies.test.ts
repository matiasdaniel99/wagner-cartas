import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARGENTINOS_COACH_BIOGRAPHIES,
  ARGENTINOS_PLAYER_BIOGRAPHIES,
} from './argentinosBiographies';
import {
  ARGENTINOS_COACHES,
  ARGENTINOS_PLAYERS,
} from './argentinosCatalog';
import {
  HURACAN_COACH_BIOGRAPHIES,
  HURACAN_PLAYER_BIOGRAPHIES,
} from './huracanBiographies';
import {
  HURACAN_COACHES,
  HURACAN_PLAYERS,
} from './huracanCatalog';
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
    'Integrante de',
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

test('all 2 Argentinos Juniors coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(ARGENTINOS_COACHES.length, 2);
  assert.equal(ARGENTINOS_PLAYERS.length, 30);

  const coachIds = new Set(ARGENTINOS_COACHES.map((c) => c.id));
  for (const key of Object.keys(ARGENTINOS_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Argentinos coach biography key: ${key}`);
  }
  for (const coach of ARGENTINOS_COACHES) {
    assertValidBiography(`aaaj-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(ARGENTINOS_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(ARGENTINOS_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Argentinos player biography key: ${key}`);
  }
  for (const player of ARGENTINOS_PLAYERS) {
    assertValidBiography(`aaaj-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 2 Huracán coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(HURACAN_COACHES.length, 2);
  assert.equal(HURACAN_PLAYERS.length, 30);

  const coachIds = new Set(HURACAN_COACHES.map((c) => c.id));
  for (const key of Object.keys(HURACAN_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Huracán coach biography key: ${key}`);
  }
  for (const coach of HURACAN_COACHES) {
    assertValidBiography(`hur-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(HURACAN_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(HURACAN_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Huracán player biography key: ${key}`);
  }
  for (const player of HURACAN_PLAYERS) {
    assertValidBiography(`hur-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Argentinos Juniors and Huracán biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 17);
});
