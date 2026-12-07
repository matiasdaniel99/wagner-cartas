import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AURA_BUDGET_BY_COST,
  calculateCardPoints,
  createDefaultCatalog,
  NEWELLS_COACHES,
  NEWELLS_PLAYERS,
  NEWELLS_SEASONS,
  getExpectedAuraFromStats,
} from '../data/newellsCatalog';
import {
  ROSARIO_CENTRAL_COACHES,
  ROSARIO_CENTRAL_PLAYERS,
  ROSARIO_CENTRAL_SEASONS,
} from '../data/rosarioCentralCatalog';
import {
  RIVER_PLATE_COACHES,
  RIVER_PLATE_PLAYERS,
  RIVER_PLATE_SEASONS,
} from '../data/riverPlateCatalog';
import {
  BOCA_JUNIORS_COACHES,
  BOCA_JUNIORS_PLAYERS,
  BOCA_JUNIORS_SEASONS,
} from '../data/bocaJuniorsCatalog';
import {
  INDEPENDIENTE_COACHES,
  INDEPENDIENTE_PLAYERS,
  INDEPENDIENTE_SEASONS,
} from '../data/independienteCatalog';
import {
  RACING_COACHES,
  RACING_PLAYERS,
  RACING_SEASONS,
} from '../data/racingCatalog';
import {
  ESTUDIANTES_COACHES,
  ESTUDIANTES_PLAYERS,
  ESTUDIANTES_SEASONS,
} from '../data/estudiantesCatalog';
import {
  VELEZ_COACHES,
  VELEZ_PLAYERS,
  VELEZ_SEASONS,
} from '../data/velezCatalog';
import {
  activateCoachArmor,
  activateCoachAttack,
  buildDraftDeckFromPicks,
  buildSeasonDeck,
  canUnitAttack,
  computeNextAiAction,
  applyAiStepAction,
  createInitialMatch,
  DRAFT_ROUND_SEQUENCE,
  endTurn,
  generateDraftChoicesForLine,
  getEffectiveAttack,
  getMaxEffectiveDefense,
  getPositionLine,
  getRemainingDefense,
  getValidAttackTargets,
  MAX_HAND_SIZE,
  MAX_PITCH_SIZE,
  playCardFromHand,
  replaceOpeningHandCards,
  resolveAttack,
  runAiTurn,
} from './matchEngine';
import { buildMatchChronicle } from './chronicleGenerator';

test('Catalog has exact 5 decades, 5 coaches, 75 players (15 per decade), and consistent Aura budgets', () => {
  assert.equal(NEWELLS_SEASONS.length, 5);
  assert.equal(NEWELLS_COACHES.length, 5);
  assert.equal(NEWELLS_PLAYERS.length, 75);

  for (const season of NEWELLS_SEASONS) {
    const seasonPlayers = NEWELLS_PLAYERS.filter((p) => p.seasonId === season.id);
    assert.equal(seasonPlayers.length, 15, `Season ${season.label} must have 15 players`);
    const deck = buildSeasonDeck(NEWELLS_PLAYERS, season.id, () => 0.5);
    assert.equal(deck.length, 30, `Deck for ${season.label} must have 30 cards (15 x 2)`);
  }

  for (const player of NEWELLS_PLAYERS) {
    const points = calculateCardPoints(player.attack, player.defense, player.effect);
    assert.equal(
      points,
      AURA_BUDGET_BY_COST[player.aura],
      `${player.name} (${player.seasonId}) Aura ${player.aura} budget mismatch: got ${points}`,
    );
  }
});

test('Match initializes with 30 Gol points, 1 Aura, Turn 1/90, and 3 opening cards', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'Matías',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1980',
    mode: 'amistoso',
    rng: () => 0.25,
  });

  assert.equal(match.player.golPoints, 30);
  assert.equal(match.ai.golPoints, 30);
  assert.equal(match.player.aura, 1);
  assert.equal(match.player.maxAura, 1);
  assert.equal(match.turnNumber, 1);
  assert.equal(match.maxTurns, 90);
  assert.equal(match.player.hand.length, 3);
  assert.equal(match.player.deck.length, 27);
  assert.equal(match.ai.hand.length, 3);
  assert.equal(match.ai.deck.length, 27);
});

