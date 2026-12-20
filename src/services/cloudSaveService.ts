import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebaseClient';
import { GameSettings, Profile } from '../types/game';
import { normalizeKioscoProgress } from '../engine/kioscoEngine';
import {
  buildCloudVaultSlotPayload,
  CloudVaultSlotPayload,
  mergeLocalAndCloudProfiles,
} from './profileSyncMerge';

export interface CloudUserSettings {
  soundEnabled: boolean;
  activeProfileId: string | null;
}

type SlotKey = 'slot-1' | 'slot-2' | 'slot-3';

interface CachedVaultState {
  exists: boolean;
  soundEnabled: boolean;
  activeProfileId: string;
  slots: Partial<Record<SlotKey, CloudVaultSlotPayload>>;
}

const vaultCacheByUid = new Map<string, CachedVaultState>();

function toSlotKey(slotNumberOrId: unknown): SlotKey {
  if (slotNumberOrId === 2 || slotNumberOrId === 'slot-2') return 'slot-2';
  if (slotNumberOrId === 3 || slotNumberOrId === 'slot-3') return 'slot-3';
  return 'slot-1';
}

function normalizeActiveProfileId(activeProfileId: string | null | undefined): string {
  if (
    activeProfileId === 'slot-1' ||
    activeProfileId === 'slot-2' ||
    activeProfileId === 'slot-3'
  ) {
    return activeProfileId;
  }
  return '';
}

function toIsoString(val: unknown, fallback: string): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return fallback;
}

function parseVaultSlotToProfile(
  slotKey: SlotKey,
  raw: unknown,
  fallbackNow: string,
): Profile | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const slotNum: 1 | 2 | 3 =
    slotKey === 'slot-2' ? 2 : slotKey === 'slot-3' ? 3 : 1;
  return {
    id: slotKey,
    slotNumber: slotNum,
    name: String(data.name ?? 'Técnico'),
    clubId: String(data.clubId ?? 'nob'),
    seasonId: String(data.seasonId ?? 'nob-1990'),
    avatarPhotoId:
      typeof data.avatarPhotoId === 'string' ? data.avatarPhotoId : undefined,
    favoriteScope:
      typeof data.favoriteScope === 'string' ? data.favoriteScope : undefined,
    createdAt: toIsoString(data.createdAt, fallbackNow),
    updatedAt: toIsoString(data.updatedAt, fallbackNow),
    unlockedCardIds: Array.isArray(data.unlockedCardIds)
      ? data.unlockedCardIds
      : [],
    unlockedCoachIds: Array.isArray(data.unlockedCoachIds)
      ? data.unlockedCoachIds
      : [],
    decks: Array.isArray(data.decks) ? data.decks : [],
    activeDeckId:
      typeof data.activeDeckId === 'string' ? data.activeDeckId : undefined,
    towerClearedSeasonIds: Array.isArray(data.towerClearedSeasonIds)
      ? data.towerClearedSeasonIds
      : [],
    storyCampaign: (data.storyCampaign as Profile['storyCampaign']) ?? undefined,
    kiosco: normalizeKioscoProgress(data.kiosco as Profile['kiosco']),
    tutorialCompleted: Boolean(data.tutorialCompleted),
    tutorialTrophyUnlocked: Boolean(data.tutorialTrophyUnlocked),
    stats: (data.stats as Profile['stats']) ?? {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
    },
    matchHistory: Array.isArray(data.matchHistory) ? data.matchHistory : [],
    chronicles: Array.isArray(data.chronicles) ? data.chronicles : [],
  };
}

function isPermissionDeniedError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    code === 'permission-denied' ||
    msg.includes('permission-denied') ||
    msg.includes('missing or insufficient permissions')
  );
}

function parseVaultSlotsMap(
  rawSlots: unknown,
  fallbackNow: string,
): {
  profiles: Profile[];
  sanitizedMap: Partial<Record<SlotKey, CloudVaultSlotPayload>>;
} {
  const profiles: Profile[] = [];
  const sanitizedMap: Partial<Record<SlotKey, CloudVaultSlotPayload>> = {};
  if (!rawSlots || typeof rawSlots !== 'object' || Array.isArray(rawSlots)) {
    return { profiles, sanitizedMap };
  }
  const slotsObj = rawSlots as Record<string, unknown>;
  (['slot-1', 'slot-2', 'slot-3'] as SlotKey[]).forEach((slotKey) => {
    const parsed = parseVaultSlotToProfile(slotKey, slotsObj[slotKey], fallbackNow);
    if (parsed) {
      profiles.push(parsed);
      sanitizedMap[slotKey] = buildCloudVaultSlotPayload(parsed);
    }
  });
  profiles.sort((a, b) => a.slotNumber - b.slotNumber);
  return { profiles, sanitizedMap };
}

