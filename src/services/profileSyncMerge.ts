import {
  CustomDeck,
  MatchChronicle,
  MatchHistoryEntry,
  Profile,
  StoryCampaignProgress,
} from '../types/game';

function uniqueStrings(list: string[], maxLen: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string' || !item || item.length > 64) continue;
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

function uniqueNumbers(list: number[], maxLen: number): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const n of list) {
    const val = Math.trunc(Number(n));
    if (!Number.isFinite(val) || seen.has(val)) continue;
    seen.add(val);
    out.push(val);
    if (out.length >= maxLen) break;
  }
  return out;
}

function clampStr(val: unknown, fallback: string, maxLen: number): string {
  const s = typeof val === 'string' ? val.trim() : '';
  const base = s || fallback;
  return base.slice(0, maxLen);
}

function sanitizeId(val: unknown, fallback: string, maxLen: number): string {
  const s = typeof val === 'string' ? val.trim() : '';
  if (s && /^[a-zA-Z0-9_-]+$/.test(s) && s.length <= maxLen) return s;
  return fallback;
}

function sanitizeNonNegInt(val: unknown): number {
  const n = Math.trunc(Number(val));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function sanitizeDecks(decks: CustomDeck[] | undefined): CustomDeck[] {
  if (!Array.isArray(decks)) return [];
  return decks.slice(0, 15).map((d, idx) => ({
    id: sanitizeId(d.id, `deck-${idx + 1}`, 64),
    name: clampStr(d.name, `Plantel ${idx + 1}`, 40),
    coachId: sanitizeId(d.coachId, 'coach-nob-1990', 64),
    cardTemplateIds: Array.isArray(d.cardTemplateIds)
      ? d.cardTemplateIds
          .filter((id): id is string => typeof id === 'string' && id.length <= 64)
          .slice(0, 30)
      : [],
    createdAt: clampStr(d.createdAt, new Date().toISOString(), 40),
    updatedAt: clampStr(d.updatedAt, new Date().toISOString(), 40),
  }));
}

function sanitizeStoryCampaign(
  story: StoryCampaignProgress | undefined,
): StoryCampaignProgress | undefined {
  if (!story) return undefined;
  const diff =
    story.difficulty === 'facil' ||
    story.difficulty === 'mediano' ||
    story.difficulty === 'dificil'
      ? story.difficulty
      : 'mediano';
  const cleaned: StoryCampaignProgress = {
    difficulty: diff,
    startedAt: clampStr(story.startedAt, new Date().toISOString(), 40),
    clearedSeasonIds: uniqueStrings(story.clearedSeasonIds ?? [], 60),
    introSeenDecades: uniqueNumbers(story.introSeenDecades ?? [], 10),
    unlockedTrophyIds: uniqueStrings(story.unlockedTrophyIds ?? [], 20),
  };
  if (Array.isArray(story.seenBriefingSeasonIds)) {
    cleaned.seenBriefingSeasonIds = uniqueStrings(story.seenBriefingSeasonIds, 60);
  }
  return cleaned;
}

export interface CloudProfileDocumentPayload {
  uid: string;
  id: string;
  slotNumber: 1 | 2 | 3;
  name: string;
  clubId: string;
  seasonId: string;
  avatarPhotoId?: string;
  favoriteScope?: string;
  unlockedCardIds: string[];
  unlockedCoachIds: string[];
  decks: CustomDeck[];
  activeDeckId: string;
  towerClearedSeasonIds: string[];
  storyCampaign?: StoryCampaignProgress;
  tutorialCompleted: boolean;
  tutorialTrophyUnlocked: boolean;
  stats: {
    matchesPlayed: number;
    wins: number;
    losses: number;
    draws: number;
    totalDamageDealt: number;
    totalCardsPlayed: number;
  };
  matchHistory: MatchHistoryEntry[];
  chronicles: MatchChronicle[];
}

export function buildCloudProfileUpdateFields(
  profile: Profile,
): Omit<CloudProfileDocumentPayload, 'uid' | 'id' | 'slotNumber'> {
  const safeName = clampStr(profile.name, 'Técnico', 24);
  const normalizedName = safeName.length >= 2 ? safeName : `${safeName} FC`.slice(0, 24);
  const safeDecks = sanitizeDecks(profile.decks);
  const activeDeckId =
    typeof profile.activeDeckId === 'string' && profile.activeDeckId.length <= 64
      ? profile.activeDeckId
      : safeDecks[0]?.id ?? '';

  const payload: Omit<CloudProfileDocumentPayload, 'uid' | 'id' | 'slotNumber'> = {
    name: normalizedName,
    clubId: sanitizeId(profile.clubId, 'nob', 32),
    seasonId: sanitizeId(profile.seasonId, 'nob-1990', 48),
    unlockedCardIds: uniqueStrings(profile.unlockedCardIds ?? [], 700),
    unlockedCoachIds: uniqueStrings(profile.unlockedCoachIds ?? [], 60),
    decks: safeDecks,
    activeDeckId,
    towerClearedSeasonIds: uniqueStrings(profile.towerClearedSeasonIds ?? [], 60),
    tutorialCompleted: Boolean(profile.tutorialCompleted),
    tutorialTrophyUnlocked: Boolean(profile.tutorialTrophyUnlocked),
    stats: {
      matchesPlayed: sanitizeNonNegInt(profile.stats?.matchesPlayed),
      wins: sanitizeNonNegInt(profile.stats?.wins),
      losses: sanitizeNonNegInt(profile.stats?.losses),
      draws: sanitizeNonNegInt(profile.stats?.draws),
      totalDamageDealt: sanitizeNonNegInt(profile.stats?.totalDamageDealt),
      totalCardsPlayed: sanitizeNonNegInt(profile.stats?.totalCardsPlayed),
    },
    matchHistory: Array.isArray(profile.matchHistory)
      ? profile.matchHistory.slice(0, 30)
      : [],
    chronicles: Array.isArray(profile.chronicles)
      ? profile.chronicles.slice(0, 10)
      : [],
  };

  if (
    typeof profile.avatarPhotoId === 'string' &&
    profile.avatarPhotoId.length > 0 &&
    profile.avatarPhotoId.length <= 64 &&
    !profile.avatarPhotoId.startsWith('data:')
  ) {
    payload.avatarPhotoId = profile.avatarPhotoId;
  }

  if (
    typeof profile.favoriteScope === 'string' &&
    profile.favoriteScope.length > 0 &&
    profile.favoriteScope.length <= 32
  ) {
    payload.favoriteScope = profile.favoriteScope;
  }

  const cleanedStory = sanitizeStoryCampaign(profile.storyCampaign);
  if (cleanedStory) {
    payload.storyCampaign = cleanedStory;
  }

  return payload;
}

export function buildCloudProfileCreatePayload(
  uid: string,
  profile: Profile,
): CloudProfileDocumentPayload {
  const slotNum: 1 | 2 | 3 =
    profile.slotNumber === 2 ? 2 : profile.slotNumber === 3 ? 3 : 1;
  return {
    uid: sanitizeId(uid, 'user', 128),
    id: `slot-${slotNum}`,
    slotNumber: slotNum,
    ...buildCloudProfileUpdateFields(profile),
  };
}

function mergeStoryCampaign(
  a?: StoryCampaignProgress,
  b?: StoryCampaignProgress,
): StoryCampaignProgress | undefined {
  if (!a) return b;
  if (!b) return a;
  const useB =
    (b.clearedSeasonIds?.length ?? 0) > (a.clearedSeasonIds?.length ?? 0);
  const startedAt =
    Date.parse(a.startedAt) <= Date.parse(b.startedAt) ? a.startedAt : b.startedAt;
  return {
    difficulty: useB ? b.difficulty : a.difficulty,
    startedAt,
    clearedSeasonIds: uniqueStrings(
      [...(a.clearedSeasonIds ?? []), ...(b.clearedSeasonIds ?? [])],
      60,
    ),
    introSeenDecades: uniqueNumbers(
      [...(a.introSeenDecades ?? []), ...(b.introSeenDecades ?? [])],
      10,
    ),
    seenBriefingSeasonIds: uniqueStrings(
      [...(a.seenBriefingSeasonIds ?? []), ...(b.seenBriefingSeasonIds ?? [])],
      60,
    ),
    unlockedTrophyIds: uniqueStrings(
      [...(a.unlockedTrophyIds ?? []), ...(b.unlockedTrophyIds ?? [])],
      20,
    ),
  };
}

export function mergeSingleProfile(local: Profile, cloud: Profile): Profile {
  const localTs = Date.parse(local.updatedAt || '') || 0;
  const cloudTs = Date.parse(cloud.updatedAt || '') || 0;
  const preferCloudMeta = cloudTs >= localTs;
  const primary = preferCloudMeta ? cloud : local;
  const secondary = preferCloudMeta ? local : cloud;

  const historyMap = new Map<string, MatchHistoryEntry>();
  for (const h of [...(primary.matchHistory ?? []), ...(secondary.matchHistory ?? [])]) {
    if (h?.id && !historyMap.has(h.id)) {
      historyMap.set(h.id, h);
    }
  }
  const mergedHistory = Array.from(historyMap.values())
    .sort((x, y) => (Date.parse(y.dateIso) || 0) - (Date.parse(x.dateIso) || 0))
    .slice(0, 30);

  const chronicleMap = new Map<string, MatchChronicle>();
  for (const c of [...(primary.chronicles ?? []), ...(secondary.chronicles ?? [])]) {
    if (c?.id && !chronicleMap.has(c.id)) {
      chronicleMap.set(c.id, c);
    }
  }
  const mergedChronicles = Array.from(chronicleMap.values())
    .sort((x, y) => (Date.parse(y.dateIso) || 0) - (Date.parse(x.dateIso) || 0))
    .slice(0, 10);

  const mergedStory = mergeStoryCampaign(local.storyCampaign, cloud.storyCampaign);

  return {
    ...primary,
    avatarPhotoId: primary.avatarPhotoId ?? secondary.avatarPhotoId,
    favoriteScope: primary.favoriteScope ?? secondary.favoriteScope,
    createdAt:
      (Date.parse(local.createdAt) || Infinity) <= (Date.parse(cloud.createdAt) || Infinity)
        ? local.createdAt
        : cloud.createdAt,
    updatedAt: preferCloudMeta ? cloud.updatedAt : local.updatedAt,
    unlockedCardIds: uniqueStrings(
      [...(local.unlockedCardIds ?? []), ...(cloud.unlockedCardIds ?? [])],
      700,
    ),
    unlockedCoachIds: uniqueStrings(
      [...(local.unlockedCoachIds ?? []), ...(cloud.unlockedCoachIds ?? [])],
      60,
    ),
    towerClearedSeasonIds: uniqueStrings(
      [...(local.towerClearedSeasonIds ?? []), ...(cloud.towerClearedSeasonIds ?? [])],
      60,
    ),
    storyCampaign: mergedStory,
    tutorialCompleted: Boolean(local.tutorialCompleted || cloud.tutorialCompleted),
    tutorialTrophyUnlocked: Boolean(
      local.tutorialTrophyUnlocked || cloud.tutorialTrophyUnlocked,
    ),
    stats: {
      matchesPlayed: Math.max(
        local.stats?.matchesPlayed ?? 0,
        cloud.stats?.matchesPlayed ?? 0,
      ),
      wins: Math.max(local.stats?.wins ?? 0, cloud.stats?.wins ?? 0),
      losses: Math.max(local.stats?.losses ?? 0, cloud.stats?.losses ?? 0),
      draws: Math.max(local.stats?.draws ?? 0, cloud.stats?.draws ?? 0),
      totalDamageDealt: Math.max(
        local.stats?.totalDamageDealt ?? 0,
        cloud.stats?.totalDamageDealt ?? 0,
      ),
      totalCardsPlayed: Math.max(
        local.stats?.totalCardsPlayed ?? 0,
        cloud.stats?.totalCardsPlayed ?? 0,
      ),
    },
    matchHistory: mergedHistory,
    chronicles: mergedChronicles,
  };
}

export function mergeLocalAndCloudProfiles(
  localProfiles: Profile[],
  cloudProfiles: Profile[],
): {
  mergedProfiles: Profile[];
  profilesToUpload: Profile[];
} {
  const localById = new Map(localProfiles.map((p) => [p.id, p]));
  const cloudById = new Map(cloudProfiles.map((p) => [p.id, p]));
  const allIds = Array.from(new Set([...localById.keys(), ...cloudById.keys()])).sort();

  const mergedProfiles: Profile[] = [];
  const profilesToUpload: Profile[] = [];

  for (const id of allIds) {
    const loc = localById.get(id);
    const cld = cloudById.get(id);
    if (loc && !cld) {
      mergedProfiles.push(loc);
      profilesToUpload.push(loc);
    } else if (!loc && cld) {
      mergedProfiles.push(cld);
    } else if (loc && cld) {
      const merged = mergeSingleProfile(loc, cld);
      mergedProfiles.push(merged);
      const cloudNeedsUpdate =
        merged.unlockedCardIds.length > cld.unlockedCardIds.length ||
        (merged.unlockedCoachIds?.length ?? 0) > (cld.unlockedCoachIds?.length ?? 0) ||
        merged.towerClearedSeasonIds.length > cld.towerClearedSeasonIds.length ||
        merged.stats.matchesPlayed > cld.stats.matchesPlayed ||
        (Date.parse(loc.updatedAt || '') || 0) > (Date.parse(cld.updatedAt || '') || 0);
      if (cloudNeedsUpdate) {
        profilesToUpload.push(merged);
      }
    }
  }

  mergedProfiles.sort((a, b) => a.slotNumber - b.slotNumber);
  return { mergedProfiles, profilesToUpload };
}