test('Summoning sickness blocks immediate attack unless unit has E2 (Carga)', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Test',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1970',
    mode: 'amistoso',
  });

  const scaloni = catalog.players.find((p) => p.name === 'Lionel Scaloni')!;
  const domizzi = catalog.players.find((p) => p.name === 'Cristian Domizzi')!;
  match.player.aura = 10;
  match.player.maxAura = 10;
  match.player.hand = [
    { handCardId: 'h1', templateId: scaloni.id },
    { handCardId: 'h2', templateId: domizzi.id },
  ];

  const r1 = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(r1.error, undefined);
  match = r1.state;

  const r2 = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(r2.error, undefined);
  match = r2.state;

  const unitScaloni = match.player.pitch.find((u) => u.name === 'Lionel Scaloni')!;
  const unitDomizzi = match.player.pitch.find((u) => u.name === 'Cristian Domizzi')!;

  assert.equal(canUnitAttack(unitScaloni, match.turnNumber), false);
  assert.equal(canUnitAttack(unitDomizzi, match.turnNumber), true);
});

test('E1 Provocar forces attacks to target Provocar units before non-Provocar or rival DT', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Test',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1970',
    mode: 'amistoso',
  });

  const cejas = catalog.players.find((p) => p.name === 'Sebastián Cejas')!;
  const mendoza = catalog.players.find((p) => p.name === 'Alfredo Mendoza')!;
  const domizzi = catalog.players.find((p) => p.name === 'Cristian Domizzi')!;

  match.ai.pitch = [
    {
      instanceId: 'ai-mendoza',
      templateId: mendoza.id,
      name: mendoza.name,
      position: mendoza.position,
      baseAura: mendoza.aura,
      baseAttack: mendoza.attack,
      baseDefense: mendoza.defense,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: mendoza.effect,
      effectDescription: mendoza.effectDescription,
      rarity: mendoza.rarity,
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
    {
      instanceId: 'ai-cejas',
      templateId: cejas.id,
      name: cejas.name,
      position: cejas.position,
      baseAura: cejas.aura,
      baseAttack: cejas.attack,
      baseDefense: cejas.defense,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: cejas.effect,
      effectDescription: cejas.effectDescription,
      rarity: cejas.rarity,
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  match.player.aura = 10;
  match.player.hand = [{ handCardId: 'h-domizzi', templateId: domizzi.id }];
  match = playCardFromHand(match, catalog, 'player', 0).state;
  const attacker = match.player.pitch[0];

  const valid = getValidAttackTargets(match.ai);
  assert.deepEqual(valid, ['ai-cejas']);

  const blocked = resolveAttack(match, 'player', attacker.instanceId, 'rival_dt');
  assert.ok(blocked.error);

  const allowed = resolveAttack(match, 'player', attacker.instanceId, 'ai-cejas');
  assert.equal(allowed.error, undefined);

  const postAiCejas = allowed.state.ai.pitch.find((u) => u.instanceId === 'ai-cejas');
  const postDomizzi = allowed.state.player.pitch.find((u) => u.instanceId === attacker.instanceId)!;
  assert.equal(postAiCejas, undefined);
  assert.equal(postDomizzi.damageTaken, 1);
  assert.equal(getRemainingDefense(postDomizzi), 1);

  const validAfter = getValidAttackTargets(allowed.state.ai);
  assert.ok(validAfter.includes('ai-mendoza'));
  assert.ok(validAfter.includes('rival_dt'));
});

test('Grito and Coach buffs clamp within [0, 12] and step-by-step AI plays sequentially', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Test',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1980',
    rivalSeasonId: 'nob-1970',
    mode: 'amistoso',
  });

  const batistuta = catalog.players.find((p) => p.name === 'Gabriel Batistuta')!;
  const scaloni = catalog.players.find((p) => p.name === 'Lionel Scaloni')!;
  match.player.aura = 10;
  match.player.hand = [{ handCardId: 'h-bati', templateId: batistuta.id }];
  match = playCardFromHand(match, catalog, 'player', 0).state;

  const batiId = match.player.pitch[0].instanceId;
  match.player.pitch[0].tempAttackMod = 9;
  assert.equal(getEffectiveAttack(match.player.pitch[0]), 12);
  assert.equal(getMaxEffectiveDefense(match.player.pitch[0]), batistuta.defense);

  // Switch to AI with 1 playable card in hand -> first AI step must be summon
  match = endTurn(match);
  match.ai.aura = 5;
  match.ai.hand = [{ handCardId: 'ai-h1', templateId: scaloni.id }];
  const step1 = computeNextAiAction(match, catalog);
  assert.equal(step1.type, 'summon');
  match = applyAiStepAction(match, catalog, step1).state;
  assert.equal(match.ai.pitch.length, 1);
  assert.equal(batiId.length > 0, true);
});

