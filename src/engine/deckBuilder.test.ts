import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultCatalog } from '../data/newellsCatalog';
import {
  autoCompleteDeck30,
  DECK_SIZE,
  generateProgressiveStarterDraftRound,
  generateStarterCoachChoices,
  getPoolForScope,
  getSeasonRewardPool,
  getUniqueDeckEntries,
  MAX_COPIES_PER_CARD,
  STARTER_DRAFT_ROUNDS,
  validateCustomDeck,
} from './deckBuilder';
import { createInitialMatch } from './matchEngine';

function makeSeededRng(seedStart = 42): () => number {
  let state = seedStart >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('1. Progressive starter draft produces 4 distinct choices per round across 30 rounds and moves from low to high Aura', () => {
  const catalog = createDefaultCatalog();

  for (const scope of ['all', 'nob', 'carc', 'carp', 'cabj', 'cai', 'rac', 'edlp', 'vel'] as const) {
    const rng = makeSeededRng(100 + scope.length);
    const { players } = getPoolForScope(catalog, scope);
    const pickedCounts: Record<string, number> = {};
    const roundAuras: number[] = [];

    for (let round = 0; round < STARTER_DRAFT_ROUNDS; round += 1) {
      const { targetAura, choices } = generateProgressiveStarterDraftRound({
        players,
        roundIndex: round,
        totalRounds: STARTER_DRAFT_ROUNDS,
        pickedCounts,
        rng,
      });

      assert.equal(choices.length, 4, `Round ${round} in ${scope} must offer 4 cards`);
      const uniqueIds = new Set(choices.map((c) => c.id));
      assert.equal(uniqueIds.size, 4, `Round ${round} choices must be distinct`);
      roundAuras.push(targetAura);

      const chosen = choices[0];
      pickedCounts[chosen.id] = (pickedCounts[chosen.id] ?? 0) + 1;
      assert.ok(
        pickedCounts[chosen.id] <= MAX_COPIES_PER_CARD,
        `Card ${chosen.id} exceeded max 2 copies`,
      );
    }

    const totalPicked = Object.values(pickedCounts).reduce((s, v) => s + v, 0);
    assert.equal(totalPicked, DECK_SIZE);
    assert.ok(
      roundAuras[0] < roundAuras[roundAuras.length - 1],
      `Expected rising Aura curve for ${scope}, got ${roundAuras[0]} -> ${roundAuras[roundAuras.length - 1]}`,
    );

    const earlyAvg =
      roundAuras.slice(0, 6).reduce((s, a) => s + a, 0) / 6;
    const lateAvg =
      roundAuras.slice(-6).reduce((s, a) => s + a, 0) / 6;
    assert.ok(earlyAvg < lateAvg, `Early avg (${earlyAvg}) should be < late avg (${lateAvg})`);
  }
});

test('2. Starter draft avoids repeating already-picked players while unpicked cards exist', () => {
  const catalog = createDefaultCatalog();
  const rng = makeSeededRng(777);
  const { players } = getPoolForScope(catalog, 'all'); // 150 unique cards
  const pickedCounts: Record<string, number> = {};

  for (let round = 0; round < STARTER_DRAFT_ROUNDS; round += 1) {
    const { choices } = generateProgressiveStarterDraftRound({
      players,
      roundIndex: round,
      pickedCounts,
      rng,
    });
    // Because 150 unique cards > 30 rounds, every offered card in 'all' should have 0 prior picks
    for (const c of choices) {
      assert.equal(
        pickedCounts[c.id] ?? 0,
        0,
        `Unexpected repeat offer ${c.name} in round ${round} when ample unpicked cards exist`,
      );
    }
    const chosen = choices[0];
    pickedCounts[chosen.id] = (pickedCounts[chosen.id] ?? 0) + 1;
  }
});

test('3. Starter coach choices returns 4 distinct coaches matching scope', () => {
  const catalog = createDefaultCatalog();
  const rng = makeSeededRng(123);

  const allCoaches = generateStarterCoachChoices({
    coaches: catalog.coaches,
    scope: 'all',
    rng,
  });
  assert.equal(allCoaches.length, 4);
  assert.equal(new Set(allCoaches.map((c) => c.id)).size, 4);
  const clubsInAll = new Set(allCoaches.map((c) => c.clubId));
  assert.ok(clubsInAll.size >= 2, 'Mixed draft should represent multiple clubs in coach picks');

  const carcCoaches = generateStarterCoachChoices({
    coaches: catalog.coaches,
    scope: 'carc',
    rng,
  });
  assert.equal(carcCoaches.length, 4);
  assert.ok(carcCoaches.every((c) => c.clubId === 'carc'));
});

test('4. validateCustomDeck enforces exact 30 cards, max 2 copies, unlocked ownership, and valid DT', () => {
  const catalog = createDefaultCatalog();
  const first20 = catalog.players.slice(0, 20).map((p) => p.id);
  const valid30WithRepeats = [...first20, ...first20.slice(0, 10)];
  const coachId = catalog.coaches[0].id;

  const ok = validateCustomDeck({
    cardTemplateIds: valid30WithRepeats,
    coachId,
    unlockedCardIds: first20,
    unlockedCoachIds: [coachId],
    catalog,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.totalCards, 30);

  // Fail on 3 copies
  const threeCopies = [
    first20[0],
    first20[0],
    first20[0],
    ...first20.slice(1, 20),
    ...first20.slice(1, 9),
  ];
  const badCopies = validateCustomDeck({
    cardTemplateIds: threeCopies,
    coachId,
    unlockedCardIds: first20,
    catalog,
  });
  assert.equal(badCopies.valid, false);
  assert.ok(badCopies.errors.some((e) => e.includes('máximo de 2 copias')));

  // Fail on locked card
  const lockedId = catalog.players[25].id;
  const badLocked = validateCustomDeck({
    cardTemplateIds: [...first20, ...first20.slice(0, 9), lockedId],
    coachId,
    unlockedCardIds: first20,
    catalog,
  });
  assert.equal(badLocked.valid, false);
});

test('5. getUniqueDeckEntries groups repeated cards with count=2 for sticker album and autoCompleteDeck30 reaches 30', () => {
  const catalog = createDefaultCatalog();
  const unlocked = catalog.players.slice(0, 18).map((p) => p.id);
  const completed = autoCompleteDeck30({
    currentCardIds: [unlocked[0], unlocked[0], unlocked[1]],
    unlockedCardIds: unlocked,
    catalog,
    rng: makeSeededRng(55),
  });
  assert.equal(completed.length, 30);

  const uniqueEntries = getUniqueDeckEntries(completed, catalog);
  const totalCount = uniqueEntries.reduce((s, e) => s + e.count, 0);
  assert.equal(totalCount, 30);
  assert.ok(uniqueEntries.every((e) => e.count === 1 || e.count === 2));
  assert.ok(uniqueEntries.some((e) => e.count === 2));
});

test('6. getSeasonRewardPool returns all 15 players + 1 coach (16 rewards) and createInitialMatch builds 30-card custom deck', () => {
  const catalog = createDefaultCatalog();
  const rewardPool = getSeasonRewardPool(catalog, 'carc-2000');
  assert.equal(rewardPool.players.length, 15);
  assert.ok(rewardPool.coach !== null);
  assert.equal(rewardPool.players.length + (rewardPool.coach ? 1 : 0), 16);

  // Build mixed 30-card deck (20 nob + 10 carc)
  const mixedIds = [
    ...catalog.players.filter((p) => p.clubId === 'nob').slice(0, 20).map((p) => p.id),
    ...catalog.players.filter((p) => p.clubId === 'carc').slice(0, 10).map((p) => p.id),
  ];
  const match = createInitialMatch({
    catalog,
    playerName: 'WagnerTester',
    playerClubId: 'nob',
    rivalClubId: 'carc',
    stadiumClubId: 'carc',
    playerSeasonId: 'nob-1990',
    rivalSeasonId: 'carc-2000',
    playerCoachId: catalog.coaches[0].id,
    customPlayerFullDeckIds: mixedIds,
    mode: 'torre',
    rng: makeSeededRng(9),
  });

  assert.equal(match.stadiumClubId, 'carc');
  assert.equal(match.player.deck.length + match.player.hand.length, 30);
});

test('7. Draft 1v1 generates 30 rounds of 4 distinct ascending-Aura choices with ZERO duplicates per player', async () => {
  const catalog = createDefaultCatalog();
  const {
    DRAFT_1V1_ROUNDS,
    generateProgressiveDraft1v1Round,
    generateStarterCoachChoices,
    getPoolForScope,
  } = await import('./deckBuilder');

  for (const scope of ['all', 'nob', 'carc', 'carp', 'cabj', 'cai', 'rac', 'edlp', 'vel']) {
    const pool = getPoolForScope(catalog, scope);
    const p1Picked: string[] = [];
    const p2Picked: string[] = [];
    const p1Auras: number[] = [];

    for (let r = 0; r < DRAFT_1V1_ROUNDS; r += 1) {
      const p1Offer = generateProgressiveDraft1v1Round({
        players: pool.players,
        roundIndex: r,
        totalRounds: DRAFT_1V1_ROUNDS,
        ownPickedIds: p1Picked,
        otherPickedIds: p2Picked,
        rng: makeSeededRng(100 + r),
      });
      assert.equal(p1Offer.choices.length, 4, `${scope} P1 round ${r} must offer 4 cards`);
      assert.equal(new Set(p1Offer.choices.map((c) => c.id)).size, 4);
      assert.ok(!p1Picked.includes(p1Offer.choices[0].id));
      p1Picked.push(p1Offer.choices[0].id);
      p1Auras.push(p1Offer.targetAura);

      const p2Offer = generateProgressiveDraft1v1Round({
        players: pool.players,
        roundIndex: r,
        totalRounds: DRAFT_1V1_ROUNDS,
        ownPickedIds: p2Picked,
        otherPickedIds: p1Picked,
        rng: makeSeededRng(200 + r),
      });
      assert.equal(p2Offer.choices.length, 4, `${scope} P2 round ${r} must offer 4 cards`);
      assert.ok(!p2Picked.includes(p2Offer.choices[0].id));
      p2Picked.push(p2Offer.choices[0].id);
    }

    const minPoolAura = Math.min(...pool.players.map((p) => p.aura));
    assert.equal(new Set(p1Picked).size, 30);
    assert.equal(new Set(p2Picked).size, 30);
    assert.equal(p1Auras[0], minPoolAura, `${scope} starts at pool min Aura (${minPoolAura})`);
    assert.ok(p1Auras[29] > p1Auras[0] && p1Auras[29] >= 7, `${scope} finishes with high Aura (${p1Auras[29]})`);

    const pvpMatch = createInitialMatch({
      catalog,
      playerName: 'J1',
      rivalName: 'J2',
      playerClubId: scope === 'all' ? 'nob' : scope,
      rivalClubId: scope === 'all' ? 'carc' : scope,
      stadiumClubId: 'carc',
      playerSeasonId: 'nob-1990',
      rivalSeasonId: 'carc-2000',
      playerCoachId: catalog.coaches[0].id,
      rivalCoachId: catalog.coaches[5].id,
      customPlayerFullDeckIds: p1Picked,
      customAiFullDeckIds: p2Picked,
      mode: 'draft',
      isLocalPvp: true,
      rng: makeSeededRng(17),
    });
    assert.equal(pvpMatch.player.hand.length + pvpMatch.player.deck.length, 30);
    assert.equal(pvpMatch.ai.hand.length + pvpMatch.ai.deck.length, 30);
    assert.equal(pvpMatch.stadiumClubId, 'carc');
  }

  const mixedCoaches = generateStarterCoachChoices({
    coaches: catalog.coaches,
    scope: 'all',
    rng: makeSeededRng(42),
  });
  assert.equal(mixedCoaches.length, 4);
  assert.ok(new Set(mixedCoaches.map((c) => c.clubId)).size >= 2);
});

test('8. buildQuickStarterSquad builds a balanced 30-card squad with E2 Carga, E1 Provocar, cheap curve, and mixed clubs', async () => {
  const catalog = createDefaultCatalog();
  const { buildQuickStarterSquad } = await import('./deckBuilder');
  const playerMap = new Map(catalog.players.map((p) => [p.id, p]));

  const mixed = buildQuickStarterSquad({
    catalog,
    scope: 'all',
    rng: makeSeededRng(77),
  });
  assert.equal(mixed.cardTemplateIds.length, 30);
  const clubsInMixed = new Set(
    mixed.cardTemplateIds.map((id) => playerMap.get(id)?.clubId).filter(Boolean),
  );
  assert.ok(clubsInMixed.size >= 4, `Mixed starter must span >= 4 clubs (got ${clubsInMixed.size})`);

  for (const scope of ['all', 'nob', 'carc', 'carp', 'cabj', 'cai', 'rac', 'edlp', 'vel'] as const) {
    const result = buildQuickStarterSquad({
      catalog,
      scope,
      rng: makeSeededRng(99 + scope.length),
    });

    assert.equal(result.cardTemplateIds.length, 30, `${scope} quick squad must have 30 cards`);
    assert.ok(result.coach, `${scope} quick squad must assign a DT`);
    if (scope !== 'all') {
      assert.equal(result.clubId, scope);
      assert.equal(result.coach.clubId, scope);
    }

    const counts: Record<string, number> = {};
    let chargeCount = 0;
    let wallCount = 0;
    let cheapCount = 0;
    for (const id of result.cardTemplateIds) {
      counts[id] = (counts[id] ?? 0) + 1;
      assert.ok(counts[id] <= 2, `Card ${id} exceeded 2 copies in ${scope} quick squad`);
      const tpl = playerMap.get(id);
      if (tpl?.effect === 'E2') chargeCount += 1;
      if (tpl?.effect === 'E1' && tpl.aura <= 5) wallCount += 1;
      if (tpl && tpl.aura <= 3) cheapCount += 1;
    }
    assert.ok(chargeCount >= 2, `${scope} quick squad must include >= 2 E2 Carga cards`);
    assert.ok(wallCount >= 2, `${scope} quick squad must include >= 2 E1 Provocar walls`);
    assert.ok(cheapCount >= 8, `${scope} quick squad must include >= 8 cheap cards (<= 3 Aura)`);

    const validation = validateCustomDeck({
      cardTemplateIds: result.cardTemplateIds,
      coachId: result.coach.id,
      catalog,
    });
    assert.equal(validation.valid, true, `${scope} quick squad validation failed: ${validation.errors.join(', ')}`);
  }
});

test('9. buildSeasonLootSummary prioritizes unowned stars and reports missing counts accurately', async () => {
  const catalog = createDefaultCatalog();
  const { buildSeasonLootSummary } = await import('./deckBuilder');

  const emptySummary = buildSeasonLootSummary({
    catalog,
    seasonId: 'nob-1980',
    unlockedCardIds: [],
    unlockedCoachIds: [],
  });
  assert.equal(emptySummary.totalRewards, 16);
  assert.equal(emptySummary.totalPlayers, 15);
  assert.equal(emptySummary.missingPlayersCount, 15);
  assert.equal(emptySummary.coachOwned, false);
  assert.equal(emptySummary.topStars.length, 3);
  assert.equal(emptySummary.topStars[0].owned, false);

  const partialId = emptySummary.topStars[0].player.id;
  const partialSummary = buildSeasonLootSummary({
    catalog,
    seasonId: 'nob-1980',
    unlockedCardIds: [partialId],
    unlockedCoachIds: ['coach-yudica'],
  });
  assert.equal(partialSummary.missingPlayersCount, 14);
  assert.equal(partialSummary.ownedPlayersCount, 1);
  assert.equal(partialSummary.coachOwned, true);
  assert.ok(partialSummary.topStars.every((s) => s.player.id !== partialId));
});

test('10. Kiosco cards (Selección & Hechizos) enforce 1 copy per deck without capping distinct count', async () => {
  const catalog = createDefaultCatalog();
  const { getMaxCopiesForCard } = await import('./deckBuilder');

  const argCard = {
    ...catalog.players[0],
    id: 'kiosco_arg_messi',
    clubId: 'arg',
    seasonId: 'arg-seleccion',
    name: 'Messi Selección',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
  };
  const spellCard = {
    ...catalog.players[1],
    id: 'kiosco_spell_diego',
    clubId: 'hechizos',
    seasonId: 'hechizos-kiosco',
    name: 'La Mano de Dios',
    cardKind: 'hechizo' as const,
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    spellEffect: { kind: 'damage_rival_dt' as const, value: 3 },
  };
  const extendedCatalog = {
    ...catalog,
    kioscoCards: [argCard, spellCard],
  };

  assert.equal(getMaxCopiesForCard(catalog.players[0]), 2);
  assert.equal(getMaxCopiesForCard(argCard), 1);
  assert.equal(getMaxCopiesForCard(spellCard), 1);

  const base28 = catalog.players.slice(0, 28).map((p) => p.id);
  const unlockedAll = [...base28, argCard.id, spellCard.id];
  const validDeck = [...base28, argCard.id, spellCard.id];
  const ok = validateCustomDeck({
    cardTemplateIds: validDeck,
    coachId: catalog.coaches[0].id,
    unlockedCardIds: unlockedAll,
    unlockedCoachIds: [catalog.coaches[0].id],
    catalog: extendedCatalog,
  });
  assert.equal(ok.valid, true, ok.errors.join(', '));

  const dupDeck = [...base28, argCard.id, argCard.id];
  const failDup = validateCustomDeck({
    cardTemplateIds: dupDeck,
    coachId: catalog.coaches[0].id,
    unlockedCardIds: unlockedAll,
    unlockedCoachIds: [catalog.coaches[0].id],
    catalog: extendedCatalog,
  });
  assert.equal(failDup.valid, false);
  assert.ok(failDup.errors.some((e) => e.includes('máximo 1 copia')));
});

test('11. Kiosco DT (Caruso Lombardi) is valid coachId in custom decks and excluded from 30-card player pool', async () => {
  const catalog = createDefaultCatalog();
  const { getAllPlayableCards, getAllPlayableCoaches } = await import('../data/kioscoCatalog');

  const playableCards = getAllPlayableCards(catalog);
  assert.ok(!playableCards.some((c) => c.id === 'kiosco-dt-caruso-lombardi'));
  assert.ok(playableCards.some((c) => c.id === 'kiosco-arg-maradona-86'));
  assert.ok(playableCards.some((c) => c.id === 'kiosco-hechizo-tanque-silva'));

  const playableCoaches = getAllPlayableCoaches(catalog);
  assert.ok(playableCoaches.some((c) => c.id === 'kiosco-dt-caruso-lombardi'));

  const base28 = catalog.players.slice(0, 28).map((p) => p.id);
  const deck30 = [
    ...base28,
    'kiosco-arg-maradona-86',
    'kiosco-hechizo-tanque-silva',
  ];
  const validWithCaruso = validateCustomDeck({
    cardTemplateIds: deck30,
    coachId: 'kiosco-dt-caruso-lombardi',
    unlockedCardIds: deck30,
    unlockedCoachIds: ['kiosco-dt-caruso-lombardi'],
    catalog,
  });
  assert.equal(validWithCaruso.valid, true, validWithCaruso.errors.join(', '));
});
