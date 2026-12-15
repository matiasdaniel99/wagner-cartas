import { BUNDLED_PORTRAITS } from '../data/bundledPortraits';
import { createDefaultCatalog, STANDARD_COACH_POWER } from '../data/newellsCatalog';
import {
  createInitialKioscoProgress,
  normalizeKioscoProgress,
} from '../engine/kioscoEngine';
import {
  CatalogData,
  Coach,
  FullBackupPayload,
  GameSettings,
  MatchParticipant,
  MatchState,
  Profile,
} from '../types/game';
import { mergeBundledAndStoredPhotos, sanitizeStoredPhotos } from '../utils/portraitResolver';

const DB_NAME = 'el_coloso_nob_db';
const DB_VERSION = 1;

const STORE_CATALOG = 'catalog';
const STORE_PROFILES = 'profiles';
const STORE_PHOTOS = 'photos';
const STORE_SETTINGS = 'settings';
const STORE_MATCHES = 'active_matches';

export const DEFAULT_SETTINGS: GameSettings = {
  editorPassword: '1903',
  soundEnabled: true,
  ambientEnabled: true,
  ambientVolume: 0.45,
  menuMusicEnabled: true,
  menuMusicVolume: 0.35,
  schemaVersion: 1,
  activeProfileId: null,
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible en este entorno.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CATALOG)) {
        db.createObjectStore(STORE_CATALOG);
      }
      if (!db.objectStoreNames.contains(STORE_PROFILES)) {
        db.createObjectStore(STORE_PROFILES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS);
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS);
      }
      if (!db.objectStoreNames.contains(STORE_MATCHES)) {
        db.createObjectStore(STORE_MATCHES);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Error al abrir IndexedDB.'));
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T, key?: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = key !== undefined ? store.put(value, key) : store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAllEntries(storeName: string): Promise<Record<string, string>> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result: Record<string, string> = {};
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        result[String(cursor.key)] = String(cursor.value);
        cursor.continue();
      } else {
        resolve(result);
      }
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });
}

function normalizeCoachPowers(coach: Coach): Coach {
  return {
    ...coach,
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
  };
}

function mergeCatalogWithDefaults(saved: CatalogData | undefined): CatalogData {
  const defaults = createDefaultCatalog();
  if (!saved) return defaults;

  const savedVersion = saved.version ?? 1;
  const shouldRefreshDefaultEntities = savedVersion < defaults.version;
  const defaultPlayerIds = new Set(defaults.players.map((p) => p.id));
  const defaultCoachIds = new Set(defaults.coaches.map((c) => c.id));

  const mergeById = <T extends { id: string }>(
    baseList: T[],
    savedList: T[],
    preferBaseIds?: Set<string>,
  ): T[] => {
    const map = new Map<string, T>();
    for (const item of baseList) map.set(item.id, item);
    for (const item of savedList) {
      if (preferBaseIds && preferBaseIds.has(item.id)) continue;
      map.set(item.id, item);
    }
    return Array.from(map.values());
  };

  const mergedCoaches = mergeById(
    defaults.coaches,
    saved.coaches ?? [],
    shouldRefreshDefaultEntities ? defaultCoachIds : undefined,
  ).map(normalizeCoachPowers);

  const defaultKioscoById = new Map(
    (defaults.kioscoCards ?? []).map((c) => [c.id, c]),
  );

  const normalizedSavedKiosco = (saved.kioscoCards ?? []).map((card) => {
    const base = defaultKioscoById.get(card.id);
    const normalizedCard =
      card.clubId === 'arg' || card.seasonId === 'kiosco-arg'
        ? {
            ...card,
            clubId: 'otros',
            seasonId: 'kiosco-otros',
            numberInSeason:
              card.id === 'kiosco-arg-maradona-86' ? 1 : card.numberInSeason,
          }
        : card;
    if (base?.displayClubId && !normalizedCard.displayClubId) {
      return {
        ...normalizedCard,
        displayClubId: base.displayClubId,
      };
    }
    return normalizedCard;
  });

  const mergedKioscoCards = mergeById(
    defaults.kioscoCards ?? [],
    normalizedSavedKiosco,
    shouldRefreshDefaultEntities
      ? new Set((defaults.kioscoCards ?? []).map((c) => c.id))
      : undefined,
  ).map((card) => {
    const savedCard = normalizedSavedKiosco.find((s) => s.id === card.id);
    if (savedCard?.audioId && !card.audioId) {
      return { ...card, audioId: savedCard.audioId };
    }
    return card;
  });

  return {
    version: Math.max(defaults.version, savedVersion),
    clubs: mergeById(defaults.clubs, saved.clubs ?? []),
    seasons: mergeById(defaults.seasons, saved.seasons ?? []),
    coaches: mergedCoaches,
    players: mergeById(
      defaults.players,
      saved.players ?? [],
      shouldRefreshDefaultEntities ? defaultPlayerIds : undefined,
    ),
    kioscoCards: mergedKioscoCards,
  };
}

