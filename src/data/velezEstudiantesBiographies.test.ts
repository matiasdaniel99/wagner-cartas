import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VELEZ_COACH_BIOGRAPHIES,
  VELEZ_PLAYER_BIOGRAPHIES,
} from './velezBiographies';
import {
  VELEZ_COACHES,
  VELEZ_PLAYERS,
} from './velezCatalog';
import {
  ESTUDIANTES_COACH_BIOGRAPHIES,
  ESTUDIANTES_PLAYER_BIOGRAPHIES,
} from './estudiantesBiographies';
import {
  ESTUDIANTES_COACHES,
  ESTUDIANTES_PLAYERS,
} from './estudiantesCatalog';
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

test('all 5 Vélez Sarsfield coaches and 75 players have complete verified biographies without orphan keys', () => {
  assert.equal(VELEZ_COACHES.length, 5);
  assert.equal(VELEZ_PLAYERS.length, 75);

  const coachIds = new Set(VELEZ_COACHES.map((c) => c.id));
  for (const key of Object.keys(VELEZ_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Vélez coach biography key: ${key}`);
  }
  for (const coach of VELEZ_COACHES) {
    assertValidBiography(`vel-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(VELEZ_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(VELEZ_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Vélez player biography key: ${key}`);
  }
  for (const player of VELEZ_PLAYERS) {
    assertValidBiography(`vel-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('all 5 Estudiantes de La Plata coaches and 75 players have complete verified biographies without orphan keys', () => {
  assert.equal(ESTUDIANTES_COACHES.length, 5);
  assert.equal(ESTUDIANTES_PLAYERS.length, 75);

  const coachIds = new Set(ESTUDIANTES_COACHES.map((c) => c.id));
  for (const key of Object.keys(ESTUDIANTES_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan Estudiantes coach biography key: ${key}`);
  }
  for (const coach of ESTUDIANTES_COACHES) {
    assertValidBiography(`edlp-coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(ESTUDIANTES_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(ESTUDIANTES_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan Estudiantes player biography key: ${key}`);
  }
  for (const player of ESTUDIANTES_PLAYERS) {
    assertValidBiography(`edlp-player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Vélez and Estudiantes biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 12);
});
