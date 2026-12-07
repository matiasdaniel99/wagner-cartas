import {
  CatalogData,
  Club,
  Coach,
  Season,
  StoryCampaignProgress,
  StoryDifficulty,
} from '../types/game';

export type StoryDecadeStart = 1970 | 1980 | 1990 | 2000 | 2010;

export interface StoryTrophySpec {
  id: string;
  decade: StoryDecadeStart;
  name: string;
  subtitle: string;
  eraBadge: string;
  inscription: string;
  accentHex: string;
  metalHex: string;
}

export interface StoryDecadeMeta {
  decade: StoryDecadeStart;
  chapterNumber: number;
  eraLabel: string;
  title: string;
  subtitle: string;
  seleccionContext: string;
  clubOrder: string[];
  trophy: StoryTrophySpec;
}

export interface StoryMatchNode {
  globalStep: number; // 1..40
  chapterNumber: number; // 1..5
  stepInDecade: number; // 1..8
  decade: StoryDecadeStart;
  clubId: string;
  seasonId: string;
  club: Club;
  season: Season;
  coach: Coach;
}

export type StoryNodeStatus = 'cleared' | 'available' | 'locked';

export interface StoryNodeWithState extends StoryMatchNode {
  status: StoryNodeStatus;
}

export interface StoryDecadeProgress {
  meta: StoryDecadeMeta;
  nodes: StoryNodeWithState[];
  clearedCount: number;
  totalCount: number;
  unlocked: boolean;
  completed: boolean;
  trophyUnlocked: boolean;
  introSeen: boolean;
}

export const STORY_DIFFICULTY_META: Record<
  StoryDifficulty,
  {
    label: string;
    subtitle: string;
    badgeLabel: string;
    aiSummary: string;
  }
> = {
  facil: {
    label: 'Fácil',
    subtitle: 'Charla de café y partido accesible',
    badgeLabel: 'Bronce · Fácil',
    aiSummary: 'Los rivales juegan más sueltos y te dejan armar tu mazo paso a paso.',
  },
  mediano: {
    label: 'Mediano',
    subtitle: 'Duelo clásico de primera división',
    badgeLabel: 'Plata · Mediano',
    aiSummary: 'La IA equilibra defensa, cambios favorables y ataques del DT.',
  },
  dificil: {
    label: 'Difícil',
    subtitle: 'Copa Libertadores a cara de perro',
    badgeLabel: 'Oro · Difícil',
    aiSummary: 'La IA calcula letal directo, optimiza buffs y castiga cada descuido.',
  },
};

