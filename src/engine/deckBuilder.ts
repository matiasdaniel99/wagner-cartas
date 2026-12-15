import {
  CatalogData,
  Club,
  Coach,
  CustomDeck,
  PlayerCardTemplate,
  Profile,
  Season,
} from '../types/game';
import { findAnyCoach, getAllPlayableCards } from '../data/kioscoCatalog';
import { RngFn, shuffleArray } from './matchEngine';

export const DECK_SIZE = 30;
export const MAX_COPIES_PER_CARD = 2;
export const MAX_COPIES_PER_KIOSCO_CARD = 1;
export const STARTER_DRAFT_ROUNDS = 30;
export const STARTER_DRAFT_CHOICES = 4;
export const STARTER_COACH_CHOICES = 4;

export function getMaxCopiesForCard(template?: PlayerCardTemplate): number {
  if (!template) return MAX_COPIES_PER_CARD;
  if (
    template.maxCopiesInDeck === 1 ||
    template.isKioscoCard ||
    template.cardKind === 'hechizo'
  ) {
    return MAX_COPIES_PER_KIOSCO_CARD;
  }
  return MAX_COPIES_PER_CARD;
}

export interface UniqueDeckEntry {
  template: PlayerCardTemplate;
  count: number;
}

export interface DeckValidationResult {
  valid: boolean;
  errors: string[];
  counts: Record<string, number>;
  totalCards: number;
}

export function getPoolForScope(
  catalog: CatalogData,
  scope: string,
): { players: PlayerCardTemplate[]; coaches: Coach[] } {
  if (!scope || scope === 'all') {
    return {
      players: [...catalog.players],
      coaches: [...catalog.coaches],
    };
  }
  return {
    players: catalog.players.filter((p) => p.clubId === scope),
    coaches: catalog.coaches.filter((c) => c.clubId === scope),
  };
}

/**
 * Computes the target Aura for a given starter draft round (0..totalRounds-1)
 * using the actual sorted Aura curve of the pool so both clubs & mixed pools
 * progress smoothly from cheapest cards up to legendaries without empty bands.
 */
export function computeProgressiveTargetAura(
  players: PlayerCardTemplate[],
  roundIndex: number,
  totalRounds = STARTER_DRAFT_ROUNDS,
): number {
  if (players.length === 0) return 5;
  const sortedAuras = players.map((p) => p.aura).sort((a, b) => a - b);
  const clampedRound = Math.max(0, Math.min(totalRounds - 1, roundIndex));
  const progress = totalRounds <= 1 ? 1 : clampedRound / (totalRounds - 1);
  const idx = Math.min(
    sortedAuras.length - 1,
    Math.floor(progress * (sortedAuras.length - 1) + 1e-9),
  );
  return sortedAuras[idx];
}

/**
 * Generates up to 4 distinct player cards for a single round of the 30-round Starter Draft.
 * Rules:
 * - Hard cap: 2 copies max per templateId across the 30-card starter squad.
 * - Never repeat an already-picked player while distinct unpicked (`count === 0`) cards
 *   remain available near the target Aura band; only fall back to `count === 1` when
 *   not enough unpicked cards remain to offer 4 distinct options.
 */
