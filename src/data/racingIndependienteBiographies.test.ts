import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RACING_COACH_BIOGRAPHIES,
  RACING_PLAYER_BIOGRAPHIES,
} from './racingBiographies';
import {
  RACING_COACHES,
  RACING_PLAYERS,
} from './racingCatalog';
import {
  INDEPENDIENTE_COACH_BIOGRAPHIES,
  INDEPENDIENTE_PLAYER_BIOGRAPHIES,
} from './independienteBiographies';
import {
  INDEPENDIENTE_COACHES,
  INDEPENDIENTE_PLAYERS,
} from './independienteCatalog';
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

test('all 5 Racing Club coaches and 75 Racing Club players have complete verified biographies without orphan keys', () => {
  assert.equal(RACING_COACHES.length, 5);
  assert.equal(RACING_PLAYERS.length, 75);

  const coachIds = new Set(RACING_COACHES.map((c) => c.id));
  for (const key of Object.keys(RACING_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Racing coach biography key: ${key}`);
  }
  for (const coach of RACING_COACHES) {
    assertValidBiography(`rac-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(RACING_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(RACING_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Racing player biography key: ${key}`);
  }
  for (const player of RACING_PLAYERS) {
    assertValidBiography(`rac-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 5 Independiente coaches and 75 Independiente players have complete verified biographies without orphan keys', () => {
  assert.equal(INDEPENDIENTE_COACHES.length, 5);
  assert.equal(INDEPENDIENTE_PLAYERS.length, 75);

  const coachIds = new Set(INDEPENDIENTE_COACHES.map((c) => c.id));
  for (const key of Object.keys(INDEPENDIENTE_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Independiente coach biography key: ${key}`);
  }
  for (const coach of INDEPENDIENTE_COACHES) {
    assertValidBiography(`cai-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(INDEPENDIENTE_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(INDEPENDIENTE_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Independiente player biography key: ${key}`);
  }
  for (const player of INDEPENDIENTE_PLAYERS) {
    assertValidBiography(`cai-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Racing Club and Independiente biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 11);
});
