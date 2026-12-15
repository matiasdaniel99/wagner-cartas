import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBigGoalBanner,
  buildLegendariaBanner,
  classifyCombatLogEntry,
  evaluateHandDragIntent,
  isAttackDragGesture,
  isPointInsideRect,
  shouldCancelLongPress,
} from './matchInteractions';

test('classifyCombatLogEntry prioritizes explicit actionKind and falls back to message heuristics', () => {
  assert.deepEqual(
    classifyCombatLogEntry({ actionKind: 'spell', message: 'algo' }),
    { category: 'spell', shortLabel: 'Hechizo' },
  );
  assert.deepEqual(
    classifyCombatLogEntry({ actionKind: 'gol', message: 'algo' }),
    { category: 'gol', shortLabel: 'Gol al DT' },
  );
  assert.deepEqual(
    classifyCombatLogEntry({ message: '¡Gol de Boca! (-4 al DT rival)' }),
    { category: 'gol', shortLabel: 'Gol al DT' },
  );
  assert.deepEqual(
    classifyCombatLogEntry({ message: 'Martín Palermo entra a la cancha.' }),
    { category: 'summon', shortLabel: 'Jugada' },
  );
  assert.deepEqual(
    classifyCombatLogEntry({ message: 'DT Bianchi activó +1 Armadura.' }),
    { category: 'coach', shortLabel: 'Orden DT' },
  );
});

test('evaluateHandDragIntent protects horizontal touch scroll while enabling upward drag-to-play', () => {
  // Horizontal finger swipe in mobile hand must be treated as scroll, not drag
  assert.equal(
    evaluateHandDragIntent({ pointerType: 'touch', dx: 28, dy: -6 }),
    'scroll',
  );
  // Small jitter stays 'none'
  assert.equal(
    evaluateHandDragIntent({ pointerType: 'touch', dx: 3, dy: -12 }),
    'none',
  );
  // Decisive upward pull engages drag
  assert.equal(
    evaluateHandDragIntent({ pointerType: 'touch', dx: 4, dy: -32 }),
    'drag',
  );
  // Mouse requires shorter threshold in any direction
  assert.equal(
    evaluateHandDragIntent({ pointerType: 'mouse', dx: 0, dy: -11 }),
    'drag',
  );
});

test('attack drag and long-press thresholds distinguish tap vs drag cleanly', () => {
  assert.equal(isAttackDragGesture(5, 6), false);
  assert.equal(isAttackDragGesture(12, 10), true);

  assert.equal(shouldCancelLongPress(4, 5), false);
  assert.equal(shouldCancelLongPress(9, 6), true);

  assert.equal(
    isPointInsideRect(150, 200, { left: 100, right: 300, top: 100, bottom: 260 }),
    true,
  );
  assert.equal(
    isPointInsideRect(90, 200, { left: 100, right: 300, top: 100, bottom: 260 }),
    false,
  );
});

test('cinematic banners trigger strictly for Legendaria summons and 5+ Gol hits', () => {
  assert.equal(buildLegendariaBanner(1, { name: 'Común', rarity: 'comun' }), null);
  const leg = buildLegendariaBanner(2, { name: 'Diego Maradona', rarity: 'legendaria' });
  assert.equal(leg?.tone, 'legendaria');
  assert.ok(leg?.subtitle.includes('Diego Maradona'));

  assert.equal(buildBigGoalBanner(3, 4, 'Batistuta'), null);
  const golazo = buildBigGoalBanner(4, 6, 'Batistuta');
  assert.equal(golazo?.tone, 'golazo');
  assert.ok(golazo?.title.includes('-6'));
});
