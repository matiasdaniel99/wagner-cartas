import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCatalog } from '../data/newellsCatalog';
import { createStarterProfile } from '../storage/db';
import {
  createTutorialMatch,
  EFFECT_GUIDE_ITEMS,
  resolveNextTutorialStep,
  TUTORIAL_TROPHY,
} from './tutorialEngine';
import {
  activateCoachArmor,
  canUnitAttack,
  endTurn,
  getRemainingDefense,
  getValidAttackTargets,
  playCardFromHand,
  resolveAttack,
  runAiTurn,
} from './matchEngine';

const catalog = createDefaultCatalog();

test('createTutorialMatch teaches card anatomy, mutual duel damage, DT order, Provocar wall break, and direct Gol', () => {
  const profile = createStarterProfile({
    slotNumber: 1,
    name: 'Mateo',
    clubId: 'nob',
    seasonId: 'nob-1990',
    catalog,
  });

  const { match, recommendedChargeTemplateId, recommendedProvokeTemplateId } =
    createTutorialMatch({
      catalog,
      profile,
      rng: () => 0.42,
    });

  assert.equal(match.isTutorial, true);
  assert.equal(match.ai.golPoints, 10);
  assert.equal(match.player.hand[0].templateId, recommendedChargeTemplateId);
  assert.equal(match.player.hand[1].templateId, recommendedProvokeTemplateId);
  assert.equal(match.ai.pitch.length, 1);
  assert.equal(EFFECT_GUIDE_ITEMS.length, 7);

  const chargeTpl = catalog.players.find((p) => p.id === recommendedChargeTemplateId);
  const provokeTpl = catalog.players.find((p) => p.id === recommendedProvokeTemplateId);
  assert.ok(chargeTpl && provokeTpl);
  assert.equal(chargeTpl.effect, 'E2');
  assert.ok(chargeTpl.defense >= 2);
  assert.equal(provokeTpl.effect, 'E1');
  assert.ok(match.player.aura >= chargeTpl.aura + 1 + provokeTpl.aura);

  // Step 0: Anatomy -> Start Pitch
  let step = resolveNextTutorialStep('anatomy', 'start_pitch', match);
  assert.equal(step, 'summon_charge');

  // Step 1: Summon E2 Carga card
  const summonChargeRes = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(summonChargeRes.error, undefined);
  assert.ok(summonChargeRes.summonedUnitId);
  const chargeUnit = summonChargeRes.state.player.pitch.find(
    (u) => u.instanceId === summonChargeRes.summonedUnitId,
  );
  assert.ok(chargeUnit);
  assert.equal(canUnitAttack(chargeUnit, summonChargeRes.state.turnNumber), true);

  step = resolveNextTutorialStep(step, 'summon', summonChargeRes.state);
  assert.equal(step, 'duel_damage');

  // Step 2: Mutual Card-vs-Card Damage against rival 1/1 sparring defender
  const sparringTargetId = summonChargeRes.state.ai.pitch[0].instanceId;
  const duelRes = resolveAttack(
    summonChargeRes.state,
    'player',
    chargeUnit.instanceId,
    sparringTargetId,
  );
  assert.equal(duelRes.error, undefined);
  assert.equal(duelRes.state.ai.pitch.length, 0);
  const survivedCharge = duelRes.state.player.pitch.find(
    (u) => u.instanceId === chargeUnit.instanceId,
  );
  assert.ok(survivedCharge);
  // Prove mutual damage reduced remaining defense by 1 without healing
  assert.equal(getRemainingDefense(survivedCharge), chargeTpl.defense - 1);
  assert.equal(survivedCharge.damageTaken, 1);

  step = resolveNextTutorialStep(step, 'attack', duelRes.state, sparringTargetId);
  assert.equal(step, 'coach_order');

  // Step 3: Use DT tactical order (+1 Armadura for 1 Aura)
  const coachRes = activateCoachArmor(duelRes.state, 'player');
  assert.equal(coachRes.error, undefined);
  assert.equal(coachRes.state.player.armor, 1);
  step = resolveNextTutorialStep(step, 'coach', coachRes.state);
  assert.equal(step, 'summon_wall_end');

  // Step 4: Summon E1 Provocar wall (sleeping Zzz on Turn 1) + End Turn
  const wallHandIdx = coachRes.state.player.hand.findIndex(
    (h) => h.templateId === recommendedProvokeTemplateId,
  );
  assert.ok(wallHandIdx >= 0);
  const summonWallRes = playCardFromHand(coachRes.state, catalog, 'player', wallHandIdx);
  assert.equal(summonWallRes.error, undefined);
  const wallUnit = summonWallRes.state.player.pitch.find(
    (u) => u.instanceId === summonWallRes.summonedUnitId,
  );
  assert.ok(wallUnit);
  assert.equal(canUnitAttack(wallUnit, summonWallRes.state.turnNumber), false);

  const aiStart = endTurn(summonWallRes.state);
  assert.equal(aiStart.activeSide, 'ai');
  const turn2Start = runAiTurn(aiStart, catalog, () => 0.5);
  assert.equal(turn2Start.activeSide, 'player');
  assert.equal(turn2Start.turnNumber, 2);
  // Rival AI reliably placed an E1 Provocar wall on Turn 1
  assert.ok(turn2Start.ai.pitch.some((u) => u.effect === 'E1'));
  // Valid targets must exclude rival_dt while Provocar is alive
  const targetsBlocked = getValidAttackTargets(turn2Start.ai);
  assert.equal(targetsBlocked.includes('rival_dt'), false);

  step = resolveNextTutorialStep(step, 'turn_started', turn2Start);
  assert.equal(step, 'break_wall');

  // Step 5: Break the enemy Provocar wall on Turn 2
  const rivalWall = turn2Start.ai.pitch.find((u) => u.effect === 'E1')!;
  const attacker1 = turn2Start.player.pitch.find((u) =>
    canUnitAttack(u, turn2Start.turnNumber),
  )!;
  const breakRes = resolveAttack(
    turn2Start,
    'player',
    attacker1.instanceId,
    rivalWall.instanceId,
  );
  assert.equal(breakRes.error, undefined);
  assert.equal(
    breakRes.state.ai.pitch.some((u) => u.effect === 'E1'),
    false,
  );
  step = resolveNextTutorialStep(step, 'attack', breakRes.state, rivalWall.instanceId);
  assert.equal(step, 'score_gol');

  // Step 6: Strike directly at rival DT to score Gol and finish tutorial guidance
  const attacker2 = breakRes.state.player.pitch.find((u) =>
    canUnitAttack(u, breakRes.state.turnNumber),
  )!;
  const golRes = resolveAttack(
    breakRes.state,
    'player',
    attacker2.instanceId,
    'rival_dt',
  );
  assert.equal(golRes.error, undefined);
  assert.ok(golRes.state.ai.golPoints + golRes.state.ai.armor < 11);
  step = resolveNextTutorialStep(step, 'attack', golRes.state, 'rival_dt');
  assert.equal(step, 'completed');
  assert.ok(TUTORIAL_TROPHY.name.length > 0);
});
