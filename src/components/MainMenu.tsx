import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Castle,
  ChevronRight,
  GraduationCap,
  HardDriveDownload,
  Heart,
  HeartHandshake,
  Layers,
  Newspaper,
  RotateCcw,
  Settings,
  Trophy,
  Users,
} from 'lucide-react';
import { resolveActiveDeck } from '../engine/deckBuilder';
import { AppScreen, CatalogData, Profile } from '../types/game';
import { getWagnerTheme } from '../utils/clubTheme';
import { isEditorEnabled } from '../utils/featureFlags';
import { soundFx } from '../utils/soundFx';
import {
  downloadStandaloneGameHtml,
  isRunningFromLocalFile,
} from '../utils/standaloneDownload';
import { CloudAccountBar, CloudAccountStateProps } from './CloudAccountBar';
import { CommunitySupportModal } from './CommunitySupportModal';
import { PWAInstallButton } from './PWAInstallButton';
import { StickerAlbumBackdrop } from './StickerAlbumBackdrop';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface MainMenuProps {
  catalog: CatalogData;
  profile: Profile;
  photos: Record<string, string>;
  hasSavedMatch: boolean;
  soundEnabled?: boolean;
  cloudAccount?: CloudAccountStateProps;
  onNavigate: (screen: AppScreen, collectionInitialTab?: 'players' | 'coaches') => void;
  onStartTutorial?: () => void;
  onOpenIntro?: () => void;
  onResumeMatch: () => void;
}

type PillarId = 'torre' | 'historia' | 'album';

