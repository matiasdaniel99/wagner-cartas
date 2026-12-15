import cardBackNob from '../assets/images/card_back_nob_1795381213418.webp';
import cardBackCarc from '../assets/images/card_back_carc_flat_1795718429091.webp';
import pitchArenaBg from '../assets/images/coloso_pitch_arena_1795381212370.webp';
import stadiumMenuBg from '../assets/images/coloso_stadium_menu_1795381213654.webp';
import centralStadiumMenuBg from '../assets/images/central_stadium_menu_1795718399610.webp';
import defaultCoachPortrait from '../assets/images/vintage_coach_silhouette_1795381212905.webp';
import defaultPlayerPortrait from '../assets/images/vintage_player_silhouette_1795381212646.webp';
import centralCoachPortrait from '../assets/images/central_coach_portrait_1795718399655.webp';
import centralPlayerPortrait from '../assets/images/central_player_portrait_1795718399586.webp';
import storyKitchenTable from '../assets/images/story_kitchen_table_1795900493182.webp';
import storyStadiumSepia from '../assets/images/story_stadium_sepia_1795900492819.webp';
import storyAbueloCalido from '../assets/images/story_abuelo_calido_1795900494295.webp';
import storyAbueloApasionado from '../assets/images/story_abuelo_apasionado_1795900494631.webp';
import storyNietoCurioso from '../assets/images/story_nieto_curioso_1795900495053.webp';
import storyNietoAsombrado from '../assets/images/story_nieto_asombrado_1795900495431.webp';
import storyDuoIntroWide from '../assets/images/story_duo_intro_wide_1795902010709.webp';
import storyDuoEmocionWide from '../assets/images/story_duo_emocion_wide_1795902011368.webp';
import storyPress70sRadio from '../assets/images/story_press_70s_radio_1795918022874.webp';
import storyLiving80sWorldcup from '../assets/images/story_living_80s_worldcup_1795918024553.webp';
import storyCafe90sVhs from '../assets/images/story_cafe_90s_vhs_1795918025152.webp';
import storyStadium2000sNight from '../assets/images/story_stadium_2000s_night_1795918026475.webp';
import storyArchive2010sPresent from '../assets/images/story_archive_2010s_present_1795918027282.webp';
import storyLockerRoomTunnel from '../assets/images/story_locker_room_tunnel_1795918026852.webp';
import creatorWelcomeGenerations from '../assets/images/creator_welcome_generations_1795970221134.webp';
import menuOakTable from '../assets/images/menu_oak_table_1796797352545.jpg';
import deckBinderDesk from '../assets/images/deck_binder_desk_1796797352959.jpg';

export const GAME_ASSETS = {
  stadiumMenuBg,
  centralStadiumMenuBg,
  pitchArenaBg,
  cardBackNob,
  cardBackCarc,
  defaultPlayerPortrait,
  defaultCoachPortrait,
  centralPlayerPortrait,
  centralCoachPortrait,
  storyKitchenTable,
  storyStadiumSepia,
  storyAbueloCalido,
  storyAbueloApasionado,
  storyNietoCurioso,
  storyNietoAsombrado,
  storyDuoIntroWide,
  storyDuoEmocionWide,
  storyPress70sRadio,
  storyLiving80sWorldcup,
  storyCafe90sVhs,
  storyStadium2000sNight,
  storyArchive2010sPresent,
  storyLockerRoomTunnel,
  creatorWelcomeGenerations,
  menuOakTable,
  deckBinderDesk,
} as const;

export const GAME_ASSET_FILENAMES: Record<keyof typeof GAME_ASSETS, string> = {
  stadiumMenuBg: 'coloso_stadium_menu_1795381213654.webp',
  centralStadiumMenuBg: 'central_stadium_menu_1795718399610.webp',
  pitchArenaBg: 'coloso_pitch_arena_1795381212370.webp',
  cardBackNob: 'card_back_nob_1795381213418.webp',
  cardBackCarc: 'card_back_carc_flat_1795718429091.webp',
  defaultPlayerPortrait: 'vintage_player_silhouette_1795381212646.webp',
  defaultCoachPortrait: 'vintage_coach_silhouette_1795381212905.webp',
  centralPlayerPortrait: 'central_player_portrait_1795718399586.webp',
  centralCoachPortrait: 'central_coach_portrait_1795718399655.webp',
  storyKitchenTable: 'story_kitchen_table_1795900493182.webp',
  storyStadiumSepia: 'story_stadium_sepia_1795900492819.webp',
  storyAbueloCalido: 'story_abuelo_calido_1795900494295.webp',
  storyAbueloApasionado: 'story_abuelo_apasionado_1795900494631.webp',
  storyNietoCurioso: 'story_nieto_curioso_1795900495053.webp',
  storyNietoAsombrado: 'story_nieto_asombrado_1795900495431.webp',
  storyDuoIntroWide: 'story_duo_intro_wide_1795902010709.webp',
  storyDuoEmocionWide: 'story_duo_emocion_wide_1795902011368.webp',
  storyPress70sRadio: 'story_press_70s_radio_1795918022874.webp',
  storyLiving80sWorldcup: 'story_living_80s_worldcup_1795918024553.webp',
  storyCafe90sVhs: 'story_cafe_90s_vhs_1795918025152.webp',
  storyStadium2000sNight: 'story_stadium_2000s_night_1795918026475.webp',
  storyArchive2010sPresent: 'story_archive_2010s_present_1795918027282.webp',
  storyLockerRoomTunnel: 'story_locker_room_tunnel_1795918026852.webp',
  creatorWelcomeGenerations: 'creator_welcome_generations_1795970221134.webp',
  menuOakTable: 'menu_oak_table_1796797352545.jpg',
  deckBinderDesk: 'deck_binder_desk_1796797352959.jpg',
};

export interface ClubVisualAssets {
  stadiumMenuBg: string;
  cardBack: string;
  defaultPlayerPortrait: string;
  defaultCoachPortrait: string;
}

export function getClubAssets(clubId?: string): ClubVisualAssets {
  if (clubId === 'carc') {
    return {
      stadiumMenuBg: centralStadiumMenuBg,
      cardBack: cardBackCarc,
      defaultPlayerPortrait: centralPlayerPortrait,
      defaultCoachPortrait: centralCoachPortrait,
    };
  }
  if (clubId === 'cabj' || clubId === 'rac' || clubId === 'vel') {
    return {
      stadiumMenuBg: centralStadiumMenuBg,
      cardBack: cardBackCarc,
      defaultPlayerPortrait,
      defaultCoachPortrait,
    };
  }
  return {
    stadiumMenuBg,
    cardBack: cardBackNob,
    defaultPlayerPortrait,
    defaultCoachPortrait,
  };
}
