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
  buildCloudProfileCreatePayload,
  buildCloudProfileUpdateFields,
  mergeLocalAndCloudProfiles,
} from './profileSyncMerge';

export interface CloudUserSettings {
  soundEnabled: boolean;
  activeProfileId: string | null;
}

const knownExistingCloudSlots = new Map<string, Set<string>>();

function getKnownSlotsForUser(uid: string): Set<string> {
  let set = knownExistingCloudSlots.get(uid);
  if (!set) {
    set = new Set<string>();
    knownExistingCloudSlots.set(uid, set);
  }
  return set;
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

function sanitizeDisplayName(user: User): string {
  const candidate =
    user.displayName?.trim() ||
    user.email?.split('@')[0]?.trim() ||
    'Director Técnico';
  return candidate.slice(0, 100);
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

export async function ensureCloudUserDoc(
  user: User,
  localSettings: GameSettings,
): Promise<CloudUserSettings> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        soundEnabled:
          typeof data.soundEnabled === 'boolean'
            ? data.soundEnabled
            : localSettings.soundEnabled,
        activeProfileId:
          typeof data.activeProfileId === 'string' && data.activeProfileId
            ? data.activeProfileId
            : localSettings.activeProfileId,
      };
    }

    await setDoc(ref, {
      uid: user.uid,
      email: user.email ?? '',
      displayName: sanitizeDisplayName(user),
      soundEnabled: Boolean(localSettings.soundEnabled),
      activeProfileId: normalizeActiveProfileId(localSettings.activeProfileId),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      soundEnabled: localSettings.soundEnabled,
      activeProfileId: localSettings.activeProfileId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateCloudUserSettings(
  uid: string,
  user: User,
  settings: Pick<GameSettings, 'soundEnabled' | 'activeProfileId'>,
): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeDisplayName(user),
      soundEnabled: Boolean(settings.soundEnabled),
      activeProfileId: normalizeActiveProfileId(settings.activeProfileId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function fetchCloudProfiles(uid: string): Promise<Profile[]> {
  const colPath = `users/${uid}/profiles`;
  try {
    const q = query(
      collection(db, colPath),
      where('uid', '==', uid),
      limit(3),
    );
    const snap = await getDocs(q);
    const known = getKnownSlotsForUser(uid);
    const now = new Date().toISOString();
    const out: Profile[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      known.add(docSnap.id);
      const slotNum: 1 | 2 | 3 =
        data.slotNumber === 2 ? 2 : data.slotNumber === 3 ? 3 : 1;
      out.push({
        id: docSnap.id,
        slotNumber: slotNum,
        name: String(data.name ?? 'Técnico'),
        clubId: String(data.clubId ?? 'nob'),
        seasonId: String(data.seasonId ?? 'nob-1990'),
        avatarPhotoId:
          typeof data.avatarPhotoId === 'string' ? data.avatarPhotoId : undefined,
        favoriteScope:
          typeof data.favoriteScope === 'string' ? data.favoriteScope : undefined,
        createdAt: toIsoString(data.createdAt, now),
        updatedAt: toIsoString(data.updatedAt, now),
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
        storyCampaign: data.storyCampaign ?? undefined,
        kiosco: normalizeKioscoProgress(data.kiosco),
        tutorialCompleted: Boolean(data.tutorialCompleted),
        tutorialTrophyUnlocked: Boolean(data.tutorialTrophyUnlocked),
        stats: data.stats ?? {
          matchesPlayed: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          totalDamageDealt: 0,
          totalCardsPlayed: 0,
        },
        matchHistory: Array.isArray(data.matchHistory) ? data.matchHistory : [],
        chronicles: Array.isArray(data.chronicles) ? data.chronicles : [],
      });
    });

    return out.sort((a, b) => a.slotNumber - b.slotNumber);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveCloudProfile(uid: string, profile: Profile): Promise<void> {
  const slotId = `slot-${profile.slotNumber === 2 ? 2 : profile.slotNumber === 3 ? 3 : 1}`;
  const docPath = `users/${uid}/profiles/${slotId}`;
  const docRef = doc(db, 'users', uid, 'profiles', slotId);
  const known = getKnownSlotsForUser(uid);

  try {
    let existsInCloud = known.has(slotId);
    if (!existsInCloud) {
      const existingSnap = await getDoc(docRef);
      existsInCloud = existingSnap.exists();
      if (existsInCloud) known.add(slotId);
    }

    if (existsInCloud) {
      await updateDoc(docRef, {
        ...buildCloudProfileUpdateFields(profile),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...buildCloudProfileCreatePayload(uid, profile),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      known.add(slotId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteCloudProfile(
  uid: string,
  profileId: string,
): Promise<void> {
  const docPath = `users/${uid}/profiles/${profileId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'profiles', profileId));
    getKnownSlotsForUser(uid).delete(profileId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function syncLocalAndCloudState(params: {
  user: User;
  localProfiles: Profile[];
  localSettings: GameSettings;
}): Promise<{
  mergedProfiles: Profile[];
  cloudSettings: CloudUserSettings;
}> {
  const cloudSettings = await ensureCloudUserDoc(params.user, params.localSettings);
  const cloudProfiles = await fetchCloudProfiles(params.user.uid);
  const { mergedProfiles, profilesToUpload } = mergeLocalAndCloudProfiles(
    params.localProfiles,
    cloudProfiles,
  );

  for (const profile of profilesToUpload) {
    await saveCloudProfile(params.user.uid, profile);
  }

  return { mergedProfiles, cloudSettings };
}
