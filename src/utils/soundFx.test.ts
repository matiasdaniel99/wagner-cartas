import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampAmbientVolume,
  pickVariationSample,
  resolveAbilitySoundCategory,
  SOUND_SAMPLE_POOLS,
} from './soundFx';

test('Every sound category maps to existing MP3 paths and pools vary for cards and tackles', () => {
  assert.ok(SOUND_SAMPLE_POOLS.cardDraw.length >= 3);
  assert.ok(SOUND_SAMPLE_POOLS.cardSlam.length >= 3);
  assert.ok(SOUND_SAMPLE_POOLS.tackle.length >= 3);
  assert.ok(SOUND_SAMPLE_POOLS.unitKo.length >= 2);
  assert.equal(SOUND_SAMPLE_POOLS.turnStart[0], '/audio/turn_start.mp3');
  assert.equal(SOUND_SAMPLE_POOLS.coachOrder[0], '/audio/coach_order.mp3');
  assert.equal(SOUND_SAMPLE_POOLS.whistleKickoff[0], '/audio/whistle_kickoff.mp3');
});

test('pickVariationSample avoids repeating the previous clip when pool has multiple items', () => {
  const pool = SOUND_SAMPLE_POOLS.tackle;
  for (let i = 0; i < 20; i += 1) {
    const picked = pickVariationSample(pool, pool[0], () => (i % 5) / 5);
    assert.notEqual(picked, pool[0]);
  }
});

test('resolveAbilitySoundCategory assigns distinct audio for Provocar, Carga, Grito, and Estertor', () => {
  assert.equal(resolveAbilitySoundCategory('E1'), 'abilityProvocar');
  assert.equal(resolveAbilitySoundCategory('E2'), 'abilityCarga');
  assert.equal(resolveAbilitySoundCategory('E3'), 'abilityGrito');
  assert.equal(resolveAbilitySoundCategory('E4'), 'abilityGrito');
  assert.equal(resolveAbilitySoundCategory('E5'), 'abilityGrito');
  assert.equal(resolveAbilitySoundCategory('E7'), 'abilityGrito');
  assert.equal(resolveAbilitySoundCategory('E6'), 'abilityEstertor');
  assert.equal(resolveAbilitySoundCategory('E0'), null);
});

test('clampAmbientVolume clamps safely to [0, 1] and defaults invalid values to 0.45', () => {
  assert.equal(clampAmbientVolume(undefined), 0.45);
  assert.equal(clampAmbientVolume(Number.NaN), 0.45);
  assert.equal(clampAmbientVolume(-0.4), 0);
  assert.equal(clampAmbientVolume(1.7), 1);
  assert.equal(clampAmbientVolume(0.65), 0.65);
});
