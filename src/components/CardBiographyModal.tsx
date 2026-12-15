import React, { useEffect } from 'react';
import { History, Minus, Plus, Quote, Shirt, Trophy, X } from 'lucide-react';
import { getClubAssets } from '../data/assets';
import { resolveCardClub, resolveClubWithSpecial } from '../data/kioscoCatalog';
import { EFFECT_CATALOG, RARITY_LABELS } from '../data/newellsCatalog';
import { CatalogData, Coach, PlayerCardTemplate } from '../types/game';
import {
  isExternalHttpUrl,
  resolveCoachPortrait,
  resolvePlayerFallbackPortrait,
  resolvePlayerPortrait,
} from '../utils/portraitResolver';
import { ClubCrest } from './ClubCrest';
import { FootballCard } from './FootballCard';

export type InspectedBioTarget =
  | { kind: 'player'; card: PlayerCardTemplate }
  | { kind: 'coach'; coach: Coach };

interface CardBiographyModalProps {
  target: InspectedBioTarget;
  catalog: CatalogData;
  photos: Record<string, string>;
  isOwned?: boolean;
  deckCount?: number;
  maxCopies?: number;
  deckFull?: boolean;
  onAddToDeck?: (card: PlayerCardTemplate) => void;
  onRemoveFromDeck?: (cardId: string) => void;
  onClose: () => void;
}

