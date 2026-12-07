import { GAME_ASSETS } from './assets';
import { StoryBackdropKey } from './storyCampaignTypes';

export interface StoryBackdropConfig {
  src: string;
  filterClass: string;
}

export const STORY_BACKDROP_MAP: Record<StoryBackdropKey, StoryBackdropConfig> = {
  duo_intro: {
    src: GAME_ASSETS.storyDuoIntroWide,
    filterClass: 'brightness-95',
  },
  duo_emocion: {
    src: GAME_ASSETS.storyDuoEmocionWide,
    filterClass: 'brightness-95 contrast-105',
  },
  kitchen_table: {
    src: GAME_ASSETS.storyKitchenTable,
    filterClass: 'brightness-90 contrast-105',
  },
  stadium_sepia: {
    src: GAME_ASSETS.storyStadiumSepia,
    filterClass: 'sepia-[0.22] contrast-105 brightness-95',
  },
  press_70s_radio: {
    src: GAME_ASSETS.storyPress70sRadio,
    filterClass: 'sepia-[0.1] contrast-105 brightness-95',
  },
  living_80s_worldcup: {
    src: GAME_ASSETS.storyLiving80sWorldcup,
    filterClass: 'contrast-105 brightness-95',
  },
  cafe_90s_vhs: {
    src: GAME_ASSETS.storyCafe90sVhs,
    filterClass: 'contrast-105 brightness-95',
  },
  stadium_2000s_night: {
    src: GAME_ASSETS.storyStadium2000sNight,
    filterClass: 'contrast-110 brightness-95',
  },
  archive_2010s_present: {
    src: GAME_ASSETS.storyArchive2010sPresent,
    filterClass: 'brightness-95 contrast-105',
  },
  locker_room_tunnel: {
    src: GAME_ASSETS.storyLockerRoomTunnel,
    filterClass: 'contrast-110 brightness-90',
  },
  pitch_arena: {
    src: GAME_ASSETS.pitchArenaBg,
    filterClass: 'brightness-90 contrast-105',
  },
  coloso_menu: {
    src: GAME_ASSETS.stadiumMenuBg,
    filterClass: 'brightness-90 contrast-105',
  },
  arroyito_menu: {
    src: GAME_ASSETS.centralStadiumMenuBg,
    filterClass: 'brightness-90 contrast-105',
  },
};
