import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Castle,
  ChevronRight,
  Coins,
  Globe,
  GraduationCap,
  HardDriveDownload,
  Heart,
  HeartHandshake,
  Layers,
  Music,
  Newspaper,
  RotateCcw,
  Settings,
  SkipForward,
  Swords,
  VolumeX,
} from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { resolveActiveDeck } from '../engine/deckBuilder';
import {
  countReadyMilestones,
  getTrackedKioscoCardProgress,
  normalizeKioscoProgress,
} from '../engine/kioscoEngine';
import { AppScreen, CatalogData, Profile } from '../types/game';
import { isEditorEnabled } from '../utils/featureFlags';
import { MenuMusicSnapshot, menuMusicPlayer } from '../utils/menuMusic';
import { soundFx } from '../utils/soundFx';
import {
  downloadStandaloneGameHtml,
  isRunningFromLocalFile,
} from '../utils/standaloneDownload';
import { CloudAccountBar, CloudAccountStateProps } from './CloudAccountBar';
import { CommunitySupportModal } from './CommunitySupportModal';
import { MenuTourOverlay } from './MenuTourOverlay';
import { PWAInstallButton } from './PWAInstallButton';
import { StickerAlbumBackdrop } from './StickerAlbumBackdrop';
import { TutorialChoiceModal } from './TutorialChoiceModal';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface MainMenuProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  hasSavedMatch: boolean;
  soundEnabled?: boolean;
  menuMusicEnabled?: boolean;
  onToggleMenuMusic?: () => void;
  cloudAccount?: CloudAccountStateProps;
  onNavigate: (screen: AppScreen, collectionInitialTab?: 'players' | 'coaches') => void;
  onStartTutorial?: () => void;
  autoStartMenuTour?: boolean;
  onCompleteMenuTour?: () => void;
  onOpenIntro?: () => void;
  onResumeMatch: () => void;
}

type PillarId = 'torre' | 'historia' | 'draft' | 'online' | 'kiosco' | 'album';