function normalizeLoadedProfile(p: Profile, catalog: CatalogData): Profile {
  const existingUnlockedCards = Array.isArray(p.unlockedCardIds)
    ? p.unlockedCardIds
    : [];
  const existingDecks = Array.isArray(p.decks) ? p.decks : [];

  const normalizedStory = p.storyCampaign
    ? {
        difficulty: p.storyCampaign.difficulty ?? 'mediano',
        startedAt: p.storyCampaign.startedAt || p.createdAt || new Date().toISOString(),
        clearedSeasonIds: Array.isArray(p.storyCampaign.clearedSeasonIds)
          ? p.storyCampaign.clearedSeasonIds.filter((sid) =>
              catalog.seasons.some((s) => s.id === sid),
            )
          : [],
        introSeenDecades: Array.isArray(p.storyCampaign.introSeenDecades)
          ? p.storyCampaign.introSeenDecades
          : [],
        seenBriefingSeasonIds: Array.isArray(p.storyCampaign.seenBriefingSeasonIds)
          ? p.storyCampaign.seenBriefingSeasonIds.filter((sid) =>
              catalog.seasons.some((s) => s.id === sid),
            )
          : [],
        unlockedTrophyIds: Array.isArray(p.storyCampaign.unlockedTrophyIds)
          ? p.storyCampaign.unlockedTrophyIds
          : [],
      }
    : undefined;

  if (existingDecks.length > 0 && p.activeDeckId) {
    const existingCoaches =
      Array.isArray(p.unlockedCoachIds) && p.unlockedCoachIds.length > 0
        ? p.unlockedCoachIds
        : existingDecks.map((d) => d.coachId).filter(Boolean);
    return {
      ...p,
      unlockedCoachIds: Array.from(new Set(existingCoaches)),
      decks: existingDecks,
      storyCampaign: normalizedStory,
      chronicles: p.chronicles ?? [],
      kiosco: normalizeKioscoProgress(p.kiosco),
    };
  }

  // Legacy profile migration: convert active season into "Plantel Titular" 30-card deck
  const fallbackSeason =
    catalog.seasons.find((s) => s.id === p.seasonId) ?? catalog.seasons[0];
  const fallbackCoachId =
    fallbackSeason?.coachId ?? catalog.coaches[0]?.id ?? 'coach-nob-1990';
  const seasonPlayers = catalog.players.filter(
    (pl) => pl.seasonId === (fallbackSeason?.id ?? p.seasonId),
  );
  const starterDeckCards = seasonPlayers.flatMap((pl) => [pl.id, pl.id]).slice(0, 30);
  const now = p.updatedAt || new Date().toISOString();
  const starterDeck = {
    id: `deck-starter-${p.id}`,
    name: 'Plantel Titular',
    coachId: fallbackCoachId,
    cardTemplateIds: starterDeckCards,
    createdAt: p.createdAt || now,
    updatedAt: now,
  };
  const unlockedCards = Array.from(
    new Set([...existingUnlockedCards, ...starterDeckCards]),
  );
  const unlockedCoaches = Array.from(
    new Set([...(p.unlockedCoachIds ?? []), fallbackCoachId]),
  );

  return {
    ...p,
    unlockedCardIds: unlockedCards,
    unlockedCoachIds: unlockedCoaches,
    decks: [starterDeck],
    activeDeckId: starterDeck.id,
    favoriteScope: p.favoriteScope ?? p.clubId ?? 'all',
    storyCampaign: normalizedStory,
    chronicles: p.chronicles ?? [],
    kiosco: normalizeKioscoProgress(p.kiosco),
  };
}

function isLocalFileProtocol(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || window.location.protocol === 'content:')
  );
}