async function readCloudVault(
  uid: string,
  fallbackSettings?: GameSettings,
): Promise<{
  state: CachedVaultState;
  profiles: Profile[];
}> {
  const vaultPath = `cloudVault/${uid}`;
  const vaultRef = doc(db, 'cloudVault', uid);
  const now = new Date().toISOString();
  try {
    const snap = await getDoc(vaultRef);
    if (!snap.exists()) {
      const emptyState: CachedVaultState = {
        exists: false,
        soundEnabled: fallbackSettings ? Boolean(fallbackSettings.soundEnabled) : true,
        activeProfileId: normalizeActiveProfileId(fallbackSettings?.activeProfileId),
        slots: {},
      };
      vaultCacheByUid.set(uid, emptyState);
      return { state: emptyState, profiles: [] };
    }
    const data = snap.data();
    const { profiles, sanitizedMap } = parseVaultSlotsMap(data.slots, now);
    const loadedState: CachedVaultState = {
      exists: true,
      soundEnabled:
        typeof data.soundEnabled === 'boolean'
          ? data.soundEnabled
          : (fallbackSettings?.soundEnabled ?? true),
      activeProfileId: normalizeActiveProfileId(
        typeof data.activeProfileId === 'string'
          ? data.activeProfileId
          : fallbackSettings?.activeProfileId,
      ),
      slots: sanitizedMap,
    };
    vaultCacheByUid.set(uid, loadedState);
    return { state: loadedState, profiles };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, vaultPath);
  }
}