export function generateProgressiveStarterDraftRound(params: {
  players: PlayerCardTemplate[];
  roundIndex: number;
  totalRounds?: number;
  pickedCounts: Record<string, number>;
  rng?: RngFn;
}): {
  targetAura: number;
  choices: PlayerCardTemplate[];
} {
  const {
    players,
    roundIndex,
    totalRounds = STARTER_DRAFT_ROUNDS,
    pickedCounts,
    rng = Math.random,
  } = params;

  const targetAura = computeProgressiveTargetAura(players, roundIndex, totalRounds);
  const eligible = players.filter(
    (p) => (pickedCounts[p.id] ?? 0) < MAX_COPIES_PER_CARD,
  );

  const unpicked = eligible.filter((p) => (pickedCounts[p.id] ?? 0) === 0);
  const repeatAllowed = eligible.filter((p) => (pickedCounts[p.id] ?? 0) === 1);

  const selected: PlayerCardTemplate[] = [];
  const selectedIds = new Set<string>();

  const takeFrom = (pool: PlayerCardTemplate[]) => {
    const shuffled = shuffleArray(pool, rng);
    for (const card of shuffled) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      if (!selectedIds.has(card.id)) {
        selected.push(card);
        selectedIds.add(card.id);
      }
    }
  };

  // Tier 1: unpicked cards at exact targetAura
  takeFrom(unpicked.filter((p) => p.aura === targetAura));

  // Tier 2: unpicked cards within +-1 Aura
  if (selected.length < STARTER_DRAFT_CHOICES) {
    takeFrom(unpicked.filter((p) => Math.abs(p.aura - targetAura) === 1));
  }

  // Tier 3: unpicked cards within +-2 Aura
  if (selected.length < STARTER_DRAFT_CHOICES) {
    takeFrom(unpicked.filter((p) => Math.abs(p.aura - targetAura) === 2));
  }

  // Tier 4: any remaining unpicked cards ordered by closest Aura to targetAura
  if (selected.length < STARTER_DRAFT_CHOICES) {
    const restUnpicked = shuffleArray(
      unpicked.filter((p) => !selectedIds.has(p.id)),
      rng,
    ).sort(
      (a, b) => Math.abs(a.aura - targetAura) - Math.abs(b.aura - targetAura),
    );
    for (const card of restUnpicked) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      selected.push(card);
      selectedIds.add(card.id);
    }
  }

  // Tier 5: only allow a 2nd copy (count === 1) if unpicked pool couldn't fill 4 choices
  if (selected.length < STARTER_DRAFT_CHOICES) {
    const repeatExact = repeatAllowed.filter((p) => p.aura === targetAura);
    takeFrom(repeatExact);
  }
  if (selected.length < STARTER_DRAFT_CHOICES) {
    const repeatClose = shuffleArray(
      repeatAllowed.filter((p) => !selectedIds.has(p.id)),
      rng,
    ).sort(
      (a, b) => Math.abs(a.aura - targetAura) - Math.abs(b.aura - targetAura),
    );
    for (const card of repeatClose) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      selected.push(card);
      selectedIds.add(card.id);
    }
  }

  return {
    targetAura,
    choices: selected,
  };
}

export const DRAFT_1V1_ROUNDS = 30;

/**
 * Generates 4 distinct player choices for a single round (0..29) of Draft 1v1.
 * Enforces:
 * - Strictly NO duplicate players inside a player's 30-card deck.
 * - Ascending Aura target matching the starter draft curve.
 * - Prefers avoiding cards already drafted by the rival when both share a large pool.
 */
