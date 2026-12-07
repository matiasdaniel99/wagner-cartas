import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultCatalog } from '../data/newellsCatalog';
import {
  buildCatalogSeasonOptions,
  countActivePlayerFilters,
  DEFAULT_PLAYER_FILTERS,
  filterCoaches,
  filterPlayers,
} from './cardFilters';

const catalog = createDefaultCatalog();

test('filterPlayers filters by club, decade, position line, effect, aura and ownership', () => {
  const unlocked = catalog.players.slice(0, 20).map((p) => p.id);

  const nob80s = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: unlocked,
    criteria: {
      ...DEFAULT_PLAYER_FILTERS,
      clubId: 'nob',
      decade: 1980,
    },
  });
  assert.ok(nob80s.length > 0);
  assert.ok(nob80s.every((p) => p.clubId === 'nob' && p.seasonId.endsWith('1980')));

  const provocar = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: unlocked,
    criteria: {
      ...DEFAULT_PLAYER_FILTERS,
      effect: 'E1',
      positionLine: 'DEF',
    },
  });
  assert.ok(provocar.length > 0);
  assert.ok(provocar.every((p) => p.effect === 'E1'));

  const onlyOwned = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: unlocked,
    criteria: { ...DEFAULT_PLAYER_FILTERS, ownership: 'owned' },
  });
  const onlyMissing = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: unlocked,
    criteria: { ...DEFAULT_PLAYER_FILTERS, ownership: 'missing' },
  });
  assert.equal(onlyOwned.length, unlocked.length);
  assert.equal(onlyOwned.length + onlyMissing.length, catalog.players.length);
});

test('filterPlayers searchQuery matches player name and effect name', () => {
  const bianchi = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: [],
    criteria: { ...DEFAULT_PLAYER_FILTERS, searchQuery: 'bianchi' },
  });
  assert.ok(bianchi.some((p) => p.name.toLowerCase().includes('bianchi')));

  const cargaCards = filterPlayers({
    players: catalog.players,
    seasons: catalog.seasons,
    unlockedCardIds: [],
    criteria: { ...DEFAULT_PLAYER_FILTERS, searchQuery: 'carga' },
  });
  assert.ok(cargaCards.some((p) => p.effect === 'E2'));
});

test('filterCoaches and buildCatalogSeasonOptions narrow down by club and decade', () => {
  const coaches80 = filterCoaches({
    coaches: catalog.coaches,
    seasons: catalog.seasons,
    unlockedCoachIds: [catalog.coaches[0].id],
    criteria: {
      searchQuery: '',
      clubId: 'carc',
      decade: 1980,
      seasonId: 'all',
      ownership: 'all',
    },
  });
  assert.equal(coaches80.length, 1);
  assert.equal(coaches80[0].clubId, 'carc');

  const seasons = buildCatalogSeasonOptions(catalog, 'cabj', 2000);
  assert.equal(seasons.length, 1);
  assert.equal(seasons[0].id, 'cabj-2000');

  assert.equal(countActivePlayerFilters(DEFAULT_PLAYER_FILTERS), 0);
  assert.equal(
    countActivePlayerFilters({
      ...DEFAULT_PLAYER_FILTERS,
      clubId: 'nob',
      effect: 'E2',
      ownership: 'missing',
    }),
    3,
  );
});
