export type EffectCode = 'E0' | 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7';

export type Rarity = 'comun' | 'rara' | 'epica' | 'legendaria' | 'pendiente';

export type CoachPowerType = 'tactica_clasica';

export type CardKind = 'player' | 'dt' | 'hechizo';

export type SpellEffectKind =
  | 'heal_gol'
  | 'gain_armor'
  | 'buff_ally'
  | 'buff_all_allies'
  | 'damage_enemy_unit'
  | 'damage_all_units'
  | 'damage_all_enemies'
  | 'damage_rival_dt'
  | 'draw_cards'
  | 'destroy_high_attack_units'
  | 'destroy_high_attack_enemy'
  | 'silence_enemy_unit'
  | 'bounce_enemy_unit'
  | 'debuff_enemy_attack'
  | 'summon_juvenil'
  | 'drain_gol'
  | 'grant_aura_coin'
  | 'gain_temp_aura';

export interface SpellEffectSpec {
  kind: SpellEffectKind;
  value: number;
  secondaryValue?: number;
  requiresTarget?: 'ally' | 'enemy';
  summonSelf?: boolean;
  audioPath?: string;
}

export type KioscoUnlockType =
  | 'free'
  | 'wins_total'
  | 'tower_clears'
  | 'story_clears'
  | 'story_club_complete'
  | 'album_cards';

export interface KioscoUnlockRule {
  type: KioscoUnlockType;
  targetValue?: number;
  clubId?: string;
  label: string;
}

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
  towerOnly?: boolean;
}

export interface Season {
  id: string;
  clubId: string;
  label: string;
  shortTabLabel?: string;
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
  displayClubId?: string;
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
  audioId?: string;
  biography?: BiographyInfo;
  cardKind?: CardKind;
  isKioscoCard?: boolean;
  maxCopiesInDeck?: number;
  kioscoPrice?: number;
  kioscoUnlockRule?: KioscoUnlockRule;
  spellEffect?: SpellEffectSpec;
}

export interface CatalogData {
  version: number;
  clubs: Club[];
  seasons: Season[];
  coaches: Coach[];
  players: PlayerCardTemplate[];
  kioscoCards?: PlayerCardTemplate[];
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
  persistentAttackBuff?: number;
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
  actionKind?: 'summon' | 'spell' | 'gol' | 'duel' | 'coach' | 'system';
  templateId?: string;
}

export type MatchPhase =
  | 'playing'
  | 'targeting_ally_atk'
  | 'targeting_ally_def'
  | 'targeting_coach_attack'
  | 'targeting_spell_ally'
  | 'targeting_spell_enemy'
  | 'ai_thinking'
  | 'victory'
  | 'defeat'
  | 'draw';

export interface PendingCardTarget {
  handIndex: number;
  templateId: string;
  effect: 'E4' | 'E5' | 'SPELL_ALLY' | 'SPELL_ENEMY';
}

export interface KioscoProgress {
  coins: number;
  totalCoinsEarned: number;
  firstWinHistoriaIds: string[];
  firstWinTorreIds: string[];
  claimedStoryClubIds: string[];
  claimedMilestoneIds: string[];
  ownedKioscoCardIds: string[];
  trackedCardId?: string;
  matchesSinceLaunch: number;
  winsSinceLaunch: number;
}

export interface MatchCoinBreakdown {
  eligible: boolean;
  reasonLabel: string;
  baseCoins: number;
  firstWinBonus: number;
  firstWinLabel?: string;
  storyClubBonus: number;
  storyClubLabel?: string;
  totalAwarded: number;
  newMilestonesReady: number;
}

export interface KioscoMilestoneDefinition {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  category: 'partidos' | 'historia' | 'torre' | 'album';
  target: number;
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
  isOnline?: boolean;
  onlineRoomCode?: string;
  onlineLocalSide?: 'player' | 'ai';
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
  lastCoinReward?: MatchCoinBreakdown;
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
  kiosco?: KioscoProgress;
  tutorialCompleted?: boolean;
  tutorialTrophyUnlocked?: boolean;
  menuTourCompleted?: boolean;
  stats: ProfileStats;
  matchHistory: MatchHistoryEntry[];
  chronicles?: MatchChronicle[];
}

export interface GameSettings {
  editorPassword: string;
  soundEnabled: boolean;
  ambientEnabled?: boolean;
  ambientVolume?: number;
  menuMusicEnabled?: boolean;
  menuMusicVolume?: number;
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
  | 'starter_draft'
  | 'menu'
  | 'match'
  | 'tower'
  | 'draft'
  | 'online'
  | 'story'
  | 'kiosco'
  | 'decks'
  | 'collection'
  | 'editor'
  | 'stats'
  | 'settings';
