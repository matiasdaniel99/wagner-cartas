import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultCatalog } from '../data/newellsCatalog';
import {
  cycleSelectorIndex,
  getPesPositionTag,
  splitRosterColumns,
} from './towerSelector';

test('getPesPositionTag maps every player position in all 40 seasons to valid PES role codes', () => {
  const catalog = createDefaultCatalog();
  const validLines = new Set(['gk', 'def', 'mid', 'fwd']);
  for (const player of catalog.players) {
    const tag = getPesPositionTag(player.position);
    assert.ok(tag.code.length >= 2 && tag.code.length <= 3, player.position);
    assert.ok(validLines.has(tag.line), player.position);
    assert.notEqual(
      tag.code,
      'JUG',
      `Unexpected fallback position code for "${player.position}"`,
    );
  }
});

test('splitRosterColumns orders by numberInSeason and splits 15 players into 8 + 7 columns', () => {
  const catalog = createDefaultCatalog();
  const seasonPlayers = catalog.players.filter((p) => p.seasonId === 'nob-1970');
  const [left, right] = splitRosterColumns([...seasonPlayers].reverse());
  assert.equal(left.length, 8);
  assert.equal(right.length, 7);
  assert.equal(left[0].numberInSeason, 1);
  assert.equal(right[right.length - 1].numberInSeason, 15);
});

test('cycleSelectorIndex wraps cleanly forward and backward across clubs and decades', () => {
  assert.equal(cycleSelectorIndex(0, -1, 8), 7);
  assert.equal(cycleSelectorIndex(7, 1, 8), 0);
  assert.equal(cycleSelectorIndex(2, 1, 5), 3);
  assert.equal(cycleSelectorIndex(0, -1, 5), 4);
  assert.equal(cycleSelectorIndex(0, 1, 0), 0);
});
