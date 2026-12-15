import { CatalogData } from '../types/game';
import { StoryDecadeStart } from '../engine/storyEngine';
import {
  StoryClubBriefing,
  StoryDecadeChapter,
} from './storyCampaignTypes';
import {
  CHAPTER_1970,
  CHAPTER_1980,
  STORY_BRIEFINGS_1970_1980,
} from './storyDecades1970_1980';
import {
  CHAPTER_1990,
  CHAPTER_2000,
  CHAPTER_2010,
  STORY_BRIEFINGS_1990_2010,
} from './storyDecades1990_2010';

export const STORY_CHAPTERS_BY_DECADE: Record<StoryDecadeStart, StoryDecadeChapter> = {
  1970: CHAPTER_1970,
  1980: CHAPTER_1980,
  1990: CHAPTER_1990,
  2000: CHAPTER_2000,
  2010: CHAPTER_2010,
};

export const ALL_STORY_CLUB_BRIEFINGS: StoryClubBriefing[] = [
  ...STORY_BRIEFINGS_1970_1980,
  ...STORY_BRIEFINGS_1990_2010,
];

export function getStoryBriefingForSeason(
  seasonId: string,
): StoryClubBriefing | undefined {
  return ALL_STORY_CLUB_BRIEFINGS.find((b) => b.seasonId === seasonId);
}

export function validateStoryNarrativeCatalog(catalog: CatalogData): {
  valid: boolean;
  missingSeasonIds: string[];
  extraSeasonIds: string[];
} {
  const storyClubIds = new Set(
    catalog.clubs.filter((c) => !c.towerOnly).map((c) => c.id),
  );
  const catalogSeasonIds = new Set(
    catalog.seasons
      .filter((s) => storyClubIds.has(s.clubId))
      .map((s) => s.id),
  );
  const briefingSeasonIds = new Set(ALL_STORY_CLUB_BRIEFINGS.map((b) => b.seasonId));

  const missingSeasonIds = Array.from(catalogSeasonIds).filter(
    (id) => !briefingSeasonIds.has(id),
  );
  const extraSeasonIds = Array.from(briefingSeasonIds).filter(
    (id) => !catalogSeasonIds.has(id),
  );

  return {
    valid: missingSeasonIds.length === 0 && extraSeasonIds.length === 0,
    missingSeasonIds,
    extraSeasonIds,
  };
}