export const STORY_DECADES: StoryDecadeMeta[] = [
  {
    decade: 1970,
    chapterNumber: 1,
    eraLabel: '1970–1979',
    title: 'La Redacción, la Radio Spika y los Tablones',
    subtitle: 'Del laboratorio pincha a la primera estrella de la Selección en el 78',
    seleccionContext: 'Argentina 1978 · Menotti, Kempes y el primer grito mundial en casa.',
    clubOrder: ['edlp', 'vel', 'rac', 'nob', 'carp', 'cabj', 'carc', 'cai'],
    trophy: {
      id: 'trophy-1970',
      decade: 1970,
      name: 'Copa Tablón y Radio',
      subtitle: 'Homenaje a los Años 70',
      eraBadge: '1970–1979',
      inscription: 'Para quien sobrevivió a los Nacionales, al barro y al Rey de Copas.',
      accentHex: '#d97706',
      metalHex: '#f59e0b',
    },
  },
  {
    decade: 1980,
    chapterNumber: 2,
    eraLabel: '1980–1989',
    title: 'Del Metropolitano del Diego al Cielo del 86',
    subtitle: 'Potrero, tele a color, Bilardo vs Menotti y batacazos inolvidables',
    seleccionContext: 'México 1986 · Diego eterno, el Burru y la tarde más feliz del fútbol argentino.',
    clubOrder: ['vel', 'edlp', 'rac', 'cabj', 'carp', 'carc', 'cai', 'nob'],
    trophy: {
      id: 'trophy-1980',
      decade: 1980,
      name: 'Trofeo México y Potrero',
      subtitle: 'Homenaje a los Años 80',
      eraBadge: '1980–1989',
      inscription: 'Por conquistar una década irrepetible a puro corazón y gambeta.',
      accentHex: '#0284c7',
      metalHex: '#38bdf8',
    },
  },
  {
    decade: 1990,
    chapterNumber: 3,
    eraLabel: '1990–1999',
    title: 'Cintas VHS, El Café de la Redacción y el Fútbol Total',
    subtitle: 'De la revolución de Bielsa al Vélez y Boca que coparon el mundo',
    seleccionContext: 'Italia 90 al Bicampeonato de América 91–93 · Mística, penales y batallas.',
    clubOrder: ['rac', 'edlp', 'cai', 'carc', 'nob', 'carp', 'cabj', 'vel'],
    trophy: {
      id: 'trophy-1990',
      decade: 1990,
      name: 'Copa Cinta de Oro',
      subtitle: 'Homenaje a los Años 90',
      eraBadge: '1990–1999',
      inscription: 'Archivo completo de una década eléctrica de VHS y tribuna hirviendo.',
      accentHex: '#10b981',
      metalHex: '#34d399',
    },
  },
  {
    decade: 2000,
    chapterNumber: 4,
    eraLabel: '2000–2009',
    title: 'Noches de Copa, Lluvia de Papelitos y Mística Popular',
    subtitle: 'Mostaza, el Tolo, Sabella en Belo Horizonte y la era dorada copera',
    seleccionContext: 'Oro Olímpico 2004 y 2008 · El nacimiento de la nueva camada celeste y blanca.',
    clubOrder: ['carc', 'nob', 'rac', 'cai', 'vel', 'carp', 'edlp', 'cabj'],
    trophy: {
      id: 'trophy-2000',
      decade: 2000,
      name: 'Copa Noche de Libertadores',
      subtitle: 'Homenaje a los 2000',
      eraBadge: '2000–2009',
      inscription: 'Forjada entre bombos, papelitos nocturnos y vueltas olímpicas históricas.',
      accentHex: '#eab308',
      metalHex: '#fde047',
    },
  },
  {
    decade: 2010,
    chapterNumber: 5,
    eraLabel: '2010–2019',
    title: 'El Legado Completo y la Mesa del Periodista',
    subtitle: 'Tata, Coudet, Holan, Milito y Gallardo frente al archivo vivo de Horacio',
    seleccionContext: 'De Brasil 2014 al legado eterno de la Selección · La pasión que une generaciones.',
    clubOrder: ['cai', 'nob', 'edlp', 'vel', 'carc', 'cabj', 'rac', 'carp'],
    trophy: {
      id: 'trophy-2010',
      decade: 2010,
      name: 'Pluma de Oro del Periodista',
      subtitle: 'Homenaje Final · 40 Temporadas',
      eraBadge: '1970–2019',
      inscription: 'Completaste medio siglo de fútbol argentino junto al Abuelo Horacio.',
      accentHex: '#f59e0b',
      metalHex: '#fef08a',
    },
  },
];

export function createStoryCampaign(difficulty: StoryDifficulty): StoryCampaignProgress {
  return {
    difficulty,
    startedAt: new Date().toISOString(),
    clearedSeasonIds: [],
    introSeenDecades: [],
    seenBriefingSeasonIds: [],
    unlockedTrophyIds: [],
  };
}

export function getOrderedStoryNodes(catalog: CatalogData): StoryMatchNode[] {
  const nodes: StoryMatchNode[] = [];
  let globalStep = 1;

  for (const decadeMeta of STORY_DECADES) {
    decadeMeta.clubOrder.forEach((clubId, idx) => {
      const seasonId = `${clubId}-${decadeMeta.decade}`;
      const club = catalog.clubs.find((c) => c.id === clubId);
      const season = catalog.seasons.find((s) => s.id === seasonId);
      const coach = season
        ? catalog.coaches.find((co) => co.id === season.coachId)
        : undefined;

      if (club && season && coach) {
        nodes.push({
          globalStep,
          chapterNumber: decadeMeta.chapterNumber,
          stepInDecade: idx + 1,
          decade: decadeMeta.decade,
          clubId,
          seasonId,
          club,
          season,
          coach,
        });
        globalStep += 1;
      }
    });
  }

  return nodes;
}