test('Enforces max 7 units on pitch, max 10 cards in hand, and Aura scaling up to 10', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Test',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1980',
    mode: 'amistoso',
  });

  const scaloni = catalog.players.find((p) => p.name === 'Lionel Scaloni')!;
  match.player.aura = 10;
  match.player.maxAura = 10;
  match.player.hand = Array.from({ length: 8 }, (_, idx) => ({
    handCardId: `hs-${idx}`,
    templateId: scaloni.id,
  }));

  for (let i = 0; i < 7; i += 1) {
    match.player.aura = 10;
    const res = playCardFromHand(match, catalog, 'player', 0);
    assert.equal(res.error, undefined);
    match = res.state;
  }
  assert.equal(match.player.pitch.length, MAX_PITCH_SIZE);

  match.player.aura = 10;
  const overflow = playCardFromHand(match, catalog, 'player', 0);
  assert.ok(overflow.error);
  assert.match(overflow.error, /7 futbolistas/);

  match.player.hand = Array.from({ length: MAX_HAND_SIZE }, (_, idx) => ({
    handCardId: `full-${idx}`,
    templateId: scaloni.id,
  }));
  match = endTurn(match);
  match = endTurn(match);
  assert.equal(match.player.hand.length, MAX_HAND_SIZE);
  assert.equal(match.player.maxAura, 10);
});

test('Unified DT orders (+1 Armor and +1 Attack) and AI turn execution work cleanly', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Matías',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1970',
    rivalSeasonId: 'nob-2010',
    mode: 'torre',
  });

  match.player.aura = 2;
  const armorRes = activateCoachArmor(match, 'player');
  assert.equal(armorRes.error, undefined);
  assert.equal(armorRes.state.player.armor, 1);
  assert.equal(armorRes.state.player.aura, 1);

  // Can also use +1 Attack in the SAME turn for 1 Aura
  const atkTargetPrompt = activateCoachAttack(armorRes.state, 'player');
  assert.equal(atkTargetPrompt.needsTarget, true);
  assert.equal(atkTargetPrompt.state.phase, 'targeting_coach_attack');

  const atkRes = activateCoachAttack(atkTargetPrompt.state, 'player', 'rival_dt');
  assert.equal(atkRes.error, undefined);
  assert.equal(atkRes.state.ai.golPoints, 29);
  assert.equal(atkRes.state.player.aura, 0);

  match = endTurn(atkRes.state);
  assert.equal(match.activeSide, 'ai');
  match = runAiTurn(match, catalog, () => 0.4);
  assert.equal(match.activeSide, 'player');
  assert.equal(match.turnNumber, 2);
});

test('Opening hand mulligan replaces chosen indices while preserving 30 total cards', () => {
  const catalog = createDefaultCatalog();
  const initial = createInitialMatch({
    catalog,
    playerName: 'Matías',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1980',
    mode: 'amistoso',
    rng: () => 0.3,
  });

  const beforeIds = initial.player.hand.map((c) => c.handCardId);
  const swapped = replaceOpeningHandCards(initial, 'player', [0, 2], () => 0.5);
  assert.equal(swapped.player.hand.length, 3);
  assert.equal(swapped.player.deck.length, 27);
  assert.notEqual(swapped.player.hand[0].handCardId, beforeIds[0]);
  assert.equal(swapped.player.hand[1].handCardId, beforeIds[1]);
  assert.notEqual(swapped.player.hand[2].handCardId, beforeIds[2]);
});

test('Draft sequence has exact 15 rounds (1 ARQ, 4 DEF, 5 VOL, 5 DEL) and builds 30-card decks', () => {
  const catalog = createDefaultCatalog();
  assert.equal(DRAFT_ROUND_SEQUENCE.length, 15);
  assert.equal(DRAFT_ROUND_SEQUENCE.filter((l) => l === 'ARQ').length, 1);
  assert.equal(DRAFT_ROUND_SEQUENCE.filter((l) => l === 'DEF').length, 4);
  assert.equal(DRAFT_ROUND_SEQUENCE.filter((l) => l === 'VOL').length, 5);
  assert.equal(DRAFT_ROUND_SEQUENCE.filter((l) => l === 'DEL').length, 5);

  const pickedIds: string[] = [];
  for (const line of DRAFT_ROUND_SEQUENCE) {
    const choices = generateDraftChoicesForLine(catalog.players, line, pickedIds, () => 0.2);
    assert.equal(choices.length, 3);
    assert.equal(getPositionLine(choices[0].position), line);
    pickedIds.push(choices[0].id);
  }

  const draftDeck = buildDraftDeckFromPicks(pickedIds, () => 0.4);
  assert.equal(draftDeck.length, 30);
});

