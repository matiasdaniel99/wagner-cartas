import { Club } from '../types/game';

export interface ClubTheme {
  isCentral: boolean;
  clubId: string;
  gameTitle: string;
  stadiumTitle: string;
  nickname: string;
  nicknamePlural: string;
  factionLabel: string;
  meshDotColor: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  heroGlowBg: string;
  heroTitleGradient: string;
  pesRibbonGradient: string;
  pesRibbonBorder: string;
  pesPlateTop: string;
  pesPlateRight: string;
  pesPentagonAccent: string;
  primaryBtn: string;
  primaryBtnOutline: string;
  softBadge: string;
  activeTab: string;
  accentText: string;
  accentBorder: string;
  ringAccent: string;
  cardHeaderTint: string;
}

export function getClubTheme(clubId?: string, _club?: Club): ClubTheme {
  const resolvedId = clubId || 'nob';
  if (resolvedId === 'carc') {
    return {
      isCentral: true,
      clubId: 'carc',
      gameTitle: 'El Gigante',
      stadiumTitle: 'Estadio Gigante de Arroyito',
      nickname: 'Canalla',
      nicknamePlural: 'Canallas',
      factionLabel: 'Auriazul',
      meshDotColor: 'rgba(37, 99, 235, 0.25)',
      primaryHex: '#1d4ed8',
      secondaryHex: '#facc15',
      accentHex: '#facc15',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(29, 78, 216, 0.26) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(250, 204, 21, 0.14) 0%, transparent 45%)',
      heroTitleGradient: 'from-amber-200 via-yellow-300 to-blue-400',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#1e3a8a] via-[#1d4ed8]/95 to-[#0f172a]/95 border-y border-yellow-400/55',
      pesRibbonBorder: 'border-yellow-400/55',
      pesPlateTop: 'bg-gradient-to-br from-blue-500/80 via-blue-700/75 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-yellow-400/70 via-blue-800/80 to-slate-950',
      pesPentagonAccent: 'from-blue-600/30 via-yellow-400/15 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-blue-700 via-blue-600 to-amber-500 hover:from-blue-600 hover:to-amber-400 text-white shadow-lg shadow-blue-950/60 border border-yellow-400/40',
      primaryBtnOutline:
        'bg-blue-950/75 hover:bg-blue-900/80 text-yellow-200 border border-blue-400/50',
      softBadge: 'bg-blue-950/70 text-yellow-300 border-yellow-400/40',
      activeTab: 'bg-blue-700 text-white shadow border border-yellow-400/45',
      accentText: 'text-yellow-300',
      accentBorder: 'border-blue-500/60',
      ringAccent: 'ring-yellow-400/60 border-yellow-400',
      cardHeaderTint: 'from-blue-950/90 via-slate-900/95 to-slate-950',
    };
  }

  if (resolvedId === 'cabj') {
    return {
      isCentral: false,
      clubId: 'cabj',
      gameTitle: 'La Bombonera',
      stadiumTitle: 'Estadio Alberto J. Armando (La Bombonera)',
      nickname: 'Xeneize',
      nicknamePlural: 'Xeneizes',
      factionLabel: 'Azul & Oro',
      meshDotColor: 'rgba(250, 204, 21, 0.24)',
      primaryHex: '#1d4ed8',
      secondaryHex: '#facc15',
      accentHex: '#facc15',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(29, 78, 216, 0.28) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(250, 204, 21, 0.16) 0%, transparent 45%)',
      heroTitleGradient: 'from-yellow-200 via-amber-300 to-blue-400',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#172554] via-[#1d4ed8]/95 to-[#0f172a]/95 border-y border-yellow-400/60',
      pesRibbonBorder: 'border-yellow-400/60',
      pesPlateTop: 'bg-gradient-to-br from-blue-600/80 via-blue-800/80 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-yellow-400/75 via-blue-900/80 to-slate-950',
      pesPentagonAccent: 'from-blue-700/30 via-yellow-400/18 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-blue-800 via-blue-700 to-amber-500 hover:from-blue-700 hover:to-amber-400 text-white shadow-lg shadow-blue-950/60 border border-yellow-400/45',
      primaryBtnOutline:
        'bg-blue-950/75 hover:bg-blue-900/80 text-yellow-200 border border-yellow-400/45',
      softBadge: 'bg-blue-950/75 text-yellow-300 border-yellow-400/45',
      activeTab: 'bg-blue-800 text-yellow-200 shadow border border-yellow-400/50',
      accentText: 'text-yellow-300',
      accentBorder: 'border-yellow-400/60',
      ringAccent: 'ring-yellow-400/60 border-yellow-400',
      cardHeaderTint: 'from-blue-950/90 via-slate-900/95 to-slate-950',
    };
  }

  if (resolvedId === 'carp') {
    return {
      isCentral: false,
      clubId: 'carp',
      gameTitle: 'El Monumental',
      stadiumTitle: 'Estadio Mâs Monumental',
      nickname: 'Millonario',
      nicknamePlural: 'Millonarios',
      factionLabel: 'Banda Roja',
      meshDotColor: 'rgba(220, 38, 38, 0.22)',
      primaryHex: '#dc2626',
      secondaryHex: '#ffffff',
      accentHex: '#f59e0b',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.24) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-red-300 to-red-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#dc2626]/90 to-[#18181b]/95 border-y border-white/40',
      pesRibbonBorder: 'border-white/40',
      pesPlateTop: 'bg-gradient-to-br from-red-600/85 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-zinc-200/35 via-red-900/80 to-zinc-950',
      pesPentagonAccent: 'from-red-600/30 via-white/10 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-600 via-red-700 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-lg shadow-red-950/60 border border-white/30',
      primaryBtnOutline:
        'bg-red-950/75 hover:bg-red-900/80 text-white border border-red-400/50',
      softBadge: 'bg-red-950/75 text-red-200 border-red-400/45',
      activeTab: 'bg-red-600 text-white shadow border border-white/40',
      accentText: 'text-red-300',
      accentBorder: 'border-red-500/65',
      ringAccent: 'ring-red-500/60 border-red-400',
      cardHeaderTint: 'from-red-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'cai') {
    return {
      isCentral: false,
      clubId: 'cai',
      gameTitle: 'Libertadores',
      stadiumTitle: 'Estadio Libertadores de América - Ricardo Enrique Bochini',
      nickname: 'Rojo',
      nicknamePlural: 'Diablos Rojos',
      factionLabel: 'Rey de Copas',
      meshDotColor: 'rgba(220, 38, 38, 0.25)',
      primaryHex: '#dc2626',
      secondaryHex: '#ffffff',
      accentHex: '#f8fafc',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.28) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(248, 250, 252, 0.1) 0%, transparent 45%)',
      heroTitleGradient: 'from-red-200 via-red-400 to-white',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#dc2626]/95 to-[#18181b]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-red-600/85 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-white/25 via-red-900/85 to-zinc-950',
      pesPentagonAccent: 'from-red-600/35 via-white/10 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-700 via-red-600 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white shadow-lg shadow-red-950/60 border border-white/35',
      primaryBtnOutline:
        'bg-red-950/80 hover:bg-red-900/80 text-red-100 border border-red-400/55',
      softBadge: 'bg-red-950/75 text-red-200 border-red-400/50',
      activeTab: 'bg-red-600 text-white shadow border border-white/45',
      accentText: 'text-red-300',
      accentBorder: 'border-red-500/65',
      ringAccent: 'ring-red-500/60 border-red-400',
      cardHeaderTint: 'from-red-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'rac') {
    return {
      isCentral: false,
      clubId: 'rac',
      gameTitle: 'El Cilindro',
      stadiumTitle: 'Estadio Presidente Perón (El Cilindro)',
      nickname: 'Académico',
      nicknamePlural: 'Académicos',
      factionLabel: 'La Academia',
      meshDotColor: 'rgba(56, 189, 248, 0.25)',
      primaryHex: '#38bdf8',
      secondaryHex: '#ffffff',
      accentHex: '#0284c7',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(56, 189, 248, 0.26) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(255, 255, 255, 0.14) 0%, transparent 45%)',
      heroTitleGradient: 'from-sky-200 via-cyan-300 to-white',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#0c4a6e] via-[#0284c7]/95 to-[#0f172a]/95 border-y border-sky-300/60',
      pesRibbonBorder: 'border-sky-300/60',
      pesPlateTop: 'bg-gradient-to-br from-sky-500/80 via-sky-700/80 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-white/30 via-sky-800/80 to-slate-950',
      pesPentagonAccent: 'from-sky-500/30 via-white/15 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 hover:from-sky-500 hover:to-cyan-400 text-white shadow-lg shadow-sky-950/60 border border-white/40',
      primaryBtnOutline:
        'bg-sky-950/80 hover:bg-sky-900/80 text-sky-100 border border-sky-400/55',
      softBadge: 'bg-sky-950/75 text-sky-200 border-sky-400/50',
      activeTab: 'bg-sky-600 text-white shadow border border-white/45',
      accentText: 'text-sky-300',
      accentBorder: 'border-sky-400/65',
      ringAccent: 'ring-sky-400/60 border-sky-300',
      cardHeaderTint: 'from-sky-950/90 via-slate-900/95 to-slate-950',
    };
  }

  if (resolvedId === 'edlp') {
    return {
      isCentral: false,
      clubId: 'edlp',
      gameTitle: 'Estadio UNO',
      stadiumTitle: 'Estadio Jorge Luis Hirschi (UNO)',
      nickname: 'Pincha',
      nicknamePlural: 'Pincharratas',
      factionLabel: 'Albirrojo',
      meshDotColor: 'rgba(220, 38, 38, 0.24)',
      primaryHex: '#dc2626',
      secondaryHex: '#ffffff',
      accentHex: '#991b1b',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.26) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.12) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-red-300 to-red-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#dc2626]/95 to-[#18181b]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-red-600/85 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-zinc-100/30 via-red-900/85 to-zinc-950',
      pesPentagonAccent: 'from-red-600/35 via-white/12 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-700 via-red-600 to-rose-700 hover:from-red-600 hover:to-rose-600 text-white shadow-lg shadow-red-950/60 border border-white/35',
      primaryBtnOutline:
        'bg-red-950/80 hover:bg-red-900/80 text-white border border-red-400/55',
      softBadge: 'bg-red-950/75 text-red-200 border-red-400/50',
      activeTab: 'bg-red-600 text-white shadow border border-white/45',
      accentText: 'text-red-300',
      accentBorder: 'border-red-500/65',
      ringAccent: 'ring-red-500/60 border-red-400',
      cardHeaderTint: 'from-red-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'vel') {
    return {
      isCentral: false,
      clubId: 'vel',
      gameTitle: 'El Fortín',
      stadiumTitle: 'Estadio José Amalfitani (El Fortín)',
      nickname: 'Fortinero',
      nicknamePlural: 'Fortineros',
      factionLabel: 'La V Azulada',
      meshDotColor: 'rgba(29, 78, 216, 0.25)',
      primaryHex: '#1d4ed8',
      secondaryHex: '#ffffff',
      accentHex: '#3b82f6',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(29, 78, 216, 0.26) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(255, 255, 255, 0.14) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-blue-300 to-blue-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#1e3a8a] via-[#1d4ed8]/95 to-[#0f172a]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-blue-600/85 via-blue-800/80 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-white/30 via-blue-900/85 to-slate-950',
      pesPentagonAccent: 'from-blue-600/30 via-white/15 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white shadow-lg shadow-blue-950/60 border border-white/35',
      primaryBtnOutline:
        'bg-blue-950/80 hover:bg-blue-900/80 text-blue-100 border border-blue-400/55',
      softBadge: 'bg-blue-950/75 text-blue-200 border-blue-400/50',
      activeTab: 'bg-blue-600 text-white shadow border border-white/45',
      accentText: 'text-blue-300',
      accentBorder: 'border-blue-400/65',
      ringAccent: 'ring-blue-400/60 border-blue-300',
      cardHeaderTint: 'from-blue-950/90 via-slate-900/95 to-slate-950',
    };
  }

  return {
    isCentral: false,
    clubId: 'nob',
    gameTitle: 'Wagner Cartas',
    stadiumTitle: 'Estadio Marcelo Bielsa (El Coloso del Parque)',
    nickname: 'Leproso',
    nicknamePlural: 'Rojinegras',
    factionLabel: 'Rojinegro',
    meshDotColor: 'rgba(220, 38, 38, 0.18)',
    primaryHex: '#b91c1c',
    secondaryHex: '#0a0a0c',
    accentHex: '#d4af37',
    heroGlowBg:
      'radial-gradient(circle at 20% 20%, rgba(185, 28, 28, 0.22) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(212, 175, 55, 0.12) 0%, transparent 45%)',
    heroTitleGradient: 'from-amber-300 via-red-400 to-amber-200',
    pesRibbonGradient:
      'bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c]/95 to-[#18181b]/95 border-y border-red-400/50',
    pesRibbonBorder: 'border-red-400/50',
    pesPlateTop: 'bg-gradient-to-br from-red-600/80 via-red-800/80 to-zinc-900',
    pesPlateRight: 'bg-gradient-to-br from-red-500/75 via-red-900/80 to-zinc-950',
    pesPentagonAccent: 'from-red-700/30 via-amber-500/15 to-zinc-950/85',
    primaryBtn:
      'bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 text-white shadow-lg shadow-red-950/60 border border-red-400/35',
    primaryBtnOutline:
      'bg-red-950/75 hover:bg-red-900/80 text-red-200 border border-red-500/45',
    softBadge: 'bg-red-950/70 text-red-300 border-red-500/40',
    activeTab: 'bg-red-700 text-white shadow border border-red-400/40',
    accentText: 'text-red-400',
    accentBorder: 'border-red-500/60',
    ringAccent: 'ring-red-500/50 border-red-500',
    cardHeaderTint: 'from-red-950/90 via-zinc-900/95 to-zinc-950',
  };
}

