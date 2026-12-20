import {
  CustomDeck,
  KioscoProgress,
  MatchChronicle,
  MatchHistoryEntry,
  Profile,
  StoryCampaignProgress,
} from '../types/game';
import { normalizeKioscoProgress } from '../engine/kioscoEngine';

const utf8Encoder = new TextEncoder();

function uniqueStrings(list: string[], maxLen: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string' || !item || utf8Encoder.encode(item).length > 64) continue;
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

function clampStr(val: unknown, fallback: string, maxBytes: number): string {
  const s = typeof val === 'string' ? val.trim() : '';
  let base = s || fallback;
  if (utf8Encoder.encode(base).length <= maxBytes) {
    return base;
  }
  while (base.length > 0 && utf8Encoder.encode(base).length > maxBytes) {
    base = base.slice(0, -1);
  }
  return base || fallback.slice(0, maxBytes);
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
  return decks
    .filter((d): d is CustomDeck => Boolean(d) && typeof d === 'object' && !Array.isArray(d))
    .slice(0, 15)
    .map((d, idx) => ({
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

function sanitizeKioscoProgress(raw?: KioscoProgress): KioscoProgress {
  const norm = normalizeKioscoProgress(raw);
  const coins = Math.min(1000000, sanitizeNonNegInt(norm.coins));
  const totalCoinsEarned = Math.min(
    1000000,
    Math.max(coins, sanitizeNonNegInt(norm.totalCoinsEarned)),
  );
  const sanitized: KioscoProgress = {
    coins,
    totalCoinsEarned,
    firstWinHistoriaIds: uniqueStrings(norm.firstWinHistoriaIds, 120),
    firstWinTorreIds: uniqueStrings(norm.firstWinTorreIds, 120),
    claimedStoryClubIds: uniqueStrings(norm.claimedStoryClubIds, 30),
    claimedMilestoneIds: uniqueStrings(norm.claimedMilestoneIds, 40),
    ownedKioscoCardIds: uniqueStrings(norm.ownedKioscoCardIds, 200),
    matchesSinceLaunch: Math.min(100000, sanitizeNonNegInt(norm.matchesSinceLaunch)),
    winsSinceLaunch: Math.min(100000, sanitizeNonNegInt(norm.winsSinceLaunch)),
  };
  if (
    typeof norm.trackedCardId === 'string' &&
    norm.trackedCardId.trim().length > 0 &&
    utf8Encoder.encode(norm.trackedCardId.trim()).length <= 64
  ) {
    sanitized.trackedCardId = norm.trackedCardId.trim();
  }
  return sanitized;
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
  kiosco?: KioscoProgress;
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

export interface CloudVaultSlotPayload
  extends Omit<CloudProfileDocumentPayload, 'uid'> {
  createdAt: string;
  updatedAt: string;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function buildCloudProfileUpdateFields(
  profile: Profile,
): Omit<CloudProfileDocumentPayload, 'uid' | 'id' | 'slotNumber'> {
  const safeName = clampStr(profile.name, 'Técnico', 24);
  const normalizedName = safeName.length >= 2 ? safeName : `${safeName} FC`.slice(0, 24);
  const safeDecks = sanitizeDecks(profile.decks);
  const activeDeckId =
    typeof profile.activeDeckId === 'string' &&
    utf8Encoder.encode(profile.activeDeckId).length <= 64
      ? profile.activeDeckId
      : safeDecks[0]?.id ?? '';

  const payload: Omit<CloudProfileDocumentPayload, 'uid' | 'id' | 'slotNumber'> = {
    name: normalizedName,
    clubId: sanitizeId(profile.clubId, 'nob', 32),
    seasonId: sanitizeId(profile.seasonId, 'nob-1990', 48),
    unlockedCardIds: uniqueStrings(profile.unlockedCardIds ?? [], 1200),
    unlockedCoachIds: uniqueStrings(profile.unlockedCoachIds ?? [], 60),
    decks: safeDecks,
    activeDeckId,
    towerClearedSeasonIds: uniqueStrings(profile.towerClearedSeasonIds ?? [], 120),
    kiosco: sanitizeKioscoProgress(profile.kiosco),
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
      ? profile.matchHistory
          .filter(
            (entry): entry is MatchHistoryEntry =>
              Boolean(entry) && typeof entry === 'object' && !Array.isArray(entry),
          )
          .slice(0, 30)
      : [],
    chronicles: Array.isArray(profile.chronicles)
      ? profile.chronicles
          .filter(
            (entry): entry is MatchChronicle =>
              Boolean(entry) && typeof entry === 'object' && !Array.isArray(entry),
          )
          .slice(0, 10)
      : [],
  };

  if (
    typeof profile.avatarPhotoId === 'string' &&
    profile.avatarPhotoId.length > 0 &&
    utf8Encoder.encode(profile.avatarPhotoId).length <= 64 &&
    !profile.avatarPhotoId.startsWith('data:')
  ) {
    payload.avatarPhotoId = profile.avatarPhotoId;
  }

  if (
    typeof profile.favoriteScope === 'string' &&
    profile.favoriteScope.length > 0 &&
    utf8Encoder.encode(profile.favoriteScope).length <= 32
  ) {
    payload.favoriteScope = profile.favoriteScope;
  }

  const cleanedStory = sanitizeStoryCampaign(profile.storyCampaign);
  if (cleanedStory) {
    payload.storyCampaign = cleanedStory;
  }

  return stripUndefinedDeep(payload);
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

export function buildCloudVaultSlotPayload(profile: Profile): CloudVaultSlotPayload {
  const slotNum: 1 | 2 | 3 =
    profile.slotNumber === 2 ? 2 : profile.slotNumber === 3 ? 3 : 1;
  const nowIso = new Date().toISOString();
  return stripUndefinedDeep({
    id: `slot-${slotNum}`,
    slotNumber: slotNum,
    ...buildCloudProfileUpdateFields(profile),
    createdAt: clampStr(profile.createdAt, nowIso, 40),
    updatedAt: clampStr(profile.updatedAt, nowIso, 40),
  });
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

function mergeKioscoProgress(
  localRaw: KioscoProgress | undefined,
  cloudRaw: KioscoProgress | undefined,
  preferCloudMeta: boolean,
): KioscoProgress {
  const local = normalizeKioscoProgress(localRaw);
  const cloud = normalizeKioscoProgress(cloudRaw);
  const primary = preferCloudMeta ? cloud : local;
  const secondary = preferCloudMeta ? local : cloud;

  const totalCoinsEarned = Math.max(local.totalCoinsEarned, cloud.totalCoinsEarned);
  const extraEarnedFromSecondary = Math.max(
    0,
    secondary.totalCoinsEarned - primary.totalCoinsEarned,
  );
  const coins = Math.min(totalCoinsEarned, primary.coins + extraEarnedFromSecondary);

  const merged: KioscoProgress = {
    coins,
    totalCoinsEarned,
    firstWinHistoriaIds: uniqueStrings(
      [...local.firstWinHistoriaIds, ...cloud.firstWinHistoriaIds],
      120,
    ),
    firstWinTorreIds: uniqueStrings(
      [...local.firstWinTorreIds, ...cloud.firstWinTorreIds],
      120,
    ),
    claimedStoryClubIds: uniqueStrings(
      [...local.claimedStoryClubIds, ...cloud.claimedStoryClubIds],
      30,
    ),
    claimedMilestoneIds: uniqueStrings(
      [...local.claimedMilestoneIds, ...cloud.claimedMilestoneIds],
      40,
    ),
    ownedKioscoCardIds: uniqueStrings(
      [...local.ownedKioscoCardIds, ...cloud.ownedKioscoCardIds],
      200,
    ),
    matchesSinceLaunch: Math.max(local.matchesSinceLaunch, cloud.matchesSinceLaunch),
    winsSinceLaunch: Math.max(local.winsSinceLaunch, cloud.winsSinceLaunch),
  };

  const tracked = primary.trackedCardId ?? secondary.trackedCardId;
  if (tracked) {
    merged.trackedCardId = tracked;
  }
  return merged;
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
  const mergedKiosco = mergeKioscoProgress(local.kiosco, cloud.kiosco, preferCloudMeta);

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
      1200,
    ),
    unlockedCoachIds: uniqueStrings(
      [...(local.unlockedCoachIds ?? []), ...(cloud.unlockedCoachIds ?? [])],
      60,
    ),
    towerClearedSeasonIds: uniqueStrings(
      [...(local.towerClearedSeasonIds ?? []), ...(cloud.towerClearedSeasonIds ?? [])],
      120,
    ),
    storyCampaign: mergedStory,
    kiosco: mergedKiosco,
    tutorialCompleted: Boolean(local.tutorialCompleted || cloud.tutorialCompleted),
    tutorialTrophyUnlocked: Boolean(
      local.tutorialTrophyUnlocked || cloud.tutorialTrophyUnlocked,
    ),
    ...(local.menuTourCompleted !== undefined || cloud.menuTourCompleted !== undefined
      ? {
          menuTourCompleted:
            local.menuTourCompleted === true || cloud.menuTourCompleted === true
              ? true
              : (local.menuTourCompleted ?? cloud.menuTourCompleted),
        }
      : {}),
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
      const cloudKiosco = normalizeKioscoProgress(cld.kiosco);
      const mergedKiosco = normalizeKioscoProgress(merged.kiosco);
      const kioscoChanged =
        mergedKiosco.coins !== cloudKiosco.coins ||
        mergedKiosco.totalCoinsEarned > cloudKiosco.totalCoinsEarned ||
        mergedKiosco.ownedKioscoCardIds.length > cloudKiosco.ownedKioscoCardIds.length ||
        mergedKiosco.claimedMilestoneIds.length > cloudKiosco.claimedMilestoneIds.length ||
        mergedKiosco.firstWinHistoriaIds.length > cloudKiosco.firstWinHistoriaIds.length ||
        mergedKiosco.firstWinTorreIds.length > cloudKiosco.firstWinTorreIds.length ||
        mergedKiosco.claimedStoryClubIds.length > cloudKiosco.claimedStoryClubIds.length ||
        mergedKiosco.trackedCardId !== cloudKiosco.trackedCardId;
      const cloudNeedsUpdate =
        merged.unlockedCardIds.length > cld.unlockedCardIds.length ||
        (merged.unlockedCoachIds?.length ?? 0) > (cld.unlockedCoachIds?.length ?? 0) ||
        merged.towerClearedSeasonIds.length > cld.towerClearedSeasonIds.length ||
        merged.stats.matchesPlayed > cld.stats.matchesPlayed ||
        kioscoChanged ||
        (Date.parse(loc.updatedAt || '') || 0) > (Date.parse(cld.updatedAt || '') || 0);
      if (cloudNeedsUpdate) {
        profilesToUpload.push(merged);
      }
    }
  }

  mergedProfiles.sort((a, b) => a.slotNumber - b.slotNumber);
  return { mergedProfiles, profilesToUpload };
}

function byteLen(val: string): number {
  return utf8Encoder.encode(val).length;
}

export function validateProfileUpdateFieldsLocally(
  updateFields: Omit<CloudProfileDocumentPayload, 'uid' | 'id' | 'slotNumber'>,
  existingData?: Record<string, unknown>,
): string[] {
  const failures: string[] = [];

  if (
    typeof updateFields.name !== 'string' ||
    byteLen(updateFields.name) < 2 ||
    byteLen(updateFields.name) > 24
  ) {
    failures.push('name');
  }
  if (!/^[a-zA-Z0-9_-]{1,32}$/.test(updateFields.clubId)) {
    failures.push('clubId');
  }
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(updateFields.seasonId)) {
    failures.push('seasonId');
  }
  if (
    updateFields.avatarPhotoId !== undefined &&
    (typeof updateFields.avatarPhotoId !== 'string' ||
      byteLen(updateFields.avatarPhotoId) > 64)
  ) {
    failures.push('avatarPhotoId');
  }
  if (
    updateFields.favoriteScope !== undefined &&
    (typeof updateFields.favoriteScope !== 'string' ||
      byteLen(updateFields.favoriteScope) > 32)
  ) {
    failures.push('favoriteScope');
  }
  if (
    !Array.isArray(updateFields.unlockedCardIds) ||
    updateFields.unlockedCardIds.length > 1200 ||
    (updateFields.unlockedCardIds.length > 0 &&
      (typeof updateFields.unlockedCardIds[0] !== 'string' ||
        byteLen(updateFields.unlockedCardIds[0]) > 64))
  ) {
    failures.push('unlockedCardIds');
  }
  if (
    !Array.isArray(updateFields.unlockedCoachIds) ||
    updateFields.unlockedCoachIds.length > 120 ||
    (updateFields.unlockedCoachIds.length > 0 &&
      (typeof updateFields.unlockedCoachIds[0] !== 'string' ||
        byteLen(updateFields.unlockedCoachIds[0]) > 64))
  ) {
    failures.push('unlockedCoachIds');
  }
  if (
    !Array.isArray(updateFields.decks) ||
    updateFields.decks.length > 15 ||
    (updateFields.decks.length > 0 &&
      (typeof updateFields.decks[0] !== 'object' || updateFields.decks[0] === null))
  ) {
    failures.push('decks');
  }
  if (
    typeof updateFields.activeDeckId !== 'string' ||
    byteLen(updateFields.activeDeckId) > 64
  ) {
    failures.push('activeDeckId');
  }
  if (updateFields.storyCampaign) {
    const s = updateFields.storyCampaign;
    if (
      !['facil', 'mediano', 'dificil'].includes(s.difficulty) ||
      typeof s.startedAt !== 'string' ||
      byteLen(s.startedAt) > 40 ||
      !Array.isArray(s.clearedSeasonIds) ||
      s.clearedSeasonIds.length > 120 ||
      !Array.isArray(s.introSeenDecades) ||
      s.introSeenDecades.length > 10 ||
      !Array.isArray(s.unlockedTrophyIds) ||
      s.unlockedTrophyIds.length > 20 ||
      (s.seenBriefingSeasonIds !== undefined &&
        (!Array.isArray(s.seenBriefingSeasonIds) ||
          s.seenBriefingSeasonIds.length > 120))
    ) {
      failures.push('storyCampaign');
    }
  }
  if (updateFields.kiosco) {
    const k = updateFields.kiosco;
    if (
      !Number.isInteger(k.coins) ||
      k.coins < 0 ||
      k.coins > 1000000 ||
      !Number.isInteger(k.totalCoinsEarned) ||
      k.totalCoinsEarned < 0 ||
      k.totalCoinsEarned > 1000000 ||
      k.coins > k.totalCoinsEarned ||
      !Number.isInteger(k.matchesSinceLaunch) ||
      !Number.isInteger(k.winsSinceLaunch)
    ) {
      failures.push('kiosco');
    }
  }
  if (existingData) {
    if (
      typeof existingData.slotNumber !== 'number' ||
      !Number.isInteger(existingData.slotNumber) ||
      existingData.slotNumber < 1 ||
      existingData.slotNumber > 3
    ) {
      failures.push('existing.slotNumber');
    }
    if (!existingData.createdAt) {
      failures.push('existing.createdAt');
    }
  }

  return failures;
}

function isTimestampLike(val: unknown): boolean {
  if (!val || typeof val !== 'object') return false;
  const v = val as { toDate?: unknown; seconds?: unknown };
  return typeof v.toDate === 'function' || typeof v.seconds === 'number';
}

function isInt(val: unknown): val is number {
  return typeof val === 'number' && Number.isInteger(val);
}

function isStringListValid(val: unknown, maxItems: number): boolean {
  if (!Array.isArray(val) || val.length > maxItems) return false;
  if (val.length === 0) return true;
  return typeof val[0] === 'string' && byteLen(val[0]) <= 64;
}

export function validateExistingUserDocLocally(
  data: Record<string, unknown> | undefined,
  uid: string,
  authEmail?: string | null,
): string[] {
  if (!data) return ['userDoc.missing'];
  const failures: string[] = [];
  const required = [
    'uid',
    'email',
    'displayName',
    'soundEnabled',
    'activeProfileId',
    'createdAt',
    'updatedAt',
  ];
  const keys = Object.keys(data);
  for (const req of required) {
    if (!(req in data)) failures.push(`user.missing:${req}`);
  }
  for (const k of keys) {
    if (!required.includes(k)) failures.push(`user.extra:${k}`);
  }
  if (data.uid !== uid || typeof data.uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(data.uid)) {
    failures.push('user.uid');
  }
  if (
    typeof data.email !== 'string' ||
    byteLen(data.email) < 3 ||
    byteLen(data.email) > 254 ||
    (authEmail && data.email !== authEmail)
  ) {
    failures.push('user.email');
  }
  if (typeof data.displayName !== 'string' || byteLen(data.displayName) < 1 || byteLen(data.displayName) > 100) {
    failures.push('user.displayName');
  }
  if (typeof data.soundEnabled !== 'boolean') failures.push('user.soundEnabled');
  if (
    typeof data.activeProfileId !== 'string' ||
    byteLen(data.activeProfileId) > 32 ||
    !/^(slot-[123])?$/.test(data.activeProfileId)
  ) {
    failures.push('user.activeProfileId');
  }
  if (!isTimestampLike(data.createdAt)) failures.push('user.createdAt');
  if (!isTimestampLike(data.updatedAt)) failures.push('user.updatedAt');
  return failures;
}

export function validateExistingProfileDocLocally(
  data: Record<string, unknown> | undefined,
  uid: string,
  slotId: string,
): string[] {
  if (!data) return ['existing.missing'];
  const failures: string[] = [];
  const required = [
    'uid',
    'id',
    'slotNumber',
    'name',
    'clubId',
    'seasonId',
    'unlockedCardIds',
    'unlockedCoachIds',
    'decks',
    'activeDeckId',
    'towerClearedSeasonIds',
    'tutorialCompleted',
    'tutorialTrophyUnlocked',
    'stats',
    'matchHistory',
    'chronicles',
    'createdAt',
    'updatedAt',
  ];
  const allowed = [
    ...required,
    'avatarPhotoId',
    'favoriteScope',
    'storyCampaign',
    'kiosco',
    'menuTourCompleted',
  ];
  const keys = Object.keys(data);
  for (const req of required) {
    if (!(req in data)) failures.push(`missing:${req}`);
  }
  for (const k of keys) {
    if (!allowed.includes(k)) failures.push(`extra:${k}`);
  }
  if (data.uid !== uid || typeof data.uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(data.uid)) {
    failures.push('uid');
  }
  if (data.id !== slotId || typeof data.id !== 'string' || !/^slot-[123]$/.test(data.id)) {
    failures.push('id');
  }
  if (!isInt(data.slotNumber) || data.slotNumber < 1 || data.slotNumber > 3) {
    failures.push('slotNumber');
  }
  if (typeof data.name !== 'string' || byteLen(data.name) < 2 || byteLen(data.name) > 24) {
    failures.push('name');
  }
  if (typeof data.clubId !== 'string' || !/^[a-zA-Z0-9_-]{1,32}$/.test(data.clubId)) {
    failures.push('clubId');
  }
  if (typeof data.seasonId !== 'string' || !/^[a-zA-Z0-9_-]{1,48}$/.test(data.seasonId)) {
    failures.push('seasonId');
  }
  if (
    'avatarPhotoId' in data &&
    data.avatarPhotoId !== null &&
    (typeof data.avatarPhotoId !== 'string' || byteLen(data.avatarPhotoId) > 64)
  ) {
    failures.push('avatarPhotoId');
  }
  if (
    'favoriteScope' in data &&
    data.favoriteScope !== null &&
    (typeof data.favoriteScope !== 'string' || byteLen(data.favoriteScope) > 32)
  ) {
    failures.push('favoriteScope');
  }
  if (!isStringListValid(data.unlockedCardIds, 1200)) failures.push('unlockedCardIds');
  if (!isStringListValid(data.unlockedCoachIds, 120)) failures.push('unlockedCoachIds');
  if (
    !Array.isArray(data.decks) ||
    data.decks.length > 15 ||
    (data.decks.length > 0 && (typeof data.decks[0] !== 'object' || data.decks[0] === null || Array.isArray(data.decks[0])))
  ) {
    failures.push('decks');
  }
  if (typeof data.activeDeckId !== 'string' || byteLen(data.activeDeckId) > 64) {
    failures.push('activeDeckId');
  }
  if (!isStringListValid(data.towerClearedSeasonIds, 120)) failures.push('towerClearedSeasonIds');
  if (typeof data.tutorialCompleted !== 'boolean') failures.push('tutorialCompleted');
  if (typeof data.tutorialTrophyUnlocked !== 'boolean') failures.push('tutorialTrophyUnlocked');
  if ('menuTourCompleted' in data && data.menuTourCompleted !== null && typeof data.menuTourCompleted !== 'boolean') {
    failures.push('menuTourCompleted');
  }
  const stats = data.stats as Record<string, unknown> | undefined;
  const statsKeys = ['matchesPlayed', 'wins', 'losses', 'draws', 'totalDamageDealt', 'totalCardsPlayed'];
  if (
    !stats ||
    typeof stats !== 'object' ||
    Array.isArray(stats) ||
    !statsKeys.every((k) => k in stats && isInt(stats[k]) && (stats[k] as number) >= 0) ||
    !Object.keys(stats).every((k) => statsKeys.includes(k))
  ) {
    failures.push('stats');
  }
  if ('kiosco' in data && data.kiosco !== null) {
    const k = data.kiosco as Record<string, unknown> | undefined;
    const kReq = [
      'coins',
      'totalCoinsEarned',
      'firstWinHistoriaIds',
      'firstWinTorreIds',
      'claimedStoryClubIds',
      'claimedMilestoneIds',
      'ownedKioscoCardIds',
      'matchesSinceLaunch',
      'winsSinceLaunch',
    ];
    const kAll = [...kReq, 'trackedCardId'];
    if (
      !k ||
      typeof k !== 'object' ||
      Array.isArray(k) ||
      !kReq.every((f) => f in k) ||
      !Object.keys(k).every((f) => kAll.includes(f)) ||
      !isInt(k.coins) ||
      k.coins < 0 ||
      k.coins > 1000000 ||
      !isInt(k.totalCoinsEarned) ||
      k.totalCoinsEarned < 0 ||
      k.totalCoinsEarned > 1000000 ||
      k.coins > k.totalCoinsEarned ||
      !isInt(k.matchesSinceLaunch) ||
      k.matchesSinceLaunch < 0 ||
      k.matchesSinceLaunch > 100000 ||
      !isInt(k.winsSinceLaunch) ||
      k.winsSinceLaunch < 0 ||
      k.winsSinceLaunch > 100000 ||
      !isStringListValid(k.firstWinHistoriaIds, 120) ||
      !isStringListValid(k.firstWinTorreIds, 120) ||
      !isStringListValid(k.claimedStoryClubIds, 30) ||
      !isStringListValid(k.claimedMilestoneIds, 40) ||
      !isStringListValid(k.ownedKioscoCardIds, 200) ||
      ('trackedCardId' in k &&
        k.trackedCardId !== null &&
        (typeof k.trackedCardId !== 'string' || byteLen(k.trackedCardId) > 64))
    ) {
      failures.push('kiosco');
    }
  }
  if (
    !Array.isArray(data.matchHistory) ||
    data.matchHistory.length > 30 ||
    (data.matchHistory.length > 0 &&
      (typeof data.matchHistory[0] !== 'object' || data.matchHistory[0] === null || Array.isArray(data.matchHistory[0])))
  ) {
    failures.push('matchHistory');
  }
  if (
    !Array.isArray(data.chronicles) ||
    data.chronicles.length > 10 ||
    (data.chronicles.length > 0 &&
      (typeof data.chronicles[0] !== 'object' || data.chronicles[0] === null || Array.isArray(data.chronicles[0])))
  ) {
    failures.push('chronicles');
  }
  if ('storyCampaign' in data && data.storyCampaign !== null) {
    const s = data.storyCampaign as Record<string, unknown> | undefined;
    const sReq = ['difficulty', 'startedAt', 'clearedSeasonIds', 'introSeenDecades', 'unlockedTrophyIds'];
    const sAll = [...sReq, 'seenBriefingSeasonIds'];
    if (
      !s ||
      typeof s !== 'object' ||
      Array.isArray(s) ||
      !sReq.every((f) => f in s) ||
      !Object.keys(s).every((f) => sAll.includes(f)) ||
      !['facil', 'mediano', 'dificil'].includes(String(s.difficulty)) ||
      typeof s.startedAt !== 'string' ||
      byteLen(s.startedAt) > 40 ||
      !isStringListValid(s.clearedSeasonIds, 120) ||
      !Array.isArray(s.introSeenDecades) ||
      s.introSeenDecades.length > 10 ||
      !isStringListValid(s.unlockedTrophyIds, 20) ||
      ('seenBriefingSeasonIds' in s &&
        s.seenBriefingSeasonIds !== null &&
        !isStringListValid(s.seenBriefingSeasonIds, 120))
    ) {
      failures.push('storyCampaign');
    }
  }
  if (!isTimestampLike(data.createdAt)) failures.push('createdAt');
  if (!isTimestampLike(data.updatedAt)) failures.push('updatedAt');
  return failures;
}