async function writeCloudVault(uid: string, state: CachedVaultState): Promise<void> {
  const vaultPath = `cloudVault/${uid}`;
  const vaultRef = doc(db, 'cloudVault', uid);
  const cleanSlots: Partial<Record<SlotKey, CloudVaultSlotPayload>> = {};
  (['slot-1', 'slot-2', 'slot-3'] as SlotKey[]).forEach((slotKey) => {
    const slot = state.slots[slotKey];
    if (slot) {
      cleanSlots[slotKey] = slot;
    }
  });

  const mutableFields = {
    soundEnabled: Boolean(state.soundEnabled),
    activeProfileId: normalizeActiveProfileId(state.activeProfileId),
    slots: cleanSlots,
  };

  if (state.exists) {
    try {
      await updateDoc(vaultRef, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
      vaultCacheByUid.set(uid, { ...state, slots: cleanSlots, exists: true });
      return;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'not-found') {
        state.exists = false;
      } else if (isPermissionDeniedError(error)) {
        try {
          await deleteDoc(vaultRef);
          state.exists = false;
        } catch (deleteErr) {
          handleFirestoreError(deleteErr, OperationType.DELETE, vaultPath);
        }
      } else {
        handleFirestoreError(error, OperationType.UPDATE, vaultPath);
      }
    }
  }

  try {
    await setDoc(vaultRef, {
      uid,
      ...mutableFields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    vaultCacheByUid.set(uid, { ...state, slots: cleanSlots, exists: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, vaultPath);
  }
}

async function fetchLegacyCloudProfilesBestEffort(uid: string): Promise<Profile[]> {
  try {
    const colPath = `users/${uid}/profiles`;
    const q = query(collection(db, colPath), where('uid', '==', uid), limit(3));
    const snap = await getDocs(q);
    const now = new Date().toISOString();
    const out: Profile[] = [];
    snap.forEach((docSnap) => {
      const parsed = parseVaultSlotToProfile(
        toSlotKey(docSnap.id),
        docSnap.data(),
        now,
      );
      if (parsed) out.push(parsed);
    });
    return out.sort((a, b) => a.slotNumber - b.slotNumber);
  } catch {
    return [];
  }
}

export function clearKnownCloudSlots(uid?: string): void {
  if (uid) {
    vaultCacheByUid.delete(uid);
  } else {
    vaultCacheByUid.clear();
  }
}

export async function ensureCloudUserDoc(
  user: User,
  localSettings: GameSettings,
): Promise<CloudUserSettings> {
  const { state } = await readCloudVault(user.uid, localSettings);
  if (!state.exists) {
    await writeCloudVault(user.uid, state);
  }
  return {
    soundEnabled: state.soundEnabled,
    activeProfileId: state.activeProfileId || localSettings.activeProfileId,
  };
}

export async function updateCloudUserSettings(
  uid: string,
  _user: User,
  settings: Pick<GameSettings, 'soundEnabled' | 'activeProfileId'>,
): Promise<void> {
  let state = vaultCacheByUid.get(uid);
  if (!state) {
    state = (await readCloudVault(uid)).state;
  }
  const nextState: CachedVaultState = {
    ...state,
    soundEnabled: Boolean(settings.soundEnabled),
    activeProfileId: normalizeActiveProfileId(settings.activeProfileId),
  };
  await writeCloudVault(uid, nextState);
}

export async function fetchCloudProfiles(uid: string): Promise<Profile[]> {
  const { profiles } = await readCloudVault(uid);
  return profiles;
}

export async function saveCloudProfile(uid: string, profile: Profile): Promise<void> {
  let state = vaultCacheByUid.get(uid);
  if (!state) {
    state = (await readCloudVault(uid)).state;
  }
  const slotKey = toSlotKey(profile.slotNumber);
  const nextSlots: Partial<Record<SlotKey, CloudVaultSlotPayload>> = {
    ...state.slots,
    [slotKey]: buildCloudVaultSlotPayload(profile),
  };
  const nextState: CachedVaultState = {
    ...state,
    activeProfileId: state.activeProfileId || slotKey,
    slots: nextSlots,
  };
  await writeCloudVault(uid, nextState);
}

export async function deleteCloudProfile(
  uid: string,
  profileId: string,
): Promise<void> {
  let state = vaultCacheByUid.get(uid);
  if (!state) {
    state = (await readCloudVault(uid)).state;
  }
  if (!state.exists) return;

  const slotKey = toSlotKey(profileId);
  const nextSlots = { ...state.slots };
  delete nextSlots[slotKey];

  const remainingKeys = Object.keys(nextSlots) as SlotKey[];
  const nextActiveId =
    state.activeProfileId === slotKey ? (remainingKeys[0] ?? '') : state.activeProfileId;

  await writeCloudVault(uid, {
    ...state,
    activeProfileId: nextActiveId,
    slots: nextSlots,
  });
}

export async function syncLocalAndCloudState(params: {
  user: User;
  localProfiles: Profile[];
  localSettings: GameSettings;
}): Promise<{
  mergedProfiles: Profile[];
  cloudSettings: CloudUserSettings;
}> {
  const { state: vaultState, profiles: vaultProfiles } = await readCloudVault(
    params.user.uid,
    params.localSettings,
  );

  let cloudProfiles = vaultProfiles;
  let migratedFromLegacy = false;
  if (!vaultState.exists) {
    const legacyProfiles = await fetchLegacyCloudProfilesBestEffort(params.user.uid);
    if (legacyProfiles.length > 0) {
      cloudProfiles = legacyProfiles;
      migratedFromLegacy = true;
    }
  }

  const { mergedProfiles, profilesToUpload } = mergeLocalAndCloudProfiles(
    params.localProfiles,
    cloudProfiles,
  );

  const desiredActiveId =
    normalizeActiveProfileId(vaultState.activeProfileId) ||
    normalizeActiveProfileId(params.localSettings.activeProfileId) ||
    normalizeActiveProfileId(mergedProfiles[0]?.id);

  const shouldWriteVault =
    !vaultState.exists ||
    migratedFromLegacy ||
    profilesToUpload.length > 0 ||
    mergedProfiles.some((p) => !vaultState.slots[toSlotKey(p.slotNumber)]);

  if (shouldWriteVault) {
    const nextSlots: Partial<Record<SlotKey, CloudVaultSlotPayload>> = {
      ...vaultState.slots,
    };
    for (const profile of mergedProfiles) {
      nextSlots[toSlotKey(profile.slotNumber)] = buildCloudVaultSlotPayload(profile);
    }
    await writeCloudVault(params.user.uid, {
      exists: vaultState.exists,
      soundEnabled: vaultState.exists
        ? vaultState.soundEnabled
        : Boolean(params.localSettings.soundEnabled),
      activeProfileId: desiredActiveId,
      slots: nextSlots,
    });
  }

  return {
    mergedProfiles,
    cloudSettings: {
      soundEnabled: vaultState.exists
        ? vaultState.soundEnabled
        : params.localSettings.soundEnabled,
      activeProfileId: desiredActiveId || null,
    },
  };
}
