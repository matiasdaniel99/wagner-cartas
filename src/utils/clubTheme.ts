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

  if (resolvedId === 'aaaj') {
    return {
      isCentral: false,
      clubId: 'aaaj',
      gameTitle: 'La Paternal',
      stadiumTitle: 'Estadio Diego Armando Maradona',
      nickname: 'Bicho',
      nicknamePlural: 'Bichos Colorados',
      factionLabel: 'Bicho Colorado',
      meshDotColor: 'rgba(220, 38, 38, 0.25)',
      primaryHex: '#dc2626',
      secondaryHex: '#ffffff',
      accentHex: '#f8fafc',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.26) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.12) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-red-300 to-red-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#dc2626]/95 to-[#18181b]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-red-600/85 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-white/25 via-red-900/85 to-zinc-950',
      pesPentagonAccent: 'from-red-600/35 via-white/12 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-700 via-red-600 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white shadow-lg shadow-red-950/60 border border-white/35',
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

  if (resolvedId === 'ban') {
    return {
      isCentral: false,
      clubId: 'ban',
      gameTitle: 'El Lencho',
      stadiumTitle: 'Estadio Florencio Sola',
      nickname: 'Taladro',
      nicknamePlural: 'Taladros',
      factionLabel: 'Albiverde',
      meshDotColor: 'rgba(21, 128, 61, 0.25)',
      primaryHex: '#15803d',
      secondaryHex: '#ffffff',
      accentHex: '#facc15',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(21, 128, 61, 0.28) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.12) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-emerald-300 to-green-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#14532d] via-[#15803d]/95 to-[#0f172a]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-emerald-600/85 via-green-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-white/25 via-emerald-900/85 to-zinc-950',
      pesPentagonAccent: 'from-emerald-600/30 via-white/12 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-green-700 via-emerald-600 to-green-600 hover:from-green-600 hover:to-emerald-500 text-white shadow-lg shadow-green-950/60 border border-white/35',
      primaryBtnOutline:
        'bg-green-950/80 hover:bg-green-900/80 text-emerald-100 border border-emerald-400/55',
      softBadge: 'bg-green-950/75 text-emerald-200 border-emerald-400/50',
      activeTab: 'bg-emerald-600 text-white shadow border border-white/45',
      accentText: 'text-emerald-300',
      accentBorder: 'border-emerald-500/65',
      ringAccent: 'ring-emerald-500/60 border-emerald-400',
      cardHeaderTint: 'from-green-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'col') {
    return {
      isCentral: false,
      clubId: 'col',
      gameTitle: 'El Cementerio',
      stadiumTitle: 'Estadio Brigadier General Estanislao López',
      nickname: 'Sabalero',
      nicknamePlural: 'Sabaleros',
      factionLabel: 'Rojinegro',
      meshDotColor: 'rgba(185, 28, 28, 0.24)',
      primaryHex: '#b91c1c',
      secondaryHex: '#0a0a0c',
      accentHex: '#f8fafc',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(185, 28, 28, 0.26) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.08) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-red-400 to-red-600',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c]/95 to-[#18181b]/95 border-y border-red-400/50',
      pesRibbonBorder: 'border-red-400/50',
      pesPlateTop: 'bg-gradient-to-br from-red-600/80 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-zinc-700/60 via-red-950/85 to-zinc-950',
      pesPentagonAccent: 'from-red-700/30 via-zinc-900/30 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-700 via-red-600 to-zinc-800 hover:from-red-600 hover:to-zinc-700 text-white shadow-lg shadow-red-950/60 border border-red-400/40',
      primaryBtnOutline:
        'bg-red-950/80 hover:bg-red-900/80 text-red-100 border border-red-500/45',
      softBadge: 'bg-red-950/75 text-red-200 border-red-500/45',
      activeTab: 'bg-red-700 text-white shadow border border-red-400/45',
      accentText: 'text-red-300',
      accentBorder: 'border-red-500/60',
      ringAccent: 'ring-red-500/55 border-red-500',
      cardHeaderTint: 'from-red-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'hur') {
    return {
      isCentral: false,
      clubId: 'hur',
      gameTitle: 'El Palacio Ducó',
      stadiumTitle: 'Estadio Tomás Adolfo Ducó',
      nickname: 'Quemero',
      nicknamePlural: 'Quemeros',
      factionLabel: 'Albirrojo',
      meshDotColor: 'rgba(220, 38, 38, 0.24)',
      primaryHex: '#dc2626',
      secondaryHex: '#ffffff',
      accentHex: '#f8fafc',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.24) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.14) 0%, transparent 45%)',
      heroTitleGradient: 'from-white via-red-200 to-red-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#7f1d1d] via-[#dc2626]/95 to-[#18181b]/95 border-y border-white/45',
      pesRibbonBorder: 'border-white/45',
      pesPlateTop: 'bg-gradient-to-br from-red-600/85 via-red-800/80 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-white/30 via-red-900/85 to-zinc-950',
      pesPentagonAccent: 'from-red-600/30 via-white/14 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-red-600 via-red-700 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-950/60 border border-white/35',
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

  if (resolvedId === 'lan') {
    return {
      isCentral: false,
      clubId: 'lan',
      gameTitle: 'La Fortaleza',
      stadiumTitle: 'Estadio Ciudad de Lanús - Néstor Díaz Pérez',
      nickname: 'Granate',
      nicknamePlural: 'Granates',
      factionLabel: 'Granate & Blanco',
      meshDotColor: 'rgba(136, 19, 55, 0.28)',
      primaryHex: '#881337',
      secondaryHex: '#ffffff',
      accentHex: '#f59e0b',
      heroGlowBg:
        'radial-gradient(circle at 20% 20%, rgba(136, 19, 55, 0.3) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(245, 158, 11, 0.12) 0%, transparent 45%)',
      heroTitleGradient: 'from-rose-200 via-rose-400 to-amber-300',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#4c0519] via-[#881337]/95 to-[#18181b]/95 border-y border-rose-300/45',
      pesRibbonBorder: 'border-rose-300/45',
      pesPlateTop: 'bg-gradient-to-br from-rose-800/85 via-rose-950/85 to-zinc-900',
      pesPlateRight: 'bg-gradient-to-br from-white/25 via-rose-950/90 to-zinc-950',
      pesPentagonAccent: 'from-rose-800/35 via-amber-400/12 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-rose-900 via-rose-800 to-amber-600 hover:from-rose-800 hover:to-amber-500 text-white shadow-lg shadow-rose-950/60 border border-rose-300/40',
      primaryBtnOutline:
        'bg-rose-950/80 hover:bg-rose-900/80 text-rose-100 border border-rose-400/55',
      softBadge: 'bg-rose-950/75 text-rose-200 border-rose-400/50',
      activeTab: 'bg-rose-800 text-white shadow border border-rose-300/45',
      accentText: 'text-rose-300',
      accentBorder: 'border-rose-500/65',
      ringAccent: 'ring-rose-500/60 border-rose-400',
      cardHeaderTint: 'from-rose-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'casla') {
    return {
      isCentral: false,
      clubId: 'casla',
      gameTitle: 'El Nuevo Gasómetro',
      stadiumTitle: 'Estadio Pedro Bidegain (El Nuevo Gasómetro)',
      nickname: 'Cuervo',
      nicknamePlural: 'Cuervos',
      factionLabel: 'Azulgrana',
      meshDotColor: 'rgba(29, 78, 216, 0.25)',
      primaryHex: '#1d4ed8',
      secondaryHex: '#dc2626',
      accentHex: '#f8fafc',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(29, 78, 216, 0.28) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(220, 38, 38, 0.22) 0%, transparent 45%)',
      heroTitleGradient: 'from-blue-300 via-white to-red-400',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#172554] via-[#1d4ed8]/90 to-[#7f1d1d]/95 border-y border-red-400/50',
      pesRibbonBorder: 'border-red-400/50',
      pesPlateTop: 'bg-gradient-to-br from-blue-600/85 via-blue-800/80 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-red-600/75 via-blue-900/85 to-slate-950',
      pesPentagonAccent: 'from-blue-600/30 via-red-600/20 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-blue-700 via-indigo-700 to-red-600 hover:from-blue-600 hover:to-red-500 text-white shadow-lg shadow-blue-950/60 border border-white/35',
      primaryBtnOutline:
        'bg-blue-950/80 hover:bg-blue-900/80 text-blue-100 border border-red-400/55',
      softBadge: 'bg-blue-950/75 text-red-200 border-red-400/45',
      activeTab: 'bg-blue-700 text-white shadow border border-red-400/50',
      accentText: 'text-red-300',
      accentBorder: 'border-blue-500/65',
      ringAccent: 'ring-red-400/60 border-blue-400',
      cardHeaderTint: 'from-blue-950/90 via-slate-900/95 to-red-950/90',
    };
  }

  if (resolvedId === 'otros' || resolvedId === 'arg') {
    return {
      isCentral: false,
      clubId: 'otros',
      gameTitle: 'Leyendas y Otros',
      stadiumTitle: 'Otros Clubes · Leyendas Mundiales y del Ascenso',
      nickname: 'Leyendas',
      nicknamePlural: 'Leyendas',
      factionLabel: 'Otros Clubes',
      meshDotColor: 'rgba(56, 189, 248, 0.28)',
      primaryHex: '#0ea5e9',
      secondaryHex: '#0f172a',
      accentHex: '#facc15',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(56, 189, 248, 0.28) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(250, 204, 21, 0.16) 0%, transparent 45%)',
      heroTitleGradient: 'from-sky-200 via-white to-amber-300',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#0369a1] via-[#38bdf8]/90 to-[#0f172a]/95 border-y border-amber-300/60',
      pesRibbonBorder: 'border-amber-300/60',
      pesPlateTop: 'bg-gradient-to-br from-sky-400/80 via-sky-600/80 to-slate-900',
      pesPlateRight: 'bg-gradient-to-br from-amber-300/50 via-sky-800/80 to-slate-950',
      pesPentagonAccent: 'from-sky-400/30 via-amber-300/18 to-slate-950/85',
      primaryBtn:
        'bg-gradient-to-r from-sky-500 via-cyan-500 to-amber-500 hover:from-sky-400 hover:to-amber-400 text-slate-950 font-black shadow-lg shadow-sky-950/60 border border-amber-200/50',
      primaryBtnOutline:
        'bg-sky-950/80 hover:bg-sky-900/80 text-sky-100 border border-sky-300/55',
      softBadge: 'bg-sky-950/75 text-sky-200 border-amber-300/45',
      activeTab: 'bg-sky-500 text-slate-950 font-bold shadow border border-amber-200/60',
      accentText: 'text-sky-300',
      accentBorder: 'border-sky-400/65',
      ringAccent: 'ring-amber-300/60 border-sky-300',
      cardHeaderTint: 'from-sky-950/90 via-slate-900/95 to-slate-950',
    };
  }

  if (resolvedId === 'dt') {
    return {
      isCentral: false,
      clubId: 'dt',
      gameTitle: 'Pizarrón Histórico',
      stadiumTitle: 'Banco de Suplentes · Directores Técnicos',
      nickname: 'Técnico',
      nicknamePlural: 'Directores Técnicos',
      factionLabel: 'Director Técnico',
      meshDotColor: 'rgba(217, 119, 6, 0.26)',
      primaryHex: '#d97706',
      secondaryHex: '#18181b',
      accentHex: '#fde68a',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(217, 119, 6, 0.26) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(253, 230, 138, 0.14) 0%, transparent 45%)',
      heroTitleGradient: 'from-amber-200 via-yellow-300 to-amber-500',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#451a03] via-[#b45309]/90 to-[#18181b]/95 border-y border-amber-300/55',
      pesRibbonBorder: 'border-amber-300/55',
      pesPlateTop: 'bg-gradient-to-br from-amber-500/80 via-amber-700/80 to-zinc-950',
      pesPlateRight: 'bg-gradient-to-br from-yellow-300/40 via-zinc-800/85 to-zinc-950',
      pesPentagonAccent: 'from-amber-600/30 via-yellow-400/15 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-stone-950 font-black shadow-lg shadow-amber-950/60 border border-amber-200/50',
      primaryBtnOutline:
        'bg-amber-950/80 hover:bg-amber-900/80 text-amber-100 border border-amber-400/55',
      softBadge: 'bg-amber-950/75 text-amber-200 border-amber-400/45',
      activeTab: 'bg-amber-500 text-stone-950 font-bold shadow border border-amber-200/60',
      accentText: 'text-amber-300',
      accentBorder: 'border-amber-400/65',
      ringAccent: 'ring-amber-400/60 border-amber-300',
      cardHeaderTint: 'from-amber-950/90 via-zinc-900/95 to-zinc-950',
    };
  }

  if (resolvedId === 'hechizos') {
    return {
      isCentral: false,
      clubId: 'hechizos',
      gameTitle: 'Mística de Potrero',
      stadiumTitle: 'Cartas Hechizo · Magia y Pizarrón',
      nickname: 'Hechizo',
      nicknamePlural: 'Hechizos',
      factionLabel: 'Carta Hechizo',
      meshDotColor: 'rgba(167, 139, 250, 0.25)',
      primaryHex: '#7c3aed',
      secondaryHex: '#f59e0b',
      accentHex: '#fde047',
      heroGlowBg:
        'radial-gradient(circle at 22% 18%, rgba(124, 58, 237, 0.28) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(245, 158, 11, 0.16) 0%, transparent 45%)',
      heroTitleGradient: 'from-violet-200 via-fuchsia-200 to-amber-300',
      pesRibbonGradient:
        'bg-gradient-to-r from-[#4c1d95] via-[#7c3aed]/90 to-[#18181b]/95 border-y border-amber-400/55',
      pesRibbonBorder: 'border-amber-400/55',
      pesPlateTop: 'bg-gradient-to-br from-violet-600/80 via-purple-800/80 to-zinc-950',
      pesPlateRight: 'bg-gradient-to-br from-amber-400/45 via-purple-900/85 to-zinc-950',
      pesPentagonAccent: 'from-violet-600/30 via-amber-400/18 to-zinc-950/85',
      primaryBtn:
        'bg-gradient-to-r from-violet-600 via-purple-600 to-amber-500 hover:from-violet-500 hover:to-amber-400 text-white shadow-lg shadow-purple-950/60 border border-amber-300/45',
      primaryBtnOutline:
        'bg-purple-950/80 hover:bg-purple-900/80 text-violet-100 border border-violet-400/55',
      softBadge: 'bg-purple-950/75 text-violet-200 border-amber-300/45',
      activeTab: 'bg-violet-600 text-white shadow border border-amber-300/50',
      accentText: 'text-violet-300',
      accentBorder: 'border-violet-400/65',
      ringAccent: 'ring-amber-400/60 border-violet-400',
      cardHeaderTint: 'from-violet-950/90 via-zinc-900/95 to-zinc-950',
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