export async function loadInitialAppState(): Promise<{
  catalog: CatalogData;
  profiles: Profile[];
  settings: GameSettings;
  photos: Record<string, string>;
}> {
  let rawCatalog: CatalogData | undefined;
  let profiles: Profile[] = [];
  let rawSettings: GameSettings | undefined;
  let photos: Record<string, string> = {};
  let idbAvailable = true;

  try {
    [rawCatalog, profiles, rawSettings, photos] = await Promise.all([
      idbGet<CatalogData>(STORE_CATALOG, 'main'),
      idbGetAll<Profile>(STORE_PROFILES),
      idbGet<GameSettings>(STORE_SETTINGS, 'main'),
      idbGetAllEntries(STORE_PHOTOS),
    ]);
  } catch {
    idbAvailable = false;
  }

  const localProtocol = isLocalFileProtocol();
  const seedBackup =
    typeof window !== 'undefined'
      ? (window as unknown as { __EL_COLOSO_INITIAL_BACKUP__?: FullBackupPayload })
          .__EL_COLOSO_INITIAL_BACKUP__
      : undefined;

  if (
    profiles.length === 0 &&
    seedBackup &&
    seedBackup.catalog &&
    Array.isArray(seedBackup.profiles) &&
    seedBackup.profiles.length > 0
  ) {
    // Clear one-shot marker in memory before importing to avoid recursion
    delete (window as unknown as { __EL_COLOSO_INITIAL_BACKUP__?: FullBackupPayload })
      .__EL_COLOSO_INITIAL_BACKUP__;
    if (idbAvailable) {
      return importFullBackup(seedBackup);
    }
    const mergedCatalog = mergeCatalogWithDefaults(seedBackup.catalog);
    const nextSettings: GameSettings = {
      ...DEFAULT_SETTINGS,
      ...(seedBackup.settings ?? {}),
    };
    return {
      catalog: mergedCatalog,
      profiles: seedBackup.profiles
        .map((p) => normalizeLoadedProfile(p, mergedCatalog))
        .sort((a, b) => a.slotNumber - b.slotNumber),
      settings: nextSettings,
      photos: mergeBundledAndStoredPhotos(
        BUNDLED_PORTRAITS,
        seedBackup.photos,
        localProtocol,
      ),
    };
  }

  const catalog = mergeCatalogWithDefaults(rawCatalog);
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...(rawSettings ?? {}) };

  if (idbAvailable) {
    if (!rawCatalog || (rawCatalog.version ?? 1) < catalog.version) {
      await idbPut(STORE_CATALOG, catalog, 'main').catch(() => {});
    }
    if (!rawSettings) {
      await idbPut(STORE_SETTINGS, settings, 'main').catch(() => {});
    }
  }

  return {
    catalog,
    profiles: profiles
      .map((p) => normalizeLoadedProfile(p, catalog))
      .sort((a, b) => a.slotNumber - b.slotNumber),
    settings,
    photos: mergeBundledAndStoredPhotos(BUNDLED_PORTRAITS, photos, localProtocol),
  };
}

export async function saveCatalog(catalog: CatalogData): Promise<void> {
  await idbPut(STORE_CATALOG, catalog, 'main');
}

