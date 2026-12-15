import {
  CatalogData,
  KioscoMilestoneDefinition,
  KioscoProgress,
  MatchCoinBreakdown,
  MatchState,
  PlayerCardTemplate,
  Profile,
} from '../types/game';

export const KIOSCO_REWARDS = {
  BASE_WIN: 40,
  BASE_DRAW_OR_LOSS: 15,
  FIRST_WIN_HISTORIA: 120,
  FIRST_WIN_TORRE: 150,
  STORY_CLUB_COMPLETE: 300,
} as const;

export const KIOSCO_MILESTONES: KioscoMilestoneDefinition[] = [
  {
    id: 'm_debut_win',
    title: 'Bautismo en la Red',
    description: 'Ganar tu primer partido oficial (Historia o La Torre) desde el estreno del Kiosco.',
    rewardCoins: 60,
    category: 'partidos',
    target: 1,
  },
  {
    id: 'm_three_matches',
    title: 'Rodaje de Potrero',
    description: 'Completar 3 partidos oficiales en La Torre o Modo Historia.',
    rewardCoins: 75,
    category: 'partidos',
    target: 3,
  },
  {
    id: 'm_five_wins',
    title: 'Racha de Vestuario',
    description: 'Sumar 5 victorias en partidos oficiales desde el estreno del Kiosco.',
    rewardCoins: 140,
    category: 'partidos',
    target: 5,
  },
  {
    id: 'm_torre_3',
    title: 'Subida Inicial',
    description: 'Lograr 3 primeras victorias en temporadas distintas de La Torre.',
    rewardCoins: 120,
    category: 'torre',
    target: 3,
  },
  {
    id: 'm_torre_10',
    title: 'Escalada de Diez',
    description: 'Lograr 10 primeras victorias en temporadas de La Torre.',
    rewardCoins: 240,
    category: 'torre',
    target: 10,
  },
  {
    id: 'm_torre_25',
    title: 'Dueño de la Torre',
    description: 'Lograr 25 primeras victorias en temporadas de La Torre.',
    rewardCoins: 420,
    category: 'torre',
    target: 25,
  },
  {
    id: 'm_historia_8',
    title: 'Década Completa',
    description: 'Lograr 8 primeras victorias en temporadas de Modo Historia.',
    rewardCoins: 200,
    category: 'historia',
    target: 8,
  },
  {
    id: 'm_historia_club_1',
    title: 'Escudo Consagrado',
    description: 'Completar las 5 décadas de un mismo club en Modo Historia.',
    rewardCoins: 250,
    category: 'historia',
    target: 1,
  },
  {
    id: 'm_album_60',
    title: 'Álbum en Marcha',
    description: 'Reunir 60 figuritas distintas desbloqueadas en tu álbum.',
    rewardCoins: 100,
    category: 'album',
    target: 60,
  },
  {
    id: 'm_album_150',
    title: 'Coleccionista Histórico',
    description: 'Reunir 150 figuritas distintas desbloqueadas en tu álbum.',
    rewardCoins: 220,
    category: 'album',
    target: 150,
  },
];

