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
  ARGENTINOS_COACHES,
  ARGENTINOS_PLAYERS,
  ARGENTINOS_SEASONS,
} from '../data/argentinosCatalog';
import {
  BANFIELD_COACHES,
  BANFIELD_PLAYERS,
  BANFIELD_SEASONS,
} from '../data/banfieldCatalog';
import {
  COLON_COACHES,
  COLON_PLAYERS,
  COLON_SEASONS,
} from '../data/colonCatalog';
import {
  HURACAN_COACHES,
  HURACAN_PLAYERS,
  HURACAN_SEASONS,
} from '../data/huracanCatalog';
import {
  LANUS_COACHES,
  LANUS_PLAYERS,
  LANUS_SEASONS,
} from '../data/lanusCatalog';
import {
  SAN_LORENZO_COACHES,
  SAN_LORENZO_PLAYERS,
  SAN_LORENZO_SEASONS,
} from '../data/sanLorenzoCatalog';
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
  assert.equal(catalog.clubs.length, 14);
  assert.equal(catalog.seasons.length, 52);
  assert.equal(catalog.coaches.length, 52);
  assert.equal(catalog.players.length, 780);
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

test('Argentinos, Banfield, and Colón Torre catalogs each have 2 squads, 2 coaches, 30 players, exact 1-2-3-3-2-2-2 Aura curve, and defense >= 1', () => {
  const expectedRarity = (aura: number) =>
    aura >= 8 ? 'legendaria' : aura === 7 ? 'epica' : aura >= 5 ? 'rara' : 'comun';

  for (const [clubLabel, seasons, coaches, players] of [
    ['Argentinos Juniors', ARGENTINOS_SEASONS, ARGENTINOS_COACHES, ARGENTINOS_PLAYERS],
    ['Banfield', BANFIELD_SEASONS, BANFIELD_COACHES, BANFIELD_PLAYERS],
    ['Colón', COLON_SEASONS, COLON_COACHES, COLON_PLAYERS],
  ] as const) {
    assert.equal(seasons.length, 2, `${clubLabel} must have 2 squads`);
    assert.equal(coaches.length, 2, `${clubLabel} must have 2 coaches`);
    assert.equal(players.length, 30, `${clubLabel} must have 30 players`);
    assert.equal(new Set(players.map((p) => p.id)).size, 30, `${clubLabel} IDs must be unique`);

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

    for (const player of players) {
      assert.ok(player.defense >= 1, `${player.name} (${player.seasonId}) must have defense >= 1`);
      assert.ok(player.attack >= 1, `${player.name} (${player.seasonId}) must have attack >= 1`);
      assert.ok(player.aura >= 1 && player.aura <= 10, `${player.name} valid aura range`);
      assert.equal(player.rarity, expectedRarity(player.aura), `${player.name} rarity matches aura`);
    }
  }

  // Ensure Banfield 2010–2019 placeholder slot was replaced by a real striker
  const banPlaceholder = BANFIELD_PLAYERS.find((p) =>
    p.name.toLowerCase().includes('futbolista de cierre'),
  );
  assert.equal(banPlaceholder, undefined);
  assert.ok(BANFIELD_PLAYERS.some((p) => p.seasonId === 'ban-h2' && p.name === 'Facundo Ferreyra'));

  const catalog = createDefaultCatalog();
  const torreMatch = createInitialMatch({
    catalog,
    playerName: 'Hincha',
    playerClubId: 'aaaj',
    rivalClubId: 'col',
    stadiumClubId: 'col',
    playerSeasonId: 'aaaj-h1',
    rivalSeasonId: 'col-h2',
    mode: 'torre',
  });
  assert.equal(torreMatch.stadiumClubId, 'col');
  assert.equal(torreMatch.player.hand.length + torreMatch.player.deck.length, 30);
  assert.equal(torreMatch.ai.hand.length + torreMatch.ai.deck.length, 30);
});

