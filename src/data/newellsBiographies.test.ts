import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEWELLS_COACH_BIOGRAPHIES,
  NEWELLS_PLAYER_BIOGRAPHIES,
} from './newellsBiographies';
import {
  createDefaultCatalog,
  NEWELLS_COACHES,
  NEWELLS_PLAYERS,
} from './newellsCatalog';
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

test('all 5 Newell\'s coaches and 75 Newell\'s players have complete verified biographies without orphan keys', () => {
  assert.equal(NEWELLS_COACHES.length, 5);
  assert.equal(NEWELLS_PLAYERS.length, 75);

  const coachIds = new Set(NEWELLS_COACHES.map((c) => c.id));
  for (const key of Object.keys(NEWELLS_COACH_BIOGRAPHIES)) {
    assert.ok(coachIds.has(key), `Orphan coach biography key: ${key}`);
  }
  for (const coach of NEWELLS_COACHES) {
    assertValidBiography(`coach:${coach.id}`, coach.biography);
  }

  const playerIds = new Set(NEWELLS_PLAYERS.map((p) => p.id));
  for (const key of Object.keys(NEWELLS_PLAYER_BIOGRAPHIES)) {
    assert.ok(playerIds.has(key), `Orphan player biography key: ${key}`);
  }
  for (const player of NEWELLS_PLAYERS) {
    assertValidBiography(`player:${player.id}`, player.biography);
    assert.equal(player.historicalNote, player.biography?.potreroFact);
  }
});

test('default catalog version is bumped so saved profiles merge Newell\'s biographies', () => {
  const catalog = createDefaultCatalog();
  assert.ok(catalog.version >= 8);
});