function dedupeStrings(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function createInitialKioscoProgress(): KioscoProgress {
  return {
    coins: 0,
    totalCoinsEarned: 0,
    firstWinHistoriaIds: [],
    firstWinTorreIds: [],
    claimedStoryClubIds: [],
    claimedMilestoneIds: [],
    ownedKioscoCardIds: [],
    matchesSinceLaunch: 0,
    winsSinceLaunch: 0,
  };
}

export function normalizeKioscoProgress(raw?: Partial<KioscoProgress> | null): KioscoProgress {
  if (!raw || typeof raw !== 'object') {
    return createInitialKioscoProgress();
  }
  const coins =
    typeof raw.coins === 'number' && Number.isFinite(raw.coins) && raw.coins >= 0
      ? Math.floor(raw.coins)
      : 0;
  const totalCoinsEarned =
    typeof raw.totalCoinsEarned === 'number' &&
    Number.isFinite(raw.totalCoinsEarned) &&
    raw.totalCoinsEarned >= coins
      ? Math.floor(raw.totalCoinsEarned)
      : coins;
  const matchesSinceLaunch =
    typeof raw.matchesSinceLaunch === 'number' &&
    Number.isFinite(raw.matchesSinceLaunch) &&
    raw.matchesSinceLaunch >= 0
      ? Math.floor(raw.matchesSinceLaunch)
      : 0;
  const winsSinceLaunch =
    typeof raw.winsSinceLaunch === 'number' &&
    Number.isFinite(raw.winsSinceLaunch) &&
    raw.winsSinceLaunch >= 0
      ? Math.floor(raw.winsSinceLaunch)
      : 0;

  return {
    coins,
    totalCoinsEarned,
    firstWinHistoriaIds: dedupeStrings(raw.firstWinHistoriaIds),
    firstWinTorreIds: dedupeStrings(raw.firstWinTorreIds),
    claimedStoryClubIds: dedupeStrings(raw.claimedStoryClubIds),
    claimedMilestoneIds: dedupeStrings(raw.claimedMilestoneIds),
    ownedKioscoCardIds: dedupeStrings(raw.ownedKioscoCardIds),
    trackedCardId:
      typeof raw.trackedCardId === 'string' && raw.trackedCardId.trim().length > 0
        ? raw.trackedCardId
        : undefined,
    matchesSinceLaunch,
    winsSinceLaunch,
  };
}

export function getMatchCoinIneligibilityReason(
  match: Pick<MatchState, 'mode' | 'isTutorial' | 'isLocalPvp' | 'isOnline' | 'winner'>,
): string | null {
  if (match.isTutorial) return 'Partido tutorial (no otorga Monedas).';
  if (match.isOnline) return 'Sala Privada Online por Código (amistoso sin Monedas).';
  if (match.isLocalPvp) return 'Duelo local 1 vs 1 en el mismo dispositivo (no otorga Monedas).';
  if (match.mode === 'draft') return 'Draft 1 vs 1 no otorga Monedas.';
  if (match.mode === 'amistoso') return 'Amistoso rápido no otorga Monedas.';
  if (!match.winner) return 'El partido aún no finalizó.';
  return null;
}

export function isCoinEligibleMatch(
  match: Pick<MatchState, 'mode' | 'isTutorial' | 'isLocalPvp' | 'isOnline' | 'winner'>,
): boolean {
  return getMatchCoinIneligibilityReason(match) === null;
}

export interface EvaluatedMilestoneStatus {
  milestone: KioscoMilestoneDefinition;
  current: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  claimable: boolean;
}

export function getMilestoneCurrentValue(
  milestoneId: string,
  profile: Pick<Profile, 'unlockedCardIds' | 'kiosco'>,
): number {
  const kiosco = normalizeKioscoProgress(profile.kiosco);
  switch (milestoneId) {
    case 'm_debut_win':
    case 'm_five_wins':
      return kiosco.winsSinceLaunch;
    case 'm_three_matches':
      return kiosco.matchesSinceLaunch;
    case 'm_torre_3':
    case 'm_torre_10':
    case 'm_torre_25':
      return kiosco.firstWinTorreIds.length;
    case 'm_historia_8':
      return kiosco.firstWinHistoriaIds.length;
    case 'm_historia_club_1':
      return kiosco.claimedStoryClubIds.length;
    case 'm_album_60':
    case 'm_album_150':
      return profile.unlockedCardIds.length;
    default:
      return 0;
  }
}

export function evaluateKioscoMilestones(
  profile: Pick<Profile, 'unlockedCardIds' | 'kiosco'>,
): EvaluatedMilestoneStatus[] {
  const kiosco = normalizeKioscoProgress(profile.kiosco);
  const claimedSet = new Set(kiosco.claimedMilestoneIds);

  return KIOSCO_MILESTONES.map((milestone) => {
    const rawCurrent = getMilestoneCurrentValue(milestone.id, profile);
    const current = Math.min(milestone.target, Math.max(0, rawCurrent));
    const completed = rawCurrent >= milestone.target;
    const claimed = claimedSet.has(milestone.id);
    return {
      milestone,
      current,
      target: milestone.target,
      completed,
      claimed,
      claimable: completed && !claimed,
    };
  });
}

export function countReadyMilestones(
  profile: Pick<Profile, 'unlockedCardIds' | 'kiosco'>,
): number {
  return evaluateKioscoMilestones(profile).filter((m) => m.claimable).length;
}

export function applyMatchKioscoReward(
  profile: Profile,
  match: MatchState,
  catalog: Pick<CatalogData, 'clubs' | 'seasons'>,
): { nextKiosco: KioscoProgress; breakdown: MatchCoinBreakdown } {
  const current = normalizeKioscoProgress(profile.kiosco);
  const ineligibilityReason = getMatchCoinIneligibilityReason(match);

  if (ineligibilityReason) {
    return {
      nextKiosco: current,
      breakdown: {
        eligible: false,
        reasonLabel: ineligibilityReason,
        baseCoins: 0,
        firstWinBonus: 0,
        storyClubBonus: 0,
        totalAwarded: 0,
        newMilestonesReady: countReadyMilestones({
          unlockedCardIds: profile.unlockedCardIds,
          kiosco: current,
        }),
      },
    };
  }

  const isWin = match.winner === 'player';
  const baseCoins = isWin ? KIOSCO_REWARDS.BASE_WIN : KIOSCO_REWARDS.BASE_DRAW_OR_LOSS;
  let firstWinBonus = 0;
  let firstWinLabel: string | undefined;
  let storyClubBonus = 0;
  let storyClubLabel: string | undefined;

  const nextFirstWinHistoriaIds = [...current.firstWinHistoriaIds];
  const nextFirstWinTorreIds = [...current.firstWinTorreIds];
  const nextClaimedStoryClubIds = [...current.claimedStoryClubIds];

  if (isWin && match.mode === 'historia' && match.storySeasonId) {
    if (!nextFirstWinHistoriaIds.includes(match.storySeasonId)) {
      nextFirstWinHistoriaIds.push(match.storySeasonId);
      firstWinBonus = KIOSCO_REWARDS.FIRST_WIN_HISTORIA;
      const season = catalog.seasons.find((s) => s.id === match.storySeasonId);
      const club = season ? catalog.clubs.find((c) => c.id === season.clubId) : undefined;
      firstWinLabel = club
        ? `Primera victoria Historia (${club.shortName} ${season?.label ?? ''})`
        : 'Primera victoria en temporada de Historia';
    }

    const wonSeason = catalog.seasons.find((s) => s.id === match.storySeasonId);
    if (wonSeason && !nextClaimedStoryClubIds.includes(wonSeason.clubId)) {
      const clubSeasons = catalog.seasons.filter((s) => s.clubId === wonSeason.clubId);
      const clearedStorySet = new Set([
        ...(profile.storyCampaign?.clearedSeasonIds ?? []),
        ...nextFirstWinHistoriaIds,
        match.storySeasonId,
      ]);
      if (clubSeasons.length > 0 && clubSeasons.every((s) => clearedStorySet.has(s.id))) {
        nextClaimedStoryClubIds.push(wonSeason.clubId);
        storyClubBonus = KIOSCO_REWARDS.STORY_CLUB_COMPLETE;
        const club = catalog.clubs.find((c) => c.id === wonSeason.clubId);
        storyClubLabel = club
          ? `Club completo en Historia (${club.name})`
          : 'Club completo en Historia';
      }
    }
  } else if (isWin && match.mode === 'torre' && match.towerSeasonId) {
    if (!nextFirstWinTorreIds.includes(match.towerSeasonId)) {
      nextFirstWinTorreIds.push(match.towerSeasonId);
      firstWinBonus = KIOSCO_REWARDS.FIRST_WIN_TORRE;
      const season = catalog.seasons.find((s) => s.id === match.towerSeasonId);
      const club = season ? catalog.clubs.find((c) => c.id === season.clubId) : undefined;
      firstWinLabel = club
        ? `Primera victoria Torre (${club.shortName} ${season?.label ?? ''})`
        : 'Primera victoria en piso de La Torre';
    }
  }

  const totalAwarded = baseCoins + firstWinBonus + storyClubBonus;
  const nextKiosco: KioscoProgress = {
    ...current,
    coins: current.coins + totalAwarded,
    totalCoinsEarned: current.totalCoinsEarned + totalAwarded,
    firstWinHistoriaIds: nextFirstWinHistoriaIds,
    firstWinTorreIds: nextFirstWinTorreIds,
    claimedStoryClubIds: nextClaimedStoryClubIds,
    matchesSinceLaunch: current.matchesSinceLaunch + 1,
    winsSinceLaunch: current.winsSinceLaunch + (isWin ? 1 : 0),
  };

  const modeLabel =
    match.mode === 'torre'
      ? 'Partido oficial de La Torre'
      : 'Partido oficial de Modo Historia';

  return {
    nextKiosco,
    breakdown: {
      eligible: true,
      reasonLabel: isWin
        ? `${modeLabel} · Victoria`
        : match.winner === 'draw'
          ? `${modeLabel} · Empate`
          : `${modeLabel} · Derrota luchada`,
      baseCoins,
      firstWinBonus,
      firstWinLabel,
      storyClubBonus,
      storyClubLabel,
      totalAwarded,
      newMilestonesReady: countReadyMilestones({
        unlockedCardIds: profile.unlockedCardIds,
        kiosco: nextKiosco,
      }),
    },
  };
}

export function claimKioscoMilestone(
  profile: Profile,
  milestoneId: string,
): { ok: boolean; reason?: string; nextKiosco: KioscoProgress; rewardCoins: number } {
  const current = normalizeKioscoProgress(profile.kiosco);
  const evaluation = evaluateKioscoMilestones(profile).find(
    (entry) => entry.milestone.id === milestoneId,
  );

  if (!evaluation) {
    return { ok: false, reason: 'Hito inexistente.', nextKiosco: current, rewardCoins: 0 };
  }
  if (evaluation.claimed) {
    return {
      ok: false,
      reason: 'Este hito ya fue cobrado.',
      nextKiosco: current,
      rewardCoins: 0,
    };
  }
  if (!evaluation.completed) {
    return {
      ok: false,
      reason: `Todavía falta avanzar (${evaluation.current}/${evaluation.target}).`,
      nextKiosco: current,
      rewardCoins: 0,
    };
  }

  const rewardCoins = evaluation.milestone.rewardCoins;
  const nextKiosco: KioscoProgress = {
    ...current,
    coins: current.coins + rewardCoins,
    totalCoinsEarned: current.totalCoinsEarned + rewardCoins,
    claimedMilestoneIds: [...current.claimedMilestoneIds, milestoneId],
  };

  return { ok: true, nextKiosco, rewardCoins };
}

export function checkKioscoCardUnlock(
  card: PlayerCardTemplate,
  profile: Pick<Profile, 'unlockedCardIds' | 'kiosco' | 'towerClearedSeasonIds' | 'storyCampaign' | 'stats'>,
  catalog?: Pick<CatalogData, 'seasons'>,
): { unlocked: boolean; current: number; target: number; label: string } {
  const rule = card.kioscoUnlockRule;
  if (!rule || rule.type === 'free') {
    return { unlocked: true, current: 1, target: 1, label: 'Compra libre' };
  }

  const kiosco = normalizeKioscoProgress(profile.kiosco);
  const target = Math.max(1, rule.targetValue ?? 1);

  switch (rule.type) {
    case 'wins_total': {
      const current = Math.max(profile.stats.wins, kiosco.winsSinceLaunch);
      return {
        unlocked: current >= target,
        current: Math.min(target, current),
        target,
        label: rule.label,
      };
    }
    case 'tower_clears': {
      const current = Math.max(
        profile.towerClearedSeasonIds.length,
        kiosco.firstWinTorreIds.length,
      );
      return {
        unlocked: current >= target,
        current: Math.min(target, current),
        target,
        label: rule.label,
      };
    }
    case 'story_clears': {
      const current = Math.max(
        profile.storyCampaign?.clearedSeasonIds.length ?? 0,
        kiosco.firstWinHistoriaIds.length,
      );
      return {
        unlocked: current >= target,
        current: Math.min(target, current),
        target,
        label: rule.label,
      };
    }
    case 'story_club_complete': {
      const clubId = rule.clubId ?? '';
      const clubSeasons = catalog
        ? catalog.seasons.filter((s) => s.clubId === clubId).map((s) => s.id)
        : [];
      const clearedSet = new Set([
        ...(profile.storyCampaign?.clearedSeasonIds ?? []),
        ...kiosco.firstWinHistoriaIds,
      ]);
      const completedByClaim = Boolean(clubId && kiosco.claimedStoryClubIds.includes(clubId));
      const completedCount = clubSeasons.filter((id) => clearedSet.has(id)).length;
      const done = completedByClaim || (clubSeasons.length > 0 && completedCount >= clubSeasons.length);
      return {
        unlocked: done,
        current: completedByClaim ? Math.max(1, clubSeasons.length) : completedCount,
        target: Math.max(1, clubSeasons.length || 5),
        label: rule.label,
      };
    }
    case 'album_cards': {
      const current = profile.unlockedCardIds.length;
      return {
        unlocked: current >= target,
        current: Math.min(target, current),
        target,
        label: rule.label,
      };
    }
    default:
      return { unlocked: true, current: 1, target: 1, label: rule.label };
  }
}

export function redeemKioscoCard(
  profile: Profile,
  card: PlayerCardTemplate,
  catalog?: Pick<CatalogData, 'seasons'>,
): {
  ok: boolean;
  reason?: string;
  nextKiosco: KioscoProgress;
  nextUnlockedCardIds: string[];
  nextUnlockedCoachIds: string[];
} {
  const current = normalizeKioscoProgress(profile.kiosco);
  const price = Math.max(0, Math.floor(card.kioscoPrice ?? 0));
  const currentCoaches = profile.unlockedCoachIds ?? [];

  if (current.ownedKioscoCardIds.includes(card.id)) {
    return {
      ok: false,
      reason: 'Ya canjeaste la copia única de esta carta.',
      nextKiosco: current,
      nextUnlockedCardIds: profile.unlockedCardIds,
      nextUnlockedCoachIds: currentCoaches,
    };
  }

  const unlockStatus = checkKioscoCardUnlock(card, profile, catalog);
  if (!unlockStatus.unlocked) {
    return {
      ok: false,
      reason: `Hazaña pendiente: ${unlockStatus.label} (${unlockStatus.current}/${unlockStatus.target}).`,
      nextKiosco: current,
      nextUnlockedCardIds: profile.unlockedCardIds,
      nextUnlockedCoachIds: currentCoaches,
    };
  }

  if (current.coins < price) {
    return {
      ok: false,
      reason: `Te faltan ${price - current.coins} Monedas para canjear esta carta.`,
      nextKiosco: current,
      nextUnlockedCardIds: profile.unlockedCardIds,
      nextUnlockedCoachIds: currentCoaches,
    };
  }

  const nextOwned = [...current.ownedKioscoCardIds, card.id];
  const nextTracked = current.trackedCardId === card.id ? undefined : current.trackedCardId;
  const isDt = card.cardKind === 'dt';
  const nextUnlockedCardIds =
    isDt || profile.unlockedCardIds.includes(card.id)
      ? profile.unlockedCardIds
      : [...profile.unlockedCardIds, card.id];
  const nextUnlockedCoachIds =
    !isDt || currentCoaches.includes(card.id)
      ? currentCoaches
      : [...currentCoaches, card.id];

  return {
    ok: true,
    nextKiosco: {
      ...current,
      coins: current.coins - price,
      ownedKioscoCardIds: nextOwned,
      trackedCardId: nextTracked,
    },
    nextUnlockedCardIds,
    nextUnlockedCoachIds,
  };
}

export function toggleTrackKioscoCard(
  kiosco: KioscoProgress | undefined,
  cardId: string,
): KioscoProgress {
  const current = normalizeKioscoProgress(kiosco);
  if (current.ownedKioscoCardIds.includes(cardId)) {
    return {
      ...current,
      trackedCardId: current.trackedCardId === cardId ? undefined : current.trackedCardId,
    };
  }
  return {
    ...current,
    trackedCardId: current.trackedCardId === cardId ? undefined : cardId,
  };
}

export interface TrackedCardProgress {
  card: PlayerCardTemplate;
  coins: number;
  price: number;
  missingCoins: number;
  percent: number;
  readyToRedeem: boolean;
  unlockStatus: { unlocked: boolean; current: number; target: number; label: string };
}

export function getTrackedKioscoCardProgress(
  profile: Profile,
  kioscoCards: PlayerCardTemplate[],
  catalog?: Pick<CatalogData, 'seasons'>,
): TrackedCardProgress | null {
  const current = normalizeKioscoProgress(profile.kiosco);
  if (!current.trackedCardId) return null;
  const card = kioscoCards.find((c) => c.id === current.trackedCardId);
  if (!card || current.ownedKioscoCardIds.includes(card.id)) return null;

  const price = Math.max(0, Math.floor(card.kioscoPrice ?? 0));
  const missingCoins = Math.max(0, price - current.coins);
  const percent = price <= 0 ? 100 : Math.min(100, Math.round((current.coins / price) * 100));
  const unlockStatus = checkKioscoCardUnlock(card, profile, catalog);

  return {
    card,
    coins: current.coins,
    price,
    missingCoins,
    percent,
    readyToRedeem: unlockStatus.unlocked && missingCoins === 0,
    unlockStatus,
  };
}