test('Huracán, Lanús, and San Lorenzo Torre catalogs each have 2 squads, 2 coaches, 30 players, exact Aura formula, 1-2-3-3-2-2-2 curve, and defense >= 1', () => {
  const expectedRarity = (aura: number) =>
    aura >= 8 ? 'legendaria' : aura === 7 ? 'epica' : aura >= 5 ? 'rara' : 'comun';

  for (const [clubLabel, seasons, coaches, players] of [
    ['Huracán', HURACAN_SEASONS, HURACAN_COACHES, HURACAN_PLAYERS],
    ['Lanús', LANUS_SEASONS, LANUS_COACHES, LANUS_PLAYERS],
    ['San Lorenzo', SAN_LORENZO_SEASONS, SAN_LORENZO_COACHES, SAN_LORENZO_PLAYERS],
  ] as const) {
    assert.equal(seasons.length, 2, `${clubLabel} must have 2 squads`);
    assert.equal(coaches.length, 2, `${clubLabel} must have 2 coaches`);
    assert.equal(players.length, 30, `${clubLabel} must have 30 players`);
    assert.equal(new Set(players.map((p) => p.id)).size, 30, `${clubLabel} IDs must be unique`);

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

    for (const player of players) {
      assert.ok(player.defense >= 1, `${player.name} (${player.seasonId}) must have defense >= 1`);
      assert.ok(player.attack >= 1, `${player.name} (${player.seasonId}) must have attack >= 1`);
      const expectedAura = getExpectedAuraFromStats(player.attack, player.defense, player.effect);
      assert.equal(
        player.aura,
        expectedAura,
        `${player.name} (${player.seasonId}) expected Aura ${expectedAura}, got ${player.aura}`,
      );
      assert.equal(player.rarity, expectedRarity(player.aura), `${player.name} rarity matches aura`);
    }
  }

  const catalog = createDefaultCatalog();
  const clasicoPorteno = createInitialMatch({
    catalog,
    playerName: 'Hincha',
    playerClubId: 'casla',
    rivalClubId: 'hur',
    stadiumClubId: 'hur',
    playerSeasonId: 'casla-h2',
    rivalSeasonId: 'hur-h1',
    mode: 'torre',
  });
  assert.equal(clasicoPorteno.stadiumClubId, 'hur');
  assert.equal(clasicoPorteno.player.hand.length + clasicoPorteno.player.deck.length, 30);
  assert.equal(clasicoPorteno.ai.hand.length + clasicoPorteno.ai.deck.length, 30);
});

