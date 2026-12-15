import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMenuTourStep,
  MENU_TOUR_STEPS,
  shouldAutoStartMenuTour,
} from './menuTour';
import { KIOSCO_REWARDS } from './kioscoEngine';

test('MENU_TOUR_STEPS covers all main menu pillars, Monedas, Kiosco spells/DTs, and deck/save rules', () => {
  assert.equal(MENU_TOUR_STEPS.length, 8);
  const ids = MENU_TOUR_STEPS.map((s) => s.id);
  assert.deepEqual(ids, [
    'welcome',
    'torre',
    'historia',
    'draft',
    'kiosco',
    'coins',
    'album',
    'utilities',
  ]);

  MENU_TOUR_STEPS.forEach((step, idx) => {
    assert.equal(step.stepNumber, idx + 1);
    assert.ok(step.title.trim().length > 0);
    assert.ok(step.abueloSpeech.trim().length > 0);
    assert.ok(step.facts.length >= 2);
  });

  const kioscoStep = MENU_TOUR_STEPS.find((s) => s.id === 'kiosco')!;
  const kioscoText = kioscoStep.facts.map((f) => `${f.label} ${f.detail}`).join(' ');
  assert.match(kioscoText, /Hechizo/i);
  assert.match(kioscoText, /DT/i);
  assert.match(kioscoStep.abueloSpeech, /sin azar|no hay sobres/i);

  const coinsStep = MENU_TOUR_STEPS.find((s) => s.id === 'coins')!;
  const coinsText = coinsStep.facts.map((f) => `${f.label} ${f.detail}`).join(' ');
  assert.ok(coinsText.includes(String(KIOSCO_REWARDS.BASE_WIN)));
  assert.ok(coinsText.includes(String(KIOSCO_REWARDS.BASE_DRAW_OR_LOSS)));
  assert.ok(coinsText.includes(String(KIOSCO_REWARDS.FIRST_WIN_TORRE)));
  assert.ok(coinsText.includes(String(KIOSCO_REWARDS.FIRST_WIN_HISTORIA)));
  assert.match(coinsText, /0 Monedas/i);
});

test('getMenuTourStep clamps out-of-range indices safely', () => {
  assert.equal(getMenuTourStep(-3).id, 'welcome');
  assert.equal(getMenuTourStep(0).id, 'welcome');
  assert.equal(getMenuTourStep(99).id, 'utilities');
});

test('shouldAutoStartMenuTour only auto-starts when menuTourCompleted is explicitly false', () => {
  assert.equal(shouldAutoStartMenuTour(null), false);
  assert.equal(shouldAutoStartMenuTour(undefined), false);
  assert.equal(shouldAutoStartMenuTour({ menuTourCompleted: undefined }), false);
  assert.equal(shouldAutoStartMenuTour({ menuTourCompleted: true }), false);
  assert.equal(shouldAutoStartMenuTour({ menuTourCompleted: false }), true);
});
