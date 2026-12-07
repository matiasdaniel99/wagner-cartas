import { StoryDecadeStart } from '../engine/storyEngine';

export type StoryBackdropKey =
  | 'duo_intro'
  | 'duo_emocion'
  | 'kitchen_table'
  | 'stadium_sepia'
  | 'press_70s_radio'
  | 'living_80s_worldcup'
  | 'cafe_90s_vhs'
  | 'stadium_2000s_night'
  | 'archive_2010s_present'
  | 'locker_room_tunnel'
  | 'pitch_arena'
  | 'coloso_menu'
  | 'arroyito_menu';

export type StorySpeaker = 'abuelo' | 'nieto';
export type StoryMood = 'calido' | 'picaro' | 'emocion' | 'epico';

export interface StorySceneBeat {
  id: string;
  sceneTitle: string;
  eraLabel: string;
  backdrop: StoryBackdropKey;
  backdropCaption: string;
  speaker: StorySpeaker;
  speakerName: string;
  speakerRole: string;
  mood?: StoryMood;
  dialogue: string;
  stageProp?: 'none' | 'figuritas_fan' | 'newspaper_clipping';
}

export interface StoryNewspaperTab {
  id: string;
  tabLabel: string;
  clubTag: string;
  headline: string;
  subheadline: string;
  dateLine: string;
  body: string;
  keyFigures: string[];
  accentColor: string;
}

export interface StoryFiguritaShowcaseItem {
  id: string;
  playerName: string;
  clubName: string;
  year: string;
  role: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface StoryDecadeChapter {
  decade: StoryDecadeStart;
  chapterNumber: number;
  title: string;
  decadeLabel: string;
  introQuote: string;
  seleccionSpotlight: string;
  closingTitle: string;
  closingSpeech: string;
  closingBackdrop: StoryBackdropKey;
  beats: StorySceneBeat[];
  figuritas: StoryFiguritaShowcaseItem[];
  newspaperTabs: StoryNewspaperTab[];
}

export interface StoryClubBriefingBeat {
  speaker: StorySpeaker;
  speakerName: string;
  speakerRole: string;
  mood?: StoryMood;
  backdrop: StoryBackdropKey;
  dialogue: string;
}

export interface StoryClubBriefing {
  seasonId: string;
  decade: StoryDecadeStart;
  clubId: string;
  headline: string;
  eraBadge: string;
  historicalFact: string;
  picardiaNote: string;
  featuredIcons: string[];
  beats: StoryClubBriefingBeat[];
}