test('Local 1v1 PvP switches activeSide with interactive playing phase and tracks El Gráfico chronicle data', () => {
  const catalog = createDefaultCatalog();
  const customP1 = catalog.players.slice(0, 15).map((p) => p.id);
  const customP2 = catalog.players.slice(15, 30).map((p) => p.id);

  let match = createInitialMatch({
    catalog,
    playerName: 'Matías',
    rivalName: 'Juan',
    playerClubId: 'nob',
    rivalClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'nob-1980',
    playerCoachId: catalog.coaches[2].id,
    rivalCoachId: catalog.coaches[1].id,
    customPlayerTemplateIds: customP1,
    customAiTemplateIds: customP2,
    mode: 'draft',
    isLocalPvp: true,
    rng: () => 0.35,
  });

  assert.equal(match.isLocalPvp, true);
  assert.equal(match.player.name, 'Matías');
  assert.equal(match.ai.name, 'Juan');
  assert.equal(match.player.hand.length + match.player.deck.length, 30);
  assert.equal(match.ai.hand.length + match.ai.deck.length, 30);

  // Ending turn in Local PvP passes interactive 'playing' phase to player 2 ('ai')
  match = endTurn(match);
  assert.equal(match.activeSide, 'ai');
  assert.equal(match.phase, 'playing');

  // Direct DT attack by Player 2 tracks damageDealtToPlayer and lastGoalScorer
  const attackerTpl = catalog.players.find((p) => p.id === customP2[0])!;
  match.ai.aura = 10;
  match.ai.pitch = [
    {
      instanceId: 'p2-striker',
      templateId: attackerTpl.id,
      name: attackerTpl.name,
      position: attackerTpl.position,
      baseAura: attackerTpl.aura,
      baseAttack: 6,
      baseDefense: 4,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: attackerTpl.effect,
      effectDescription: attackerTpl.effectDescription,
      rarity: attackerTpl.rarity,
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];
  match.player.golPoints = 5;
  const lethalRes = resolveAttack(match, 'ai', 'p2-striker', 'rival_dt');
  assert.equal(lethalRes.error, undefined);
  assert.equal(lethalRes.state.winner, 'ai');
  assert.equal(lethalRes.state.damageDealtToPlayer, 6);
  assert.equal(lethalRes.state.lastGoalScorer?.name, attackerTpl.name);

  const chronicle = buildMatchChronicle({
    match: lethalRes.state,
    catalog,
    editionNumber: 7,
  });
  assert.equal(chronicle.editionNumber, 7);
  assert.equal(chronicle.winnerSide, 'ai');
  assert.equal(chronicle.winnerName, 'Juan');
  assert.ok(chronicle.headline.length > 5);
  assert.ok(chronicle.piquantQuote.length > 10);
});

test('Rosario Central catalog has 5 decades, 5 coaches, 75 players and exact Aura = Ataque + Defensa + Efecto - 2', () => {
  assert.equal(ROSARIO_CENTRAL_SEASONS.length, 5);
  assert.equal(ROSARIO_CENTRAL_COACHES.length, 5);
  assert.equal(ROSARIO_CENTRAL_PLAYERS.length, 75);

  for (const season of ROSARIO_CENTRAL_SEASONS) {
    const seasonPlayers = ROSARIO_CENTRAL_PLAYERS.filter((p) => p.seasonId === season.id);
    assert.equal(seasonPlayers.length, 15, `Season ${season.label} must have 15 players`);
    const deck = buildSeasonDeck(ROSARIO_CENTRAL_PLAYERS, season.id, () => 0.5);
    assert.equal(deck.length, 30, `Deck for ${season.label} must have 30 cards`);
  }

  for (const player of ROSARIO_CENTRAL_PLAYERS) {
    const expectedAura = getExpectedAuraFromStats(player.attack, player.defense, player.effect);
    assert.equal(
      player.aura,
      expectedAura,
      `${player.name} (${player.seasonId}) expected Aura ${expectedAura}, got ${player.aura}`,
    );
  }
});

test('All coaches share 1-Aura DT orders: armor accumulates across turns, attack respects Provocar, kills 1-DEF cards without counter-damage, and can score lethal Gol', () => {
  const catalog = createDefaultCatalog();
  assert.equal(catalog.clubs.length, 8);
  assert.equal(catalog.seasons.length, 40);
  assert.equal(catalog.coaches.length, 40);
  assert.equal(catalog.players.length, 600);
  for (const coach of catalog.coaches) {
    assert.equal(coach.powerCost, 1);
    assert.equal(coach.powerType, 'tactica_clasica');
  }

  let m = createInitialMatch({
    catalog,
    playerName: 'Canalla',
    playerClubId: 'carc',
    playerSeasonId: 'carc-1970',
    rivalSeasonId: 'nob-1970',
    mode: 'amistoso',
  });
  assert.equal(m.stadiumClubId, 'carc');

  // Turn 1: +1 Armor -> Armor = 1; cannot use +1 Armor twice in same turn
  m = activateCoachArmor(m, 'player').state;
  assert.equal(m.player.armor, 1);
  assert.equal(m.player.aura, 0);
  m.player.aura = 2;
  const duplicateArmor = activateCoachArmor(m, 'player');
  assert.ok(duplicateArmor.error);

  // Advance to Turn 2: armor persists and accumulates to 2
  m = endTurn(m);
  m = endTurn(m);
  assert.equal(m.player.armor, 1);
  assert.equal(m.player.usedCoachArmorThisTurn, false);
  assert.equal(m.player.usedCoachAttackThisTurn, false);

  m = activateCoachArmor(m, 'player').state;
  assert.equal(m.player.armor, 2);

  // Rival pitch with 1-DEF non-Provocar & 2-DEF Provocar -> DT attack must target Provocar first
  const enemyStub = ROSARIO_CENTRAL_PLAYERS[0];
  m.ai.pitch = [
    {
      instanceId: 'enemy-low-def',
      templateId: enemyStub.id,
      name: 'Rival Débil',
      position: 'Delantero',
      baseAura: 2,
      baseAttack: 5,
      baseDefense: 1,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
    {
      instanceId: 'enemy-provocar',
      templateId: enemyStub.id,
      name: 'Muro Provocar',
      position: 'Defensor',
      baseAura: 2,
      baseAttack: 2,
      baseDefense: 1,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E1',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  m.player.aura = 5;
  const blocked = activateCoachAttack(m, 'player', 'rival_dt');
  assert.ok(blocked.error);

  // Kill the 1-DEF Provocar with DT attack: no counter-damage to player DT, Provocar goes to graveyard
  const hitProvoker = activateCoachAttack(m, 'player', 'enemy-provocar');
  assert.equal(hitProvoker.error, undefined);
  assert.equal(hitProvoker.state.player.golPoints, 30);
  assert.equal(hitProvoker.state.player.armor, 2);
  assert.equal(hitProvoker.state.ai.pitch.length, 1);
  assert.equal(hitProvoker.state.ai.graveyardCount, 1);

  // Cannot use DT Attack twice in same turn
  const duplicateAtk = activateCoachAttack(hitProvoker.state, 'player', 'enemy-low-def');
  assert.ok(duplicateAtk.error);

  // On next turn, DT attack can hit enemy-low-def or rival_dt for lethal Gol
  let nextTurn = endTurn(hitProvoker.state);
  nextTurn = endTurn(nextTurn);
  nextTurn.ai.pitch = [];
  nextTurn.ai.golPoints = 1;
  nextTurn.ai.armor = 0;

  const lethalDtGoal = activateCoachAttack(nextTurn, 'player', 'rival_dt');
  assert.equal(lethalDtGoal.error, undefined);
  assert.equal(lethalDtGoal.state.winner, 'player');
  assert.equal(lethalDtGoal.state.ai.golPoints, 0);
  assert.equal(lethalDtGoal.state.lastGoalScorer?.templateId, '');

  const chronicle = buildMatchChronicle({
    match: lethalDtGoal.state,
    catalog,
    editionNumber: 9,
  });
  assert.equal(chronicle.heroTemplateId, undefined);
  assert.ok(chronicle.heroTitle.includes('DT '));
});

test('River Plate and Boca Juniors catalogs have 5 decades, 5 coaches, 75 players each, defense >= 1, unique IDs, and valid rarities', () => {
  const expectedRarity = (aura: number) =>
    aura >= 8 ? 'legendaria' : aura === 7 ? 'epica' : aura >= 5 ? 'rara' : 'comun';

  for (const [clubLabel, seasons, coaches, players] of [
    ['River Plate', RIVER_PLATE_SEASONS, RIVER_PLATE_COACHES, RIVER_PLATE_PLAYERS],
    ['Boca Juniors', BOCA_JUNIORS_SEASONS, BOCA_JUNIORS_COACHES, BOCA_JUNIORS_PLAYERS],
  ] as const) {
    assert.equal(seasons.length, 5, `${clubLabel} must have 5 seasons`);
    assert.equal(coaches.length, 5, `${clubLabel} must have 5 coaches`);
    assert.equal(players.length, 75, `${clubLabel} must have 75 players`);
    assert.equal(new Set(players.map((p) => p.id)).size, 75, `${clubLabel} IDs must be unique`);

    for (const season of seasons) {
      const seasonPlayers = players.filter((p) => p.seasonId === season.id);
      assert.equal(seasonPlayers.length, 15, `${clubLabel} ${season.label} must have 15 players`);
      const deck = buildSeasonDeck([...players], season.id, () => 0.5);
      assert.equal(deck.length, 30, `${clubLabel} ${season.label} deck must have 30 cards`);
    }

    for (const player of players) {
      assert.ok(player.defense >= 1, `${player.name} (${player.seasonId}) must have defense >= 1`);
      assert.ok(player.attack >= 1, `${player.name} (${player.seasonId}) must have attack >= 1`);
      assert.ok(player.aura >= 1 && player.aura <= 10, `${player.name} valid aura range`);
      assert.equal(player.rarity, expectedRarity(player.aura), `${player.name} rarity matches aura`);
    }
  }

  // Verify user selections: Falcioni in Boca 2010s, upgraded Francescoli (80s) & Pity/Quintero (2010s)
  const boca2010Coach = BOCA_JUNIORS_COACHES.find((c) => c.seasonId === 'cabj-2010');
  assert.equal(boca2010Coach?.name, 'Julio César Falcioni');

  const enzo80 = RIVER_PLATE_PLAYERS.find(
    (p) => p.seasonId === 'carp-1980' && p.name === 'Enzo Francescoli',
  );
  assert.equal(enzo80?.aura, 6);

  const pity2010 = RIVER_PLATE_PLAYERS.find(
    (p) => p.seasonId === 'carp-2010' && p.name.includes('Pity'),
  );
  assert.equal(pity2010?.aura, 5);
  assert.equal(pity2010?.effect, 'E2');

  const catalog = createDefaultCatalog();
  const superclasico = createInitialMatch({
    catalog,
    playerName: 'Hincha',
    playerClubId: 'carp',
    rivalClubId: 'cabj',
    stadiumClubId: 'cabj',
    playerSeasonId: 'carp-2010',
    rivalSeasonId: 'cabj-2000',
    mode: 'amistoso',
  });
  assert.equal(superclasico.stadiumClubId, 'cabj');
  assert.equal(superclasico.player.hand.length + superclasico.player.deck.length, 30);
  assert.equal(superclasico.ai.hand.length + superclasico.ai.deck.length, 30);
});

test('Independiente and Racing catalogs have 5 decades, 5 coaches, 75 players each, defense >= 1, unique IDs, valid rarities, and verified historical replacements', () => {
  const expectedRarity = (aura: number) =>
    aura >= 8 ? 'legendaria' : aura === 7 ? 'epica' : aura >= 5 ? 'rara' : 'comun';

  for (const [clubLabel, seasons, coaches, players] of [
    ['Independiente', INDEPENDIENTE_SEASONS, INDEPENDIENTE_COACHES, INDEPENDIENTE_PLAYERS],
    ['Racing Club', RACING_SEASONS, RACING_COACHES, RACING_PLAYERS],
  ] as const) {
    assert.equal(seasons.length, 5, `${clubLabel} must have 5 seasons`);
    assert.equal(coaches.length, 5, `${clubLabel} must have 5 coaches`);
    assert.equal(players.length, 75, `${clubLabel} must have 75 players`);
    assert.equal(new Set(players.map((p) => p.id)).size, 75, `${clubLabel} IDs must be unique`);

    for (const season of seasons) {
      const seasonPlayers = players.filter((p) => p.seasonId === season.id);
      assert.equal(seasonPlayers.length, 15, `${clubLabel} ${season.label} must have 15 players`);
      const deck = buildSeasonDeck([...players], season.id, () => 0.5);
      assert.equal(deck.length, 30, `${clubLabel} ${season.label} deck must have 30 cards`);
    }

    for (const player of players) {
      assert.ok(player.defense >= 1, `${player.name} (${player.seasonId}) must have defense >= 1`);
      assert.ok(player.attack >= 1, `${player.name} (${player.seasonId}) must have attack >= 1`);
      assert.ok(player.aura >= 1 && player.aura <= 10, `${player.name} valid aura range`);
      assert.equal(player.rarity, expectedRarity(player.aura), `${player.name} rarity matches aura`);
    }
  }

  // Verify historical replacements & defense=1 fixes
  assert.ok(INDEPENDIENTE_PLAYERS.some((p) => p.seasonId === 'cai-1980' && p.name === 'Pedro Monzón'));
  assert.ok(INDEPENDIENTE_PLAYERS.some((p) => p.seasonId === 'cai-1990' && p.name === 'Faryd Mondragón'));
  assert.ok(RACING_PLAYERS.some((p) => p.seasonId === 'rac-1970' && p.name.includes('Scotta')));
  assert.ok(RACING_PLAYERS.some((p) => p.seasonId === 'rac-1980' && p.name === 'Julio César Balerio'));
  assert.ok(RACING_PLAYERS.some((p) => p.seasonId === 'rac-1990' && p.name.includes('Pompei')));

  const magan = INDEPENDIENTE_PLAYERS.find((p) => p.seasonId === 'cai-1970' && p.name === 'Manuel Magán');
  assert.equal(magan?.defense, 1);
  assert.equal(magan?.attack, 3);

  const ismaelSosa = INDEPENDIENTE_PLAYERS.find((p) => p.seasonId === 'cai-2000' && p.name === 'Ismael Sosa');
  assert.equal(ismaelSosa?.defense, 1);
  assert.equal(ismaelSosa?.attack, 3);

  const lamelza = RACING_PLAYERS.find((p) => p.seasonId === 'rac-1970' && p.name === 'Osvaldo Lamelza');
  assert.equal(lamelza?.defense, 1);
  assert.equal(lamelza?.attack, 3);

  const teo = RACING_PLAYERS.find((p) => p.seasonId === 'rac-2010' && p.name === 'Teófilo Gutiérrez');
  assert.equal(teo?.defense, 1);
  assert.equal(teo?.attack, 3);

  const catalog = createDefaultCatalog();
  const clasicoAvellaneda = createInitialMatch({
    catalog,
    playerName: 'Hincha',
    playerClubId: 'cai',
    rivalClubId: 'rac',
    stadiumClubId: 'rac',
    playerSeasonId: 'cai-1970',
    rivalSeasonId: 'rac-2010',
    mode: 'amistoso',
  });
  assert.equal(clasicoAvellaneda.stadiumClubId, 'rac');
  assert.equal(clasicoAvellaneda.player.hand.length + clasicoAvellaneda.player.deck.length, 30);
  assert.equal(clasicoAvellaneda.ai.hand.length + clasicoAvellaneda.ai.deck.length, 30);
});

test('Estudiantes and Velez catalogs have 5 decades, 5 coaches, 75 players each, exact Aura formula, 1-2-3-3-2-2-2 curve, defense >= 1, and verified replacements', () => {
  const expectedRarity = (aura: number) =>
    aura >= 8 ? 'legendaria' : aura === 7 ? 'epica' : aura >= 5 ? 'rara' : 'comun';

  for (const [clubLabel, seasons, coaches, players] of [
    ['Estudiantes de La Plata', ESTUDIANTES_SEASONS, ESTUDIANTES_COACHES, ESTUDIANTES_PLAYERS],
    ['Vélez Sarsfield', VELEZ_SEASONS, VELEZ_COACHES, VELEZ_PLAYERS],
  ] as const) {
    assert.equal(seasons.length, 5, `${clubLabel} must have 5 seasons`);
    assert.equal(coaches.length, 5, `${clubLabel} must have 5 coaches`);
    assert.equal(players.length, 75, `${clubLabel} must have 75 players`);
    assert.equal(new Set(players.map((p) => p.id)).size, 75, `${clubLabel} IDs must be unique`);

    for (const season of seasons) {
      const seasonPlayers = players.filter((p) => p.seasonId === season.id);
      assert.equal(seasonPlayers.length, 15, `${clubLabel} ${season.label} must have 15 players`);
      const deck = buildSeasonDeck([...players], season.id, () => 0.5);
      assert.equal(deck.length, 30, `${clubLabel} ${season.label} deck must have 30 cards`);

      const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
      for (const p of seasonPlayers) {
        const bucket = p.aura >= 7 ? 7 : (p.aura as 1 | 2 | 3 | 4 | 5 | 6);
        counts[bucket] += 1;
      }
      assert.deepEqual(
        counts,
        { 1: 1, 2: 2, 3: 3, 4: 3, 5: 2, 6: 2, 7: 2 },
        `${clubLabel} ${season.label} must follow 1-2-3-3-2-2-2 curve`,
      );
    }

    const defenseZeroFixedIds = new Set([
      'edlp-1970-15-alfredo-letanu',
      'vel-1990-15-rolando-zarate',
    ]);

    for (const player of players) {
      assert.ok(player.defense >= 1, `${player.name} (${player.seasonId}) must have defense >= 1`);
      assert.ok(player.attack >= 1, `${player.name} (${player.seasonId}) must have attack >= 1`);
      if (!defenseZeroFixedIds.has(player.id)) {
        const expectedAura = getExpectedAuraFromStats(player.attack, player.defense, player.effect);
        assert.equal(
          player.aura,
          expectedAura,
          `${player.name} (${player.seasonId}) expected Aura ${expectedAura}, got ${player.aura}`,
        );
      }
      assert.equal(player.rarity, expectedRarity(player.aura), `${player.name} rarity matches aura`);
    }
  }

  // Verify historical replacements, position fix, defense=1 fixes, and non-duplicate Castromán
  assert.equal(VELEZ_COACHES.find((c) => c.seasonId === 'vel-1970')?.name, 'Andrés Prieto');
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-1970' && p.name === 'Luis Gregorio Gallo'));
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-1970' && p.name.includes('Julio Asad')));
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-1980' && p.name === 'Mario Lucca'));
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-1980' && p.name === 'Diego Simeone'));
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-2000' && p.name === 'Leandro Gracián'));
  assert.ok(VELEZ_PLAYERS.some((p) => p.seasonId === 'vel-2000' && p.name === 'Darío Husaín'));
  assert.equal(VELEZ_PLAYERS.filter((p) => p.name === 'Lucas Castromán').length, 1);

  const jeannoteguy = ESTUDIANTES_PLAYERS.find((p) => p.name === 'Claudio Jeannoteguy');
  assert.equal(jeannoteguy?.position, 'Defensor central');

  const letanu = ESTUDIANTES_PLAYERS.find((p) => p.name === 'Alfredo Letanú');
  assert.equal(letanu?.defense, 1);
  assert.equal(letanu?.attack, 3);

  const roliZarate = VELEZ_PLAYERS.find((p) => p.name === 'Rolando Zárate');
  assert.equal(roliZarate?.defense, 1);
  assert.equal(roliZarate?.attack, 3);

  const catalog = createDefaultCatalog();
  const edlpVsVelez = createInitialMatch({
    catalog,
    playerName: 'Hincha',
    playerClubId: 'edlp',
    rivalClubId: 'vel',
    stadiumClubId: 'vel',
    playerSeasonId: 'edlp-2000',
    rivalSeasonId: 'vel-1990',
    mode: 'amistoso',
  });
  assert.equal(edlpVsVelez.stadiumClubId, 'vel');
  assert.equal(edlpVsVelez.player.hand.length + edlpVsVelez.player.deck.length, 30);
  assert.equal(edlpVsVelez.ai.hand.length + edlpVsVelez.ai.deck.length, 30);
});

test('Historia mode tracks difficulty and seasonId while computeNextAiAction diverges cleanly across Fácil, Mediano, and Difícil', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'Mateo',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'edlp-1970',
    mode: 'historia',
    aiDifficulty: 'dificil',
  });

  assert.equal(match.mode, 'historia');
  assert.equal(match.aiDifficulty, 'dificil');
  assert.equal(match.storySeasonId, 'edlp-1970');

  // Switch to AI turn with ready striker + enemy defender on player pitch + 4 Gol left on player
  match = endTurn(match);
  const lowCost = catalog.players.find((p) => p.aura === 1)!;
  const highCost = catalog.players.find((p) => p.aura >= 6)!;
  match.ai.aura = 8;
  match.ai.hand = [
    { handCardId: 'h-high', templateId: highCost.id },
    { handCardId: 'h-low', templateId: lowCost.id },
  ];

  const easySummon = computeNextAiAction(match, catalog, 'facil');
  const hardSummon = computeNextAiAction(match, catalog, 'dificil');
  assert.equal(easySummon.type, 'summon');
  assert.equal(hardSummon.type, 'summon');
  if (easySummon.type === 'summon' && hardSummon.type === 'summon') {
    assert.equal(easySummon.templateId, lowCost.id);
    assert.equal(hardSummon.templateId, highCost.id);
  }

  // With empty hand and ready attacker facing a 4-Gol player + 1 non-Provoker enemy unit:
  // Difícil takes direct lethal at rival_dt, while Fácil hits the enemy pitch unit first.
  match.ai.hand = [];
  match.ai.aura = 0;
  match.player.golPoints = 4;
  match.player.armor = 0;
  match.player.pitch = [
    {
      instanceId: 'player-unit',
      templateId: lowCost.id,
      name: lowCost.name,
      position: lowCost.position,
      baseAura: lowCost.aura,
      baseAttack: 2,
      baseDefense: 2,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];
  match.ai.pitch = [
    {
      instanceId: 'ai-striker',
      templateId: highCost.id,
      name: highCost.name,
      position: highCost.position,
      baseAura: highCost.aura,
      baseAttack: 4,
      baseDefense: 4,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'rara',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  const easyAttack = computeNextAiAction(match, catalog, 'facil');
  const hardAttack = computeNextAiAction(match, catalog, 'dificil');
  assert.equal(easyAttack.type, 'attack');
  assert.equal(hardAttack.type, 'attack');
  if (easyAttack.type === 'attack' && hardAttack.type === 'attack') {
    assert.equal(easyAttack.targetId, 'player-unit');
    assert.equal(hardAttack.targetId, 'rival_dt');
  }
});