test('Instant spell cards (Cartas Hechizo) resolve immediately without using pitch slots and respect targeting', () => {
  const catalog = createDefaultCatalog();
  const spellArmor = {
    ...catalog.players[0],
    id: 'spell_aguante',
    clubId: 'hechizos',
    seasonId: 'hechizos-kiosco',
    name: 'Aguante de Tribuna',
    position: 'Hechizo',
    aura: 2,
    attack: 0,
    defense: 0,
    effect: 'E0' as const,
    effectDescription: '+3 Armadura al DT.',
    cardKind: 'hechizo' as const,
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    spellEffect: { kind: 'gain_armor' as const, value: 3 },
  };
  const spellDamageUnit = {
    ...catalog.players[0],
    id: 'spell_roja',
    clubId: 'hechizos',
    seasonId: 'hechizos-kiosco',
    name: 'Patada Táctica',
    position: 'Hechizo',
    aura: 2,
    attack: 0,
    defense: 0,
    effect: 'E0' as const,
    effectDescription: '3 daño a un rival en cancha.',
    cardKind: 'hechizo' as const,
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    spellEffect: {
      kind: 'damage_enemy_unit' as const,
      value: 3,
      requiresTarget: 'enemy' as const,
    },
  };
  const extCatalog = {
    ...catalog,
    kioscoCards: [spellArmor, spellDamageUnit],
  };

  let match = createInitialMatch({
    catalog: extCatalog,
    playerName: 'Mago',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  // Fill player pitch to 7 so normal summon is blocked, yet spell still casts
  match.player.pitch = Array.from({ length: 7 }, (_, i) => ({
    instanceId: `full-${i}`,
    templateId: catalog.players[0].id,
    name: `P${i}`,
    position: 'Defensor',
    baseAura: 1,
    baseAttack: 1,
    baseDefense: 2,
    tempAttackMod: 0,
    tempDefenseMod: 0,
    damageTaken: 0,
    effect: 'E0',
    effectDescription: '',
    rarity: 'comun',
    summonedTurn: 0,
    hasAttackedThisTurn: false,
  }));
  match.player.aura = 6;
  match.player.hand = [
    { handCardId: 'h-armor', templateId: spellArmor.id },
    { handCardId: 'h-dmg', templateId: spellDamageUnit.id },
  ];
  match.ai.pitch = [
    {
      instanceId: 'ai-target-1',
      templateId: catalog.players[5].id,
      name: 'Víctima',
      position: 'Volante',
      baseAura: 2,
      baseAttack: 2,
      baseDefense: 3,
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

  const castArmor = playCardFromHand(match, extCatalog, 'player', 0);
  assert.equal(castArmor.error, undefined);
  assert.equal(castArmor.castSpellTemplateId, spellArmor.id);
  assert.equal(castArmor.state.player.armor, 3);
  assert.equal(castArmor.state.player.aura, 4);
  assert.equal(castArmor.state.player.pitch.length, 7);
  assert.equal(castArmor.state.player.graveyardCount, 1);

  // Enemy-targeted spell prompts for target first, then kills ai-target-1
  const promptTarget = playCardFromHand(castArmor.state, extCatalog, 'player', 0);
  assert.equal(promptTarget.needsTarget, 'SPELL_ENEMY');
  assert.equal(promptTarget.state.phase, 'targeting_spell_enemy');

  const resolvedDmg = playCardFromHand(
    promptTarget.state,
    extCatalog,
    'player',
    0,
    'ai-target-1',
  );
  assert.equal(resolvedDmg.error, undefined);
  assert.equal(resolvedDmg.state.ai.pitch.length, 0);
  assert.equal(resolvedDmg.state.ai.graveyardCount, 1);
  assert.equal(resolvedDmg.state.player.graveyardCount, 2);
});

test('Festejo a lo Tanque Silva (3 Aura) suma +2 ATQ fijo que persiste entre turnos y Caruso Lombardi usa Táctica Clásica', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    playerCoachId: 'kiosco-dt-caruso-lombardi',
    mode: 'torre',
  });

  assert.equal(match.player.coach.id, 'kiosco-dt-caruso-lombardi');
  assert.equal(match.player.coach.name, 'Caruso Lombardi');
  assert.equal(match.player.coach.powerType, 'tactica_clasica');
  assert.equal(match.player.coach.powerCost, 1);

  match.player.aura = 5;
  match.player.pitch = [
    {
      instanceId: 'ally-9',
      templateId: catalog.players[0].id,
      name: 'Nueve Titular',
      position: 'Delantero',
      baseAura: 3,
      baseAttack: 3,
      baseDefense: 4,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      persistentAttackBuff: 0,
      persistentDefenseBuff: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];
  match.player.hand = [
    { handCardId: 'h-silva', templateId: 'kiosco-hechizo-tanque-silva' },
  ];

  // Prompts for allied target first
  const prompt = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(prompt.needsTarget, 'SPELL_ALLY');
  assert.equal(prompt.state.phase, 'targeting_spell_ally');

  // Resolves +2 persistent attack for 3 Aura
  const cast = playCardFromHand(prompt.state, catalog, 'player', 0, 'ally-9');
  assert.equal(cast.error, undefined);
  assert.equal(cast.state.player.aura, 2);
  assert.equal(getEffectiveAttack(cast.state.player.pitch[0]), 5);

  // Caruso Lombardi uses standard 1-Aura DT armor power
  const coachArmor = activateCoachArmor(cast.state, 'player');
  assert.equal(coachArmor.error, undefined);
  assert.equal(coachArmor.state.player.armor, 1);
  assert.equal(coachArmor.state.player.aura, 1);

  // Advance full round (player endTurn -> ai endTurn): +2 ATQ MUST stay fixed!
  let afterTurns = endTurn(coachArmor.state);
  afterTurns = endTurn(afterTurns);
  assert.equal(getEffectiveAttack(afterTurns.player.pitch[0]), 5);
});

test('Hechizo Tatatatán (4 Aura) restaura 4 Goles sin pasarse del tope y roba 1 carta extra del mazo', () => {
  const catalog = createDefaultCatalog();
  let match = createInitialMatch({
    catalog,
    playerName: 'DT Místico',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 5;
  match.player.golPoints = 22;
  match.player.hand = [
    { handCardId: 'h-tatatatan', templateId: 'kiosco-hechizo-tatatatan' },
  ];
  const initialDeckCount = match.player.deck.length;
  const expectedNextDeckTop = match.player.deck[0]?.templateId;

  const cast = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(cast.error, undefined);
  assert.equal(cast.castSpellTemplateId, 'kiosco-hechizo-tatatatan');
  assert.equal(cast.state.player.aura, 1);
  assert.equal(cast.state.player.golPoints, 26);
  assert.equal(cast.state.player.graveyardCount, 1);
  assert.equal(cast.state.player.deck.length, initialDeckCount - 1);
  assert.equal(cast.state.player.hand.length, 1);
  assert.equal(cast.state.player.hand[0]?.templateId, expectedNextDeckTop);
  assert.match(cast.state.combatLog[0]?.message ?? '', /Recupera \+4 Gol.*Roba 1 carta extra/);

  // Verify clamping at maxGolPoints while still drawing 1 extra card
  const nearFullMatch = {
    ...match,
    player: {
      ...match.player,
      aura: 4,
      golPoints: match.player.maxGolPoints - 2,
      hand: [{ handCardId: 'h-tatatatan-2', templateId: 'kiosco-hechizo-tatatatan' }],
    },
  };
  const clampedCast = playCardFromHand(nearFullMatch, catalog, 'player', 0);
  assert.equal(clampedCast.error, undefined);
  assert.equal(clampedCast.state.player.golPoints, nearFullMatch.player.maxGolPoints);
  assert.equal(clampedCast.state.player.hand.length, 1);
});

test('Hechizo Señora te confunde con Cvitanich (4 Aura) inflige 2 de daño a todos los jugadores en cancha propios y del rival', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 6;
  match.player.hand = [
    { handCardId: 'h-cvitanich', templateId: 'kiosco-hechizo-cvitanich' },
  ];
  match.player.pitch = [
    {
      instanceId: 'ally-fragile',
      templateId: catalog.players[0].id,
      name: 'Aliado Frágil',
      position: 'Delantero',
      baseAura: 2,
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
    {
      instanceId: 'ally-tank',
      templateId: catalog.players[1].id,
      name: 'Aliado Tanque',
      position: 'Defensor',
      baseAura: 4,
      baseAttack: 2,
      baseDefense: 5,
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
      instanceId: 'enemy-fragile',
      templateId: catalog.players[5].id,
      name: 'Rival Frágil',
      position: 'Volante',
      baseAura: 2,
      baseAttack: 3,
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
    {
      instanceId: 'enemy-tank',
      templateId: catalog.players[6].id,
      name: 'Rival Tanque',
      position: 'Defensor',
      baseAura: 5,
      baseAttack: 3,
      baseDefense: 4,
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

  const cast = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(cast.error, undefined);
  assert.equal(cast.castSpellTemplateId, 'kiosco-hechizo-cvitanich');
  assert.equal(cast.state.player.aura, 2);
  assert.equal(cast.state.player.graveyardCount, 2); // spell + ally-fragile
  assert.equal(cast.state.ai.graveyardCount, 1); // enemy-fragile
  assert.equal(cast.state.player.pitch.length, 1);
  assert.equal(cast.state.player.pitch[0]?.instanceId, 'ally-tank');
  assert.equal(cast.state.player.pitch[0]?.damageTaken, 2);
  assert.equal(cast.state.ai.pitch.length, 1);
  assert.equal(cast.state.ai.pitch[0]?.instanceId, 'enemy-tank');
  assert.equal(cast.state.ai.pitch[0]?.damageTaken, 2);
  assert.ok(
    cast.state.combatLog.some((entry) =>
      /Inflige 2 de daño a los 4 futbolistas en cancha \(propios y rivales\)/.test(
        entry.message,
      ),
    ),
  );
});

test('Martiiin (3 Aura) otorga +2 ATQ y +1 DEF fijos que persisten entre turnos', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Martiiin',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 4;
  match.player.hand = [{ handCardId: 'h-martiiin', templateId: 'kiosco-hechizo-martiiin' }];
  match.player.pitch = [
    {
      instanceId: 'ally-9',
      templateId: catalog.players[0].id,
      name: 'Nueve de Área',
      position: 'Delantero',
      baseAura: 3,
      baseAttack: 2,
      baseDefense: 2,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      persistentAttackBuff: 0,
      persistentDefenseBuff: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  const prompt = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(prompt.needsTarget, 'SPELL_ALLY');

  const cast = playCardFromHand(prompt.state, catalog, 'player', 0, 'ally-9');
  assert.equal(cast.error, undefined);
  assert.equal(cast.state.player.aura, 1);
  assert.equal(getEffectiveAttack(cast.state.player.pitch[0]), 4);
  assert.equal(getRemainingDefense(cast.state.player.pitch[0]), 3);

  let afterTurns = endTurn(cast.state);
  afterTurns = endTurn(afterTurns);
  assert.equal(getEffectiveAttack(afterTurns.player.pitch[0]), 4);
  assert.equal(getRemainingDefense(afterTurns.player.pitch[0]), 3);
});

test('Kiko de zona sur (4 Aura, 2/3) y Tenés que cerrar el estadio (6 Aura, 5/3) mejoran de forma fija solo a los otros aliados en cancha', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 10;
  match.player.hand = [
    { handCardId: 'h-kiko', templateId: 'kiosco-hechizo-kiko-zona-sur' },
    { handCardId: 'h-estadio', templateId: 'kiosco-hechizo-cerrar-estadio' },
  ];
  match.player.pitch = [
    {
      instanceId: 'ally-base',
      templateId: catalog.players[0].id,
      name: 'Compañero Base',
      position: 'Volante',
      baseAura: 2,
      baseAttack: 1,
      baseDefense: 2,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      persistentAttackBuff: 0,
      persistentDefenseBuff: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: '',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  // Play Kiko de zona sur (4 Aura): ally-base -> 2/2, Kiko -> 2/3 (NOT 3/3)
  const castKiko = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(castKiko.error, undefined);
  assert.ok(castKiko.summonedUnitId);
  assert.equal(castKiko.state.player.aura, 6);
  assert.equal(castKiko.state.player.pitch.length, 2);
  assert.equal(getEffectiveAttack(castKiko.state.player.pitch[0]), 2);
  assert.equal(getRemainingDefense(castKiko.state.player.pitch[0]), 2);
  assert.equal(getEffectiveAttack(castKiko.state.player.pitch[1]), 2);
  assert.equal(getRemainingDefense(castKiko.state.player.pitch[1]), 3);

  // Play Tenés que cerrar el estadio (6 Aura): ally-base -> 3/3, Kiko -> 3/4, Estadio -> 5/3 (NOT 6/4)
  const castEstadio = playCardFromHand(castKiko.state, catalog, 'player', 0);
  assert.equal(castEstadio.error, undefined);
  assert.ok(castEstadio.summonedUnitId);
  assert.equal(castEstadio.state.player.aura, 0);
  assert.equal(castEstadio.state.player.pitch.length, 3);
  assert.equal(getEffectiveAttack(castEstadio.state.player.pitch[0]), 3);
  assert.equal(getRemainingDefense(castEstadio.state.player.pitch[0]), 3);
  assert.equal(getEffectiveAttack(castEstadio.state.player.pitch[1]), 3);
  assert.equal(getRemainingDefense(castEstadio.state.player.pitch[1]), 4);
  assert.equal(getEffectiveAttack(castEstadio.state.player.pitch[2]), 5);
  assert.equal(getRemainingDefense(castEstadio.state.player.pitch[2]), 3);

  // Buffs stay fixed across turns
  let afterTurns = endTurn(castEstadio.state);
  afterTurns = endTurn(afterTurns);
  assert.equal(getEffectiveAttack(afterTurns.player.pitch[0]), 3);
  assert.equal(getRemainingDefense(afterTurns.player.pitch[0]), 3);
  assert.equal(getEffectiveAttack(afterTurns.player.pitch[1]), 3);
  assert.equal(getRemainingDefense(afterTurns.player.pitch[1]), 4);
});

test('Estamos en la B (5 Aura, 3/3) destruye cartas propias y rivales con 4+ ATQ (4 incluido) y queda en cancha', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 6;
  match.player.hand = [
    { handCardId: 'h-b', templateId: 'kiosco-hechizo-estamos-en-la-b' },
  ];
  match.player.pitch = [
    {
      instanceId: 'ally-3',
      templateId: catalog.players[0].id,
      name: 'Aliado 3 ATQ',
      position: 'Volante',
      baseAura: 3,
      baseAttack: 3,
      baseDefense: 3,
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
      instanceId: 'ally-4',
      templateId: catalog.players[1].id,
      name: 'Aliado 4 ATQ',
      position: 'Delantero',
      baseAura: 5,
      baseAttack: 4,
      baseDefense: 4,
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
      instanceId: 'enemy-4',
      templateId: catalog.players[5].id,
      name: 'Rival 4 ATQ',
      position: 'Delantero',
      baseAura: 5,
      baseAttack: 4,
      baseDefense: 5,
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
      instanceId: 'enemy-2',
      templateId: catalog.players[6].id,
      name: 'Rival 2 ATQ',
      position: 'Defensor',
      baseAura: 2,
      baseAttack: 2,
      baseDefense: 4,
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

  const cast = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(cast.error, undefined);
  assert.ok(cast.summonedUnitId);
  assert.equal(cast.state.player.aura, 1);
  assert.equal(cast.state.player.pitch.length, 2); // ally-3 + Estamos en la B (3/3)
  assert.equal(cast.state.player.pitch[0]?.instanceId, 'ally-3');
  assert.equal(cast.state.player.pitch[1]?.name, 'Estamos en la B');
  assert.equal(getEffectiveAttack(cast.state.player.pitch[1]), 3);
  assert.equal(getRemainingDefense(cast.state.player.pitch[1]), 3);
  assert.equal(cast.state.player.graveyardCount, 1);
  assert.equal(cast.state.ai.pitch.length, 1);
  assert.equal(cast.state.ai.pitch[0]?.instanceId, 'enemy-2');
  assert.equal(cast.state.ai.graveyardCount, 1);
});

test('A la cancha bobo (4 Aura, 2/3) inflige 3 daño directo descontando armadura primero, restaura 3 Goles y queda en cancha', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 5;
  match.player.golPoints = 20;
  match.ai.armor = 2;
  match.ai.golPoints = 25;
  match.player.hand = [
    { handCardId: 'h-bobo', templateId: 'kiosco-hechizo-a-la-cancha-bobo' },
  ];

  const cast = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(cast.error, undefined);
  assert.ok(cast.summonedUnitId);
  assert.equal(cast.state.player.aura, 1);
  assert.equal(cast.state.player.golPoints, 23);
  assert.equal(cast.state.ai.armor, 0);
  assert.equal(cast.state.ai.golPoints, 24); // 2 absorbed by armor + 1 to gol
  assert.equal(cast.state.player.pitch.length, 1);
  assert.equal(cast.state.player.pitch[0]?.name, 'A la cancha bobo');
  assert.equal(getEffectiveAttack(cast.state.player.pitch[0]), 2);
  assert.equal(getRemainingDefense(cast.state.player.pitch[0]), 3);
});

test('15 pesos un paty (3 Aura, 2/2) queda en cancha y agrega Moneda de Paty (0 Aura: +1 Aura extra en cualquier turno)', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Paty',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 4;
  match.player.maxAura = 4;
  match.player.hand = [
    { handCardId: 'h-paty', templateId: 'kiosco-hechizo-15-pesos-paty' },
  ];

  const castPaty = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(castPaty.error, undefined);
  assert.ok(castPaty.summonedUnitId);
  assert.equal(castPaty.state.player.aura, 1);
  assert.equal(castPaty.state.player.pitch.length, 1);
  assert.equal(castPaty.state.player.pitch[0]?.name, '15 pesos un paty');
  assert.equal(castPaty.state.player.hand.length, 1);
  assert.equal(castPaty.state.player.hand[0]?.templateId, 'token-moneda-paty');

  // Keep coin into next turn, then use it when at 5/5 Aura to hit 6/5 Aura temporarily
  let nextRound = endTurn(castPaty.state);
  nextRound = endTurn(nextRound);
  assert.equal(nextRound.player.aura, 5);
  assert.equal(nextRound.player.maxAura, 5);
  const coinIndex = nextRound.player.hand.findIndex(
    (c) => c.templateId === 'token-moneda-paty',
  );
  assert.ok(coinIndex >= 0);

  const castCoin = playCardFromHand(nextRound, catalog, 'player', coinIndex);
  assert.equal(castCoin.error, undefined);
  assert.equal(castCoin.state.player.aura, 6);
  assert.equal(castCoin.state.player.maxAura, 5);
});

test('nuevos hechizos balanceados: daño solo a rivales, bounce, silenciar, debuff ATQ, cazador 6+ ATQ, juvenil y Pagani', () => {
  const catalog = createDefaultCatalog();
  const match = createInitialMatch({
    catalog,
    playerName: 'DT Tester',
    playerClubId: 'nob',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-1990',
    mode: 'torre',
  });

  match.player.aura = 10;
  match.player.maxAura = 10;
  match.player.golPoints = 15;
  match.player.pitch = [
    {
      instanceId: 'ally-1',
      templateId: 'nob-1990-01',
      clubId: 'nob',
      name: 'Aliado Test',
      position: 'DEL',
      baseAura: 3,
      baseAttack: 3,
      baseDefense: 2,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: 'Base',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];
  match.ai.pitch = [
    {
      instanceId: 'enemy-taunt',
      templateId: 'carc-1990-01',
      clubId: 'carc',
      name: 'Muro Rival',
      position: 'DEF',
      baseAura: 4,
      baseAttack: 6,
      baseDefense: 5,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E1',
      effectDescription: 'Provocar',
      rarity: 'epica',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
    {
      instanceId: 'enemy-small',
      templateId: 'carc-1990-02',
      clubId: 'carc',
      name: 'Volante Rival',
      position: 'MED',
      baseAura: 2,
      baseAttack: 2,
      baseDefense: 2,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: 'Base',
      rarity: 'comun',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];

  // 1. Flavio Azzaro: 2 dmg ONLY to enemy units + heal 2 Goles + summon 2/2
  match.player.hand = [{ handCardId: 'h-azzaro', templateId: 'kiosco-hechizo-flavio-azzaro' }];
  const afterAzzaro = playCardFromHand(match, catalog, 'player', 0);
  assert.equal(afterAzzaro.error, undefined);
  assert.equal(afterAzzaro.state.player.golPoints, 17);
  assert.equal(getRemainingDefense(afterAzzaro.state.player.pitch[0]), 2);
  assert.ok(afterAzzaro.state.player.pitch.some((u) => u.name === 'Flavio Azzaro hace una reacción a tu equipo'));
  assert.equal(afterAzzaro.state.ai.pitch.length, 1); // enemy-small (2 def) died; enemy-taunt has 3 def left
  assert.equal(getRemainingDefense(afterAzzaro.state.ai.pitch[0]), 3);

  // 2. Varsky: silence enemy taunt + draw 1
  afterAzzaro.state.player.aura = 10;
  afterAzzaro.state.player.hand = [{ handCardId: 'h-varsky', templateId: 'kiosco-hechizo-varsky' }];
  const deckBeforeVarsky = afterAzzaro.state.player.deck.length;
  const promptVarsky = playCardFromHand(afterAzzaro.state, catalog, 'player', 0);
  assert.equal(promptVarsky.needsTarget, 'SPELL_ENEMY');
  const afterVarsky = playCardFromHand(promptVarsky.state, catalog, 'player', 0, 'enemy-taunt');
  assert.equal(afterVarsky.state.ai.pitch[0]?.effect, 'E0');
  assert.equal(afterVarsky.state.player.hand.length, 1);
  assert.equal(afterVarsky.state.player.deck.length, deckBeforeVarsky - 1);

  // 3. Morena Beltrán (instantáneo debuff -2 ATQ) & Te bailó Tevez (debuff -3 ATQ + draw 1 + summon 2/2)
  afterVarsky.state.player.aura = 10;
  afterVarsky.state.player.hand = [{ handCardId: 'h-morena', templateId: 'kiosco-hechizo-morena-beltran' }];
  const promptMorena = playCardFromHand(afterVarsky.state, catalog, 'player', 0);
  assert.equal(promptMorena.needsTarget, 'SPELL_ENEMY');
  const afterMorena = playCardFromHand(promptMorena.state, catalog, 'player', 0, 'enemy-taunt');
  assert.equal(getEffectiveAttack(afterMorena.state.ai.pitch[0]), 4); // 6 - 2 = 4
  assert.equal(afterMorena.state.player.pitch.some((u) => u.name === 'Morena Beltrán habla de tu equipo'), false);

  afterMorena.state.player.aura = 10;
  afterMorena.state.player.hand = [{ handCardId: 'h-tevez', templateId: 'kiosco-hechizo-te-bailo-tevez' }];
  const promptTevez = playCardFromHand(afterMorena.state, catalog, 'player', 0);
  assert.equal(promptTevez.needsTarget, 'SPELL_ENEMY');
  const afterTevez = playCardFromHand(promptTevez.state, catalog, 'player', 0, 'enemy-taunt');
  assert.equal(getEffectiveAttack(afterTevez.state.ai.pitch[0]), 1); // 4 - 3 = 1
  assert.ok(afterTevez.state.player.pitch.some((u) => u.name === 'Te bailó tácticamente Tevez'));

  // 4. Párense de Manos: bounce enemy back to rival hand
  afterTevez.state.player.aura = 10;
  afterTevez.state.player.hand = [{ handCardId: 'h-pdm', templateId: 'kiosco-hechizo-parense-de-manos' }];
  const rivalHandBefore = afterTevez.state.ai.hand.length;
  const promptPdm = playCardFromHand(afterTevez.state, catalog, 'player', 0);
  assert.equal(promptPdm.needsTarget, 'SPELL_ENEMY');
  const afterPdm = playCardFromHand(promptPdm.state, catalog, 'player', 0, 'enemy-taunt');
  assert.equal(afterPdm.state.ai.pitch.length, 0);
  assert.equal(afterPdm.state.ai.hand.length, rivalHandBefore + 1);

  // 5. Pablo Carroza (destroys 6+ ATQ enemy), Horacio Pagani (1 dmg global) & Carra TV (summon_juvenil)
  afterPdm.state.ai.pitch = [
    {
      instanceId: 'enemy-boss',
      templateId: 'carc-1990-01',
      clubId: 'carc',
      name: 'Tanque 7 ATQ',
      position: 'DEL',
      baseAura: 8,
      baseAttack: 7,
      baseDefense: 6,
      tempAttackMod: 0,
      tempDefenseMod: 0,
      damageTaken: 0,
      effect: 'E0',
      effectDescription: 'Base',
      rarity: 'legendaria',
      summonedTurn: 0,
      hasAttackedThisTurn: false,
    },
  ];
  afterPdm.state.player.aura = 10;
  afterPdm.state.player.hand = [{ handCardId: 'h-carroza', templateId: 'kiosco-hechizo-pablo-carroza' }];
  const afterCarroza = playCardFromHand(afterPdm.state, catalog, 'player', 0);
  assert.equal(afterCarroza.state.ai.pitch.length, 0);
  assert.equal(afterCarroza.state.player.pitch.some((u) => u.name === 'Pablo Carroza habla de tu equipo'), false);

  afterCarroza.state.player.aura = 10;
  afterCarroza.state.player.hand = [
    { handCardId: 'h-pagani', templateId: 'kiosco-hechizo-horacio-pagani' },
    { handCardId: 'h-carra', templateId: 'kiosco-hechizo-carra-tv' },
  ];
  const afterPagani = playCardFromHand(afterCarroza.state, catalog, 'player', 0);
  assert.equal(afterPagani.state.player.pitch.some((u) => u.name === 'Horacio Pagani habla de tu equipo'), false);
  assert.equal(getRemainingDefense(afterPagani.state.player.pitch[0]), 1); // Prior ally took 1 dmg

  const afterCarra = playCardFromHand(afterPagani.state, catalog, 'player', 0);
  assert.equal(afterCarra.state.player.pitch.some((u) => u.name === 'Carra TV habla de tu equipo'), false);
  assert.ok(afterCarra.state.player.pitch.some((u) => u.name === 'Juvenil del Semillero'));
});