export function getWagnerTheme(): ClubTheme {
  return {
    isCentral: false,
    clubId: 'wagner',
    gameTitle: 'Wagner Cartas',
    stadiumTitle: 'Álbum Histórico de Colección',
    nickname: 'Coleccionista',
    nicknamePlural: 'Coleccionistas',
    factionLabel: 'Oro & Obsidiana',
    meshDotColor: 'rgba(212, 175, 55, 0.22)',
    primaryHex: '#d4af37',
    secondaryHex: '#09090b',
    accentHex: '#facc15',
    heroGlowBg:
      'radial-gradient(circle at 20% 20%, rgba(212, 175, 55, 0.16) 0%, transparent 48%), radial-gradient(circle at 80% 80%, rgba(245, 158, 11, 0.1) 0%, transparent 48%)',
    heroTitleGradient: 'from-amber-100 via-yellow-300 to-amber-500',
    pesRibbonGradient:
      'bg-gradient-to-r from-[#17140d] via-[#111114]/95 to-[#09090b]/95 border-y border-amber-400/55',
    pesRibbonBorder: 'border-amber-400/55',
    pesPlateTop: 'bg-gradient-to-br from-amber-500/75 via-amber-800/70 to-zinc-950',
    pesPlateRight: 'bg-gradient-to-br from-yellow-400/65 via-zinc-800/85 to-zinc-950',
    pesPentagonAccent: 'from-amber-600/25 via-yellow-500/12 to-zinc-950/90',
    primaryBtn:
      'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black shadow-lg shadow-amber-950/50 border border-amber-200/60',
    primaryBtnOutline:
      'bg-zinc-950/85 hover:bg-zinc-900 text-amber-300 border border-amber-400/50',
    softBadge: 'bg-amber-950/55 text-amber-200 border-amber-400/45',
    activeTab: 'bg-amber-500 text-stone-950 font-bold shadow border border-amber-200/60',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-400/60',
    ringAccent: 'ring-amber-400/60 border-amber-400',
    cardHeaderTint: 'from-zinc-900/95 via-zinc-950 to-black',
  };
}