export function getStoryProgressBreakdown(
  campaign: StoryCampaignProgress | undefined,
  catalog: CatalogData,
): {
  decades: StoryDecadeProgress[];
  allNodes: StoryNodeWithState[];
  nextPlayableNode: StoryNodeWithState | null;
  totalCleared: number;
  totalNodes: number;
  completedAll40: boolean;
} {
  const ordered = getOrderedStoryNodes(catalog);
  const clearedSet = new Set(campaign?.clearedSeasonIds ?? []);
  const introSet = new Set(campaign?.introSeenDecades ?? []);
  const trophySet = new Set(campaign?.unlockedTrophyIds ?? []);

  let foundFirstUncleared = false;
  const allNodes: StoryNodeWithState[] = ordered.map((node) => {
    if (clearedSet.has(node.seasonId)) {
      return { ...node, status: 'cleared' };
    }
    if (!foundFirstUncleared) {
      foundFirstUncleared = true;
      return { ...node, status: 'available' };
    }
    return { ...node, status: 'locked' };
  });

  const decades: StoryDecadeProgress[] = STORY_DECADES.map((meta, decadeIdx) => {
    const decadeNodes = allNodes.filter((n) => n.decade === meta.decade);
    const clearedCount = decadeNodes.filter((n) => n.status === 'cleared').length;
    const completed = decadeNodes.length > 0 && clearedCount === decadeNodes.length;
    const prevDecadeDone =
      decadeIdx === 0 ||
      allNodes
        .filter((n) => n.decade === STORY_DECADES[decadeIdx - 1].decade)
        .every((n) => n.status === 'cleared');

    return {
      meta,
      nodes: decadeNodes,
      clearedCount,
      totalCount: decadeNodes.length,
      unlocked: prevDecadeDone,
      completed,
      trophyUnlocked: completed || trophySet.has(meta.trophy.id),
      introSeen: introSet.has(meta.decade),
    };
  });

  const nextPlayableNode = allNodes.find((n) => n.status === 'available') ?? null;
  const totalCleared = allNodes.filter((n) => n.status === 'cleared').length;

  return {
    decades,
    allNodes,
    nextPlayableNode,
    totalCleared,
    totalNodes: allNodes.length,
    completedAll40: allNodes.length > 0 && totalCleared === allNodes.length,
  };
}

export function markStorySeasonCleared(
  campaign: StoryCampaignProgress,
  seasonId: string,
  catalog: CatalogData,
): {
  updated: StoryCampaignProgress;
  newlyUnlockedTrophy: StoryTrophySpec | null;
} {
  const nextCleared = Array.from(new Set([...campaign.clearedSeasonIds, seasonId]));
  const ordered = getOrderedStoryNodes(catalog);
  const nextTrophies = new Set(campaign.unlockedTrophyIds);
  let newlyUnlockedTrophy: StoryTrophySpec | null = null;

  for (const meta of STORY_DECADES) {
    const decadeNodes = ordered.filter((n) => n.decade === meta.decade);
    const allCleared =
      decadeNodes.length > 0 &&
      decadeNodes.every((n) => nextCleared.includes(n.seasonId));

    if (allCleared && !nextTrophies.has(meta.trophy.id)) {
      nextTrophies.add(meta.trophy.id);
      if (decadeNodes.some((n) => n.seasonId === seasonId)) {
        newlyUnlockedTrophy = meta.trophy;
      }
    }
  }

  return {
    updated: {
      ...campaign,
      clearedSeasonIds: nextCleared,
      unlockedTrophyIds: Array.from(nextTrophies),
    },
    newlyUnlockedTrophy,
  };
}

export function markDecadeIntroSeen(
  campaign: StoryCampaignProgress,
  decade: StoryDecadeStart,
): StoryCampaignProgress {
  if (campaign.introSeenDecades.includes(decade)) return campaign;
  return {
    ...campaign,
    introSeenDecades: [...campaign.introSeenDecades, decade],
  };
}

export function markStoryBriefingSeen(
  campaign: StoryCampaignProgress,
  seasonId: string,
): StoryCampaignProgress {
  const existing = campaign.seenBriefingSeasonIds ?? [];
  if (existing.includes(seasonId)) return campaign;
  return {
    ...campaign,
    seenBriefingSeasonIds: [...existing, seasonId],
  };
}
