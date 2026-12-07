import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpenText,
  HeartHandshake,
  Play,
  ShieldAlert,
  Shuffle,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { WAGNER_COMMUNITY } from '../data/communityLinks';
import { Club } from '../types/game';
import { getWagnerTheme } from '../utils/clubTheme';
import { CloudAccountBar, CloudAccountStateProps } from './CloudAccountBar';
import { ClubCrest } from './ClubCrest';
import {
  CommunityChannelsGrid,
  CommunityLegalAndSaveNotices,
  QuickFeedbackForm,
} from './CommunitySupportModal';
import { WagnerBrandLogo } from './WagnerBrandLogo';

interface CreatorIntroScreenProps {
  hasActiveProfile: boolean;
  activeProfileName?: string;
  clubs?: Club[];
  cloudAccount?: CloudAccountStateProps;
  onQuickStartProfile?: (params: { name: string; clubScope: string }) => void;
  onEnterGame: () => void;
  onChooseProfile?: () => void;
}

export const CreatorIntroScreen: React.FC<CreatorIntroScreenProps> = ({
  hasActiveProfile,
  activeProfileName,
  clubs = [],
  cloudAccount,
  onQuickStartProfile,
  onEnterGame,
  onChooseProfile,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [showFullLetter, setShowFullLetter] = useState(false);
  const theme = getWagnerTheme();

  const isQuickWelcome = !hasActiveProfile && Boolean(onQuickStartProfile);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (trimmed.length < 2) {
      setNameError('Escribí tu nombre o apodo (al menos 2 letras).');
      return;
    }
    setNameError(null);
    onQuickStartProfile?.({ name: trimmed, clubScope: 'all' });
  };

  return (
    <div
      data-testid="creator-intro-screen"
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-[#09090b] text-[#f5efe6]"
      style={{ backgroundImage: theme.heroGlowBg }}
    >
      {/* Top Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 lg:px-12 pt-4 pb-3 border-b border-amber-500/20 bg-black/50">
        <WagnerBrandLogo
          compact
          subtitle={
            isQuickWelcome
              ? 'Álbum y Duelos de Fútbol Argentino'
              : 'Carta del Creador · Proyecto Artesanal Argentino'
          }
        />
        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden lg:inline text-xs font-medium text-amber-200/85">
            100% Gratuito · Sin fines de lucro · Tres generaciones de fútbol
          </span>
          {cloudAccount && <CloudAccountBar variant="compact" {...cloudAccount} />}
        </div>
      </header>
      {cloudAccount?.cloudError && (
        <div className="relative z-10 max-w-5xl w-full mx-auto px-4 pt-3">
          <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-2">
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

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 lg:px-10 py-4 sm:py-7">
        {isQuickWelcome ? (
          <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
            {/* Primary 1-Step Entry Card (first on mobile so CTA is visible without scrolling!) */}
            <form
              onSubmit={handleQuickSubmit}
              className="order-1 lg:order-2 lg:col-span-7 obsidian-panel rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-4 border border-amber-400/45 shadow-2xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-400">
                    <HeartHandshake className="w-4 h-4 shrink-0" />
                    <span>Entrada Rápida · 1 Solo Paso</span>
                  </div>
                  <button
                    type="button"
                    data-testid="open-creator-letter-modal-btn"
                    onClick={() => setShowFullLetter(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
                  >
                    <BookOpenText className="w-3.5 h-3.5" />
                    Carta del Creador
                  </button>
                </div>

                <div>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
                    Bienvenido a Wagner Cartas
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    Poné tu nombre, recibí tu <strong className="text-amber-200">Combinado Inicial Mixto</strong> de los {clubs.length || 8} clubes y salí directo a la cancha con el tutorial del <strong className="text-amber-200">Abuelo Horacio</strong>.
                  </p>
                </div>

                {/* Name input */}
                <div>
                  <label
                    htmlFor="quick-player-name"
                    className="block text-xs sm:text-sm font-bold text-zinc-100 mb-1.5"
                  >
                    1. ¿Cómo querés llamarte?
                  </label>
                  <input
                    id="quick-player-name"
                    data-testid="quick-player-name-input"
                    type="text"
                    maxLength={24}
                    value={playerName}
                    onChange={(e) => {
                      setPlayerName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    placeholder="Ej.: Horacio, Mateo, Carlos..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 text-base"
                  />
                  {nameError && (
                    <p className="mt-1.5 text-xs sm:text-sm text-rose-400 font-semibold">
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Mixed Starter Pool Showcase (No single-club unlock shortcut) */}
                <div
                  data-testid="quick-mixed-starter-card"
                  className="rounded-xl bg-zinc-950/90 border border-amber-400/35 p-3.5 sm:p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-200">
                      <Shuffle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>2. Combinado Inicial Mixto (30 Cartas + DT)</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300">
                      Equilibrado
                    </span>
                  </div>

                  {clubs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 py-1">
                      {clubs.map((club) => (
                        <div
                          key={club.id}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900/90 border border-white/10"
                          title={club.name}
                        >
                          <ClubCrest club={club} size={18} />
                          <span className="text-[11px] font-bold text-zinc-200">
                            {club.shortName}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Arrancás con un plantel aleatorio balanceado de todos los clubes para jugar al instante. Para sumar las figuras de tu equipo favorito, conquistá{' '}
                    <strong className="text-amber-300">La Torre</strong> o el{' '}
                    <strong className="text-amber-300">Modo Historia</strong> (o jugá libre en{' '}
                    <strong className="text-emerald-300">Draft 1 vs 1</strong>).
                  </p>
                </div>
              </div>

              {/* Giant Primary CTA */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <button
                  type="submit"
                  data-start="true"
                  data-testid="creator-enter-game-btn"
                  className={`w-full py-3.5 sm:py-4 px-5 rounded-xl font-display text-lg sm:text-2xl font-black uppercase tracking-wider inline-flex items-center justify-center gap-2.5 shadow-[0_14px_34px_rgba(245,158,11,0.35)] cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] ${theme.primaryBtn}`}
                >
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                  <span>¡Entrar y Jugar Tutorial!</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                {onChooseProfile && (
                  <button
                    type="button"
                    data-testid="creator-advanced-onboarding-btn"
                    onClick={onChooseProfile}
                    className="w-full py-2 px-4 rounded-xl bg-zinc-900/75 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                    Opciones avanzadas (subir foto, elegir ranura o draft mixto de 30 cartas)
                  </button>
                )}
              </div>
            </form>

            {/* Warm Editorial Visual Column (second on mobile, left on desktop) */}
            <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-between rounded-2xl overflow-hidden border border-amber-400/30 bg-[#120e0a] shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-video w-full bg-gradient-to-br from-[#231911] via-[#120d09] to-[#09090b]">
                {!imgFailed ? (
                  <img
                    src={GAME_ASSETS.creatorWelcomeGenerations}
                    alt="Abuelo, padre y nieto compartiendo un álbum de figuritas de fútbol argentino"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Users className="w-12 h-12 text-amber-300/80 mb-2" />
                    <p className="font-display text-xl font-bold text-amber-200">
                      De generación en generación
                    </p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"
                />
              </div>

              <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                    Un puente entre generaciones
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight mt-1">
                    Un álbum vivo para recordar y jugar en familia
                  </h2>
                  <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                    Hecho a puro corazón para que abuelos, padres y nietos compartan la historia y mística de nuestros clubes, gratis y sin vueltas.
                  </p>
                </div>

                <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5 flex items-start gap-2 text-[11px] text-zinc-300 leading-snug">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Homenaje hecho completamente solo y sin fines de lucro. Por consultas sobre imágenes:{' '}
                    <a
                      href={WAGNER_COMMUNITY.mailtoHref}
                      className="text-amber-300 underline font-semibold"
                    >
                      {WAGNER_COMMUNITY.email}
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Existing Full Creator Letter View (accessible from Main Menu anytime) */
          <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl overflow-hidden border border-amber-400/35 bg-[#120e0a] shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-video w-full bg-gradient-to-br from-[#231911] via-[#120d09] to-[#09090b]">
                {!imgFailed ? (
                  <img
                    src={GAME_ASSETS.creatorWelcomeGenerations}
                    alt="Abuelo, padre y nieto compartiendo un álbum de figuritas de fútbol argentino"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <Users className="w-14 h-14 text-amber-300/80 mb-3" />
                    <p className="font-display text-2xl font-bold text-amber-200">
                      De generación en generación
                    </p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none"
                />
              </div>

              <div className="px-5 pt-4 pb-3 bg-[#120e0a] border-t border-amber-500/15">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  Homenaje al Fútbol de Antes y de Siempre
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mt-1 [text-wrap:balance]">
                  Un álbum vivo para que ninguna historia quede olvidada
                </h1>
              </div>

              <div className="p-4 sm:p-5 bg-[#0e0c0a] border-t border-amber-500/20">
                <CommunityChannelsGrid compact />
              </div>
            </div>

            <article className="lg:col-span-6 obsidian-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 border border-amber-400/35">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Carta abierta a quienes aman el fútbol</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-none [text-wrap:balance]">
                  Bienvenidos a Wagner Cartas
                </h2>

                <div className="space-y-3 text-sm sm:text-[15px] text-zinc-200 leading-relaxed">
                  <p>
                    Armé este juego <strong className="text-white">completamente solo</strong> y a puro corazón porque siempre añoré a los jugadores viejos, esos cracks de otra época con códigos, potrero y mística de tribuna.
                  </p>
                  <p>
                    El fútbol cambió muchísimo, y mi sueño con este álbum es que sea un puente para <strong className="text-amber-200">conectar distintas generaciones</strong>: que un abuelo, un padre y un nieto puedan sentarse juntos, recordar ídolos de ayer y de hoy, y compartir un partido.
                  </p>
                  <p>
                    Este proyecto es <strong className="text-emerald-300">100% gratuito</strong>, no busco ningún beneficio económico con el acceso ni voy a cobrar por jugar: es para la gente que ama la pelota. Estoy abierto a recibir cualquier ayuda —consejos, ideas, ayuda de trabajo para mejorar el juego o un apoyo voluntario si nace de ustedes.
                  </p>
                </div>

                <CommunityLegalAndSaveNotices />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  data-start="true"
                  data-testid="creator-enter-game-btn"
                  onClick={onEnterGame}
                  className={`w-full py-4 px-6 rounded-xl font-display text-xl sm:text-2xl font-black uppercase tracking-wider inline-flex items-center justify-center gap-3 shadow-[0_14px_34px_rgba(245,158,11,0.35)] cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] ${theme.primaryBtn}`}
                >
                  <Play className="w-6 h-6 fill-current" />
                  <span>
                    {hasActiveProfile && activeProfileName
                      ? `Volver al Menú (${activeProfileName})`
                      : 'Entrar al Juego'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                {hasActiveProfile && onChooseProfile && (
                  <button
                    type="button"
                    data-testid="creator-switch-profile-btn"
                    onClick={onChooseProfile}
                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
                  >
                    Elegir o crear otro usuario
                  </button>
                )}
              </div>
            </article>
          </div>
        )}
      </main>

      {/* Full Creator Letter Modal (when opened from 1-step welcome) */}
      {showFullLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Carta completa del creador"
          onClick={() => setShowFullLetter(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="obsidian-panel max-w-2xl w-full max-h-[88vh] overflow-y-auto rounded-2xl border border-amber-400/50 p-5 sm:p-7 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Wagner Cartas · Proyecto Personal
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Carta del Creador
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowFullLetter(false)}
                aria-label="Cerrar carta"
                className="p-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-zinc-200 leading-relaxed">
              <p>
                Armé este juego <strong className="text-white">completamente solo</strong> y a puro corazón porque siempre añoré a los jugadores viejos, esos cracks de otra época con códigos, potrero y mística de tribuna.
              </p>
              <p>
                El fútbol cambió muchísimo, y mi sueño con este álbum es que sea un puente para <strong className="text-amber-200">conectar distintas generaciones</strong>: que un abuelo, un padre y un nieto puedan sentarse juntos, recordar ídolos de ayer y de hoy, y compartir un partido.
              </p>
              <p>
                Este proyecto es <strong className="text-emerald-300">100% gratuito</strong>, no busco ningún beneficio económico con el acceso ni voy a cobrar por jugar: es para la gente que ama la pelota. <strong className="text-amber-200">Siempre voy a estar dispuesto a recibir ayuda, consejos e ideas</strong> para mejorarlo juntos.
              </p>
            </div>

            <CommunityChannelsGrid compact />

            <QuickFeedbackForm />

            <CommunityLegalAndSaveNotices />

            <button
              type="button"
              onClick={() => setShowFullLetter(false)}
              className={`w-full py-3 rounded-xl font-bold text-sm cursor-pointer ${theme.primaryBtn}`}
            >
              Cerrar y Seguir
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
