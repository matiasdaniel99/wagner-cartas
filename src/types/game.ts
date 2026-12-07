export type EffectCode = 'E0' | 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7';

export type Rarity = 'comun' | 'rara' | 'epica' | 'legendaria' | 'pendiente';

export type CoachPowerType = 'tactica_clasica';

export interface EffectDefinition {
  code: EffectCode;
  name: string;
  shortLabel: string;
  budgetCost: number;
  description: string;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  nickname: string;
  stadiumName: string;
  foundedYear: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  photoId?: string;
  isDefault?: boolean;
}

export interface Season {
  id: string;
  clubId: string;
  label: string;
  decadeStart: number;
  decadeEnd: number;
  coachId: string;
  order: number;
  tagline: string;
  summary: string;
}

export interface BiographyInfo {
  bio: string;
  trayectoria: string;
  palmares: string;
  potreroFact: string;
}

export interface Coach {
  id: string;
  clubId: string;
  seasonId: string;
  name: string;
  nickname: string;
  powerName: string;
  powerCost: number;
  powerType: CoachPowerType;
  powerDescription: string;
  photoId?: string;
  biography?: BiographyInfo;
}

export interface PlayerCardTemplate {
  id: string;
  clubId: string;
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
  effectDescription: string;
  rarity: Rarity;
  historicalNote: string;
  photoId?: string;
  biography?: BiographyInfo;
}

export interface CatalogData {
  version: number;
  clubs: Club[];
  seasons: Season[];
  coaches: Coach[];
  players: PlayerCardTemplate[];
}

export interface MatchDeckCard {
  deckCardId: string;
  templateId: string;
}

export interface MatchHandCard {
  handCardId: string;
  templateId: string;
}

export interface MatchUnit {
  instanceId: string;
  templateId: string;
  clubId?: string;
  name: string;
  position: string;
  baseAura: number;
  baseAttack: number;
  baseDefense: number;
  tempAttackMod: number;
  tempDefenseMod: number;
  persistentDefenseBuff?: number;
  damageTaken: number;
  effect: EffectCode;
  effectDescription: string;
  rarity: Rarity;
  photoId?: string;
  summonedTurn: number;
  hasAttackedThisTurn: boolean;
}

export interface MatchParticipant {
  name: string;
  clubId: string;
  seasonId: string;
  coach: Coach;
  golPoints: number;
  maxGolPoints: number;
  armor: number;
  aura: number;
  maxAura: number;
  deck: MatchDeckCard[];
  hand: MatchHandCard[];
  pitch: MatchUnit[];
  graveyardCount: number;
  usedCoachArmorThisTurn: boolean;
  usedCoachAttackThisTurn: boolean;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  side: 'player' | 'ai' | 'system';
  message: string;
}

export type MatchPhase =
  | 'playing'
  | 'targeting_ally_atk'
  | 'targeting_ally_def'
  | 'targeting_coach_attack'
  | 'ai_thinking'
  | 'victory'
  | 'defeat'
  | 'draw';

export interface PendingCardTarget {
  handIndex: number;
  templateId: string;
  effect: 'E4' | 'E5';
}

export interface MatchGoalScorerStat {
  templateId: string;
  name: string;
  clubId: string;
  goals: number;
}

export type StoryDifficulty = 'facil' | 'mediano' | 'dificil';

export interface StoryCampaignProgress {
  difficulty: StoryDifficulty;
  startedAt: string;
  clearedSeasonIds: string[];
  introSeenDecades: number[];
  seenBriefingSeasonIds?: string[];
  unlockedTrophyIds: string[];
}

export interface MatchState {
  id: string;
  mode: 'amistoso' | 'torre' | 'draft' | 'historia';
  isLocalPvp?: boolean;
  isTutorial?: boolean;
  aiDifficulty?: StoryDifficulty;
  stadiumClubId?: string;
  towerSeasonId?: string;
  storySeasonId?: string;
  turnNumber: number;
  maxTurns: number;
  activeSide: 'player' | 'ai';
  phase: MatchPhase;
  pendingCardTarget: PendingCardTarget | null;
  player: MatchParticipant;
  ai: MatchParticipant;
  combatLog: CombatLogEntry[];
  winner: 'player' | 'ai' | 'draw' | null;
  endReason: string | null;
  cardsPlayedCount: number;
  aiCardsPlayedCount?: number;
  damageDealtToRival: number;
  damageDealtToPlayer?: number;
  playerGoalsByTemplate?: Record<string, MatchGoalScorerStat>;
  lastGoalScorer?: {
    templateId: string;
    name: string;
    side: 'player' | 'ai';
    goals: number;
  } | null;
}

export interface MatchHistoryEntry {
  id: string;
  dateIso: string;
  mode: 'amistoso' | 'torre' | 'draft' | 'historia';
  playerSeasonId: string;
  rivalSeasonId: string;
  rivalCoachName: string;
  result: 'victory' | 'defeat' | 'draw';
  turns: number;
  remainingGol: number;
}

export interface MatchChronicle {
  id: string;
  dateIso: string;
  editionNumber: number;
  mode: 'amistoso' | 'torre' | 'draft' | 'historia';
  isLocalPvp: boolean;
  winnerSide: 'player' | 'ai' | 'draw';
  winnerName: string;
  winnerClubName: string;
  winnerClubShort: string;
  winnerClubPrimary: string;
  winnerClubSecondary: string;
  playerName: string;
  playerClubName: string;
  playerCoachName: string;
  playerSeasonLabel: string;
  playerRemainingGol: number;
  playerCardsPlayed: number;
  playerDamageDealt: number;
  rivalName: string;
  rivalClubName: string;
  rivalCoachName: string;
  rivalSeasonLabel: string;
  rivalRemainingGol: number;
  rivalCardsPlayed: number;
  rivalDamageDealt: number;
  turns: number;
  headline: string;
  subheadline: string;
  piquantQuote: string;
  heroTitle: string;
  heroTemplateId?: string;
  heroCoachId?: string;
  topScorerSummary: string;
  summaryParagraph: string;
}

export interface ProfileStats {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  totalDamageDealt: number;
  totalCardsPlayed: number;
}

export interface CustomDeck {
  id: string;
  name: string;
  coachId: string;
  cardTemplateIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  slotNumber: 1 | 2 | 3;
  name: string;
  clubId: string;
  seasonId: string;
  avatarPhotoId?: string;
  favoriteScope?: string;
  createdAt: string;
  updatedAt: string;
  unlockedCardIds: string[];
  unlockedCoachIds?: string[];
  decks?: CustomDeck[];
  activeDeckId?: string;
  towerClearedSeasonIds: string[];
  storyCampaign?: StoryCampaignProgress;
  tutorialCompleted?: boolean;
  tutorialTrophyUnlocked?: boolean;
  stats: ProfileStats;
  matchHistory: MatchHistoryEntry[];
  chronicles?: MatchChronicle[];
}

export interface GameSettings {
  editorPassword: string;
  soundEnabled: boolean;
  schemaVersion: number;
  activeProfileId: string | null;
}

export interface FullBackupPayload {
  backupVersion: number;
  exportedAt: string;
  catalog: CatalogData;
  profiles: Profile[];
  settings: GameSettings;
  photos: Record<string, string>;
}

export type AppScreen =
  | 'intro'
  | 'onboarding'
  | 'menu'
  | 'match'
  | 'tower'
  | 'draft'
  | 'story'
  | 'decks'
  | 'collection'
  | 'editor'
  | 'stats'
  | 'settings';
