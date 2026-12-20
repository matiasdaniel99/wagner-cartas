import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { BUNDLED_PORTRAITS } from './data/bundledPortraits';
import { createDefaultCatalog } from './data/newellsCatalog';
import { findAnyCoach } from './data/kioscoCatalog';
import { buildMatchChronicle } from './engine/chronicleGenerator';
import { buildQuickStarterSquad, resolveActiveDeck } from './engine/deckBuilder';
import {
  applyMatchKioscoReward,
  claimKioscoMilestone,
  countReadyMilestones,
  getTrackedKioscoCardProgress,
  redeemKioscoCard,
  toggleTrackKioscoCard,
} from './engine/kioscoEngine';
import { createInitialMatch } from './engine/matchEngine';
import { soundFx } from './utils/soundFx';
import {
  createStarterProfile,
  DEFAULT_SETTINGS,
  deleteProfile,
  exportFullBackup,
  importFullBackup,
  loadActiveMatch,
  loadInitialAppState,
  saveActiveMatch,
  saveCatalog,
  savePhoto,
  saveProfile,
  saveSettings,
} from './storage/db';
import {
  createStoryCampaign,
  markDecadeIntroSeen,
  markStoryBriefingSeen,
  markStorySeasonCleared,
  StoryDecadeStart,
  StoryTrophySpec,
} from './engine/storyEngine';
import { createTutorialMatch } from './engine/tutorialEngine';
import { shouldAutoStartMenuTour } from './engine/menuTour';
import {
  AppScreen,
  CatalogData,
  Coach,
  CustomDeck,
  FullBackupPayload,
  GameSettings,
  MatchChronicle,
  MatchState,
  PlayerCardTemplate,
  Profile,
  StoryDifficulty,
} from './types/game';
import { CloudAccountStateProps } from './components/CloudAccountBar';
import { CollectionScreen } from './components/CollectionScreen';
import { CreatorIntroScreen } from './components/CreatorIntroScreen';
import { DeckBuilderScreen } from './components/DeckBuilderScreen';
import { DraftScreen } from './components/DraftScreen';
import { EditorScreen } from './components/EditorScreen';
import { KioscoScreen } from './components/KioscoScreen';
import { MainMenu } from './components/MainMenu';
import { MatchScreen, OnlineMatchSessionConfig } from './components/MatchScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingWizard } from './components/OnboardingWizard';
import { OnlineRoomScreen } from './components/OnlineRoomScreen';
import { ClaimedRewardSelection } from './components/RewardPickerModal';
import { SettingsScreen } from './components/SettingsScreen';
import { StarterDraftScreen } from './components/StarterDraftScreen';
import { StatsScreen } from './components/StatsScreen';
import { StoryModeScreen } from './components/StoryModeScreen';
import { TowerMode } from './components/TowerMode';
import {
  buildLocalMatchStateFromOnlineRoom,
  isValidRoomCode,
  normalizeRoomCode,
} from './engine/onlineRoomEngine';
import {
  auth,
  mapAuthErrorToSpanish,
  signInWithGoogle,
  signOutGoogle,
} from './firebase/firebaseClient';
import {
  clearKnownCloudSlots,
  deleteCloudProfile,
  saveCloudProfile,
  syncLocalAndCloudState,
  updateCloudUserSettings,
} from './services/cloudSaveService';
import { formatCloudSyncErrorMessage } from './services/cloudSyncError';
import { isEditorEnabled } from './utils/featureFlags';
import {
  DEFAULT_MENU_MUSIC_VOLUME,
  isMenuMusicScreen,
  menuMusicPlayer,
} from './utils/menuMusic';
import { isRunningFromLocalFile } from './utils/standaloneDownload';

interface DraftMatchParams {
  player1Name: string;
  player2Name: string;
  player1ClubId: string;
  player2ClubId: string;
  stadiumClubId: string;
  player1CoachId: string;
  player2CoachId: string;
  player1FullDeckIds: string[];
  player2FullDeckIds: string[];
}

const PENDING_STARTER_DRAFT_KEY = 'wagner_pending_starter_draft_ids';

function loadPendingStarterDraftIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_STARTER_DRAFT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function persistPendingStarterDraftIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PENDING_STARTER_DRAFT_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState<CatalogData>(() => createDefaultCatalog());
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [photos, setPhotos] = useState<Record<string, string>>(BUNDLED_PORTRAITS);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [screen, setScreen] = useState<AppScreen>('intro');
  const [collectionTab, setCollectionTab] = useState<'players' | 'coaches'>('players');
  const [activeMatch, setActiveMatch] = useState<MatchState | null>(null);
  const [activeOnlineSession, setActiveOnlineSession] =
    useState<OnlineMatchSessionConfig | null>(null);
  const [initialOnlineRoomCode, setInitialOnlineRoomCode] = useState<string>(() =>
    typeof window !== 'undefined'
      ? normalizeRoomCode(new URLSearchParams(window.location.search).get('room') ?? '')
      : '',
  );
  const [savedMatch, setSavedMatch] = useState<MatchState | null>(null);
  const [lastDraftParams, setLastDraftParams] = useState<DraftMatchParams | null>(null);
  const [recentUnlockedTrophy, setRecentUnlockedTrophy] =
    useState<StoryTrophySpec | null>(null);
  const [lastStoryOutcome, setLastStoryOutcome] = useState<{
    seasonId: string;
    won: boolean;
  } | null>(null);
  const [pendingStarterDraftIds, setPendingStarterDraftIds] = useState<string[]>(() =>
    loadPendingStarterDraftIds(),
  );

  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(() => isRunningFromLocalFile());
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const profilesRef = useRef<Profile[]>(profiles);
  const settingsRef = useRef<GameSettings>(settings);
  const screenRef = useRef<AppScreen>(screen);
  const syncedUidRef = useRef<string | null>(null);
  const syncPromiseRef = useRef<Promise<void> | null>(null);
  const cloudOpQueueRef = useRef<Promise<void>>(Promise.resolve());

  profilesRef.current = profiles;
  settingsRef.current = settings;
  screenRef.current = screen;

  useEffect(() => {
    if (settings.soundEnabled) {
      soundFx.preload();
    }
    const shouldPlayAmbient =
      screen === 'match' &&
      settings.soundEnabled &&
      (settings.ambientEnabled ?? true);
    soundFx.syncAmbientStadium(shouldPlayAmbient, settings.ambientVolume ?? 0.45);

    const shouldPlayMenuMusic =
      isMenuMusicScreen(screen) &&
      settings.soundEnabled &&
      (settings.menuMusicEnabled ?? true);
    menuMusicPlayer.sync({
      active: shouldPlayMenuMusic,
      volume: settings.menuMusicVolume ?? DEFAULT_MENU_MUSIC_VOLUME,
    });
  }, [
    screen,
    settings.soundEnabled,
    settings.ambientEnabled,
    settings.ambientVolume,
    settings.menuMusicEnabled,
    settings.menuMusicVolume,
  ]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await loadInitialAppState();
        if (cancelled) return;

        setCatalog(loaded.catalog);
        setProfiles(loaded.profiles);
        setSettings(loaded.settings);
        setPhotos(loaded.photos);

        const params = new URLSearchParams(window.location.search);
        const autostart = params.get('autostart');

        let chosenProfile =
          loaded.profiles.find((p) => p.id === loaded.settings.activeProfileId) ??
          loaded.profiles[0] ??
          null;

        if (autostart && !chosenProfile) {
          chosenProfile = {
            ...createStarterProfile({
              slotNumber: 1,
              name: 'Matías',
              clubId: loaded.catalog.clubs[0]?.id ?? 'nob',
              seasonId: 'nob-1990',
              catalog: loaded.catalog,
            }),
            menuTourCompleted: true,
          };
          await saveProfile(chosenProfile);
          const nextSettings = {
            ...loaded.settings,
            activeProfileId: chosenProfile.id,
          };
          await saveSettings(nextSettings);
          if (!cancelled) {
            setProfiles([chosenProfile]);
            setSettings(nextSettings);
          }
        }

        if (chosenProfile && !cancelled) {
          setActiveProfileId(chosenProfile.id);
          const pendingMatch = await loadActiveMatch(chosenProfile.id);
          if (!cancelled) {
            setSavedMatch(pendingMatch);
          }

          if (autostart === 'match') {
            const resolvedDeck = resolveActiveDeck(chosenProfile, loaded.catalog);
            const rivalSeason =
              loaded.catalog.seasons.find((s) => s.id === 'carc-1980') ??
              loaded.catalog.seasons[1] ??
              loaded.catalog.seasons[0];
            const match = createInitialMatch({
              catalog: loaded.catalog,
              playerName: chosenProfile.name,
              playerClubId: resolvedDeck.coach.clubId || chosenProfile.clubId,
              rivalClubId: rivalSeason.clubId,
              stadiumClubId: rivalSeason.clubId,
              playerSeasonId: chosenProfile.seasonId,
              rivalSeasonId: rivalSeason.id,
              playerCoachId: resolvedDeck.coach.id,
              customPlayerFullDeckIds: resolvedDeck.cardTemplateIds,
              mode: 'amistoso',
            });
            setActiveMatch(match);
            setScreen('match');
          } else if (autostart === 'story') {
            setScreen('story');
          } else if (autostart === 'tower') {
            setScreen('tower');
          } else if (isValidRoomCode(normalizeRoomCode(params.get('room') ?? ''))) {
            setScreen('online');
          } else {
            setScreen('menu');
          }
        } else if (!cancelled) {
          setScreen('intro');
        }
      } catch {
        if (!cancelled) {
          setScreen('intro');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null;

  useEffect(() => {
    if (screen === 'match' && activeMatch) {
      const stadiumClub = catalog.clubs.find(
        (c) => c.id === activeMatch.stadiumClubId,
      );
      document.title = `Wagner Cartas — ${stadiumClub?.stadiumName ?? 'Partido en Vivo'}`;
      return;
    }
    document.title = 'Wagner Cartas — Álbum y Duelos de Fútbol';
  }, [activeMatch, catalog.clubs, screen]);

  const formatCloudSyncError = useCallback((error: unknown): string => {
    return formatCloudSyncErrorMessage(error);
  }, []);

  const enqueueCloudOp = useCallback((op: () => Promise<void>): Promise<void> => {
    const next = cloudOpQueueRef.current.then(op, op);
    cloudOpQueueRef.current = next.catch(() => {});
    return next;
  }, []);

  const runCloudSync = useCallback(
    async (
      user: User,
      options?: { autoEnterMenuFromIntro?: boolean; force?: boolean },
    ) => {
      if (isRunningFromLocalFile()) return;
      if (!user.emailVerified) {
        setCloudError(
          'Tu cuenta de Google requiere correo verificado para guardar en la nube.',
        );
        return;
      }
      if (syncPromiseRef.current) {
        await syncPromiseRef.current;
        if (!options?.force) return;
      }

      syncedUidRef.current = user.uid;
      const task = enqueueCloudOp(async () => {
        setCloudSyncing(true);
        setCloudError(null);
        try {
          const { mergedProfiles, cloudSettings } = await syncLocalAndCloudState({
            user,
            localProfiles: profilesRef.current,
            localSettings: settingsRef.current,
          });

          for (const profile of mergedProfiles) {
            await saveProfile(profile);
          }

          setProfiles(mergedProfiles);
          profilesRef.current = mergedProfiles;

          const desiredActiveId =
            (cloudSettings.activeProfileId &&
              mergedProfiles.some((p) => p.id === cloudSettings.activeProfileId) &&
              cloudSettings.activeProfileId) ||
            (settingsRef.current.activeProfileId &&
              mergedProfiles.some((p) => p.id === settingsRef.current.activeProfileId) &&
              settingsRef.current.activeProfileId) ||
            mergedProfiles[0]?.id ||
            null;

          const nextSettings: GameSettings = {
            ...settingsRef.current,
            soundEnabled: cloudSettings.soundEnabled,
            activeProfileId: desiredActiveId,
          };
          setSettings(nextSettings);
          settingsRef.current = nextSettings;
          await saveSettings(nextSettings);

          if (desiredActiveId) {
            setActiveProfileId(desiredActiveId);
            const pendingMatch = await loadActiveMatch(desiredActiveId);
            setSavedMatch(pendingMatch);
          }

          if (
            options?.autoEnterMenuFromIntro &&
            mergedProfiles.length > 0 &&
            (screenRef.current === 'intro' || screenRef.current === 'onboarding')
          ) {
            setScreen('menu');
          }

          setLastSyncedAt(new Date().toISOString());
        } catch (error) {
          syncedUidRef.current = null;
          setCloudError(formatCloudSyncError(error));
        } finally {
          setCloudSyncing(false);
          syncPromiseRef.current = null;
        }
      });

      syncPromiseRef.current = task;
      await task;
    },
    [enqueueCloudOp, formatCloudSyncError],
  );

  useEffect(() => {
    if (isRunningFromLocalFile()) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCloudUser(user);
      setAuthReady(true);
      if (!user) {
        syncedUidRef.current = null;
        clearKnownCloudSlots();
        setLastSyncedAt(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading || !cloudUser) return;
    if (syncedUidRef.current === cloudUser.uid) return;
    void runCloudSync(cloudUser, { autoEnterMenuFromIntro: true });
  }, [loading, cloudUser, runCloudSync]);

  const syncProfileToCloud = useCallback(
    (profile: Profile) => {
      if (!cloudUser || !cloudUser.emailVerified || isRunningFromLocalFile()) return;
      const uid = cloudUser.uid;
      void enqueueCloudOp(async () => {
        try {
          await saveCloudProfile(uid, profile);
          setLastSyncedAt(new Date().toISOString());
          setCloudError(null);
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      });
    },
    [cloudUser, enqueueCloudOp, formatCloudSyncError],
  );

  const syncDeleteProfileToCloud = useCallback(
    (profileId: string) => {
      if (!cloudUser || !cloudUser.emailVerified || isRunningFromLocalFile()) return;
      const uid = cloudUser.uid;
      void enqueueCloudOp(async () => {
        try {
          await deleteCloudProfile(uid, profileId);
          setLastSyncedAt(new Date().toISOString());
          setCloudError(null);
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      });
    },
    [cloudUser, enqueueCloudOp, formatCloudSyncError],
  );

  const syncSettingsToCloud = useCallback(
    (nextSettings: GameSettings) => {
      if (!cloudUser || !cloudUser.emailVerified || isRunningFromLocalFile()) return;
      const user = cloudUser;
      void enqueueCloudOp(async () => {
        try {
          await updateCloudUserSettings(user.uid, user, nextSettings);
          setLastSyncedAt(new Date().toISOString());
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      });
    },
    [cloudUser, enqueueCloudOp, formatCloudSyncError],
  );

  const handleCloudSignIn = useCallback(async () => {
    setCloudError(null);
    setCloudSyncing(true);
    try {
      const user = await signInWithGoogle();
      syncedUidRef.current = null;
      setCloudUser(user);
      setAuthReady(true);
      await runCloudSync(user, { autoEnterMenuFromIntro: true, force: true });
    } catch (error) {
      setCloudError(mapAuthErrorToSpanish(error));
      setCloudSyncing(false);
    }
  }, [runCloudSync]);

  const handleCloudSignOut = useCallback(async () => {
    setCloudError(null);
    try {
      await signOutGoogle();
      syncedUidRef.current = null;
      clearKnownCloudSlots();
      setCloudUser(null);
      setLastSyncedAt(null);
    } catch (error) {
      setCloudError(mapAuthErrorToSpanish(error));
    }
  }, []);

  const handleCloudSyncNow = useCallback(async () => {
    if (!cloudUser) return;
    setCloudError(null);
    try {
      await cloudUser.reload();
      await cloudUser.getIdToken(true);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/user-token-expired' ||
        code === 'auth/invalid-user-token' ||
        code === 'auth/requires-recent-login' ||
        code === 'auth/user-disabled'
      ) {
        setCloudError(formatCloudSyncError(error));
        return;
      }
    }
    await runCloudSync(cloudUser, { autoEnterMenuFromIntro: false, force: true });
  }, [cloudUser, formatCloudSyncError, runCloudSync]);

  const cloudAccountProps = useMemo<CloudAccountStateProps>(
    () => ({
      userEmail: cloudUser?.email ?? null,
      userDisplayName: cloudUser?.displayName ?? null,
      authReady,
      syncing: cloudSyncing,
      lastSyncedAt,
      cloudError,
      onSignIn: handleCloudSignIn,
      onSignOut: handleCloudSignOut,
      onSyncNow: cloudUser ? handleCloudSyncNow : undefined,
      onClearError: () => setCloudError(null),
    }),
    [
      authReady,
      cloudError,
      cloudSyncing,
      cloudUser,
      handleCloudSignIn,
      handleCloudSignOut,
      handleCloudSyncNow,
      lastSyncedAt,
    ],
  );

  const handleSelectExistingProfile = async (profile: Profile) => {
    setActiveProfileId(profile.id);
    const nextSettings = { ...settings, activeProfileId: profile.id };
    setSettings(nextSettings);
    await saveSettings(nextSettings);
    syncSettingsToCloud(nextSettings);
    const pending = await loadActiveMatch(profile.id);
    setSavedMatch(pending);
    setScreen('menu');
  };

  const markPendingStarterDraft = useCallback((profileId: string, pending: boolean) => {
    setPendingStarterDraftIds((prev) => {
      const next = pending
        ? Array.from(new Set([...prev, profileId]))
        : prev.filter((id) => id !== profileId);
      persistPendingStarterDraftIds(next);
      return next;
    });
  }, []);

  const handleCreateProfile = async (params: {
    slotNumber: 1 | 2 | 3;
    name: string;
    clubId: string;
    seasonId: string;
    favoriteScope?: string;
    avatarDataUrl?: string;
    draftedCardIds?: string[];
    draftedCoachId?: string;
    isQuickStart?: boolean;
  }) => {
    const profileId = `slot-${params.slotNumber}`;
    const avatarPhotoId = params.avatarDataUrl
      ? `avatar:${profileId}`
      : undefined;

    if (params.avatarDataUrl && avatarPhotoId) {
      await savePhoto(avatarPhotoId, params.avatarDataUrl);
      setPhotos((prev) => ({ ...prev, [avatarPhotoId]: params.avatarDataUrl! }));
    }

    const baseProfile = createStarterProfile({
      slotNumber: params.slotNumber,
      name: params.name,
      clubId: params.clubId,
      seasonId: params.seasonId,
      catalog,
      favoriteScope: params.favoriteScope,
      avatarPhotoId,
      draftedCardIds: params.draftedCardIds,
      draftedCoachId: params.draftedCoachId,
    });
    const newProfile: Profile = {
      ...baseProfile,
      tutorialCompleted: false,
      tutorialTrophyUnlocked: false,
      menuTourCompleted: false,
    };
    await saveProfile(newProfile);
    syncProfileToCloud(newProfile);
    setProfiles((prev) =>
      [...prev.filter((p) => p.id !== newProfile.id), newProfile].sort(
        (a, b) => a.slotNumber - b.slotNumber,
      ),
    );
    setActiveProfileId(newProfile.id);
    const nextSettings = { ...settings, activeProfileId: newProfile.id };
    setSettings(nextSettings);
    await saveSettings(nextSettings);
    syncSettingsToCloud(nextSettings);
    setSavedMatch(null);
    markPendingStarterDraft(newProfile.id, Boolean(params.isQuickStart));

    // Launch the guided tutorial automatically on first profile creation
    const { match: tutorialMatch } = createTutorialMatch({
      catalog,
      profile: newProfile,
    });
    setActiveMatch(tutorialMatch);
    setScreen('match');
  };

  const handleQuickStartFromIntro = async (params: {
    name: string;
    clubScope: string;
  }) => {
    const quick = buildQuickStarterSquad({
      catalog,
      scope: params.clubScope,
    });
    await handleCreateProfile({
      slotNumber: 1,
      name: params.name,
      clubId: quick.clubId,
      seasonId: quick.seasonId,
      favoriteScope: params.clubScope,
      draftedCardIds: quick.cardTemplateIds,
      draftedCoachId: quick.coach.id,
      isQuickStart: true,
    });
  };

  const handleResetProfile = async (profileId: string) => {
    await deleteProfile(profileId);
    syncDeleteProfileToCloud(profileId);
    markPendingStarterDraft(profileId, false);
    const remaining = profiles.filter((p) => p.id !== profileId);
    setProfiles(remaining);
    if (activeProfileId === profileId) {
      const fallback = remaining[0]?.id ?? null;
      setActiveProfileId(fallback);
      const nextSettings = { ...settings, activeProfileId: fallback };
      setSettings(nextSettings);
      await saveSettings(nextSettings);
      syncSettingsToCloud(nextSettings);
      setSavedMatch(null);
      if (!fallback) {
        setScreen('onboarding');
      }
    }
  };

  const handleCompleteStarterDraft = async (params: {
    draftedCardIds: string[];
    coach: Coach;
    goToDeckBuilder: boolean;
  }) => {
    if (!activeProfile) return;
    const now = new Date().toISOString();
    const resolvedClubId = params.coach.clubId || activeProfile.clubId;
    const resolvedSeasonId =
      catalog.seasons.find((s) => s.coachId === params.coach.id)?.id ??
      catalog.seasons.find((s) => s.clubId === resolvedClubId)?.id ??
      activeProfile.seasonId;

    const existingDecks = activeProfile.decks ?? [];
    const targetDeckId = activeProfile.activeDeckId || existingDecks[0]?.id || `deck-main-${activeProfile.id}`;
    const existingTarget = existingDecks.find((d) => d.id === targetDeckId);
    const updatedDeck: CustomDeck = {
      id: targetDeckId,
      name: existingTarget?.name || 'Plantel Titular',
      coachId: params.coach.id,
      cardTemplateIds: [...params.draftedCardIds],
      createdAt: existingTarget?.createdAt || now,
      updatedAt: now,
    };
    const nextDecks =
      existingDecks.length > 0
        ? existingDecks.map((d) => (d.id === targetDeckId ? updatedDeck : d))
        : [updatedDeck];

    const hasEarnedExternalRewards =
      activeProfile.towerClearedSeasonIds.length > 0 ||
      (activeProfile.storyCampaign?.clearedSeasonIds.length ?? 0) > 0;

    const draftedUnique = Array.from(new Set(params.draftedCardIds));
    const nextUnlockedCards = hasEarnedExternalRewards
      ? Array.from(new Set([...activeProfile.unlockedCardIds, ...draftedUnique]))
      : draftedUnique;
    const nextUnlockedCoaches = hasEarnedExternalRewards
      ? Array.from(new Set([...(activeProfile.unlockedCoachIds ?? []), params.coach.id]))
      : [params.coach.id];

    const updated: Profile = {
      ...activeProfile,
      clubId: resolvedClubId,
      seasonId: resolvedSeasonId,
      unlockedCardIds: nextUnlockedCards,
      unlockedCoachIds: nextUnlockedCoaches,
      decks: nextDecks,
      activeDeckId: targetDeckId,
      updatedAt: now,
    };

    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    syncProfileToCloud(updated);
    markPendingStarterDraft(updated.id, false);
    setScreen(params.goToDeckBuilder ? 'decks' : 'menu');
  };

  const handleSaveDecks = async (decks: CustomDeck[], activeDeckId: string) => {
    if (!activeProfile) return;
    const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0];
    const activeCoach = findAnyCoach(catalog, activeDeck?.coachId);
    const nextClubId =
      activeCoach?.clubId && activeCoach.clubId !== 'dt'
        ? activeCoach.clubId
        : activeProfile.clubId;
    const updated: Profile = {
      ...activeProfile,
      decks,
      activeDeckId,
      clubId: nextClubId,
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    syncProfileToCloud(updated);
  };

  const startNewMatch = (rivalSeasonId: string, mode: 'amistoso' | 'torre') => {
    if (!activeProfile) return;
    const rivalSeason = catalog.seasons.find((s) => s.id === rivalSeasonId);
    const resolvedDeck = resolveActiveDeck(activeProfile, catalog);
    const awayClubId = rivalSeason?.clubId ?? activeProfile.clubId;

    const match = createInitialMatch({
      catalog,
      playerName: activeProfile.name,
      playerClubId: resolvedDeck.coach.clubId || activeProfile.clubId,
      rivalClubId: awayClubId,
      // Always play away in the chosen rival season's stadium
      stadiumClubId: awayClubId,
      playerSeasonId: activeProfile.seasonId,
      rivalSeasonId,
      playerCoachId: resolvedDeck.coach.id,
      customPlayerFullDeckIds: resolvedDeck.cardTemplateIds,
      mode,
    });
    setActiveMatch(match);
    setSavedMatch(match);
    saveActiveMatch(activeProfile.id, match).catch(() => {});
    setScreen('match');
  };

  const startTutorialMatch = useCallback(() => {
    if (!activeProfile) return;
    const { match: tutorialMatch } = createTutorialMatch({
      catalog,
      profile: activeProfile,
    });
    setActiveMatch(tutorialMatch);
    setScreen('match');
  }, [activeProfile, catalog]);

  const handleCompleteMenuTour = useCallback(async () => {
    if (!activeProfile || activeProfile.menuTourCompleted) return;
    const updated: Profile = {
      ...activeProfile,
      menuTourCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }, [activeProfile]);

  const startDraftMatch = (params: DraftMatchParams) => {
    if (!activeProfile) return;
    setLastDraftParams(params);
    const match = createInitialMatch({
      catalog,
      playerName: params.player1Name,
      rivalName: params.player2Name,
      playerClubId: params.player1ClubId,
      rivalClubId: params.player2ClubId,
      stadiumClubId: params.stadiumClubId,
      playerSeasonId: activeProfile.seasonId,
      rivalSeasonId: activeProfile.seasonId,
      playerCoachId: params.player1CoachId,
      rivalCoachId: params.player2CoachId,
      customPlayerFullDeckIds: params.player1FullDeckIds,
      customAiFullDeckIds: params.player2FullDeckIds,
      mode: 'draft',
      isLocalPvp: true,
    });
    setActiveMatch(match);
    setSavedMatch(match);
    saveActiveMatch(activeProfile.id, match).catch(() => {});
    setScreen('match');
  };

  const handleSelectStoryDifficulty = async (difficulty: StoryDifficulty) => {
    if (!activeProfile || activeProfile.storyCampaign) return;
    const updated: Profile = {
      ...activeProfile,
      storyCampaign: createStoryCampaign(difficulty),
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    syncProfileToCloud(updated);
  };

  const handleMarkStoryIntroSeen = async (decade: StoryDecadeStart) => {
    if (!activeProfile?.storyCampaign) return;
    const nextCampaign = markDecadeIntroSeen(activeProfile.storyCampaign, decade);
    if (nextCampaign === activeProfile.storyCampaign) return;
    const updated: Profile = {
      ...activeProfile,
      storyCampaign: nextCampaign,
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    syncProfileToCloud(updated);
  };

  const handleMarkStoryBriefingSeen = async (seasonId: string) => {
    if (!activeProfile?.storyCampaign) return;
    const nextCampaign = markStoryBriefingSeen(activeProfile.storyCampaign, seasonId);
    if (nextCampaign === activeProfile.storyCampaign) return;
    const updated: Profile = {
      ...activeProfile,
      storyCampaign: nextCampaign,
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    syncProfileToCloud(updated);
  };

  const startStoryMatch = (
    rivalSeasonId: string,
    difficulty: StoryDifficulty,
  ) => {
    if (!activeProfile) return;
    const rivalSeason = catalog.seasons.find((s) => s.id === rivalSeasonId);
    const resolvedDeck = resolveActiveDeck(activeProfile, catalog);
    const awayClubId = rivalSeason?.clubId ?? activeProfile.clubId;

    const match = createInitialMatch({
      catalog,
      playerName: activeProfile.name,
      playerClubId: resolvedDeck.coach.clubId || activeProfile.clubId,
      rivalClubId: awayClubId,
      stadiumClubId: awayClubId,
      playerSeasonId: activeProfile.seasonId,
      rivalSeasonId,
      playerCoachId: resolvedDeck.coach.id,
      customPlayerFullDeckIds: resolvedDeck.cardTemplateIds,
      mode: 'historia',
      aiDifficulty: difficulty,
    });
    setLastStoryOutcome(null);
    setActiveMatch(match);
    setSavedMatch(match);
    saveActiveMatch(activeProfile.id, match).catch(() => {});
    setScreen('match');
  };

  const handleMatchUpdate = useCallback(
    (updated: MatchState) => {
      setActiveMatch(updated);
      if (activeProfileId && !updated.isTutorial && !updated.isOnline) {
        if (updated.winner) {
          setSavedMatch(null);
          saveActiveMatch(activeProfileId, null).catch(() => {});
        } else {
          setSavedMatch(updated);
          saveActiveMatch(activeProfileId, updated).catch(() => {});
        }
      }
    },
    [activeProfileId],
  );

  const handleMatchFinished = useCallback(
    async (finished: MatchState, passedChronicle?: MatchChronicle) => {
      if (!activeProfile || !finished.winner) return;
      const localSide = finished.onlineLocalSide ?? 'player';
      const rivalSide: 'player' | 'ai' = localSide === 'player' ? 'ai' : 'player';
      const isWin = finished.winner === localSide;
      const isDraw = finished.winner === 'draw';

      let nextTower = activeProfile.towerClearedSeasonIds;
      if (
        isWin &&
        finished.mode === 'torre' &&
        finished.towerSeasonId &&
        !nextTower.includes(finished.towerSeasonId)
      ) {
        nextTower = [...nextTower, finished.towerSeasonId];
      }

      let nextStoryCampaign = activeProfile.storyCampaign;
      if (finished.mode === 'historia' && finished.storySeasonId) {
        setLastStoryOutcome({
          seasonId: finished.storySeasonId,
          won: isWin,
        });
      }
      if (
        isWin &&
        finished.mode === 'historia' &&
        finished.storySeasonId
      ) {
        const baseCampaign =
          nextStoryCampaign ??
          createStoryCampaign(finished.aiDifficulty ?? 'mediano');
        const storyRes = markStorySeasonCleared(
          baseCampaign,
          finished.storySeasonId,
          catalog,
        );
        nextStoryCampaign = storyRes.updated;
        if (storyRes.newlyUnlockedTrophy) {
          setRecentUnlockedTrophy(storyRes.newlyUnlockedTrophy);
        }
      }

      const matchResult: 'victory' | 'draw' | 'defeat' = isWin
        ? 'victory'
        : isDraw
          ? 'draw'
          : 'defeat';

      const chronicle =
        passedChronicle ??
        buildMatchChronicle({
          match: finished,
          catalog,
          editionNumber: activeProfile.stats.matchesPlayed + 1,
        });

      const nextChronicles = [chronicle, ...(activeProfile.chronicles ?? [])].slice(
        0,
        10,
      );

      const { nextKiosco, breakdown } = applyMatchKioscoReward(
        activeProfile,
        finished,
        catalog,
      );

      const localDamageDealt =
        localSide === 'ai'
          ? finished.damageDealtToPlayer ?? 0
          : finished.damageDealtToRival;
      const localCardsPlayed =
        localSide === 'ai'
          ? finished.aiCardsPlayedCount ?? 0
          : finished.cardsPlayedCount;

      const updatedProfile: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        towerClearedSeasonIds: nextTower,
        storyCampaign: nextStoryCampaign,
        kiosco: nextKiosco,
        tutorialCompleted: finished.isTutorial
          ? true
          : activeProfile.tutorialCompleted,
        tutorialTrophyUnlocked:
          finished.isTutorial && isWin
            ? true
            : activeProfile.tutorialTrophyUnlocked,
        stats: {
          matchesPlayed: activeProfile.stats.matchesPlayed + 1,
          wins: activeProfile.stats.wins + (isWin ? 1 : 0),
          losses: activeProfile.stats.losses + (!isWin && !isDraw ? 1 : 0),
          draws: activeProfile.stats.draws + (isDraw ? 1 : 0),
          totalDamageDealt: activeProfile.stats.totalDamageDealt + localDamageDealt,
          totalCardsPlayed: activeProfile.stats.totalCardsPlayed + localCardsPlayed,
        },
        matchHistory: [
          {
            id: finished.id,
            dateIso: new Date().toISOString(),
            mode: finished.mode,
            playerSeasonId: finished[localSide].seasonId,
            rivalSeasonId: finished[rivalSide].seasonId,
            rivalCoachName: finished[rivalSide].coach.name,
            result: matchResult,
            turns: finished.turnNumber,
            remainingGol: finished[localSide].golPoints,
          },
          ...activeProfile.matchHistory,
        ].slice(0, 30),
        chronicles: nextChronicles,
      };

      setActiveMatch((prev) =>
        prev && prev.id === finished.id
          ? { ...prev, lastCoinReward: breakdown }
          : prev,
      );

      await saveProfile(updatedProfile);
      setProfiles((prev) =>
        prev.map((p) => (p.id === updatedProfile.id ? updatedProfile : p)),
      );
      syncProfileToCloud(updatedProfile);
    },
    [activeProfile, catalog, syncProfileToCloud],
  );

  const handleClaimMatchReward = useCallback(
    async (selection: ClaimedRewardSelection) => {
      if (!activeProfile) return;
      const nextCards =
        selection.kind === 'player'
          ? Array.from(new Set([...activeProfile.unlockedCardIds, selection.card.id]))
          : activeProfile.unlockedCardIds;
      const nextCoaches =
        selection.kind === 'coach'
          ? Array.from(
              new Set([
                ...(activeProfile.unlockedCoachIds ?? []),
                selection.coach.id,
              ]),
            )
          : activeProfile.unlockedCoachIds ?? [];

      const updated: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        unlockedCardIds: nextCards,
        unlockedCoachIds: nextCoaches,
      };
      await saveProfile(updated);
      setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      syncProfileToCloud(updated);
    },
    [activeProfile, syncProfileToCloud],
  );

  const handleClaimKioscoMilestone = useCallback(
    async (milestoneId: string): Promise<{ ok: boolean; message: string }> => {
      if (!activeProfile) return { ok: false, message: 'Perfil no encontrado.' };
      const res = claimKioscoMilestone(activeProfile, milestoneId);
      if (!res.ok) {
        return { ok: false, message: res.reason ?? 'No se pudo reclamar este hito.' };
      }
      const updatedProfile: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        kiosco: res.nextKiosco,
      };
      await saveProfile(updatedProfile);
      setProfiles((prev) =>
        prev.map((p) => (p.id === updatedProfile.id ? updatedProfile : p)),
      );
      syncProfileToCloud(updatedProfile);
      return {
        ok: true,
        message: `¡Hito reclamado! +${res.rewardCoins} Monedas sumadas al Kiosco.`,
      };
    },
    [activeProfile, syncProfileToCloud],
  );

  const handleRedeemKioscoCard = useCallback(
    async (card: PlayerCardTemplate): Promise<{ ok: boolean; message: string }> => {
      if (!activeProfile) return { ok: false, message: 'Perfil no encontrado.' };
      const res = redeemKioscoCard(activeProfile, card, catalog);
      if (!res.ok) {
        return { ok: false, message: res.reason ?? 'No se pudo canjear la carta.' };
      }
      const updatedProfile: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        kiosco: res.nextKiosco,
        unlockedCardIds: res.nextUnlockedCardIds,
        unlockedCoachIds: res.nextUnlockedCoachIds,
      };
      await saveProfile(updatedProfile);
      setProfiles((prev) =>
        prev.map((p) => (p.id === updatedProfile.id ? updatedProfile : p)),
      );
      syncProfileToCloud(updatedProfile);
      return {
        ok: true,
        message:
          card.cardKind === 'dt'
            ? `¡DT ${card.name} canjeado! Ya podés elegirlo en el Armador de Mazos.`
            : `¡${card.name} canjeada! Ya tenés tu copia única en el álbum y el Armador.`,
      };
    },
    [activeProfile, catalog, syncProfileToCloud],
  );

  const handleToggleTrackKioscoCard = useCallback(
    async (cardId: string) => {
      if (!activeProfile) return;
      const nextKiosco = toggleTrackKioscoCard(activeProfile.kiosco, cardId);
      const updated: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        kiosco: nextKiosco,
      };
      await saveProfile(updated);
      setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      syncProfileToCloud(updated);
    },
    [activeProfile, syncProfileToCloud],
  );

  const handleSaveCatalog = async (nextCatalog: CatalogData) => {
    setCatalog(nextCatalog);
    await saveCatalog(nextCatalog);
  };

  const handleSavePhoto = async (photoId: string, dataUrl: string) => {
    setPhotos((prev) => ({ ...prev, [photoId]: dataUrl }));
    await savePhoto(photoId, dataUrl);
  };

  const handleUpdateSettings = async (next: GameSettings) => {
    setSettings(next);
    await saveSettings(next);
    syncSettingsToCloud(next);
  };

  const handleImportBackup = async (payload: FullBackupPayload) => {
    const restored = await importFullBackup(payload);
    setCatalog(restored.catalog);
    setProfiles(restored.profiles);
    setSettings(restored.settings);
    setPhotos(restored.photos);
    const nextActive =
      restored.profiles.find((p) => p.id === restored.settings.activeProfileId) ??
      restored.profiles[0] ??
      null;
    setActiveProfileId(nextActive?.id ?? null);
    setScreen(nextActive ? 'menu' : 'onboarding');
    for (const profile of restored.profiles) {
      syncProfileToCloud(profile);
    }
    syncSettingsToCloud(restored.settings);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="font-display text-3xl font-bold text-amber-300 uppercase tracking-wider">
            Wagner Cartas
          </div>
          <p className="text-xs text-zinc-400">Cargando álbum y datos locales...</p>
        </div>
      </div>
    );
  }

  if (screen === 'intro') {
    return (
      <CreatorIntroScreen
        hasActiveProfile={Boolean(activeProfile)}
        activeProfileName={activeProfile?.name}
        clubs={catalog.clubs}
        cloudAccount={cloudAccountProps}
        onQuickStartProfile={handleQuickStartFromIntro}
        onEnterGame={() => setScreen(activeProfile ? 'menu' : 'onboarding')}
        onChooseProfile={() => setScreen('onboarding')}
      />
    );
  }

  if (screen === 'onboarding' || !activeProfile) {
    return (
      <OnboardingWizard
        catalog={catalog}
        profiles={profiles}
        photos={photos}
        cloudAccount={cloudAccountProps}
        onSelectExistingProfile={handleSelectExistingProfile}
        onCreateProfile={handleCreateProfile}
        onResetProfile={handleResetProfile}
        onCancelToMenu={activeProfile ? () => setScreen('menu') : undefined}
      />
    );
  }

  if (screen === 'starter_draft') {
    return (
      <StarterDraftScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        onCompleteDraft={handleCompleteStarterDraft}
        onSkipToMenu={() => {
          markPendingStarterDraft(activeProfile.id, false);
          setScreen('menu');
        }}
      />
    );
  }

  if (screen === 'match' && activeMatch) {
    const needsStarterDraftAfterTutorial =
      Boolean(activeMatch.isTutorial) &&
      pendingStarterDraftIds.includes(activeProfile.id);
    const trackedKioscoProgress = getTrackedKioscoCardProgress(
      activeProfile,
      catalog.kioscoCards ?? [],
      catalog,
    );
    const claimableMilestonesCount = countReadyMilestones(activeProfile);

    return (
      <MatchScreen
        key={
          activeOnlineSession
            ? `online-${activeOnlineSession.roomCode}`
            : activeMatch.id
        }
        catalog={catalog}
        initialMatch={activeMatch}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        nextEditionNumber={activeProfile.stats.matchesPlayed + 1}
        unlockedCardIds={activeProfile.unlockedCardIds}
        unlockedCoachIds={activeProfile.unlockedCoachIds ?? []}
        needsStarterDraftAfterTutorial={needsStarterDraftAfterTutorial}
        coinBreakdown={activeMatch.lastCoinReward ?? null}
        trackedKioscoProgress={trackedKioscoProgress}
        claimableMilestonesCount={claimableMilestonesCount}
        onlineSession={activeOnlineSession}
        onOpenKiosco={() => setScreen('kiosco')}
        onClaimMatchReward={handleClaimMatchReward}
        onMatchUpdate={handleMatchUpdate}
        onMatchFinished={handleMatchFinished}
        onExitToMenu={() => {
          if (activeMatch.isOnline) {
            setActiveOnlineSession(null);
            setActiveMatch(null);
            setScreen('online');
          } else if (needsStarterDraftAfterTutorial) {
            setScreen('starter_draft');
          } else {
            setScreen(activeMatch.mode === 'historia' ? 'story' : 'menu');
          }
        }}
        onRestartMatch={() => {
          if (activeMatch.mode === 'draft') {
            if (lastDraftParams) {
              startDraftMatch(lastDraftParams);
            } else {
              const p1Ids = [
                ...activeMatch.player.deck,
                ...activeMatch.player.hand,
                ...activeMatch.player.pitch,
              ].map((c) => c.templateId);
              const p2Ids = [
                ...activeMatch.ai.deck,
                ...activeMatch.ai.hand,
                ...activeMatch.ai.pitch,
              ].map((c) => c.templateId);
              if (p1Ids.length >= 30 && p2Ids.length >= 30) {
                startDraftMatch({
                  player1Name: activeMatch.player.name,
                  player2Name: activeMatch.ai.name,
                  player1ClubId: activeMatch.player.clubId,
                  player2ClubId: activeMatch.ai.clubId,
                  stadiumClubId: activeMatch.stadiumClubId ?? activeMatch.player.clubId,
                  player1CoachId: activeMatch.player.coach.id,
                  player2CoachId: activeMatch.ai.coach.id,
                  player1FullDeckIds: p1Ids.slice(0, 30),
                  player2FullDeckIds: p2Ids.slice(0, 30),
                });
              } else {
                setScreen('draft');
              }
            }
          } else if (activeMatch.isTutorial) {
            startTutorialMatch();
          } else if (activeMatch.mode === 'historia') {
            startStoryMatch(
              activeMatch.ai.seasonId,
              activeMatch.aiDifficulty ??
                activeProfile.storyCampaign?.difficulty ??
                'mediano',
            );
          } else {
            startNewMatch(activeMatch.ai.seasonId, activeMatch.mode);
          }
        }}
        onNewDraft={
          activeMatch.mode === 'draft' ? () => setScreen('draft') : undefined
        }
      />
    );
  }

  if (screen === 'decks') {
    return (
      <DeckBuilderScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        onSaveDecks={handleSaveDecks}
        onOpenCollection={() => {
          setCollectionTab('players');
          setScreen('collection');
        }}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'draft') {
    return (
      <DraftScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        onStartDraftMatch={startDraftMatch}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'online') {
    return (
      <OnlineRoomScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        cloudUid={cloudUser?.uid ?? null}
        emailVerified={Boolean(cloudUser?.emailVerified)}
        cloudAccount={cloudAccountProps}
        initialCode={initialOnlineRoomCode}
        onEnterOnlineMatch={({ code, room, privateState }) => {
          if (!cloudUser?.uid) return;
          const localMatch = buildLocalMatchStateFromOnlineRoom({
            room,
            myPrivateState: privateState,
            catalog,
          });
          setActiveOnlineSession({
            roomCode: code,
            uid: cloudUser.uid,
            initialRoom: room,
            initialPrivateState: privateState,
          });
          setActiveMatch(localMatch);
          setScreen('match');
        }}
        onOpenDecks={() => setScreen('decks')}
        onBack={() => {
          setInitialOnlineRoomCode('');
          setScreen('menu');
        }}
      />
    );
  }

  if (screen === 'tower') {
    return (
      <TowerMode
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        onStartTowerMatch={(rivalSeasonId) => startNewMatch(rivalSeasonId, 'torre')}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'story') {
    return (
      <StoryModeScreen
        catalog={catalog}
        profile={activeProfile}
        soundEnabled={settings.soundEnabled}
        recentUnlockedTrophy={recentUnlockedTrophy}
        lastStoryOutcome={lastStoryOutcome}
        onDismissTrophy={() => setRecentUnlockedTrophy(null)}
        onDismissStoryOutcome={() => setLastStoryOutcome(null)}
        onSelectDifficulty={handleSelectStoryDifficulty}
        onMarkIntroSeen={handleMarkStoryIntroSeen}
        onMarkBriefingSeen={handleMarkStoryBriefingSeen}
        onStartStoryMatch={startStoryMatch}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'kiosco') {
    return (
      <KioscoScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        onClaimMilestone={handleClaimKioscoMilestone}
        onRedeemCard={handleRedeemKioscoCard}
        onToggleTrackCard={handleToggleTrackKioscoCard}
        onOpenDecks={() => setScreen('decks')}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'collection') {
    return (
      <CollectionScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        initialTab={collectionTab}
        onOpenDecks={() => setScreen('decks')}
        onBack={() => setScreen('menu')}
      />
    );
  }

  const editorEnabled = isEditorEnabled();

  if (screen === 'editor' && editorEnabled) {
    return (
      <EditorScreen
        catalog={catalog}
        photos={photos}
        expectedPassword={settings.editorPassword}
        activeClubId={activeProfile.clubId}
        onSaveCatalog={handleSaveCatalog}
        onSavePhoto={handleSavePhoto}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'stats') {
    return (
      <StatsScreen
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'settings') {
    return (
      <SettingsScreen
        settings={settings}
        profile={activeProfile}
        photoCount={Object.keys(photos).length}
        cloudAccount={cloudAccountProps}
        onUpdateSettings={handleUpdateSettings}
        onExportBackup={exportFullBackup}
        onImportBackup={handleImportBackup}
        onOpenEditor={editorEnabled ? () => setScreen('editor') : undefined}
        onResetCurrentProfile={async () => {
          await handleResetProfile(activeProfile.id);
          setScreen('onboarding');
        }}
        onBack={() => setScreen('menu')}
      />
    );
  }

  return (
    <>
      <MainMenu
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
        hasSavedMatch={Boolean(savedMatch && !savedMatch.winner)}
        soundEnabled={settings.soundEnabled}
        menuMusicEnabled={settings.soundEnabled && (settings.menuMusicEnabled ?? true)}
        onToggleMenuMusic={() => {
          void handleUpdateSettings({
            ...settings,
            menuMusicEnabled: !(settings.menuMusicEnabled ?? true),
          });
        }}
        cloudAccount={cloudAccountProps}
        onNavigate={(target, tab) => {
          if (tab) setCollectionTab(tab);
          setScreen(target);
        }}
        onStartTutorial={startTutorialMatch}
        autoStartMenuTour={shouldAutoStartMenuTour(activeProfile)}
        onCompleteMenuTour={handleCompleteMenuTour}
        onOpenIntro={() => setScreen('intro')}
        onResumeMatch={() => {
          if (savedMatch) {
            setActiveMatch(savedMatch);
            setScreen('match');
          }
        }}
      />
      <OfflineIndicator />
    </>
  );
}