export function generateProgressiveDraft1v1Round(params: {
  players: PlayerCardTemplate[];
  roundIndex: number;
  totalRounds?: number;
  ownPickedIds: string[];
  otherPickedIds?: string[];
  rng?: RngFn;
}): {
  targetAura: number;
  choices: PlayerCardTemplate[];
} {
  const {
    players,
    roundIndex,
    totalRounds = DRAFT_1V1_ROUNDS,
    ownPickedIds,
    otherPickedIds = [],
    rng = Math.random,
  } = params;

  const targetAura = computeProgressiveTargetAura(players, roundIndex, totalRounds);
  const ownSet = new Set(ownPickedIds);
  const otherSet = new Set(otherPickedIds);

  const available = players.filter((p) => !ownSet.has(p.id));
  const preferred = available.filter((p) => !otherSet.has(p.id));
  const fallbackPool = available.filter((p) => otherSet.has(p.id));

  const selected: PlayerCardTemplate[] = [];
  const selectedIds = new Set<string>();

  const takeFrom = (pool: PlayerCardTemplate[]) => {
    const shuffled = shuffleArray(pool, rng);
    for (const card of shuffled) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      if (!selectedIds.has(card.id)) {
        selected.push(card);
        selectedIds.add(card.id);
      }
    }
  };

  // Prefer cards not picked by either player first, grouped by closeness to targetAura
  takeFrom(preferred.filter((p) => p.aura === targetAura));
  if (selected.length < STARTER_DRAFT_CHOICES) {
    takeFrom(preferred.filter((p) => Math.abs(p.aura - targetAura) === 1));
  }
  if (selected.length < STARTER_DRAFT_CHOICES) {
    takeFrom(preferred.filter((p) => Math.abs(p.aura - targetAura) === 2));
  }
  if (selected.length < STARTER_DRAFT_CHOICES) {
    const restPreferred = shuffleArray(
      preferred.filter((p) => !selectedIds.has(p.id)),
      rng,
    ).sort(
      (a, b) => Math.abs(a.aura - targetAura) - Math.abs(b.aura - targetAura),
    );
    for (const card of restPreferred) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      selected.push(card);
      selectedIds.add(card.id);
    }
  }

  // Fallback to cards picked by rival only (still strictly NOT picked by self)
  if (selected.length < STARTER_DRAFT_CHOICES && fallbackPool.length > 0) {
    const restOwnFree = shuffleArray(
      fallbackPool.filter((p) => !selectedIds.has(p.id)),
      rng,
    ).sort(
      (a, b) => Math.abs(a.aura - targetAura) - Math.abs(b.aura - targetAura),
    );
    for (const card of restOwnFree) {
      if (selected.length >= STARTER_DRAFT_CHOICES) break;
      selected.push(card);
      selectedIds.add(card.id);
    }
  }

  return {
    targetAura,
    choices: selected,
  };
}

/**
 * Generates up to 4 distinct Coach (DT) choices at the end of the Starter Draft.
 * When scope is 'all', tries to represent multiple clubs fairly before randomizing.
 */
export function generateStarterCoachChoices(params: {
  coaches: Coach[];
  scope: string;
  rng?: RngFn;
}): Coach[] {
  const { coaches, scope, rng = Math.random } = params;
  const scoped =
    scope && scope !== 'all'
      ? coaches.filter((c) => c.clubId === scope)
      : [...coaches];
  const source = scoped.length > 0 ? scoped : [...coaches];

  if (!scope || scope === 'all') {
    const byClub = new Map<string, Coach[]>();
    for (const coach of shuffleArray(source, rng)) {
      const list = byClub.get(coach.clubId) ?? [];
      list.push(coach);
      byClub.set(coach.clubId, list);
    }
    const picked: Coach[] = [];
    const pickedIds = new Set<string>();
    for (const list of byClub.values()) {
      if (picked.length >= STARTER_COACH_CHOICES) break;
      const first = list[0];
      if (first && !pickedIds.has(first.id)) {
        picked.push(first);
        pickedIds.add(first.id);
      }
    }
    for (const coach of shuffleArray(source, rng)) {
      if (picked.length >= STARTER_COACH_CHOICES) break;
      if (!pickedIds.has(coach.id)) {
        picked.push(coach);
        pickedIds.add(coach.id);
      }
    }
    return picked;
  }

  return shuffleArray(source, rng).slice(0, STARTER_COACH_CHOICES);
}

