export type StadiumArchitectureStyle =
  | 'coloso'
  | 'gigante'
  | 'bombonera'
  | 'monumental'
  | 'libertadores'
  | 'cilindro'
  | 'uno'
  | 'fortin';

export interface StadiumVisualProfile {
  clubId: string;
  stadiumLabel: string;
  supportersLabel: string;
  cheerButtonAria: string;
  cheerButtonTooltip: string;
  reflectorsTooltip: string;
  architectureStyle: StadiumArchitectureStyle;
  // Scene colors
  bgColor: string;
  skyTopHex: string;
  skyMidHex: string;
  skyHorizonHex: string;
  fogHex: string;
  hemiGroundHex: number;
  fillLightHex: number;
  apronHex: string;
  trackBorderHex: string;
  concretePrimaryHex: string;
  concreteSecondaryHex: string;
  bannerPrimaryHex: string;
  bannerSecondaryHex: string;
  bannerAccentHex: string;
  fasciaPattern: 'split' | 'striped' | 'center_band' | 'v_chevron';
  // Spectator jerseys (5 base club shades + index 5 neutral white/accent)
  jerseyPaletteHex: [string, string, string, string, string, string];
  // Flag hex colors (3 alternating)
  flagColorsHex: [number, number, number];
  // Smoke bomb RGB triplets (primary canister vs secondary canister)
  smokePrimaryRgb: [number, number, number];
  smokeSecondaryRgb: [number, number, number];
  // Confetti RGB triplets (4 colors)
  confettiPaletteRgb: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  // HUD overlay Tailwind classes
  goalFlashGradientClass: string;
  alentarBtnClass: string;
  alentarDotClass: string;
}

