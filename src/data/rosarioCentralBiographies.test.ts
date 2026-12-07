import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROSARIO_CENTRAL_COACH_BIOGRAPHIES,
  ROSARIO_CENTRAL_PLAYER_BIOGRAPHIES,
} from './rosarioCentralBiographies';
import {
  ROSARIO_CENTRAL_COACHES,
  ROSARIO_CENTRAL_PLAYERS,
} from './rosarioCentralCatalog';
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
  for (const forbidden of ['TODO', 'undefined', 'Integrante histórico']) {
    assert.ok(
      !combined.includes(forbidden),
      `Placeholder "${forbidden}" found in ${label}`,
    );
  }
}

test("all 5 Rosario Central coaches and 75 Rosario Central players have complete verified biographies without orphan keys", () => {
  assert.equal(ROSARIO_CENTRAL_COACHES.length, 5);
  assert.equal(ROSARIO_CENTRAL_PLAYERS.length, 75);

  const coachIds = new Set(ROSARIO_CENTRAL_COACHES.map((c) => c.id));
  for (const key of Object.keys(ROSARIO_CENTRAL_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan coach biography key: ${key}`);
  }
  for (const coach of ROSARIO_CENTRAL_COACHES) {
    assertValidBiography(`coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(ROSARIO_CENTRAL_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(ROSARIO_CENTRAL_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan player biography key: ${key}`);
  }
  for (const player of ROSARIO_CENTRAL_PLAYERS) {
    assertValidBiography(`player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Rosario Central biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 9);
});
