import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { createInitialMatch } from './matchEngine';
import { computeMatchTensionLevel } from './matchTension';

test('computeMatchTensionLevel escalates from calm to heated to clutch based on score and turns', () => {
  const catalog = createDefaultCatalog();
  const base = createInitialMatch({
    catalog,
    mode: 'amistoso',
    playerName: 'Mateo',
    playerClubId: 'nob',
    rivalClubId: 'carc',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1980',
  });

  assert.equal(computeMatchTensionLevel(base), 'calm');

  const heatedMatch = {
    ...base,
    turnNumber: 8,
    player: { ...base.player, golPoints: 14 },
  };
  assert.equal(computeMatchTensionLevel(heatedMatch), 'heated');

  const clutchLowGol = {
    ...base,
    turnNumber: 9,
    ai: { ...base.ai, golPoints: 6 },
  };
  assert.equal(computeMatchTensionLevel(clutchLowGol), 'clutch');

  const clutchLateTurn = {
    ...base,
    turnNumber: base.maxTurns - 2,
  };
  assert.equal(computeMatchTensionLevel(clutchLateTurn), 'clutch');
});