const STADIUM_PROFILES: Record<string, StadiumVisualProfile> = {
  nob: {
    clubId: 'nob',
    stadiumLabel: 'El Coloso del Parque',
    supportersLabel: 'Hinchada Leprosa',
    cheerButtonAria: 'Alentar y lanzar bombas de humo rojas y negras',
    cheerButtonTooltip: 'Hinchada Leprosa (clic para alentar y tirar bombas de humo rojo y negro)',
    reflectorsTooltip: 'Torres de Iluminación del Coloso (clic para alternar reflectores)',
    architectureStyle: 'coloso',
    bgColor: '#140c0e',
    skyTopHex: '#102446',
    skyMidHex: '#1d4477',
    skyHorizonHex: '#2d5c94',
    fogHex: '#13243f',
    hemiGroundHex: 0x2a1416,
    fillLightHex: 0xffb4a2,
    apronHex: '#14171c',
    trackBorderHex: '#5c1518',
    concretePrimaryHex: '#7f1d1d',
    concreteSecondaryHex: '#1a1b20',
    bannerPrimaryHex: '#c81e1e',
    bannerSecondaryHex: '#111216',
    bannerAccentHex: '#f4f4f5',
    fasciaPattern: 'split',
    jerseyPaletteHex: ['#dc2626', '#b91c1c', '#141418', '#ef4444', '#27272a', '#f4f4f5'],
    flagColorsHex: [0x111115, 0xdc2626, 0xf4f4f5],
    smokePrimaryRgb: [0.95, 0.1, 0.13],
    smokeSecondaryRgb: [0.09, 0.09, 0.11],
    confettiPaletteRgb: [
      [0.92, 0.14, 0.16],
      [0.12, 0.12, 0.15],
      [0.97, 0.97, 0.98],
      [0.98, 0.78, 0.16],
    ],
    goalFlashGradientClass: 'from-red-600/35 via-amber-400/12 to-transparent',
    alentarBtnClass: 'bg-red-950/95 border border-red-400/70 text-amber-200 hover:bg-red-900',
    alentarDotClass: 'bg-red-500 border border-black',
  },
  carc: {
    clubId: 'carc',
    stadiumLabel: 'El Gigante de Arroyito',
    supportersLabel: 'Hinchada Canalla',
    cheerButtonAria: 'Alentar y lanzar bombas de humo azules y amarillas',
    cheerButtonTooltip: 'Hinchada Canalla (clic para alentar y tirar bombas de humo azul y amarillo)',
    reflectorsTooltip: 'Torres de Iluminación del Gigante (clic para alternar reflectores)',
    architectureStyle: 'gigante',
    bgColor: '#102446',
    skyTopHex: '#102446',
    skyMidHex: '#1d4477',
    skyHorizonHex: '#2d5c94',
    fogHex: '#13243f',
    hemiGroundHex: 0x102042,
    fillLightHex: 0x93c5fd,
    apronHex: '#0d1526',
    trackBorderHex: '#1e3a8a',
    concretePrimaryHex: '#1d4ed8',
    concreteSecondaryHex: '#0f214a',
    bannerPrimaryHex: '#2563eb',
    bannerSecondaryHex: '#eab308',
    bannerAccentHex: '#facc15',
    fasciaPattern: 'split',
    jerseyPaletteHex: ['#1d4ed8', '#2563eb', '#facc15', '#1e3a8a', '#eab308', '#f8fafc'],
    flagColorsHex: [0xfacc15, 0x1d4ed8, 0xf8fafc],
    smokePrimaryRgb: [0.16, 0.39, 0.94],
    smokeSecondaryRgb: [0.96, 0.8, 0.1],
    confettiPaletteRgb: [
      [0.14, 0.38, 0.92],
      [0.98, 0.8, 0.08],
      [0.97, 0.97, 0.98],
      [0.12, 0.22, 0.56],
    ],
    goalFlashGradientClass: 'from-blue-600/35 via-yellow-400/15 to-transparent',
    alentarBtnClass: 'bg-blue-950/95 border border-yellow-400/75 text-yellow-200 hover:bg-blue-900',
    alentarDotClass: 'bg-yellow-400 border border-blue-900',
  },
  cabj: {
    clubId: 'cabj',
    stadiumLabel: 'La Bombonera',
    supportersLabel: 'La Mitad Más Uno',
    cheerButtonAria: 'Alentar y lanzar bombas de humo azules y oro',
    cheerButtonTooltip: 'Hinchada Xeneize (clic para alentar y tirar bombas de humo azul y oro)',
    reflectorsTooltip: 'Torres de Iluminación de La Bombonera (clic para alternar reflectores)',
    architectureStyle: 'bombonera',
    bgColor: '#0b1936',
    skyTopHex: '#0b1936',
    skyMidHex: '#172e63',
    skyHorizonHex: '#274787',
    fogHex: '#102045',
    hemiGroundHex: 0x0f1d40,
    fillLightHex: 0xfde047,
    apronHex: '#0e172a',
    trackBorderHex: '#172554',
    concretePrimaryHex: '#1e3a8a',
    concreteSecondaryHex: '#ca8a04',
    bannerPrimaryHex: '#1d4ed8',
    bannerSecondaryHex: '#facc15',
    bannerAccentHex: '#fef08a',
    fasciaPattern: 'center_band',
    jerseyPaletteHex: ['#172554', '#1d4ed8', '#facc15', '#1e40af', '#eab308', '#fef08a'],
    flagColorsHex: [0x1d4ed8, 0xfacc15, 0x172554],
    smokePrimaryRgb: [0.11, 0.27, 0.78],
    smokeSecondaryRgb: [0.98, 0.82, 0.12],
    confettiPaletteRgb: [
      [0.11, 0.27, 0.78],
      [0.98, 0.82, 0.12],
      [0.99, 0.94, 0.45],
      [0.09, 0.15, 0.38],
    ],
    goalFlashGradientClass: 'from-blue-700/40 via-yellow-400/20 to-transparent',
    alentarBtnClass: 'bg-[#172554]/95 border border-yellow-400/85 text-yellow-300 hover:bg-blue-900',
    alentarDotClass: 'bg-yellow-400 border border-blue-950',
  },
  carp: {
    clubId: 'carp',
    stadiumLabel: 'Estadio Mâs Monumental',
    supportersLabel: 'Hinchada Millonaria',
    cheerButtonAria: 'Alentar y lanzar bombas de humo rojas y blancas',
    cheerButtonTooltip: 'Hinchada Millonaria (clic para alentar y tirar bombas de humo rojo y blanco)',
    reflectorsTooltip: 'Reflectores de El Monumental (clic para alternar reflectores)',
    architectureStyle: 'monumental',
    bgColor: '#19181d',
    skyTopHex: '#161b2e',
    skyMidHex: '#253252',
    skyHorizonHex: '#3c435c',
    fogHex: '#1c2030',
    hemiGroundHex: 0x2b1719,
    fillLightHex: 0xfecaca,
    apronHex: '#242329',
    trackBorderHex: '#882b27',
    concretePrimaryHex: '#d4d4d8',
    concreteSecondaryHex: '#3f3f46',
    bannerPrimaryHex: '#dc2626',
    bannerSecondaryHex: '#f8fafc',
    bannerAccentHex: '#18181b',
    fasciaPattern: 'center_band',
    jerseyPaletteHex: ['#f8fafc', '#dc2626', '#e4e4e7', '#b91c1c', '#f4f4f5', '#18181b'],
    flagColorsHex: [0xdc2626, 0xf8fafc, 0x991b1b],
    smokePrimaryRgb: [0.94, 0.14, 0.16],
    smokeSecondaryRgb: [0.96, 0.96, 0.98],
    confettiPaletteRgb: [
      [0.95, 0.16, 0.18],
      [0.98, 0.98, 0.99],
      [0.72, 0.11, 0.14],
      [0.85, 0.85, 0.89],
    ],
    goalFlashGradientClass: 'from-red-600/35 via-white/20 to-transparent',
    alentarBtnClass: 'bg-zinc-950/95 border border-red-500/80 text-white hover:bg-red-950',
    alentarDotClass: 'bg-red-600 border border-white',
  },
  cai: {
    clubId: 'cai',
    stadiumLabel: 'Estadio Libertadores de América',
    supportersLabel: 'Diablos Rojos',
    cheerButtonAria: 'Alentar y lanzar bombas de humo rojas diablo y blancas',
    cheerButtonTooltip: 'Hinchada Roja (clic para alentar y tirar bombas de humo rojo y blanco)',
    reflectorsTooltip: 'Gargantas de Iluminación de Avellaneda (clic para alternar reflectores)',
    architectureStyle: 'libertadores',
    bgColor: '#1f0b0e',
    skyTopHex: '#1b1322',
    skyMidHex: '#2f1c32',
    skyHorizonHex: '#4b2638',
    fogHex: '#23131f',
    hemiGroundHex: 0x3b0f14,
    fillLightHex: 0xfca5a5,
    apronHex: '#1f1618',
    trackBorderHex: '#991b1b',
    concretePrimaryHex: '#b91c1c',
    concreteSecondaryHex: '#e4e4e7',
    bannerPrimaryHex: '#dc2626',
    bannerSecondaryHex: '#f8fafc',
    bannerAccentHex: '#7f1d1d',
    fasciaPattern: 'striped',
    jerseyPaletteHex: ['#dc2626', '#b91c1c', '#ef4444', '#991b1b', '#f8fafc', '#fde68a'],
    flagColorsHex: [0xdc2626, 0xf8fafc, 0x991b1b],
    smokePrimaryRgb: [0.96, 0.11, 0.14],
    smokeSecondaryRgb: [0.94, 0.94, 0.96],
    confettiPaletteRgb: [
      [0.95, 0.12, 0.14],
      [0.98, 0.98, 0.99],
      [0.68, 0.08, 0.12],
      [0.96, 0.78, 0.2],
    ],
    goalFlashGradientClass: 'from-red-700/40 via-rose-400/20 to-transparent',
    alentarBtnClass: 'bg-red-900/95 border border-white/75 text-white hover:bg-red-800',
    alentarDotClass: 'bg-white border border-red-700',
  },
  rac: {
    clubId: 'rac',
    stadiumLabel: 'El Cilindro de Avellaneda',
    supportersLabel: 'La Guardia Imperial',
    cheerButtonAria: 'Alentar y lanzar bombas de humo celestes y blancas',
    cheerButtonTooltip: 'La Guardia Imperial (clic para alentar y tirar bombas de humo celeste y blanco)',
    reflectorsTooltip: 'Anillo Luminoso de El Cilindro (clic para alternar reflectores)',
    architectureStyle: 'cilindro',
    bgColor: '#0e243d',
    skyTopHex: '#0c2747',
    skyMidHex: '#154d7a',
    skyHorizonHex: '#2570a6',
    fogHex: '#103152',
    hemiGroundHex: 0x0d2b45,
    fillLightHex: 0x7dd3fc,
    apronHex: '#12202f',
    trackBorderHex: '#0284c7',
    concretePrimaryHex: '#38bdf8',
    concreteSecondaryHex: '#e2e8f0',
    bannerPrimaryHex: '#0ea5e9',
    bannerSecondaryHex: '#f8fafc',
    bannerAccentHex: '#0369a1',
    fasciaPattern: 'striped',
    jerseyPaletteHex: ['#38bdf8', '#f8fafc', '#0ea5e9', '#bae6fd', '#0284c7', '#0f172a'],
    flagColorsHex: [0x38bdf8, 0xf8fafc, 0x0284c7],
    smokePrimaryRgb: [0.22, 0.74, 0.98],
    smokeSecondaryRgb: [0.97, 0.98, 0.99],
    confettiPaletteRgb: [
      [0.22, 0.74, 0.98],
      [0.98, 0.99, 1.0],
      [0.02, 0.52, 0.78],
      [0.73, 0.9, 0.99],
    ],
    goalFlashGradientClass: 'from-sky-400/40 via-white/20 to-transparent',
    alentarBtnClass: 'bg-sky-950/95 border border-sky-300/80 text-sky-100 hover:bg-sky-900',
    alentarDotClass: 'bg-sky-400 border border-white',
  },
  edlp: {
    clubId: 'edlp',
    stadiumLabel: 'Estadio UNO (Jorge Luis Hirschi)',
    supportersLabel: 'Hinchada Pincha',
    cheerButtonAria: 'Alentar y lanzar bombas de humo albirrojas',
    cheerButtonTooltip: 'Hinchada Pincha (clic para alentar y tirar bombas de humo rojo y blanco)',
    reflectorsTooltip: 'Techado y Reflectores de UNO (clic para alternar reflectores)',
    architectureStyle: 'uno',
    bgColor: '#1a1114',
    skyTopHex: '#161b2e',
    skyMidHex: '#28253b',
    skyHorizonHex: '#3f2e42',
    fogHex: '#1e1929',
    hemiGroundHex: 0x331316,
    fillLightHex: 0xfda4af,
    apronHex: '#1c1d22',
    trackBorderHex: '#991b1b',
    concretePrimaryHex: '#dc2626',
    concreteSecondaryHex: '#f1f5f9',
    bannerPrimaryHex: '#dc2626',
    bannerSecondaryHex: '#ffffff',
    bannerAccentHex: '#27272a',
    fasciaPattern: 'striped',
    jerseyPaletteHex: ['#dc2626', '#f8fafc', '#b91c1c', '#e2e8f0', '#991b1b', '#18181b'],
    flagColorsHex: [0xdc2626, 0xffffff, 0x991b1b],
    smokePrimaryRgb: [0.92, 0.14, 0.16],
    smokeSecondaryRgb: [0.97, 0.97, 0.99],
    confettiPaletteRgb: [
      [0.92, 0.14, 0.16],
      [0.98, 0.98, 0.99],
      [0.65, 0.1, 0.12],
      [0.85, 0.85, 0.9],
    ],
    goalFlashGradientClass: 'from-red-600/35 via-white/20 to-transparent',
    alentarBtnClass: 'bg-red-950/95 border border-white/75 text-red-100 hover:bg-red-900',
    alentarDotClass: 'bg-red-500 border border-white',
  },
  vel: {
    clubId: 'vel',
    stadiumLabel: 'Estadio José Amalfitani (El Fortín)',
    supportersLabel: 'La Pandilla de Liniers',
    cheerButtonAria: 'Alentar y lanzar bombas de humo azules y blancas',
    cheerButtonTooltip: 'Hinchada Fortinera (clic para alentar y tirar bombas de humo azul y blanco)',
    reflectorsTooltip: 'Torres de El Fortín (clic para alternar reflectores)',
    architectureStyle: 'fortin',
    bgColor: '#0e1d3b',
    skyTopHex: '#0f2247',
    skyMidHex: '#193b75',
    skyHorizonHex: '#2a569e',
    fogHex: '#132852',
    hemiGroundHex: 0x10254a,
    fillLightHex: 0x93c5fd,
    apronHex: '#131b2b',
    trackBorderHex: '#1d4ed8',
    concretePrimaryHex: '#f8fafc',
    concreteSecondaryHex: '#1d4ed8',
    bannerPrimaryHex: '#1d4ed8',
    bannerSecondaryHex: '#ffffff',
    bannerAccentHex: '#3b82f6',
    fasciaPattern: 'v_chevron',
    jerseyPaletteHex: ['#f8fafc', '#1d4ed8', '#eff6ff', '#2563eb', '#1e40af', '#0f172a'],
    flagColorsHex: [0x1d4ed8, 0xffffff, 0x3b82f6],
    smokePrimaryRgb: [0.14, 0.36, 0.92],
    smokeSecondaryRgb: [0.98, 0.98, 1.0],
    confettiPaletteRgb: [
      [0.14, 0.36, 0.92],
      [0.98, 0.99, 1.0],
      [0.24, 0.52, 0.96],
      [0.11, 0.22, 0.56],
    ],
    goalFlashGradientClass: 'from-blue-600/35 via-white/20 to-transparent',
    alentarBtnClass: 'bg-blue-950/95 border border-white/75 text-blue-100 hover:bg-blue-900',
    alentarDotClass: 'bg-blue-500 border border-white',
  },
};

export const ALL_STADIUM_CLUB_IDS = Object.keys(STADIUM_PROFILES);

export function getStadiumVisualProfile(clubId?: string): StadiumVisualProfile {
  if (clubId && STADIUM_PROFILES[clubId]) {
    return STADIUM_PROFILES[clubId];
  }
  return STADIUM_PROFILES.nob;
}
