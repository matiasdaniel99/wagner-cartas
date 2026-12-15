import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BANFIELD_COACH_BIOGRAPHIES,
  BANFIELD_PLAYER_BIOGRAPHIES,
} from './banfieldBiographies';
import {
  BANFIELD_COACHES,
  BANFIELD_PLAYERS,
} from './banfieldCatalog';
import {
  LANUS_COACH_BIOGRAPHIES,
  LANUS_PLAYER_BIOGRAPHIES,
} from './lanusBiographies';
import {
  LANUS_COACHES,
  LANUS_PLAYERS,
} from './lanusCatalog';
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

test('all 2 Banfield coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(BANFIELD_COACHES.length, 2);
  assert.equal(BANFIELD_PLAYERS.length, 30);

  const coachIds = new Set(BANFIELD_COACHES.map((c) => c.id));
  for (const key of Object.keys(BANFIELD_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Banfield coach biography key: ${key}`);
  }
  for (const coach of BANFIELD_COACHES) {
    assertValidBiography(`ban-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(BANFIELD_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(BANFIELD_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Banfield player biography key: ${key}`);
  }
  for (const player of BANFIELD_PLAYERS) {
    assertValidBiography(`ban-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 2 Lanús coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(LANUS_COACHES.length, 2);
  assert.equal(LANUS_PLAYERS.length, 30);

  const coachIds = new Set(LANUS_COACHES.map((c) => c.id));
  for (const key of Object.keys(LANUS_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Lanús coach biography key: ${key}`);
  }
  for (const coach of LANUS_COACHES) {
    assertValidBiography(`lan-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(LANUS_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(LANUS_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Lanús player biography key: ${key}`);
  }
  for (const player of LANUS_PLAYERS) {
    assertValidBiography(`lan-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Banfield and Lanús biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 16);
});