interface MenuPillar {
  id: PillarId;
  shortLabel: string;
  tag: string;
  statLine: string;
  plaqueClass: string;
  isLightPaper?: boolean;
  isGoldBrass?: boolean;
  badgeCount?: number;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  catalog,
  profile,
  photos,
  hasSavedMatch,
  soundEnabled = true,
  menuMusicEnabled = true,
  onToggleMenuMusic,
  cloudAccount,
  onNavigate,
  onStartTutorial,
  autoStartMenuTour = false,
  onCompleteMenuTour,
  onOpenIntro,
  onResumeMatch,
}) => {
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [showTutorialChoice, setShowTutorialChoice] = useState(false);
  const [showMenuTour, setShowMenuTour] = useState(autoStartMenuTour);
  const [downloadingPc, setDownloadingPc] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<PillarId>('torre');
  const [musicSnapshot, setMusicSnapshot] = useState<MenuMusicSnapshot>(() =>
    menuMusicPlayer.getSnapshot(),
  );
  const runningLocally = isRunningFromLocalFile();

  useEffect(() => menuMusicPlayer.subscribe(setMusicSnapshot), []);

  useEffect(() => {
    if (autoStartMenuTour) {
      setShowMenuTour(true);
    }
  }, [autoStartMenuTour]);

  const handleOpenTutorialChoice = () => {
    soundFx.menuConfirm(soundEnabled);
    setShowTutorialChoice(true);
  };

  const handleCloseMenuTour = () => {
    setShowMenuTour(false);
    onCompleteMenuTour?.();
  };

  const activeDeckResolved = useMemo(
    () => resolveActiveDeck(profile, catalog),
    [catalog, profile],
  );

  const playerAvatarSrc =
    (profile.avatarPhotoId && photos[profile.avatarPhotoId]) ||
    photos[`avatar:${profile.id}`];

  const handleQuickDownload = async () => {
    setDownloadingPc(true);
    setDownloadFeedback(null);
    try {
      const filename = await downloadStandaloneGameHtml({
        includeCurrentProgress: true,
      });
      setDownloadFeedback(
        `Descargado: abrí ${filename} en tu PC o pasalo al celular para jugar sin internet.`,
      );
    } catch {
      setDownloadFeedback('No se pudo descargar el archivo. Probá desde Opciones.');
    } finally {
      setDownloadingPc(false);
    }
  };

  const totalSeasons = catalog.seasons.length;
  const totalClearedTower = profile.towerClearedSeasonIds.length;
  const storyCleared = profile.storyCampaign?.clearedSeasonIds.length ?? 0;
  const storyTrophies = profile.storyCampaign?.unlockedTrophyIds.length ?? 0;

  const kioscoProgress = useMemo(
    () => normalizeKioscoProgress(profile.kiosco),
    [profile.kiosco],
  );
  const claimableMilestonesCount = useMemo(
    () => countReadyMilestones(profile),
    [profile],
  );
  const trackedProgress = useMemo(
    () => getTrackedKioscoCardProgress(profile, catalog.kioscoCards ?? [], catalog),
    [catalog, profile],
  );
  const kioscoTotalCount = catalog.kioscoCards?.length ?? 0;

  const pillars: MenuPillar[] = useMemo(
    () => [
      {
        id: 'torre',
        shortLabel: 'La Torre Histórica',
        tag: 'Desafíos 8×5',
        statLine: `${totalClearedTower}/${totalSeasons} planteles superados`,
        plaqueClass:
          'bg-gradient-to-b from-[#ecc15b] via-[#cc922c] to-[#996514] border-2 border-[#fff1b8] text-[#1e1206] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_14px_30px_rgba(0,0,0,0.65)]',
        isGoldBrass: true,
        icon: Castle,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('tower');
        },
      },
      {
        id: 'historia',
        shortLabel: 'Modo Historia',
        tag: 'El Álbum',
        statLine: profile.storyCampaign
          ? `${storyCleared}/${totalSeasons} fechas · ${storyTrophies}/5 copas`
          : '5 décadas con el Abuelo',
        plaqueClass: 'tactile-newsprint-plaque',
        isLightPaper: true,
        icon: Newspaper,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('story');
        },
      },
      {
        id: 'draft',
        shortLabel: 'Draft 1 vs 1',
        tag: 'Misma Pantalla',
        statLine: '30 rondas · Sin Monedas',
        plaqueClass: 'tactile-baize-plaque text-[#f4f7f2]',
        icon: Swords,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('draft');
        },
      },
      {
        id: 'online',
        shortLabel: 'Salas Online',
        tag: 'Por Código',
        statLine: 'Turnos 45s · Amistoso',
        plaqueClass:
          'bg-gradient-to-b from-[#133229] via-[#0c221c] to-[#071612] border-2 border-[#34d399]/75 text-[#eefbf6] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_30px_rgba(0,0,0,0.68)]',
        icon: Globe,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('online');
        },
      },
      {
        id: 'kiosco',
        shortLabel: 'Kiosco del Álbum',
        tag: claimableMilestonesCount > 0 ? `${claimableMilestonesCount} Hito listo` : 'Canje Sin Azar',
        statLine:
          kioscoTotalCount > 0
            ? `${kioscoProgress.coins} Monedas · ${kioscoTotalCount} especiales`
            : `${kioscoProgress.coins} Monedas · Hitos activos`,
        plaqueClass:
          'bg-gradient-to-b from-[#2b1f38] via-[#1c1328] to-[#120b1b] border-2 border-[#d4af37]/80 text-[#f6eedb] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_30px_rgba(0,0,0,0.68)]',
        badgeCount: claimableMilestonesCount,
        icon: Coins,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('kiosco');
        },
      },
      {
        id: 'album',
        shortLabel: 'Mi Álbum y Mazos',
        tag: 'Plantel',
        statLine: `${profile.unlockedCardIds.length}/${catalog.players.length + kioscoTotalCount} cartas · ${activeDeckResolved.deck?.name ?? 'Titular'}`,
        plaqueClass: 'tactile-wood-plaque text-[#f5ebd6]',
        icon: Layers,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('collection', 'players');
        },
      },
    ],
    [
      activeDeckResolved.deck?.name,
      catalog.players.length,
      claimableMilestonesCount,
      kioscoProgress.coins,
      kioscoTotalCount,
      onNavigate,
      profile.storyCampaign,
      profile.unlockedCardIds.length,
      soundEnabled,
      storyCleared,
      storyTrophies,
      totalClearedTower,
      totalSeasons,
    ],
  );

  const handleActivateHover = (id: PillarId) => {
    if (id !== activeId) {
      setActiveId(id);
      soundFx.menuHover(soundEnabled);
    }
  };

  useEffect(() => {
    if (showCommunityModal || showTutorialChoice || showMenuTour) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const currentIndex = pillars.findIndex((m) => m.id === activeId);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (currentIndex + delta + pillars.length) % pillars.length;
        setActiveId(pillars[nextIndex].id);
        soundFx.menuHover(soundEnabled);
      } else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        const current = pillars.find((m) => m.id === activeId);
        current?.onSelect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, pillars, showCommunityModal, showMenuTour, showTutorialChoice, soundEnabled]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-[#130d08] select-none">
      {/* Walnut Wood & Emerald Baize Tabletop Base */}
      <img
        src={GAME_ASSETS.menuOakTable}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55"
      />

      {/* Fanned Collectible Figuritas Across the Felt Table */}
      <div className="opacity-35 md:opacity-90 transition-opacity">
        <StickerAlbumBackdrop
          catalog={catalog}
          coach={activeDeckResolved.coach}
          cardTemplateIds={activeDeckResolved.cardTemplateIds}
          deckName={activeDeckResolved.deck?.name ?? 'Plantel Titular'}
          photos={photos}
        />
      </div>

      {/* Warm Vignette & Tabletop Frame Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, transparent 32%, rgba(16, 10, 5, 0.78) 100%)',
        }}
      />

      {/* TOP CLUBHOUSE BAR: Brand + Quiet Text Links + Carnet de Técnico */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 pt-3.5 pb-2.5 border-b border-[#c59b45]/25 bg-gradient-to-b from-[#170f08]/95 via-[#170f08]/85 to-transparent">
        <WagnerBrandLogo compact />

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Desktop Quiet Unboxed Navigation Links */}
          <nav
            aria-label="Utilidades del juego"
            className="hidden lg:flex items-center gap-4 pr-2 border-r border-[#c59b45]/25 text-xs font-semibold text-[#e6d5b8]"
          >
            {onStartTutorial && (
              <button
                type="button"
                data-testid="menu-util-tutorial"
                onClick={handleOpenTutorialChoice}
                className="inline-flex items-center gap-1.5 hover:text-amber-300 cursor-pointer transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                Tutorial
              </button>
            )}
            <button
              type="button"
              data-testid="menu-util-stats"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('stats');
              }}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 cursor-pointer transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
              Trofeos
            </button>
            <button
              type="button"
              data-testid="menu-util-settings"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('settings');
              }}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 cursor-pointer transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              {isEditorEnabled() ? 'Opciones y Editor' : 'Opciones'}
            </button>
            <button
              type="button"
              data-testid="open-community-support-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                setShowCommunityModal(true);
              }}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 cursor-pointer transition-colors"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
              Redes
            </button>
            {onOpenIntro && (
              <button
                type="button"
                data-testid="open-creator-intro-btn"
                onClick={onOpenIntro}
                className="inline-flex items-center gap-1.5 hover:text-amber-300 cursor-pointer transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-amber-400" />
                Creador
              </button>
            )}
            {!runningLocally && (
              <>
                <button
                  type="button"
                  disabled={downloadingPc}
                  onClick={handleQuickDownload}
                  className="hidden 2xl:inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 cursor-pointer disabled:opacity-60"
                >
                  <HardDriveDownload className="w-3.5 h-3.5" />
                  {downloadingPc ? 'Preparando...' : 'Offline'}
                </button>
                <PWAInstallButton compact />
              </>
            )}
            {onToggleMenuMusic && (
              <div className="inline-flex items-center gap-1.5 pl-2 border-l border-[#c59b45]/25">
                <button
                  type="button"
                  data-testid="menu-music-toggle-btn"
                  onClick={() => {
                    soundFx.menuConfirm(soundEnabled);
                    onToggleMenuMusic();
                  }}
                  title={
                    menuMusicEnabled
                      ? `Música sonando: ${musicSnapshot.track.title} (clic para silenciar)`
                      : 'Activar música de menús'
                  }
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    menuMusicEnabled
                      ? 'text-amber-300 hover:text-amber-200'
                      : 'text-[#b5a388] hover:text-[#e6d5b8]'
                  }`}
                >
                  {menuMusicEnabled ? (
                    <Music className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#b5a388]" />
                  )}
                  <span>{menuMusicEnabled ? 'Música' : 'Sin música'}</span>
                </button>
                {menuMusicEnabled && (
                  <button
                    type="button"
                    data-testid="menu-music-skip-btn"
                    aria-label="Siguiente canción"
                    title={`Siguiente tema (${musicSnapshot.track.title})`}
                    onClick={() => {
                      soundFx.menuConfirm(soundEnabled);
                      menuMusicPlayer.nextTrack();
                    }}
                    className="p-1 rounded hover:bg-[#c59b45]/20 text-amber-300 hover:text-amber-200 cursor-pointer transition-colors"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </nav>

          {cloudAccount && <CloudAccountBar variant="compact" {...cloudAccount} />}

          {/* Carnet de Técnico (Tactile Leather Badge) */}
          <div className="tactile-wood-plaque rounded-xl px-2.5 sm:px-3.5 py-1.5 flex items-center gap-2.5">
            {playerAvatarSrc ? (
              <img
                src={playerAvatarSrc}
                alt={profile.name}
                className="w-9 h-9 rounded-lg object-cover border border-[#e7be62] shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-[#24180f] border border-[#c59b45]/60 flex items-center justify-center font-display text-base font-bold text-amber-300 shrink-0">
                {profile.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-[#fff8eb] truncate max-w-[95px] sm:max-w-[140px]">
                  {profile.name}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('onboarding')}
                  className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                >
                  Cambiar
                </button>
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#d6c2a0] whitespace-nowrap truncate max-w-[145px] sm:max-w-[210px]">
                {activeDeckResolved.deck?.name ?? 'Plantel Titular'} · DT{' '}
                {activeDeckResolved.coach.name}
              </div>
            </div>
            <button
              type="button"
              data-testid="menu-header-coins"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('kiosco');
              }}
              title="Ir al Kiosco del Álbum"
              className="pl-2.5 border-l border-[#c59b45]/30 text-center tabular-nums cursor-pointer hover:brightness-110 transition-all"
            >
              <div className="text-[9px] text-[#c7b08c] uppercase tracking-wider font-bold flex items-center justify-center gap-1">
                <Coins className="w-2.5 h-2.5 text-amber-400" />
                Monedas
              </div>
              <div className="font-display text-base font-bold text-amber-300 leading-none mt-0.5">
                {kioscoProgress.coins}
              </div>
            </button>
            <div className="pl-2.5 border-l border-[#c59b45]/30 text-center tabular-nums hidden sm:block">
              <div className="text-[9px] text-[#c7b08c] uppercase tracking-wider font-bold">
                Álbum
              </div>
              <div className="font-display text-base font-bold text-amber-300 leading-none mt-0.5">
                {profile.unlockedCardIds.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      {cloudAccount?.cloudError && (
        <div className="relative z-20 mx-auto max-w-2xl mt-2 px-4">
          <div className="px-3.5 py-2 rounded-xl bg-rose-950/95 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between gap-3 shadow-lg">
            <span>{cloudAccount.cloudError}</span>
            {cloudAccount.onClearError && (
              <button
                type="button"
                onClick={cloudAccount.onClearError}
                className="text-rose-300 underline shrink-0 cursor-pointer"
              >
                Cerrar
              </button>
            )}
          </div>
        </div>
      )}

      {downloadFeedback && (
        <div className="relative z-20 mx-auto mt-2 px-4 py-1.5 rounded-lg bg-emerald-950/95 border border-emerald-500/50 text-xs font-semibold text-emerald-300 shadow-lg">
          {downloadFeedback}
        </div>
      )}

      {/* MOBILE FIRST HUB (< md): 4 Equal Tactile Plaques + Direct Mazo & Utilities */}
      <main className="relative z-20 flex-1 flex flex-col justify-end md:pointer-events-none px-4 pb-5 pt-3 md:p-0">
        <div className="md:hidden w-full max-w-md mx-auto space-y-3 my-auto">
          {/* Active Deck Quick Summary */}
          <div className="tactile-wood-plaque rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[#d1b993] font-semibold">
                Tu Mazo Titular
              </div>
              <div className="font-display text-sm font-bold text-white truncate">
                {activeDeckResolved.deck?.name ?? 'Plantel Titular'} · DT{' '}
                {activeDeckResolved.coach.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('decks')}
              className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#e5b343] hover:bg-[#f0c55f] text-[#1c1106] text-xs font-black uppercase tracking-wide shrink-0 cursor-pointer shadow active:translate-y-0.5"
            >
              Armar Mazo
            </button>
          </div>

          {trackedProgress && (
            <button
              type="button"
              data-testid="mobile-tracked-card-banner"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('kiosco');
              }}
              className="w-full rounded-xl bg-[#1a1224]/95 border border-[#d4af37]/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Bookmark className="w-3 h-3" />
                  Carta Seguida · {trackedProgress.card.name}
                </div>
                <div className="text-[11px] text-zinc-200 truncate mt-0.5">
                  {trackedProgress.readyToRedeem
                    ? '¡Lista para canjear en el Kiosco!'
                    : `${trackedProgress.coins}/${trackedProgress.price} Monedas${
                        !trackedProgress.unlockStatus.unlocked
                          ? ` · ${trackedProgress.unlockStatus.label}`
                          : ''
                      }`}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-300 shrink-0" />
            </button>
          )}

          {hasSavedMatch && (
            <button
              type="button"
              data-testid="mobile-resume-match-btn"
              onClick={onResumeMatch}
              className="w-full py-3 px-4 rounded-xl tactile-baize-plaque text-white font-display text-base font-bold uppercase tracking-wider flex items-center justify-between cursor-pointer active:translate-y-0.5"
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-300" />
                Reanudar Partido en Curso
              </span>
              <ChevronRight className="w-5 h-5 text-amber-300" />
            </button>
          )}

          {/* 5 Primary Tactile Modes (Mobile) */}
          <nav aria-label="Menú principal móvil" className="space-y-2.5">
            {pillars.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`mobile-pillar-${item.id}`}
                  data-start={item.id === 'torre' ? 'true' : undefined}
                  onClick={item.onSelect}
                  className={`w-full min-h-[70px] px-4 py-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-transform active:translate-y-0.5 cursor-pointer ${item.plaqueClass}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        item.isGoldBrass
                          ? 'bg-[#2a1908]/15 text-[#1e1206]'
                          : item.isLightPaper
                            ? 'bg-[#b91c1c] text-[#fff6e5]'
                            : 'bg-black/30 border border-[#c59b45]/45 text-amber-300'
                      }`}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-xl font-black uppercase tracking-wide leading-tight">
                        {item.shortLabel}
                      </div>
                      <div
                        className={`text-xs truncate tabular-nums ${
                          item.isGoldBrass
                            ? 'text-[#2b1a09] font-bold'
                            : item.isLightPaper
                              ? 'text-[#4e3823] font-semibold'
                              : 'text-[#dfd1b8]'
                        }`}
                      >
                        {item.statLine}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 shrink-0 ${
                      item.isGoldBrass || item.isLightPaper
                        ? 'text-[#2b1a09]'
                        : 'text-amber-300'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Compact Secondary Utility Bar (Mobile) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {onStartTutorial && (
              <button
                type="button"
                data-testid="mobile-util-tutorial"
                onClick={handleOpenTutorialChoice}
                className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" />
                Tutorial
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-amber-300 shrink-0" />
              Trofeos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-amber-300 shrink-0" />
              {isEditorEnabled() ? 'Opciones y Editor' : 'Opciones'}
            </button>
            <button
              type="button"
              data-testid="mobile-community-support-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                setShowCommunityModal(true);
              }}
              className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 text-amber-300 shrink-0" />
              Redes y Apoyo
            </button>
            {onToggleMenuMusic && (
              <>
                <button
                  type="button"
                  data-testid="mobile-menu-music-toggle-btn"
                  onClick={() => {
                    soundFx.menuConfirm(soundEnabled);
                    onToggleMenuMusic();
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {menuMusicEnabled ? (
                    <Music className="w-4 h-4 text-amber-300 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#b5a388] shrink-0" />
                  )}
                  {menuMusicEnabled ? 'Música: Activa' : 'Música: Off'}
                </button>
                <button
                  type="button"
                  data-testid="mobile-menu-music-skip-btn"
                  disabled={!menuMusicEnabled}
                  onClick={() => {
                    soundFx.menuConfirm(soundEnabled);
                    menuMusicPlayer.nextTrack();
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl tactile-wood-plaque text-xs font-bold text-[#f5ebd6] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
                >
                  <SkipForward className="w-4 h-4 text-amber-300 shrink-0" />
                  Siguiente tema
                </button>
              </>
            )}
          </div>
        </div>
      </main>

      {/* DESKTOP TACTILE TABLETOP DOCK (md+): 6 Physical Football Plaques */}
      <footer className="hidden md:block relative z-20 w-full pb-5 px-4 lg:px-6">
        <div className="max-w-[1400px] mx-auto space-y-2.5">
          {/* Resume Match Strip + Wishlist Tracker + Direct Deck Builder Shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="menu-open-decks-btn"
                onClick={() => {
                  soundFx.menuConfirm(soundEnabled);
                  onNavigate('decks');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl tactile-wood-plaque hover:brightness-110 text-xs font-bold text-[#f6ead3] cursor-pointer transition-all active:translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>
                  Armador de Mazo:{' '}
                  <strong className="text-amber-300">
                    {activeDeckResolved.deck?.name ?? 'Plantel Titular'}
                  </strong>
                </span>
                <span className="font-mono text-[11px] text-[#d9c4a1] tabular-nums">
                  ({activeDeckResolved.cardTemplateIds.length}/30)
                </span>
              </button>

              {trackedProgress && (
                <button
                  type="button"
                  data-testid="desktop-tracked-card-banner"
                  onClick={() => {
                    soundFx.menuConfirm(soundEnabled);
                    onNavigate('kiosco');
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1a1224]/95 border border-[#d4af37]/65 hover:border-amber-300 text-xs text-amber-100 cursor-pointer transition-all"
                >
                  <Bookmark className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="font-bold text-amber-300">
                    {trackedProgress.card.name}:
                  </span>
                  <span className="tabular-nums">
                    {trackedProgress.readyToRedeem
                      ? '¡Listo para canjear!'
                      : `${trackedProgress.coins}/${trackedProgress.price} Monedas`}
                  </span>
                </button>
              )}
            </div>

            {hasSavedMatch && (
              <button
                type="button"
                data-testid="desktop-resume-match-btn"
                onClick={onResumeMatch}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl tactile-baize-plaque hover:brightness-110 text-white font-display text-sm font-bold uppercase tracking-wider cursor-pointer transition-all active:translate-y-0.5"
              >
                <RotateCcw className="w-4 h-4 text-amber-300" />
                Reanudar Partido en Curso
                <ChevronRight className="w-4 h-4 text-amber-300" />
              </button>
            )}
          </div>

          {/* 6 Physical Mode Plaques Grid */}
          <nav aria-label="Menú principal" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {pillars.map((item) => {
              const IconComp = item.icon;
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`menu-pillar-${item.id}`}
                  data-start={item.id === 'torre' ? 'true' : undefined}
                  onMouseEnter={() => handleActivateHover(item.id)}
                  onFocus={() => handleActivateHover(item.id)}
                  onClick={item.onSelect}
                  className={`group relative rounded-2xl px-3 py-3 text-left transition-all duration-150 cursor-pointer active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-amber-300 ${item.plaqueClass} ${
                    isActive
                      ? '-translate-y-1 ring-2 ring-amber-200/80'
                      : 'opacity-95 hover:-translate-y-0.5 hover:opacity-100'
                  }`}
                >
                  {item.isLightPaper && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1.5 rounded-t-[14px] bg-[#b91c1c]"
                    />
                  )}
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                        item.isGoldBrass
                          ? 'bg-[#2a1908]/18 text-[#1e1206]'
                          : item.isLightPaper
                            ? 'bg-[#b91c1c] text-[#fff6e5]'
                            : 'bg-black/35 border border-[#c59b45]/45 text-amber-300'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] leading-none truncate ${
                            item.isGoldBrass
                              ? 'text-[#3c240a]'
                              : item.isLightPaper
                                ? 'text-[#991b1b]'
                                : 'text-amber-300'
                          }`}
                        >
                          {item.tag}
                        </span>
                        {item.badgeCount && item.badgeCount > 0 ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-stone-950 text-[9px] font-black leading-none shrink-0">
                            +{item.badgeCount}
                          </span>
                        ) : null}
                      </div>
                      <div className="font-display text-sm xl:text-[15px] font-black uppercase tracking-wide leading-tight truncate">
                        {item.shortLabel}
                      </div>
                      <div
                        className={`text-[11px] truncate tabular-nums mt-0.5 ${
                          item.isGoldBrass
                            ? 'text-[#2b1a09] font-semibold'
                            : item.isLightPaper
                              ? 'text-[#4e3823] font-medium'
                              : 'text-[#dfd1b8]'
                        }`}
                      >
                        {item.statLine}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Compact Desktop Tablet Utility Strip for < lg */}
          <div className="lg:hidden flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-semibold text-[#e6d5b8]">
            <div className="flex items-center gap-4">
              {onStartTutorial && (
                <button
                  type="button"
                  onClick={handleOpenTutorialChoice}
                  className="hover:text-amber-300 cursor-pointer"
                >
                  Tutorial
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('stats')}
                className="hover:text-amber-300 cursor-pointer"
              >
                Trofeos
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="hover:text-amber-300 cursor-pointer"
              >
                Opciones
              </button>
              <button
                type="button"
                onClick={() => setShowCommunityModal(true)}
                className="hover:text-amber-300 cursor-pointer"
              >
                Redes
              </button>
            </div>
            <span className="text-[11px] text-[#bfa882]">
              {catalog.clubs.length} Clubes · {catalog.players.length} Futbolistas
            </span>
          </div>
        </div>
      </footer>

      <CommunitySupportModal
        isOpen={showCommunityModal}
        onClose={() => setShowCommunityModal(false)}
        onOpenCreatorLetter={onOpenIntro}
      />

      <TutorialChoiceModal
        isOpen={showTutorialChoice}
        soundEnabled={soundEnabled}
        onStartMatchTutorial={() => {
          setShowTutorialChoice(false);
          onStartTutorial?.();
        }}
        onStartMenuTour={() => {
          setShowTutorialChoice(false);
          setShowMenuTour(true);
        }}
        onClose={() => setShowTutorialChoice(false)}
      />

      <MenuTourOverlay
        isOpen={showMenuTour}
        soundEnabled={soundEnabled}
        onComplete={handleCloseMenuTour}
        onSkip={handleCloseMenuTour}
      />
    </div>
  );
};
