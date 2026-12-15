import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAN_LORENZO_COACH_BIOGRAPHIES,
  SAN_LORENZO_PLAYER_BIOGRAPHIES,
} from './sanLorenzoBiographies';
import {
  SAN_LORENZO_COACHES,
  SAN_LORENZO_PLAYERS,
} from './sanLorenzoCatalog';
import {
  COLON_COACH_BIOGRAPHIES,
  COLON_PLAYER_BIOGRAPHIES,
} from './colonBiographies';
import {
  COLON_COACHES,
  COLON_PLAYERS,
} from './colonCatalog';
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

test('all 2 San Lorenzo coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(SAN_LORENZO_COACHES.length, 2);
  assert.equal(SAN_LORENZO_PLAYERS.length, 30);

  const coachIds = new Set(SAN_LORENZO_COACHES.map((c) => c.id));
  for (const key of Object.keys(SAN_LORENZO_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan San Lorenzo coach biography key: ${key}`);
  }
  for (const coach of SAN_LORENZO_COACHES) {
    assertValidBiography(`casla-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(SAN_LORENZO_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(SAN_LORENZO_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan San Lorenzo player biography key: ${key}`);
  }
  for (const player of SAN_LORENZO_PLAYERS) {
    assertValidBiography(`casla-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 2 Colón coaches and 30 players have complete verified biographies without orphan keys', () => {
  assert.equal(COLON_COACHES.length, 2);
  assert.equal(COLON_PLAYERS.length, 30);

  const coachIds = new Set(COLON_COACHES.map((c) => c.id));
  for (const key of Object.keys(COLON_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Colón coach biography key: ${key}`);
  }
  for (const coach of COLON_COACHES) {
    assertValidBiography(`col-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(COLON_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(COLON_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Colón player biography key: ${key}`);
  }
  for (const player of COLON_PLAYERS) {
    assertValidBiography(`col-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge San Lorenzo and Colón biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 18);
});