export function validateCustomDeck(params: {
  cardTemplateIds: string[];
  coachId: string;
  unlockedCardIds?: string[];
  unlockedCoachIds?: string[];
  catalog: CatalogData;
}): DeckValidationResult {
  const { cardTemplateIds, coachId, unlockedCardIds, unlockedCoachIds, catalog } =
    params;
  const errors: string[] = [];
  const counts: Record<string, number> = {};
  const allCards = getAllPlayableCards(catalog);
  const playerMap = new Map(allCards.map((p) => [p.id, p]));
  const unlockedCardSet = unlockedCardIds ? new Set(unlockedCardIds) : null;

  for (const id of cardTemplateIds) {
    counts[id] = (counts[id] ?? 0) + 1;
    if (!playerMap.has(id)) {
      errors.push(`Carta inexistente en catálogo: ${id}.`);
    } else if (unlockedCardSet && !unlockedCardSet.has(id)) {
      const tpl = playerMap.get(id);
      errors.push(`La carta "${tpl?.name ?? id}" todavía no está desbloqueada.`);
    }
  }

  for (const [id, qty] of Object.entries(counts)) {
    const tpl = playerMap.get(id);
    const maxCopies = getMaxCopiesForCard(tpl);
    if (qty > maxCopies) {
      errors.push(
        maxCopies === 1
          ? `"${tpl?.name ?? id}" es carta única de Kiosco (máximo 1 copia por mazo).`
          : `"${tpl?.name ?? id}" supera el máximo de ${maxCopies} copias (${qty}).`,
      );
    }
  }

  if (cardTemplateIds.length !== DECK_SIZE) {
    errors.push(
      `El mazo debe tener exactamente ${DECK_SIZE} cartas (tiene ${cardTemplateIds.length}).`,
    );
  }

  const coachExists = Boolean(findAnyCoach(catalog, coachId));
  if (!coachExists) {
    errors.push('Debés seleccionar un Director Técnico válido.');
  } else if (
    unlockedCoachIds &&
    unlockedCoachIds.length > 0 &&
    !unlockedCoachIds.includes(coachId)
  ) {
    errors.push('El Director Técnico seleccionado todavía no está desbloqueado.');
  }

  return {
    valid: errors.length === 0,
    errors: Array.from(new Set(errors)),
    counts,
    totalCards: cardTemplateIds.length,
  };
}