export async function saveProfile(profile: Profile): Promise<void> {
  await idbPut(STORE_PROFILES, {
    ...profile,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteProfile(profileId: string): Promise<void> {
  await idbDelete(STORE_PROFILES, profileId);
  await idbDelete(STORE_MATCHES, profileId);
}

export async function saveSettings(settings: GameSettings): Promise<void> {
  await idbPut(STORE_SETTINGS, settings, 'main');
}

export async function savePhoto(photoId: string, dataUrl: string): Promise<void> {
  await idbPut(STORE_PHOTOS, dataUrl, photoId);
}

export async function deletePhoto(photoId: string): Promise<void> {
  await idbDelete(STORE_PHOTOS, photoId);
}

export async function saveActiveMatch(
  profileId: string,
  match: MatchState | null,
): Promise<void> {
  if (!match) {
    await idbDelete(STORE_MATCHES, profileId);
  } else {
    await idbPut(STORE_MATCHES, match, profileId);
  }
}

function normalizeLoadedParticipant(p: MatchParticipant): MatchParticipant {
  return {
    ...p,
    coach: normalizeCoachPowers(p.coach),
    usedCoachArmorThisTurn: p.usedCoachArmorThisTurn ?? false,
    usedCoachAttackThisTurn: p.usedCoachAttackThisTurn ?? false,
  };
}

export async function loadActiveMatch(profileId: string): Promise<MatchState | null> {
  const saved = await idbGet<MatchState>(STORE_MATCHES, profileId);
  if (!saved) return null;
  const rawPhase = saved.phase as string;
  const safePhase =
    rawPhase === 'targeting_coach_power' || rawPhase === 'targeting_coach_power_enemy'
      ? 'playing'
      : saved.phase;
  return {
    ...saved,
    phase: safePhase,
    player: normalizeLoadedParticipant(saved.player),
    ai: normalizeLoadedParticipant(saved.ai),
  };
}

export async function exportFullBackup(): Promise<FullBackupPayload> {
  let state: Awaited<ReturnType<typeof loadInitialAppState>>;
  let customPhotos: Record<string, string> = {};
  try {
    [state, customPhotos] = await Promise.all([
      loadInitialAppState(),
      idbGetAllEntries(STORE_PHOTOS),
    ]);
  } catch {
    state = await loadInitialAppState();
  }
  const cleanCustomPhotos: Record<string, string> = {};
  for (const [k, v] of Object.entries(sanitizeStoredPhotos(customPhotos))) {
    if (v.startsWith('data:image/') || v.startsWith('data:audio/')) {
      cleanCustomPhotos[k] = v;
    }
  }
  return {
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    catalog: state.catalog,
    profiles: state.profiles,
    settings: state.settings,
    photos: cleanCustomPhotos,
  };
}

export async function importFullBackup(payload: FullBackupPayload): Promise<{
  catalog: CatalogData;
  profiles: Profile[];
  settings: GameSettings;
  photos: Record<string, string>;
}> {
  if (!payload || !payload.catalog || !Array.isArray(payload.profiles)) {
    throw new Error('Archivo de copia de seguridad inválido.');
  }

  const mergedCatalog = mergeCatalogWithDefaults(payload.catalog);
  const nextSettings: GameSettings = {
    ...DEFAULT_SETTINGS,
    ...(payload.settings ?? {}),
  };

  await saveCatalog(mergedCatalog);
  await saveSettings(nextSettings);

  // Clear existing profiles and restore backup profiles
  const existingProfiles = await idbGetAll<Profile>(STORE_PROFILES);
  for (const p of existingProfiles) {
    await idbDelete(STORE_PROFILES, p.id);
  }
  for (const p of payload.profiles) {
    await saveProfile(normalizeLoadedProfile(p, mergedCatalog));
  }

  // Restore photos & custom Kiosco audio clips
  const photos = payload.photos ?? {};
  for (const [photoId, dataUrl] of Object.entries(photos)) {
    if (
      typeof dataUrl === 'string' &&
      (dataUrl.startsWith('data:image/') || dataUrl.startsWith('data:audio/'))
    ) {
      await savePhoto(photoId, dataUrl);
    }
  }

  return loadInitialAppState();
}

export function createStarterProfile(params: {
  slotNumber: 1 | 2 | 3;
  name: string;
  clubId: string;
  seasonId: string;
  catalog: CatalogData;
  favoriteScope?: string;
  avatarPhotoId?: string;
  draftedCardIds?: string[];
  draftedCoachId?: string;
}): Profile {
  const seasonObj =
    params.catalog.seasons.find((s) => s.id === params.seasonId) ??
    params.catalog.seasons[0];

  const deckCardIds =
    params.draftedCardIds && params.draftedCardIds.length === 30
      ? [...params.draftedCardIds]
      : params.catalog.players
          .filter(
            (p) =>
              p.clubId === params.clubId &&
              p.seasonId === (seasonObj?.id ?? params.seasonId),
          )
          .flatMap((p) => [p.id, p.id])
          .slice(0, 30);

  const starterCoachId =
    params.draftedCoachId ??
    seasonObj?.coachId ??
    params.catalog.coaches[0]?.id ??
    'coach-nob-1990';

  const starterCardIds = Array.from(new Set(deckCardIds));
  const now = new Date().toISOString();
  const profileId = `slot-${params.slotNumber}`;
  const initialDeckId = `deck-main-${profileId}-${Date.now().toString(36)}`;

  return {
    id: profileId,
    slotNumber: params.slotNumber,
    name: params.name.trim(),
    clubId: params.clubId,
    seasonId: seasonObj?.id ?? params.seasonId,
    avatarPhotoId: params.avatarPhotoId,
    favoriteScope: params.favoriteScope ?? 'all',
    createdAt: now,
    updatedAt: now,
    unlockedCardIds: starterCardIds,
    unlockedCoachIds: [starterCoachId],
    decks: [
      {
        id: initialDeckId,
        name: 'Plantel Titular',
        coachId: starterCoachId,
        cardTemplateIds: deckCardIds,
        createdAt: now,
        updatedAt: now,
      },
    ],
    activeDeckId: initialDeckId,
    towerClearedSeasonIds: [],
    stats: {
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
    },
    matchHistory: [],
    chronicles: [],
    kiosco: createInitialKioscoProgress(),
  };
}
