import { EFFECT_CATALOG } from '../data/effectCatalog';
import { getCardOriginSearchText } from '../data/kioscoCatalog';
import { DraftLine, getPositionLine } from './matchEngine';
import {
  CatalogData,
  Club,
  Coach,
  EffectCode,
  PlayerCardTemplate,
  Rarity,
  Season,
} from '../types/game';

export type OwnershipFilter = 'all' | 'owned' | 'missing';
export type AuraFilterValue = 'all' | '1-3' | '4' | '5' | '6' | '7' | '8+';
export type DecadeFilterValue = 'all' | 1970 | 1980 | 1990 | 2000 | 2010;

export interface PlayerFilterCriteria {
  searchQuery: string;
  clubId: string;
  decade: DecadeFilterValue;
  seasonId: string;
  positionLine: 'all' | DraftLine;
  aura: AuraFilterValue;
  rarity: 'all' | Rarity;
  effect: 'all' | EffectCode;
  ownership: OwnershipFilter;
}

export const DEFAULT_PLAYER_FILTERS: PlayerFilterCriteria = {
  searchQuery: '',
  clubId: 'all',
  decade: 'all',
  seasonId: 'all',
  positionLine: 'all',
  aura: 'all',
  rarity: 'all',
  effect: 'all',
  ownership: 'all',
};

export const DECADE_FILTER_OPTIONS: Array<{ value: DecadeFilterValue; label: string }> = [
  { value: 'all', label: 'Todas las décadas' },
  { value: 1970, label: '1970s' },
  { value: 1980, label: '1980s' },
  { value: 1990, label: '1990s' },
  { value: 2000, label: '2000s' },
  { value: 2010, label: '2010s' },
];

export const POSITION_LINE_FILTER_OPTIONS: Array<{
  value: 'all' | DraftLine;
  label: string;
}> = [
  { value: 'all', label: 'Todas las líneas' },
  { value: 'ARQ', label: 'Arquero (ARQ)' },
  { value: 'DEF', label: 'Defensor (DEF)' },
  { value: 'VOL', label: 'Volante (VOL)' },
  { value: 'DEL', label: 'Delantero (DEL)' },
];

export const AURA_FILTER_OPTIONS: Array<{ value: AuraFilterValue; label: string }> = [
  { value: 'all', label: 'Toda Aura' },
  { value: '1-3', label: 'Aura 1–3' },
  { value: '4', label: 'Aura 4' },
  { value: '5', label: 'Aura 5' },
  { value: '6', label: 'Aura 6' },
  { value: '7', label: 'Aura 7' },
  { value: '8+', label: 'Aura 8+' },
];

export function matchesAuraFilter(aura: number, filter: AuraFilterValue): boolean {
  if (filter === 'all') return true;
  if (filter === '1-3') return aura <= 3;
  if (filter === '8+') return aura >= 8;
  return aura === Number(filter);
}

export function countActivePlayerFilters(
  criteria: PlayerFilterCriteria,
  baselineOwnership: OwnershipFilter = 'all',
): number {
  let count = 0;
  if (criteria.searchQuery.trim() !== '') count += 1;
  if (criteria.clubId !== 'all') count += 1;
  if (criteria.decade !== 'all') count += 1;
  if (criteria.seasonId !== 'all') count += 1;
  if (criteria.positionLine !== 'all') count += 1;
  if (criteria.aura !== 'all') count += 1;
  if (criteria.rarity !== 'all') count += 1;
  if (criteria.effect !== 'all') count += 1;
  if (criteria.ownership !== baselineOwnership) count += 1;
  return count;
}

function normalizeSearchText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function filterPlayers(params: {
  players: PlayerCardTemplate[];
  seasons: Season[];
  clubs?: Club[];
  unlockedCardIds: Set<string> | string[];
  criteria: PlayerFilterCriteria;
}): PlayerCardTemplate[] {
  const { players, seasons, clubs, criteria } = params;
  const unlockedSet =
    params.unlockedCardIds instanceof Set
      ? params.unlockedCardIds
      : new Set(params.unlockedCardIds);

  const seasonById = new Map(seasons.map((s) => [s.id, s]));
  const clubCatalog = clubs ? { clubs } : undefined;
  const q = normalizeSearchText(criteria.searchQuery.trim());

  return players.filter((p) => {
    if (criteria.clubId !== 'all' && p.clubId !== criteria.clubId) return false;
    if (criteria.seasonId !== 'all' && p.seasonId !== criteria.seasonId) return false;

    if (criteria.decade !== 'all') {
      const season = seasonById.get(p.seasonId);
      if (!season || season.decadeStart !== criteria.decade) return false;
    }

    if (
      criteria.positionLine !== 'all' &&
      getPositionLine(p.position) !== criteria.positionLine
    ) {
      return false;
    }

    if (!matchesAuraFilter(p.aura, criteria.aura)) return false;
    if (criteria.rarity !== 'all' && p.rarity !== criteria.rarity) return false;
    if (criteria.effect !== 'all' && p.effect !== criteria.effect) return false;

    const isOwned = unlockedSet.has(p.id);
    if (criteria.ownership === 'owned' && !isOwned) return false;
    if (criteria.ownership === 'missing' && isOwned) return false;

    if (q) {
      const effectName = EFFECT_CATALOG[p.effect]?.name ?? '';
      const originClubText = getCardOriginSearchText(clubCatalog, p);
      const haystack = normalizeSearchText(
        `${p.name} ${p.position} ${p.historicalNote} ${p.effectDescription} ${effectName} ${originClubText}`,
      );
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function filterCoaches(params: {
  coaches: Coach[];
  seasons: Season[];
  unlockedCoachIds: Set<string> | string[];
  criteria: Pick<
    PlayerFilterCriteria,
    'searchQuery' | 'clubId' | 'decade' | 'seasonId' | 'ownership'
  >;
}): Coach[] {
  const { coaches, seasons, criteria } = params;
  const unlockedSet =
    params.unlockedCoachIds instanceof Set
      ? params.unlockedCoachIds
      : new Set(params.unlockedCoachIds);
  const seasonById = new Map(seasons.map((s) => [s.id, s]));
  const q = criteria.searchQuery.trim().toLowerCase();

  return coaches.filter((c) => {
    if (criteria.clubId !== 'all' && c.clubId !== criteria.clubId) return false;
    if (criteria.seasonId !== 'all' && c.seasonId !== criteria.seasonId) return false;

    if (criteria.decade !== 'all') {
      const season = seasonById.get(c.seasonId);
      if (!season || season.decadeStart !== criteria.decade) return false;
    }

    const isOwned = unlockedSet.has(c.id);
    if (criteria.ownership === 'owned' && !isOwned) return false;
    if (criteria.ownership === 'missing' && isOwned) return false;

    if (q) {
      const haystack = `${c.name} ${c.nickname} ${c.powerName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function buildCatalogSeasonOptions(
  catalog: CatalogData,
  clubId: string,
  decade: DecadeFilterValue,
): Season[] {
  return catalog.seasons
    .filter((s) => (clubId === 'all' ? true : s.clubId === clubId))
    .filter((s) => (decade === 'all' ? true : s.decadeStart === decade))
    .sort((a, b) => a.clubId.localeCompare(b.clubId) || a.order - b.order);
}