export function getUniqueDeckEntries(
  cardTemplateIds: string[],
  catalog: CatalogData,
): UniqueDeckEntry[] {
  const playerMap = new Map(getAllPlayableCards(catalog).map((p) => [p.id, p]));
  const counts = new Map<string, number>();
  for (const id of cardTemplateIds) {
    if (!playerMap.has(id)) continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const entries: UniqueDeckEntry[] = [];
  for (const [id, count] of counts.entries()) {
    const template = playerMap.get(id);
    if (template) {
      entries.push({ template, count });
    }
  }
  return entries.sort((a, b) => {
    if (a.template.aura !== b.template.aura) {
      return a.template.aura - b.template.aura;
    }
    return a.template.name.localeCompare(b.template.name, 'es');
  });
}

export function autoCompleteDeck30(params: {
  currentCardIds: string[];
  unlockedCardIds: string[];
  catalog: CatalogData;
  rng?: RngFn;
}): string[] {
  const { currentCardIds, unlockedCardIds, catalog, rng = Math.random } = params;
  const result = [...currentCardIds];
  const counts: Record<string, number> = {};
  for (const id of result) {
    counts[id] = (counts[id] ?? 0) + 1;
  }

  const unlockedSet = new Set(unlockedCardIds);
  const availablePlayers = getAllPlayableCards(catalog).filter((p) =>
    unlockedSet.has(p.id),
  );
  const candidates = shuffleArray(availablePlayers, rng).sort(
    (a, b) => a.aura - b.aura,
  );

  // Pass 1: prefer adding 1st copy first for variety
  for (const card of candidates) {
    if (result.length >= DECK_SIZE) break;
    if ((counts[card.id] ?? 0) === 0) {
      result.push(card.id);
      counts[card.id] = 1;
    }
  }

  // Pass 2: allow additional copy up to getMaxCopiesForCard(card)
  for (const card of candidates) {
    if (result.length >= DECK_SIZE) break;
    const maxCopies = getMaxCopiesForCard(card);
    while ((counts[card.id] ?? 0) < maxCopies && result.length < DECK_SIZE) {
      result.push(card.id);
      counts[card.id] = (counts[card.id] ?? 0) + 1;
    }
  }

  return result.slice(0, DECK_SIZE);
}

export function getSeasonRewardPool(
  catalog: CatalogData,
  seasonId: string,
): {
  season: Season | null;
  club: Club | null;
  coach: Coach | null;
  players: PlayerCardTemplate[];
} {
  const season = catalog.seasons.find((s) => s.id === seasonId) ?? null;
  const club = season
    ? catalog.clubs.find((c) => c.id === season.clubId) ?? null
    : null;
  const coach = season
    ? catalog.coaches.find((c) => c.id === season.coachId) ?? null
    : null;
  const players = catalog.players
    .filter((p) => p.seasonId === seasonId)
    .sort((a, b) => a.numberInSeason - b.numberInSeason);
  return { season, club, coach, players };
}

export function resolveActiveDeck(
  profile: Profile,
  catalog: CatalogData,
): {
  deck: CustomDeck | null;
  coach: Coach;
  cardTemplateIds: string[];
} {
  const decks = profile.decks ?? [];
  const activeDeck =
    decks.find((d) => d.id === profile.activeDeckId) ?? decks[0] ?? null;

  if (activeDeck && activeDeck.cardTemplateIds.length === DECK_SIZE) {
    const coach =
      findAnyCoach(catalog, activeDeck.coachId) ??
      catalog.coaches[0];
    return {
      deck: activeDeck,
      coach,
      cardTemplateIds: activeDeck.cardTemplateIds,
    };
  }

  const fallbackSeason =
    catalog.seasons.find((s) => s.id === profile.seasonId) ?? catalog.seasons[0];
  const fallbackCoach =
    catalog.coaches.find((c) => c.id === fallbackSeason?.coachId) ??
    catalog.coaches[0];
  const seasonPlayers = catalog.players
    .filter((p) => p.seasonId === fallbackSeason?.id)
    .flatMap((p) => [p.id, p.id]);

  return {
    deck: activeDeck,
    coach: fallbackCoach,
    cardTemplateIds: seasonPlayers.slice(0, DECK_SIZE),
  };
}

export interface SeasonLootSummary {
  totalRewards: number;
  totalPlayers: number;
  ownedPlayersCount: number;
  missingPlayersCount: number;
  coachOwned: boolean;
  topStars: Array<{
    player: PlayerCardTemplate;
    owned: boolean;
  }>;
}

export function buildSeasonLootSummary(params: {
  catalog: CatalogData;
  seasonId: string;
  unlockedCardIds: string[];
  unlockedCoachIds?: string[];
}): SeasonLootSummary {
  const { catalog, seasonId, unlockedCardIds, unlockedCoachIds = [] } = params;
  const { coach, players } = getSeasonRewardPool(catalog, seasonId);
  const unlockedSet = new Set(unlockedCardIds);
  const ownedPlayersCount = players.filter((p) => unlockedSet.has(p.id)).length;
  const missingPlayersCount = Math.max(0, players.length - ownedPlayersCount);
  const coachOwned = coach ? unlockedCoachIds.includes(coach.id) : true;

  const sortedByImpact = [...players].sort((a, b) => {
    const aOwned = unlockedSet.has(a.id) ? 1 : 0;
    const bOwned = unlockedSet.has(b.id) ? 1 : 0;
    if (aOwned !== bOwned) return aOwned - bOwned; // Highlight unowned stars first
    if (b.aura !== a.aura) return b.aura - a.aura;
    return b.attack - a.attack;
  });

  return {
    totalRewards: players.length + (coach ? 1 : 0),
    totalPlayers: players.length,
    ownedPlayersCount,
    missingPlayersCount,
    coachOwned,
    topStars: sortedByImpact.slice(0, 3).map((player) => ({
      player,
      owned: unlockedSet.has(player.id),
    })),
  };
}

export interface QuickStarterSquadResult {
  cardTemplateIds: string[];
  coach: Coach;
  clubId: string;
  seasonId: string;
}

/**
 * Generates a balanced 30-card mixed starter squad and DT so new players
 * immediately get playable early-game cards (Provocar walls, Carga attackers,
 * and low-Aura plays) across multiple clubs without letting them pre-filter a
 * single favorite club before earning it in La Torre / Historia.
 */
export function buildQuickStarterSquad(params: {
  catalog: CatalogData;
  scope?: string;
  rng?: RngFn;
}): QuickStarterSquadResult {
  const { catalog, scope = 'all', rng = Math.random } = params;
  const pool = getPoolForScope(catalog, scope);
  const sourcePlayers = pool.players.length > 0 ? pool.players : catalog.players;
  const pickedCounts: Record<string, number> = {};
  const cardTemplateIds: string[] = [];

  for (let round = 0; round < STARTER_DRAFT_ROUNDS; round += 1) {
    const offer = generateProgressiveStarterDraftRound({
      players: sourcePlayers,
      roundIndex: round,
      totalRounds: STARTER_DRAFT_ROUNDS,
      pickedCounts,
      rng,
    });
    const pick = offer.choices[0];
    if (!pick) break;
    cardTemplateIds.push(pick.id);
    pickedCounts[pick.id] = (pickedCounts[pick.id] ?? 0) + 1;
  }

  const playerMap = new Map(catalog.players.map((p) => [p.id, p]));

  const ensureMinimumMatching = (
    predicate: (p: PlayerCardTemplate) => boolean,
    minCount: number,
    candidatePool: PlayerCardTemplate[],
    replaceOrderIndices: number[],
  ) => {
    let current = cardTemplateIds.filter((id) => {
      const p = playerMap.get(id);
      return p ? predicate(p) : false;
    }).length;
    if (current >= minCount) return;

    const candidates = shuffleArray(candidatePool.filter(predicate), rng);
    let candIdx = 0;
    for (const replaceIdx of replaceOrderIndices) {
      if (current >= minCount || candIdx >= candidates.length) break;
      if (replaceIdx < 0 || replaceIdx >= cardTemplateIds.length) continue;
      const existing = playerMap.get(cardTemplateIds[replaceIdx]);
      if (existing && predicate(existing)) continue;

      while (candIdx < candidates.length) {
        const nextCand = candidates[candIdx];
        candIdx += 1;
        if ((pickedCounts[nextCand.id] ?? 0) >= MAX_COPIES_PER_CARD) continue;
        const oldId = cardTemplateIds[replaceIdx];
        pickedCounts[oldId] = Math.max(0, (pickedCounts[oldId] ?? 1) - 1);
        cardTemplateIds[replaceIdx] = nextCand.id;
        pickedCounts[nextCand.id] = (pickedCounts[nextCand.id] ?? 0) + 1;
        current += 1;
        break;
      }
    }
  };

  // Playable balance guarantees:
  // 1) >= 2 E2 Carga attackers (ensures Tutorial + tempo)
  ensureMinimumMatching(
    (p) => p.effect === 'E2',
    2,
    sourcePlayers,
    [12, 16, 18],
  );

  // 2) >= 2 affordable E1 Provocar walls (Aura <= 5) so beginners can defend early
  ensureMinimumMatching(
    (p) => p.effect === 'E1' && p.aura <= 5,
    2,
    sourcePlayers,
    [5, 9, 11],
  );

  // 3) >= 8 cheap cards (Aura <= 3) so starting hand isn't bricked
  ensureMinimumMatching(
    (p) => p.aura <= 3,
    8,
    sourcePlayers,
    [0, 1, 2, 3, 4, 6, 7, 8, 10, 13],
  );

  const coachChoices = generateStarterCoachChoices({
    coaches: catalog.coaches,
    scope,
    rng,
  });
  const coach = coachChoices[0] ?? catalog.coaches[0];
  const clubId = scope !== 'all' ? scope : coach?.clubId ?? catalog.clubs[0]?.id ?? 'nob';
  const seasonId =
    catalog.seasons.find((s) => s.coachId === coach?.id)?.id ??
    catalog.seasons.find((s) => s.clubId === clubId)?.id ??
    catalog.seasons[0]?.id ??
    'nob-1990';

  return {
    cardTemplateIds: cardTemplateIds.slice(0, DECK_SIZE),
    coach,
    clubId,
    seasonId,
  };
}