interface MenuPillar {
  id: PillarId;
  shortLabel: string;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  catalog,
  profile,
  photos,
  hasSavedMatch,
  soundEnabled = true,
  cloudAccount,
  onNavigate,
  onStartTutorial,
  onOpenIntro,
  onResumeMatch,
}) => {
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [downloadingPc, setDownloadingPc] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<PillarId>('torre');
  const runningLocally = isRunningFromLocalFile();

  const theme = getWagnerTheme();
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

  const pillars: MenuPillar[] = useMemo(
    () => [
      {
        id: 'torre',
        shortLabel: 'La Torre Histórica',
        title: 'LA TORRE HISTÓRICA',
        category: 'DESAFÍOS',
        subtitle: `${totalClearedTower}/${totalSeasons} décadas · Elegí club y ganá cartas`,
        description: `Desafiá cualquier club y década en la grilla 8×5 (${totalClearedTower}/${totalSeasons} superadas). Cada victoria te deja elegir 1 de las 16 cartas de ese plantel.`,
        badge: `Principal · ${totalClearedTower}/${totalSeasons}`,
        icon: Castle,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('tower');
        },
      },
      {
        id: 'historia',
        shortLabel: 'Modo Historia',
        title: 'MODO HISTORIA · EL ÁLBUM',
        category: 'CAMPAÑA',
        subtitle: profile.storyCampaign
          ? `${storyCleared}/${totalSeasons} fechas · ${storyTrophies}/5 trofeos`
          : '5 décadas junto al Abuelo Horacio',
        description: profile.storyCampaign
          ? `Continuá las 5 décadas (1970–2019) junto al Abuelo Horacio con tu Mazo Titular (${storyCleared}/${totalSeasons} temporadas · ${storyTrophies}/5 trofeos).`
          : `Recorré las ${totalSeasons} temporadas históricas junto al periodista Horacio y su nieto Mateo, ganá cartas y conquistá los 5 trofeos de década.`,
        badge: !profile.storyCampaign ? 'Campaña' : `${storyCleared}/${totalSeasons}`,
        icon: Newspaper,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('story');
        },
      },
      {
        id: 'album',
        shortLabel: 'Mi Álbum y Mazos',
        title: 'MI ÁLBUM Y MAZOS',
        category: 'PLANTEL',
        subtitle: `${profile.unlockedCardIds.length}/${catalog.players.length} cartas · ${activeDeckResolved.deck?.name ?? 'Titular'}`,
        description: `Explorá los ${catalog.players.length} futbolistas y ${catalog.coaches.length} Directores Técnicos o editá tu Mazo Titular (${activeDeckResolved.deck?.name ?? 'Plantel Titular'}).`,
        badge: `${profile.unlockedCardIds.length} cartas`,
        icon: Layers,
        onSelect: () => {
          soundFx.menuConfirm(soundEnabled);
          onNavigate('collection', 'players');
        },
      },
    ],
    [
      activeDeckResolved.deck?.name,
      catalog.coaches.length,
      catalog.players.length,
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

  const activePillar = pillars.find((item) => item.id === activeId) ?? pillars[0];

  const handleActivateHover = (id: PillarId) => {
    if (id !== activeId) {
      setActiveId(id);
      soundFx.menuHover(soundEnabled);
    }
  };

  useEffect(() => {
    if (showCommunityModal) return;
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
  }, [activeId, pillars, showCommunityModal, soundEnabled]);

  const ActiveCategoryIcon = activePillar.icon;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-[#09090b] select-none"
      style={{ '--pes-mesh-dot': theme.meshDotColor } as React.CSSProperties}
    >
      {/* Dynamic Vintage Sticker Album Backdrop (subtle on mobile so cards stay crisp) */}
      <div className="opacity-35 md:opacity-100 transition-opacity">
        <StickerAlbumBackdrop
          catalog={catalog}
          coach={activeDeckResolved.coach}
          cardTemplateIds={activeDeckResolved.cardTemplateIds}
          deckName={activeDeckResolved.deck?.name ?? 'Plantel Titular'}
          photos={photos}
        />
      </div>

      {/* Subtle Edge Corner Accents (wide desktop only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden 2xl:block absolute -top-4 left-[18%] w-[320px] h-[110px] p-[2px] bg-gradient-to-br from-amber-200/60 via-amber-500/50 to-zinc-900/80 pes-plate-top opacity-45"
      >
        <div className="w-full h-full pes-hex-mesh pes-plate-top opacity-95" />
      </div>

      {/* Top Bar: Brand + Compact Direct Utilities + User Profile */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 pt-3.5 pb-2">
        <WagnerBrandLogo compact />

        <div className="flex flex-wrap items-center gap-2">
          {/* Desktop Direct Utility Bar */}
          <div className="hidden md:flex flex-wrap items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              data-testid="menu-util-draft"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('draft');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/85 hover:bg-emerald-900 border border-emerald-400/50 text-xs font-bold text-emerald-200 hover:text-white cursor-pointer transition-colors whitespace-nowrap shadow-lg"
            >
              <Users className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              Draft 1 vs 1
            </button>

            {onStartTutorial && (
              <button
                type="button"
                data-testid="menu-util-tutorial"
                onClick={() => {
                  soundFx.menuConfirm(soundEnabled);
                  onStartTutorial();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-sky-400/40 hover:border-sky-400/75 text-xs font-semibold text-sky-200 hover:text-white cursor-pointer transition-colors whitespace-nowrap shadow-lg"
              >
                <GraduationCap className="w-3.5 h-3.5 text-sky-300 shrink-0" />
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
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-white/15 hover:border-amber-400/50 text-xs font-semibold text-zinc-200 hover:text-amber-200 cursor-pointer transition-colors whitespace-nowrap shadow-lg"
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Trofeos
            </button>

            <button
              type="button"
              data-testid="menu-util-settings"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                onNavigate('settings');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-white/15 hover:border-amber-400/50 text-xs font-semibold text-zinc-200 hover:text-amber-200 cursor-pointer transition-colors whitespace-nowrap shadow-lg"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Opciones
            </button>

            <button
              type="button"
              data-testid="open-community-support-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                setShowCommunityModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-amber-400/35 hover:border-amber-400/70 text-xs font-semibold text-amber-200 hover:text-amber-100 cursor-pointer transition-colors whitespace-nowrap shadow-lg"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Redes y Apoyo
            </button>

            {onOpenIntro && (
              <button
                type="button"
                data-testid="open-creator-intro-btn"
                onClick={onOpenIntro}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-white/15 hover:border-amber-400/50 text-xs font-semibold text-zinc-200 hover:text-amber-200 cursor-pointer transition-colors whitespace-nowrap shadow-lg"
              >
                <Heart className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                Creador
              </button>
            )}

            {!runningLocally && (
              <>
                <button
                  type="button"
                  disabled={downloadingPc}
                  onClick={handleQuickDownload}
                  className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 hover:bg-zinc-900 border border-amber-400/45 text-xs font-bold text-amber-300 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap shadow-lg"
                >
                  <HardDriveDownload className="w-3.5 h-3.5 shrink-0" />
                  {downloadingPc ? 'Preparando...' : 'Offline'}
                </button>
                <PWAInstallButton compact />
              </>
            )}
          </div>

          {cloudAccount && <CloudAccountBar variant="compact" {...cloudAccount} />}

          {/* User Profile Pill */}
          <div className="bg-black/80 backdrop-blur-sm border border-amber-400/40 rounded-xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center gap-2.5 shadow-xl">
            {playerAvatarSrc ? (
              <img
                src={playerAvatarSrc}
                alt={profile.name}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover border border-amber-400/70 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-zinc-900 border border-amber-400/50 flex items-center justify-center font-display text-base sm:text-lg font-bold text-amber-300 shrink-0">
                {profile.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-white truncate max-w-[95px] sm:max-w-[140px]">
                  {profile.name}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('onboarding')}
                  className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                >
                  Cambiar
                </button>
              </div>
              <div className="text-[10px] sm:text-[11px] text-zinc-300 whitespace-nowrap truncate max-w-[145px] sm:max-w-[200px]">
                {activeDeckResolved.deck?.name ?? 'Plantel Titular'} · DT{' '}
                {activeDeckResolved.coach.name}
              </div>
            </div>
            <div className="pl-2 border-l border-white/15 text-center tabular-nums hidden sm:block">
              <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Cartas</div>
              <div className="font-display text-lg font-bold text-amber-400 leading-none mt-0.5">
                {profile.unlockedCardIds.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      {cloudAccount?.cloudError && (
        <div className="relative z-20 mx-auto max-w-2xl mt-2 px-4">
          <div className="px-3.5 py-2 rounded-xl bg-rose-950/90 border border-rose-500/45 text-xs text-rose-200 flex items-center justify-between gap-3 shadow-lg">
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
        <div className="relative z-20 mx-auto mt-2 px-4 py-1.5 rounded-lg bg-emerald-950/90 border border-emerald-500/50 text-xs font-semibold text-emerald-300 shadow-lg">
          {downloadFeedback}
        </div>
      )}

      {/* MOBILE FIRST HUB (< md): 3 Clear Primary Action Cards + Compact Utilities */}
      <main className="relative z-20 flex-1 flex flex-col justify-end md:pointer-events-none px-4 pb-5 pt-3 md:p-0">
        <div className="md:hidden w-full max-w-md mx-auto space-y-3 my-auto">
          {/* Active Deck Quick Summary */}
          <div className="rounded-xl bg-black/75 border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                Tu Mazo Titular
              </div>
              <div className="font-display text-sm font-bold text-white truncate">
                {activeDeckResolved.deck?.name ?? 'Plantel Titular'} · DT {activeDeckResolved.coach.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('decks')}
              className="px-3 py-1.5 min-h-[36px] rounded-lg bg-zinc-900 border border-amber-400/45 text-amber-300 text-xs font-bold shrink-0 cursor-pointer"
            >
              Editar
            </button>
          </div>

          {hasSavedMatch && (
            <button
              type="button"
              data-testid="mobile-resume-match-btn"
              onClick={onResumeMatch}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 border border-emerald-300/60 text-white font-display text-base font-bold uppercase tracking-wider flex items-center justify-between shadow-lg cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Reanudar Partido en Curso
              </span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {/* 3 Primary Pillars (Mobile Cards) */}
          <nav aria-label="Menú principal móvil" className="space-y-2.5">
            {pillars.map((item) => {
              const IconComp = item.icon;
              const isPrimary = item.id === 'torre';
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`mobile-pillar-${item.id}`}
                  data-start={isPrimary ? 'true' : undefined}
                  onClick={item.onSelect}
                  className={`w-full min-h-[72px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer shadow-xl ${
                    isPrimary
                      ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 border-amber-200 text-stone-950'
                      : 'bg-zinc-950/92 border-amber-400/35 hover:border-amber-400 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isPrimary
                          ? 'bg-stone-950/15 text-stone-950'
                          : 'bg-amber-500/15 border border-amber-400/35 text-amber-300'
                      }`}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-xl font-black uppercase tracking-wide leading-tight">
                        {item.shortLabel}
                      </div>
                      <div
                        className={`text-xs truncate ${
                          isPrimary ? 'text-stone-900 font-semibold' : 'text-zinc-300'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 shrink-0 ${
                      isPrimary ? 'text-stone-950' : 'text-amber-300'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Direct Secondary Play & Utility Grid (Mobile) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              data-testid="mobile-util-draft"
              onClick={() => onNavigate('draft')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-950/85 border border-emerald-400/45 text-xs font-bold text-emerald-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-300 shrink-0" />
              Draft 1 vs 1
            </button>
            {onStartTutorial && (
              <button
                type="button"
                data-testid="mobile-util-tutorial"
                onClick={onStartTutorial}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-sky-950/80 border border-sky-400/40 text-xs font-bold text-sky-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-sky-300 shrink-0" />
                Tutorial
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-zinc-950/90 border border-white/15 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              Trofeos y Números
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-zinc-950/90 border border-white/15 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-amber-400 shrink-0" />
              {isEditorEnabled() ? 'Opciones y Editor' : 'Opciones'}
            </button>
            <button
              type="button"
              data-testid="mobile-community-support-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                setShowCommunityModal(true);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl bg-zinc-950/90 border border-amber-400/35 text-xs font-semibold text-amber-200 flex items-center justify-center gap-2 cursor-pointer ${
                onOpenIntro ? '' : 'col-span-2'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-amber-400 shrink-0" />
              Redes y Apoyo
            </button>
            {onOpenIntro && (
              <button
                type="button"
                onClick={onOpenIntro}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-zinc-950/90 border border-white/15 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-amber-400 shrink-0" />
                Carta del Creador
              </button>
            )}
          </div>
        </div>
      </main>

      {/* DESKTOP PES 2013 METALLIC RIBBON BAR (md+): 3 Crystal-Clear Pillars */}
      <footer className="hidden md:block relative z-20 w-full pb-4 px-6 lg:px-10">
        {hasSavedMatch && (
          <div className="max-w-[1160px] mx-auto mb-3 flex justify-end">
            <button
              type="button"
              data-testid="desktop-resume-match-btn"
              onClick={onResumeMatch}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 border border-emerald-300/70 text-white font-display text-sm font-bold uppercase tracking-wider shadow-xl cursor-pointer transition-transform hover:scale-[1.01]"
            >
              <RotateCcw className="w-4 h-4" />
              Reanudar Partido en Curso
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav
          aria-label="Menú principal"
          className="max-w-[1160px] mx-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.92)]"
        >
          <div className="p-[2px] pes-ribbon-shape bg-gradient-to-r from-amber-200 via-amber-400/90 to-zinc-500/80">
            <div className="pes-ribbon-shape relative overflow-hidden bg-gradient-to-r from-[#1a150b] via-[#0e0e11] to-[#08080a]">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 right-0 w-2/3 pes-hex-mesh opacity-60 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"
              />

              <div className="relative z-10 flex items-stretch pl-10 pr-8 py-3 gap-6">
                <div className="flex flex-col items-center justify-center min-w-[112px] pr-5 border-r border-amber-400/25 shrink-0">
                  <div
                    key={`emblem-${activePillar.id}`}
                    className="flex flex-col items-center anim-pes-showcase"
                  >
                    <ActiveCategoryIcon className="w-11 h-11 text-amber-300 drop-shadow-[0_0_12px_rgba(250,204,21,0.45)]" />
                    <span className="mt-1 text-[10px] font-bold tracking-[0.24em] text-zinc-200 uppercase">
                      {activePillar.category}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="flex items-baseline justify-between gap-4 pb-1.5 border-b border-amber-400/25">
                    <div
                      key={`title-${activePillar.id}`}
                      className="flex items-center gap-3 anim-pes-showcase min-w-0"
                    >
                      <h2 className="font-display text-2xl lg:text-3xl font-bold text-white uppercase tracking-wider leading-none truncate drop-shadow">
                        {activePillar.title}
                      </h2>
                      {activePillar.badge && (
                        <span className="text-xs font-bold text-amber-300 uppercase tracking-wider whitespace-nowrap">
                          · {activePillar.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-400 tracking-wide whitespace-nowrap">
                      ← / → Elegir · Enter Entrar
                    </span>
                  </div>

                  {/* 3 Clean Primary Pillars */}
                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {pillars.map((item) => {
                      const IconComp = item.icon;
                      const isActive = item.id === activePillar.id;
                      const isTower = item.id === 'torre';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`menu-pillar-${item.id}`}
                          data-start={isTower ? 'true' : undefined}
                          onMouseEnter={() => handleActivateHover(item.id)}
                          onFocus={() => handleActivateHover(item.id)}
                          onClick={item.onSelect}
                          className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            isActive
                              ? 'bg-gradient-to-r from-amber-400/20 via-amber-500/15 to-zinc-900/80 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                              : 'bg-zinc-950/65 border-white/10 text-zinc-300 hover:border-amber-400/45 hover:text-white'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-transform ${
                              isActive
                                ? 'bg-amber-500 text-stone-950 scale-105'
                                : 'bg-zinc-900 text-amber-300 group-hover:scale-105'
                            }`}
                          >
                            <IconComp className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display text-base font-bold uppercase tracking-wide leading-tight truncate">
                              {item.shortLabel}
                            </div>
                            <div className="text-[11px] text-zinc-300 truncate">
                              {item.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-10 pt-2 text-xs">
            <p className="text-zinc-100 font-medium drop-shadow truncate">
              {activePillar.description}
            </p>
            <span className="text-zinc-400 whitespace-nowrap shrink-0">
              Wagner Cartas · {catalog.clubs.length} Clubes · {catalog.players.length} Futbolistas
            </span>
          </div>
        </nav>
      </footer>

      <CommunitySupportModal
        isOpen={showCommunityModal}
        onClose={() => setShowCommunityModal(false)}
        onOpenCreatorLetter={onOpenIntro}
      />
    </div>
  );
};