export const CardBiographyModal: React.FC<CardBiographyModalProps> = ({
  target,
  catalog,
  photos,
  isOwned,
  deckCount,
  maxCopies = 2,
  deckFull = false,
  onAddToDeck,
  onRemoveFromDeck,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (target.kind === 'player') {
    const { card } = target;
    const club = resolveCardClub(catalog, card) ?? catalog.clubs[0];
    const season = catalog.seasons.find((s) => s.id === card.seasonId);
    const clubAssets = getClubAssets(club?.id);
    const photoUrl = resolvePlayerPortrait(
      photos,
      card.id,
      card.photoId,
      clubAssets.defaultPlayerPortrait,
    );

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Historia de ${card.name}`}
        data-testid="card-biography-modal"
        onClick={onClose}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-w-2xl w-full my-auto rounded-2xl border-2 border-[#c8a355]/70 bg-[#1a140f] text-[#f5ebd6] shadow-[0_28px_70px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          {/* Editorial Top Strip */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#120d0a] border-b border-[#c8a355]/25">
            <div className="flex items-center gap-2.5 min-w-0">
              {club && <ClubCrest club={club} size={26} />}
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 truncate">
                  {club?.shortName} · {season?.label ?? club?.name} · {RARITY_LABELS[card.rarity]}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-black text-white uppercase leading-tight truncate">
                  {card.name}
                </h2>
              </div>
            </div>
            <button
              type="button"
              data-testid="close-bio-modal-btn"
              onClick={onClose}
              aria-label="Cerrar historia"
              className="w-10 h-10 rounded-lg bg-[#261d15] hover:bg-[#3a2b1e] border border-[#c8a355]/35 text-amber-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 max-h-[78dvh] overflow-y-auto">
            {/* Left: Physical Card Preview + Quick Deck Controls */}
            <div className="sm:col-span-5 flex flex-col items-center gap-3">
              <FootballCard
                size="md"
                name={card.name}
                position={card.position}
                aura={card.aura}
                attack={card.attack}
                defense={card.defense}
                effect={card.effect}
                effectDescription={card.effectDescription}
                rarity={card.rarity}
                photoUrl={photoUrl}
                fallbackPhotoUrl={resolvePlayerFallbackPortrait(
                  card.id,
                  clubAssets.defaultPlayerPortrait,
                )}
                club={club}
                showDescription
                holo
              />

              {typeof isOwned === 'boolean' && (
                <div className="text-xs font-semibold text-zinc-300">
                  Estado:{' '}
                  <span className={isOwned ? 'text-emerald-300' : 'text-zinc-400'}>
                    {isOwned ? 'En tu colección' : 'Todavía bloqueada'}
                  </span>
                </div>
              )}

              {(onAddToDeck || onRemoveFromDeck) && isOwned && (
                <div className="w-full max-w-[180px] flex items-center justify-between gap-2 bg-[#120d0a] border border-[#c8a355]/35 rounded-xl px-2.5 py-2">
                  <button
                    type="button"
                    disabled={!onRemoveFromDeck || (deckCount ?? 0) <= 0}
                    onClick={() => onRemoveFromDeck?.(card.id)}
                    aria-label={`Quitar copia de ${card.name}`}
                    className="w-9 h-9 rounded-lg bg-[#241b14] hover:bg-rose-900/70 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                    {deckCount ?? 0}/{maxCopies}
                  </span>
                  <button
                    type="button"
                    disabled={
                      !onAddToDeck || (deckCount ?? 0) >= maxCopies || deckFull
                    }
                    onClick={() => onAddToDeck?.(card)}
                    aria-label={`Agregar copia de ${card.name}`}
                    className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-stone-950 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Right: Biography Sections */}
            <div className="sm:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-amber-200 font-semibold border-b border-white/10 pb-2 tabular-nums">
                <span>{card.position}</span>
                <span>·</span>
                <span>Camiseta #{card.numberInSeason}</span>
                <span>·</span>
                <span>Aura {card.aura}</span>
                <span>·</span>
                <span>
                  ATQ {card.attack} / DEF {card.defense}
                </span>
              </div>

              {card.effect !== 'E0' && (
                <div className="rounded-xl bg-[#241b14] border border-amber-400/30 px-3 py-2 text-xs text-zinc-200 leading-snug">
                  <span className="font-bold text-amber-300">
                    {EFFECT_CATALOG[card.effect].name}:
                  </span>{' '}
                  {card.effectDescription}
                </div>
              )}

              {card.biography ? (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Historia y Por Qué Está Acá
                    </div>
                    <p
                      data-testid="modal-bio-story"
                      className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed"
                    >
                      {card.biography.bio}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                      <Shirt className="w-3.5 h-3.5" />
                      Camisetas que Defendió
                    </div>
                    <p
                      data-testid="modal-bio-trayectoria"
                      className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed"
                    >
                      {card.biography.trayectoria}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5" />
                      Vitrina · Qué Ganó
                    </div>
                    <p
                      data-testid="modal-bio-palmares"
                      className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed"
                    >
                      {card.biography.palmares}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#2a1f12] border border-[#c8a355]/45 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Quote className="w-3.5 h-3.5" />
                      Dato del Potrero · Recuerdo del Abuelo
                    </div>
                    <p
                      data-testid="modal-bio-potrero"
                      className="text-xs sm:text-[13px] text-amber-100 italic leading-relaxed"
                    >
                      “{card.biography.potreroFact}”
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3.5 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Contexto Histórico · {season?.tagline}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {season?.summary}
                  </p>
                  <p className="text-xs text-zinc-400 italic">
                    “{card.historicalNote}”
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Coach Biography View
  const { coach } = target;
  const club = resolveClubWithSpecial(catalog, coach.clubId) ?? catalog.clubs[0];
  const season = catalog.seasons.find((s) => s.id === coach.seasonId);
  const clubAssets = getClubAssets(club?.id);
  const portraitUrl = resolveCoachPortrait(
    photos,
    coach.id,
    coach.photoId,
    clubAssets.defaultCoachPortrait,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Historia de DT ${coach.name}`}
      data-testid="card-biography-modal"
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-2xl w-full my-auto rounded-2xl border-2 border-[#c8a355]/70 bg-[#1a140f] text-[#f5ebd6] shadow-[0_28px_70px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#120d0a] border-b border-[#c8a355]/25">
          <div className="flex items-center gap-2.5 min-w-0">
            {club && <ClubCrest club={club} size={26} />}
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 truncate">
                Director Técnico · {club?.shortName} · {season?.label}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-white uppercase leading-tight truncate">
                {coach.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-bio-modal-btn"
            onClick={onClose}
            aria-label="Cerrar historia"
            className="w-10 h-10 rounded-lg bg-[#261d15] hover:bg-[#3a2b1e] border border-[#c8a355]/35 text-amber-100 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 max-h-[78dvh] overflow-y-auto">
          <div className="sm:col-span-5 space-y-3">
            <div className="aspect-[3/3.6] w-full max-w-[200px] mx-auto rounded-2xl overflow-hidden border-2 border-[#c8a355]/60 bg-[#120d0a] shadow-xl relative">
              <img
                src={portraitUrl}
                alt={coach.name}
                referrerPolicy={isExternalHttpUrl(portraitUrl) ? 'no-referrer' : undefined}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent p-3">
                <div className="font-display text-lg font-bold text-white leading-tight">
                  {coach.name}
                </div>
                <div className="text-xs text-amber-300 font-semibold">
                  {coach.nickname}
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-[#120d0a] border border-sky-400/25 p-2.5 text-[11px] text-zinc-200 leading-snug">
              <strong className="text-sky-300 block mb-0.5">Órdenes del DT (1 Aura c/u):</strong>
              +1 Armadura acumulable o Ataque directo de 1 daño por turno.
            </div>
          </div>

          <div className="sm:col-span-7 space-y-2.5">
            {coach.biography ? (
              <>
                <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Historia y Por Qué Está Acá
                  </div>
                  <p
                    data-testid="modal-bio-story"
                    className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed"
                  >
                    {coach.biography.bio}
                  </p>
                </div>

                <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <Shirt className="w-3.5 h-3.5" />
                    Trayectoria como Jugador y DT
                  </div>
                  <p
                    data-testid="modal-bio-trayectoria"
                    className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed"
                  >
                    {coach.biography.trayectoria}
                  </p>
                </div>

                <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    Vitrina · Qué Ganó
                  </div>
                  <p
                    data-testid="modal-bio-palmares"
                    className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed"
                  >
                    {coach.biography.palmares}
                  </p>
                </div>

                <div className="rounded-xl bg-[#2a1f12] border border-[#c8a355]/45 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5" />
                    Dato del Potrero · Recuerdo del Abuelo
                  </div>
                  <p
                    data-testid="modal-bio-potrero"
                    className="text-xs sm:text-[13px] text-amber-100 italic leading-relaxed"
                  >
                    “{coach.biography.potreroFact}”
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-xl bg-[#120d0a] border border-white/10 p-3.5 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Generación {season?.label}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{season?.summary}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
