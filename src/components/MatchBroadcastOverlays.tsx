import React, { useState } from 'react';
import {
  Flag,
  History,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { findAnyPlayableCard, resolveCardClub } from '../data/kioscoCatalog';
import {
  classifyCombatLogEntry,
  CombatHistoryCategory,
  MatchCinematicBanner,
} from '../engine/matchInteractions';
import {
  CatalogData,
  Club,
  Coach,
  CombatLogEntry,
  PlayerCardTemplate,
} from '../types/game';
import { ClubTheme } from '../utils/clubTheme';
import {
  isExternalHttpUrl,
  resolveCoachFallbackPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';

export type MatchRevealPayload =
  | {
      kind: 'player';
      template: PlayerCardTemplate;
      actorLabel: string;
      isSpell?: boolean;
      club?: Club;
    }
  | {
      kind: 'coach';
      coach: Coach;
      coachPhoto: string;
      actionLabel: string;
      actionDetail: string;
      actorLabel: string;
      theme: ClubTheme;
    };

interface MatchVersusOverlayProps {
  p1Name: string;
  p1Coach: Coach;
  p1Club?: Club;
  p1Theme: ClubTheme;
  p1CoachPhoto: string;
  p2Name: string;
  p2Coach: Coach;
  p2Club?: Club;
  p2Theme: ClubTheme;
  p2CoachPhoto: string;
  stadiumClub?: Club;
  modeLabel: string;
  onSkip: () => void;
}

export const MatchVersusOverlay: React.FC<MatchVersusOverlayProps> = ({
  p1Name,
  p1Coach,
  p1Club,
  p1Theme,
  p1CoachPhoto,
  p2Name,
  p2Coach,
  p2Club,
  p2Theme,
  p2CoachPhoto,
  stadiumClub,
  modeLabel,
  onSkip,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentación del partido"
      data-testid="match-vs-overlay"
      onClick={onSkip}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-between px-4 sm:px-8 py-6 sm:py-10 bg-black/95 overflow-hidden cursor-pointer select-none"
    >
      {/* Club Split Gradient Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background: `radial-gradient(circle at 22% 50%, ${p1Club?.primaryColor ?? '#dc2626'}55 0%, transparent 52%), radial-gradient(circle at 78% 50%, ${p2Club?.primaryColor ?? '#1d4ed8'}55 0%, transparent 52%)`,
        }}
      />

      {/* Top Broadcast Header */}
      <div className="relative z-10 flex flex-col items-center gap-1.5 text-center anim-card-slam">
        <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/70 text-amber-300 text-[11px] font-black uppercase tracking-widest shadow-lg">
          {modeLabel}
        </span>
        {stadiumClub?.stadiumName && (
          <div className="text-xs sm:text-sm font-semibold text-zinc-300 tracking-wide">
            {stadiumClub.stadiumName}
          </div>
        )}
      </div>

      {/* Main Split Matchup */}
      <div className="relative z-10 w-full max-w-4xl grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8 my-auto">
        {/* Player 1 / Bottom Club */}
        <div className="flex flex-col items-center text-center anim-reveal-card">
          <div className="flex items-center gap-2 mb-2">
            <ClubCrest club={p1Club} size={40} />
            <span className="hidden sm:inline font-display text-sm font-black uppercase tracking-wider text-amber-300">
              {p1Club?.shortName ?? p1Club?.name ?? 'Local'}
            </span>
          </div>
          <div
            className={`w-24 h-28 sm:w-32 sm:h-36 rounded-[50%_50%_42%_42%] border-4 overflow-hidden shadow-[0_0_32px_rgba(0,0,0,0.9)] ${
              p1Theme.isCentral ? 'border-yellow-400' : 'border-amber-400'
            }`}
          >
            <img
              src={p1CoachPhoto}
              alt={p1Coach.name}
              decoding="async"
              referrerPolicy={isExternalHttpUrl(p1CoachPhoto) ? 'no-referrer' : undefined}
              onError={(e) => {
                const fallback = resolveCoachFallbackPortrait(
                  p1Coach.id,
                  getClubAssets(p1Club?.id).defaultCoachPortrait,
                );
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="mt-2.5 font-display text-lg sm:text-2xl font-black text-white leading-tight">
            {p1Coach.name}
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-amber-300 uppercase tracking-wider mt-0.5">
            {p1Name}
          </div>
        </div>

        {/* Center VS Medallion */}
        <div className="flex flex-col items-center justify-center px-1">
          <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 border-2 border-white/80 flex items-center justify-center shadow-[0_0_40px_rgba(251,191,36,0.55)]">
            <span className="font-display text-2xl sm:text-4xl font-black italic text-stone-950 tracking-tighter">
              VS
            </span>
          </div>
        </div>

        {/* Player 2 / Top Rival Club */}
        <div className="flex flex-col items-center text-center anim-reveal-card">
          <div className="flex items-center gap-2 mb-2">
            <ClubCrest club={p2Club} size={40} />
            <span className="hidden sm:inline font-display text-sm font-black uppercase tracking-wider text-zinc-200">
              {p2Club?.shortName ?? p2Club?.name ?? 'Visitante'}
            </span>
          </div>
          <div
            className={`w-24 h-28 sm:w-32 sm:h-36 rounded-[50%_50%_42%_42%] border-4 overflow-hidden shadow-[0_0_32px_rgba(0,0,0,0.9)] ${
              p2Theme.isCentral ? 'border-blue-500' : 'border-red-500'
            }`}
          >
            <img
              src={p2CoachPhoto}
              alt={p2Coach.name}
              decoding="async"
              referrerPolicy={isExternalHttpUrl(p2CoachPhoto) ? 'no-referrer' : undefined}
              onError={(e) => {
                const fallback = resolveCoachFallbackPortrait(
                  p2Coach.id,
                  getClubAssets(p2Club?.id).defaultCoachPortrait,
                );
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="mt-2.5 font-display text-lg sm:text-2xl font-black text-white leading-tight">
            {p2Coach.name}
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-zinc-300 uppercase tracking-wider mt-0.5">
            {p2Name.toLowerCase().includes(p2Coach.name.toLowerCase())
              ? p2Club?.name ?? 'Director Técnico Rival'
              : p2Name}
          </div>
        </div>
      </div>

      {/* Bottom Tap-to-Skip Prompt */}
      <button
        type="button"
        data-testid="skip-vs-btn"
        onClick={(e) => {
          e.stopPropagation();
          onSkip();
        }}
        className="relative z-10 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-zinc-200 text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
      >
        Tocá para continuar
      </button>
    </div>
  );
};

export const MatchCinematicBannerOverlay: React.FC<{
  banner: MatchCinematicBanner | null;
}> = ({ banner }) => {
  if (!banner) return null;

  const isGolazo = banner.tone === 'golazo';
  return (
    <div
      key={banner.id}
      data-testid="match-cinematic-banner"
      aria-live="assertive"
      className={`pointer-events-none fixed top-[74px] sm:top-24 left-1/2 z-50 anim-cinematic-banner max-w-[calc(100vw-24px)] px-5 sm:px-7 py-2 sm:py-2.5 rounded-2xl border-2 shadow-[0_14px_44px_rgba(0,0,0,0.9)] text-center ${
        isGolazo
          ? 'bg-gradient-to-r from-red-900/95 via-amber-600/95 to-red-900/95 border-amber-300 text-white'
          : 'bg-gradient-to-r from-amber-700/95 via-amber-500/95 to-amber-700/95 border-amber-100 text-stone-950'
      }`}
    >
      <div className="flex items-center justify-center gap-2 font-display text-base sm:text-2xl font-black uppercase tracking-wider whitespace-nowrap">
        {isGolazo ? (
          <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200 shrink-0" />
        ) : (
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-stone-950 shrink-0" />
        )}
        <span>{banner.title}</span>
      </div>
      <div
        className={`text-[11px] sm:text-xs font-bold truncate ${
          isGolazo ? 'text-amber-100' : 'text-stone-900'
        }`}
      >
        {banner.subtitle}
      </div>
    </div>
  );
};

interface MatchCardRevealOverlayProps {
  reveal: MatchRevealPayload | null;
  catalog: CatalogData;
  photos: Record<string, string>;
  fallbackClub?: Club;
}

export const MatchCardRevealOverlay: React.FC<MatchCardRevealOverlayProps> = ({
  reveal,
  catalog,
  photos,
  fallbackClub,
}) => {
  if (!reveal) return null;

  if (reveal.kind === 'coach') {
    return (
      <>
        {/* Desktop Floating Coach Reveal */}
        <div
          data-testid="match-reveal-overlay"
          className="hidden desktop-tall:block pointer-events-none fixed left-20 top-1/2 -translate-y-1/2 z-40 anim-reveal-card"
        >
          <div
            className={`obsidian-panel w-56 rounded-2xl p-3 border-2 shadow-2xl text-center ${reveal.theme.accentBorder}`}
          >
            <div className={`text-[10px] font-black uppercase mb-1 ${reveal.theme.accentText}`}>
              {reveal.actorLabel}
            </div>
            <img
              src={reveal.coachPhoto}
              alt={reveal.coach.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover mx-auto border border-amber-400/60"
            />
            <div className="font-display text-base font-bold text-white mt-1.5">
              {reveal.actionLabel}
            </div>
            <p className="text-[11px] text-zinc-300 mt-1 leading-snug">
              {reveal.actionDetail}
            </p>
          </div>
        </div>

        {/* Mobile Compact Coach Reveal */}
        <div className="desktop-tall:hidden pointer-events-none fixed top-[68px] left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-sm anim-reveal-card">
          <div className="bg-black/92 border border-amber-400/75 rounded-xl px-3 py-2 shadow-2xl flex items-center gap-2.5">
            <img
              src={reveal.coachPhoto}
              alt={reveal.coach.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-lg object-cover border border-amber-400/60 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[9px] font-black uppercase text-amber-300 tracking-wider">
                {reveal.actorLabel} · {reveal.actionLabel}
              </div>
              <p className="text-[11px] text-zinc-200 truncate">{reveal.actionDetail}</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  const tpl = reveal.template;
  const resolvedClub = resolveCardClub(catalog, tpl) ?? reveal.club ?? fallbackClub;
  const clubDefaultImg = getClubAssets(resolvedClub?.id ?? tpl.clubId).defaultPlayerPortrait;
  const photoUrl = resolvePlayerPortrait(photos, tpl.id, tpl.photoId, clubDefaultImg);
  const fallbackPhotoUrl = resolvePlayerFallbackPortrait(tpl.id, clubDefaultImg);

  return (
    <>
      {/* Desktop Full Card / Spell Reveal */}
      <div
        data-testid="match-reveal-overlay"
        className="hidden desktop-tall:flex pointer-events-none fixed left-20 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-1.5 anim-reveal-card"
      >
        <span
          className={`px-3 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wider shadow-lg ${
            reveal.isSpell
              ? 'bg-violet-950/95 border-violet-300 text-violet-100'
              : 'bg-red-950/95 border-amber-300/80 text-amber-200'
          }`}
        >
          {reveal.actorLabel}
        </span>
        <FootballCard
          size="md"
          name={tpl.name}
          position={tpl.position}
          aura={tpl.aura}
          attack={tpl.attack}
          defense={tpl.defense}
          effect={tpl.effect}
          effectDescription={tpl.effectDescription}
          rarity={tpl.rarity}
          cardKind={tpl.cardKind}
          photoUrl={photoUrl}
          fallbackPhotoUrl={fallbackPhotoUrl}
          club={resolvedClub}
          showDescription
        />
      </div>

      {/* Mobile Compact Card / Spell Reveal */}
      <div className="desktop-tall:hidden pointer-events-none fixed top-[68px] left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-sm anim-reveal-card">
        <div
          className={`rounded-xl px-3 py-2 border-2 shadow-2xl flex items-center gap-2.5 ${
            reveal.isSpell
              ? 'bg-violet-950/95 border-violet-300/85 text-white'
              : 'bg-zinc-950/95 border-amber-400/80 text-white'
          }`}
        >
          <img
            src={photoUrl}
            alt={tpl.name}
            referrerPolicy={isExternalHttpUrl(photoUrl) ? 'no-referrer' : undefined}
            onError={(e) => {
              if (e.currentTarget.src !== fallbackPhotoUrl) {
                e.currentTarget.src = fallbackPhotoUrl;
              }
            }}
            className="w-11 h-12 rounded-lg object-cover object-top border border-white/25 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-black uppercase tracking-wider text-amber-300">
              {reveal.actorLabel} · A{tpl.aura}
            </div>
            <div className="font-display text-sm font-bold text-white truncate">
              {tpl.name}
            </div>
            <p className="text-[11px] text-zinc-200 line-clamp-2 leading-tight">
              {tpl.effectDescription}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

function CategoryIcon({
  category,
  className = 'w-3.5 h-3.5',
}: {
  category: CombatHistoryCategory;
  className?: string;
}) {
  switch (category) {
    case 'gol':
      return <Trophy className={className} />;
    case 'duel':
      return <Swords className={className} />;
    case 'spell':
      return <Wand2 className={className} />;
    case 'summon':
      return <UserPlus className={className} />;
    case 'coach':
      return <Shield className={className} />;
    default:
      return <Flag className={className} />;
  }
}

function getEntryPortrait(
  entry: CombatLogEntry,
  catalog: CatalogData,
  photos: Record<string, string>,
): { tpl: PlayerCardTemplate; img: string; fallback: string } | null {
  if (!entry.templateId) return null;
  const tpl = findAnyPlayableCard(catalog, entry.templateId);
  if (!tpl) return null;
  const defaultImg = getClubAssets(tpl.clubId).defaultPlayerPortrait;
  return {
    tpl,
    img: resolvePlayerPortrait(photos, tpl.id, tpl.photoId, defaultImg),
    fallback: resolvePlayerFallbackPortrait(tpl.id, defaultImg),
  };
}

interface MatchHistoryRailProps {
  entries: CombatLogEntry[];
  catalog: CatalogData;
  photos: Record<string, string>;
}

export const MatchHistoryRail: React.FC<MatchHistoryRailProps> = ({
  entries,
  catalog,
  photos,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const activeId = pinnedId ?? hoveredId;

  return (
    <div
      data-testid="desktop-history-rail"
      className="flex flex-col gap-1.5 bg-black/78 border border-amber-400/35 rounded-xl p-1.5 shadow-xl"
    >
      {entries.slice(0, 8).map((entry) => {
        const classified = classifyCombatLogEntry(entry);
        const portrait = getEntryPortrait(entry, catalog, photos);
        const isAi = entry.side === 'ai';
        const isPlayer = entry.side === 'player';
        const isOpen = activeId === entry.id;

        return (
          <div key={entry.id} className="relative">
            <button
              type="button"
              onMouseEnter={() => setHoveredId(entry.id)}
              onMouseLeave={() => setHoveredId((curr) => (curr === entry.id ? null : curr))}
              onClick={() => setPinnedId((curr) => (curr === entry.id ? null : entry.id))}
              aria-label={`Turno ${entry.turn}: ${classified.shortLabel}. ${entry.message}`}
              aria-expanded={isOpen}
              className={`relative w-10 h-10 rounded-lg border flex items-center justify-center overflow-hidden transition-transform hover:scale-110 cursor-pointer ${
                isOpen ? 'ring-2 ring-amber-300 scale-105' : ''
              } ${
                isAi
                  ? 'bg-red-950/90 border-red-400/70 text-red-200'
                  : isPlayer
                    ? 'bg-sky-950/90 border-sky-400/70 text-sky-200'
                    : 'bg-zinc-900 border-amber-400/50 text-amber-300'
              }`}
            >
              {portrait ? (
                <>
                  <img
                    src={portrait.img}
                    alt={portrait.tpl.name}
                    referrerPolicy={isExternalHttpUrl(portrait.img) ? 'no-referrer' : undefined}
                    onError={(e) => {
                      if (e.currentTarget.src !== portrait.fallback) {
                        e.currentTarget.src = portrait.fallback;
                      }
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-4 h-4 rounded-tl-md flex items-center justify-center text-white ${
                      classified.category === 'gol'
                        ? 'bg-amber-600'
                        : classified.category === 'spell'
                          ? 'bg-violet-700'
                          : isAi
                            ? 'bg-red-700'
                            : 'bg-sky-700'
                    }`}
                  >
                    <CategoryIcon category={classified.category} className="w-2.5 h-2.5" />
                  </span>
                </>
              ) : (
                <CategoryIcon category={classified.category} className="w-4 h-4" />
              )}
            </button>

            {isOpen && (
              <div
                data-testid="history-entry-popover"
                className="pointer-events-none absolute left-12 top-1/2 -translate-y-1/2 w-64 px-3 py-2.5 rounded-xl bg-black/95 border border-amber-400/75 text-xs text-zinc-100 shadow-2xl z-50 flex items-start gap-2.5"
              >
                {portrait && (
                  <img
                    src={portrait.img}
                    alt={portrait.tpl.name}
                    referrerPolicy={isExternalHttpUrl(portrait.img) ? 'no-referrer' : undefined}
                    className="w-9 h-11 rounded-md object-cover object-top border border-white/20 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-black">
                      T{entry.turn}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      {classified.shortLabel}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-zinc-100">{entry.message}</p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

interface MobileHistoryDrawerProps {
  open: boolean;
  entries: CombatLogEntry[];
  catalog: CatalogData;
  photos: Record<string, string>;
  onClose: () => void;
}

export const MobileHistoryDrawer: React.FC<MobileHistoryDrawerProps> = ({
  open,
  entries,
  catalog,
  photos,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Historial de jugadas"
      data-testid="mobile-history-drawer"
      onClick={onClose}
      className="desktop-tall:hidden fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="obsidian-panel w-full max-w-md max-h-[75dvh] rounded-2xl border border-amber-400/60 flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2 font-display text-base font-bold text-white uppercase tracking-wide">
            <History className="w-4 h-4 text-amber-400" />
            <span>Historial del Partido</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar historial"
            className="p-1.5 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 overflow-y-auto space-y-2">
          {entries.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-6">
              Todavía no hay jugadas registradas.
            </p>
          ) : (
            entries.slice(0, 16).map((entry) => {
              const classified = classifyCombatLogEntry(entry);
              const portrait = getEntryPortrait(entry, catalog, photos);
              const isAi = entry.side === 'ai';
              const isPlayer = entry.side === 'player';

              return (
                <div
                  key={entry.id}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border ${
                    isAi
                      ? 'bg-red-950/40 border-red-400/35'
                      : isPlayer
                        ? 'bg-sky-950/40 border-sky-400/35'
                        : 'bg-zinc-900/70 border-amber-400/30'
                  }`}
                >
                  {portrait ? (
                    <img
                      src={portrait.img}
                      alt={portrait.tpl.name}
                      referrerPolicy={isExternalHttpUrl(portrait.img) ? 'no-referrer' : undefined}
                      onError={(e) => {
                        if (e.currentTarget.src !== portrait.fallback) {
                          e.currentTarget.src = portrait.fallback;
                        }
                      }}
                      className="w-9 h-11 rounded-lg object-cover object-top border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-black/50 border border-white/15 flex items-center justify-center text-amber-300 shrink-0">
                      <CategoryIcon category={classified.category} className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-black/60 text-amber-300 text-[10px] font-black">
                        T{entry.turn}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        {classified.shortLabel}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-100 leading-snug">{entry.message}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
