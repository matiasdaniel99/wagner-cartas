import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { BUNDLED_PORTRAITS } from './data/bundledPortraits';
import { createDefaultCatalog } from './data/newellsCatalog';
import { buildMatchChronicle } from './engine/chronicleGenerator';
import { buildQuickStarterSquad, resolveActiveDeck } from './engine/deckBuilder';
import { createInitialMatch } from './engine/matchEngine';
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
import {
  AppScreen,
  CatalogData,
  CustomDeck,
  FullBackupPayload,
  GameSettings,
  MatchChronicle,
  MatchState,
  Profile,
  StoryDifficulty,
} from './types/game';
import { CloudAccountStateProps } from './components/CloudAccountBar';
import { CollectionScreen } from './components/CollectionScreen';
import { CreatorIntroScreen } from './components/CreatorIntroScreen';
import { DeckBuilderScreen } from './components/DeckBuilderScreen';
import { DraftScreen } from './components/DraftScreen';
import { EditorScreen } from './components/EditorScreen';
import { MainMenu } from './components/MainMenu';
import { MatchScreen } from './components/MatchScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ClaimedRewardSelection } from './components/RewardPickerModal';
import { SettingsScreen } from './components/SettingsScreen';
import { StatsScreen } from './components/StatsScreen';
import { StoryModeScreen } from './components/StoryModeScreen';
import { TowerMode } from './components/TowerMode';
import {
  auth,
  mapAuthErrorToSpanish,
  signInWithGoogle,
  signOutGoogle,
} from './firebase/firebaseClient';
import {
  deleteCloudProfile,
  saveCloudProfile,
  syncLocalAndCloudState,
  updateCloudUserSettings,
} from './services/cloudSaveService';
import { isEditorEnabled } from './utils/featureFlags';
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
  const [savedMatch, setSavedMatch] = useState<MatchState | null>(null);
  const [lastDraftParams, setLastDraftParams] = useState<DraftMatchParams | null>(null);
  const [recentUnlockedTrophy, setRecentUnlockedTrophy] =
    useState<StoryTrophySpec | null>(null);
  const [lastStoryOutcome, setLastStoryOutcome] = useState<{
    seasonId: string;
    won: boolean;
  } | null>(null);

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

  profilesRef.current = profiles;
  settingsRef.current = settings;
  screenRef.current = screen;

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
          chosenProfile = createStarterProfile({
            slotNumber: 1,
            name: 'Matías',
            clubId: loaded.catalog.clubs[0]?.id ?? 'nob',
            seasonId: 'nob-1990',
            catalog: loaded.catalog,
          });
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
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('offline') || msg.includes('network') || msg.includes('unavailable')) {
      return 'Sin conexión a internet en este momento. Tus datos locales están a salvo.';
    }
    return 'No se pudo sincronizar con la nube en este momento. Tus datos locales están a salvo.';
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
      const task = (async () => {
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
      })();

      syncPromiseRef.current = task;
      await task;
    },
    [formatCloudSyncError],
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
      void (async () => {
        try {
          if (syncPromiseRef.current) {
            await syncPromiseRef.current.catch(() => {});
          }
          await saveCloudProfile(cloudUser.uid, profile);
          setLastSyncedAt(new Date().toISOString());
          setCloudError(null);
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      })();
    },
    [cloudUser, formatCloudSyncError],
  );

  const syncDeleteProfileToCloud = useCallback(
    (profileId: string) => {
      if (!cloudUser || !cloudUser.emailVerified || isRunningFromLocalFile()) return;
      void (async () => {
        try {
          if (syncPromiseRef.current) {
            await syncPromiseRef.current.catch(() => {});
          }
          await deleteCloudProfile(cloudUser.uid, profileId);
          setLastSyncedAt(new Date().toISOString());
          setCloudError(null);
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      })();
    },
    [cloudUser, formatCloudSyncError],
  );

  const syncSettingsToCloud = useCallback(
    (nextSettings: GameSettings) => {
      if (!cloudUser || !cloudUser.emailVerified || isRunningFromLocalFile()) return;
      void (async () => {
        try {
          if (syncPromiseRef.current) {
            await syncPromiseRef.current.catch(() => {});
          }
          await updateCloudUserSettings(cloudUser.uid, cloudUser, nextSettings);
          setLastSyncedAt(new Date().toISOString());
        } catch (error) {
          setCloudError(formatCloudSyncError(error));
        }
      })();
    },
    [cloudUser, formatCloudSyncError],
  );

  const handleCloudSignIn = useCallback(async () => {
    setCloudError(null);
    setCloudSyncing(true);
    try {
      const user = await signInWithGoogle();
      setCloudUser(user);
      setAuthReady(true);
    } catch (error) {
      setCloudError(mapAuthErrorToSpanish(error));
      setCloudSyncing(false);
    }
  }, []);

  const handleCloudSignOut = useCallback(async () => {
    setCloudError(null);
    try {
      await signOutGoogle();
      syncedUidRef.current = null;
      setCloudUser(null);
      setLastSyncedAt(null);
    } catch (error) {
      setCloudError(mapAuthErrorToSpanish(error));
    }
  }, []);

  const handleCloudSyncNow = useCallback(async () => {
    if (!cloudUser) return;
    await runCloudSync(cloudUser, { autoEnterMenuFromIntro: false, force: true });
  }, [cloudUser, runCloudSync]);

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

  const handleCreateProfile = async (params: {
    slotNumber: 1 | 2 | 3;
    name: string;
    clubId: string;
    seasonId: string;
    favoriteScope?: string;
    avatarDataUrl?: string;
    draftedCardIds?: string[];
    draftedCoachId?: string;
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
    });
  };

  const handleResetProfile = async (profileId: string) => {
    await deleteProfile(profileId);
    syncDeleteProfileToCloud(profileId);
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

  const handleSaveDecks = async (decks: CustomDeck[], activeDeckId: string) => {
    if (!activeProfile) return;
    const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0];
    const activeCoach = catalog.coaches.find((c) => c.id === activeDeck?.coachId);
    const updated: Profile = {
      ...activeProfile,
      decks,
      activeDeckId,
      clubId: activeCoach?.clubId ?? activeProfile.clubId,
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
      if (activeProfileId && !updated.isTutorial) {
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
      const isWin = finished.winner === 'player';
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

      const matchResult: 'victory' | 'draw' | 'defeat' =
        finished.winner === 'player'
          ? 'victory'
          : finished.winner === 'draw'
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

      const updatedProfile: Profile = {
        ...activeProfile,
        updatedAt: new Date().toISOString(),
        towerClearedSeasonIds: nextTower,
        storyCampaign: nextStoryCampaign,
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
          totalDamageDealt:
            activeProfile.stats.totalDamageDealt + finished.damageDealtToRival,
          totalCardsPlayed:
            activeProfile.stats.totalCardsPlayed + finished.cardsPlayedCount,
        },
        matchHistory: [
          {
            id: finished.id,
            dateIso: new Date().toISOString(),
            mode: finished.mode,
            playerSeasonId: finished.player.seasonId,
            rivalSeasonId: finished.ai.seasonId,
            rivalCoachName: finished.ai.coach.name,
            result: matchResult,
            turns: finished.turnNumber,
            remainingGol: finished.player.golPoints,
          },
          ...activeProfile.matchHistory,
        ].slice(0, 30),
        chronicles: nextChronicles,
      };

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

  if (screen === 'match' && activeMatch) {
    return (
      <MatchScreen
        key={activeMatch.id}
        catalog={catalog}
        initialMatch={activeMatch}
        photos={photos}
        soundEnabled={settings.soundEnabled}
        nextEditionNumber={activeProfile.stats.matchesPlayed + 1}
        unlockedCardIds={activeProfile.unlockedCardIds}
        unlockedCoachIds={activeProfile.unlockedCoachIds ?? []}
        onClaimMatchReward={handleClaimMatchReward}
        onMatchUpdate={handleMatchUpdate}
        onMatchFinished={handleMatchFinished}
        onExitToMenu={() =>
          setScreen(activeMatch.mode === 'historia' ? 'story' : 'menu')
        }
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

  if (screen === 'tower') {
    return (
      <TowerMode
        catalog={catalog}
        profile={activeProfile}
        photos={photos}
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
        cloudAccount={cloudAccountProps}
        onNavigate={(target, tab) => {
          if (tab) setCollectionTab(tab);
          setScreen(target);
        }}
        onStartTutorial={startTutorialMatch}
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
