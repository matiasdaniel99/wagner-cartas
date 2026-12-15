import React, { useState } from 'react';
import {
  BookOpen,
  Flame,
  HelpCircle,
  Play,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { EFFECT_GUIDE_ITEMS } from '../engine/tutorialEngine';
import { Club, PlayerCardTemplate } from '../types/game';
import { FootballCard } from './FootballCard';

interface CardAnatomySectionProps {
  sampleCard: PlayerCardTemplate;
  samplePhotoUrl?: string;
  sampleClub?: Club;
}

const CardAnatomySection: React.FC<CardAnatomySectionProps> = ({
  sampleCard,
  samplePhotoUrl,
  sampleClub,
}) => (
  <div className="rounded-2xl bg-zinc-950/90 border border-amber-400/35 p-3.5 sm:p-4 space-y-3">
    <div className="text-xs font-black uppercase tracking-wider text-amber-300">
      1. Cómo leer cada figurita
    </div>
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="shrink-0">
        <FootballCard
          size="md"
          name={sampleCard.name}
          position={sampleCard.position}
          aura={sampleCard.aura}
          attack={sampleCard.attack}
          defense={sampleCard.defense}
          effect={sampleCard.effect}
          effectDescription={sampleCard.effectDescription}
          rarity={sampleCard.rarity}
          photoUrl={samplePhotoUrl}
          club={sampleClub}
          showDescription
        />
      </div>

      <div className="flex-1 grid grid-cols-1 gap-2 w-full">
        <div className="rounded-xl bg-sky-950/50 border border-sky-400/40 px-3 py-2 flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-400 to-blue-800 border border-sky-200 text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
            {sampleCard.aura}
          </span>
          <div className="text-xs leading-snug text-zinc-200">
            <strong className="text-sky-300 block">Arriba izquierda · Costo de Aura</strong>
            Lo que gastás para jugarla. Cada turno ganás +1 cristal de Aura (de 1 hasta 10).
          </div>
        </div>

        <div className="rounded-xl bg-orange-950/50 border border-amber-400/40 px-3 py-2 flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-500 to-orange-800 border border-amber-200 text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
            {sampleCard.attack}
          </span>
          <div className="text-xs leading-snug text-zinc-200">
            <strong className="text-amber-300 block">Abajo izquierda · Ataque</strong>
            Cuán fuerte pega al chocar con una carta rival o al patear directo al DT enemigo.
          </div>
        </div>

        <div className="rounded-xl bg-blue-950/50 border border-sky-300/40 px-3 py-2 flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-600 to-blue-950 border border-sky-200 text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
            {sampleCard.defense}
          </span>
          <div className="text-xs leading-snug text-zinc-200">
            <strong className="text-sky-200 block">Abajo derecha · Defensa (Vida)</strong>
            El aguante del jugador en cancha. Si su Defensa llega a 0, sale lesionado.
          </div>
        </div>

        <div className="rounded-xl bg-amber-950/40 border border-amber-300/35 px-3 py-2 flex items-start gap-2.5">
          <Zap className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="text-xs leading-snug text-zinc-200">
            <strong className="text-amber-200 block">Centro · Habilidad Especial</strong>
            Cada jugador puede tener una habilidad (Carga ataca hoy, Provocar frena ataques, Grito ayuda al entrar).
          </div>
        </div>
      </div>
    </div>
  </div>
);

const CombatDamageSection: React.FC = () => (
  <div className="rounded-2xl bg-zinc-950/90 border border-rose-400/35 p-3.5 sm:p-4 space-y-3">
    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-300">
      <Swords className="w-4 h-4" />
      <span>2. ¿Cómo funciona el DAÑO entre cartas?</span>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center bg-black/50 border border-white/10 rounded-xl p-3 text-center">
      <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 p-2.5">
        <div className="text-[11px] font-bold text-emerald-300 uppercase">Tu Carta</div>
        <div className="font-display text-xl font-black text-white mt-0.5">
          2 ATQ · 2 DEF
        </div>
        <div className="text-[11px] text-zinc-300 mt-0.5">Pega 2 al rival</div>
      </div>

      <div className="flex flex-col items-center justify-center gap-1 py-1">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500 text-stone-950 font-black text-[11px] uppercase">
          <Swords className="w-3.5 h-3.5" />
          Choque Ida y Vuelta
        </div>
        <p className="text-[11px] text-zinc-300 leading-tight">
          ¡Las dos cartas se hacen daño al mismo tiempo!
        </p>
      </div>

      <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 p-2.5">
        <div className="text-[11px] font-bold text-rose-300 uppercase">Carta Rival</div>
        <div className="font-display text-xl font-black text-white mt-0.5">
          1 ATQ · 1 DEF
        </div>
        <div className="text-[11px] text-zinc-300 mt-0.5">Pega 1 de vuelta</div>
      </div>
    </div>

    <ul className="space-y-1.5 text-xs text-zinc-200 leading-relaxed">
      <li className="flex items-start gap-2">
        <span className="text-emerald-400 font-black">•</span>
        <span>
          <strong className="text-white">Resultado del ejemplo:</strong> la carta rival recibe 2 de daño → queda en <strong className="text-rose-300">0 DEF y sale de la cancha</strong>. Tu carta recibe 1 de contraataque → sigue viva con <strong className="text-amber-300">1 DEF</strong> (marcado en rojo).
        </span>
      </li>
      <li className="flex items-start gap-2">
        <span className="text-amber-400 font-black">•</span>
        <span>
          <strong className="text-white">Las heridas no se curan solas:</strong> el daño queda de un turno al otro.
        </span>
      </li>
      <li className="flex items-start gap-2">
        <span className="text-sky-400 font-black">•</span>
        <span>
          <strong className="text-white">Precalentamiento (Zzz):</strong> toda carta sin <em>Carga</em> espera 1 turno antes de atacar.
        </span>
      </li>
    </ul>
  </div>
);

interface TutorialAnatomyModalProps {
  sampleCard: PlayerCardTemplate;
  samplePhotoUrl?: string;
  sampleClub?: Club;
  onStartPitch: () => void;
  onSkipTutorial: () => void;
}

export const TutorialAnatomyModal: React.FC<TutorialAnatomyModalProps> = ({
  sampleCard,
  samplePhotoUrl,
  sampleClub,
  onStartPitch,
  onSkipTutorial,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Cómo leer las cartas y el daño"
    data-testid="tutorial-anatomy-modal"
    className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
  >
    <div className="obsidian-panel max-w-3xl w-full max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-amber-400/70 p-4 sm:p-6 space-y-4 shadow-[0_0_50px_rgba(245,158,11,0.3)] my-auto">
      <div className="flex items-start gap-3 border-b border-white/10 pb-3">
        <img
          src={GAME_ASSETS.storyAbueloCalido}
          alt="Abuelo Horacio"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover object-top border-2 border-amber-400/75 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-black uppercase tracking-widest text-amber-400">
            Abuelo Horacio · Antes del Pitazo Inicial
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            ¿Cómo se juega Wagner Cartas?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
            En 30 segundos entendés todo para salir a ganar: mirá cada número de la carta y cómo chocan en la cancha.
          </p>
        </div>
      </div>

      <CardAnatomySection
        sampleCard={sampleCard}
        samplePhotoUrl={samplePhotoUrl}
        sampleClub={sampleClub}
      />

      <CombatDamageSection />

      <div className="rounded-xl bg-emerald-950/45 border border-emerald-400/40 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-emerald-100">
        <Flame className="w-5 h-5 text-amber-300 shrink-0" />
        <span>
          <strong className="text-amber-200">Objetivo del partido:</strong> bajá los <strong className="text-white">Puntos de Gol del DT rival</strong> a 0 pateando directo al arco… ¡cuando no haya un defensor con <strong>Provocar</strong> cuidándolo! Además, en el <strong className="text-amber-200">Kiosco del Menú</strong> vas a encontrar cartas especiales, DTs y <strong className="text-white">cartas de hechizo</strong> con efectos distintos para tu mazo.
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          data-testid="skip-tutorial-from-anatomy-btn"
          onClick={onSkipTutorial}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer order-2 sm:order-1"
        >
          Saltar Tutorial y jugar libre
        </button>
        <button
          type="button"
          data-testid="tutorial-anatomy-start-btn"
          onClick={onStartPitch}
          className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 text-stone-950 font-display text-lg font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-xl cursor-pointer order-1 sm:order-2"
        >
          <Play className="w-5 h-5 fill-current" />
          ¡Entendido, a la cancha!
        </button>
      </div>
    </div>
  </div>
);

interface RulesGuideModalProps {
  sampleCard: PlayerCardTemplate;
  samplePhotoUrl?: string;
  sampleClub?: Club;
  initialTab?: 'reglas' | 'habilidades';
  onClose: () => void;
}

export const RulesGuideModal: React.FC<RulesGuideModalProps> = ({
  sampleCard,
  samplePhotoUrl,
  sampleClub,
  initialTab = 'reglas',
  onClose,
}) => {
  const [tab, setTab] = useState<'reglas' | 'habilidades'>(initialTab);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guía de Reglas y Habilidades"
      data-testid="rules-guide-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="obsidian-panel max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-amber-400/60 p-4 sm:p-6 space-y-4 shadow-2xl my-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Manual Rápido del DT
              </div>
              <h2 className="font-display text-2xl font-bold text-white leading-tight">
                Reglas, Daño y Habilidades
              </h2>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-rules-guide-btn"
            onClick={onClose}
            aria-label="Cerrar guía de reglas"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 2-tab switch */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="rules-tab-basics"
            onClick={() => setTab('reglas')}
            className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'reglas'
                ? 'bg-amber-500 text-stone-950 border-amber-200'
                : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-amber-400/45'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            La Carta, Daño y DT
          </button>
          <button
            type="button"
            data-testid="rules-tab-effects"
            onClick={() => setTab('habilidades')}
            className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'habilidades'
                ? 'bg-amber-500 text-stone-950 border-amber-200'
                : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-amber-400/45'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Las 7 Habilidades
          </button>
        </div>

        {tab === 'reglas' ? (
          <div className="space-y-4">
            <CardAnatomySection
              sampleCard={sampleCard}
              samplePhotoUrl={samplePhotoUrl}
              sampleClub={sampleClub}
            />
            <CombatDamageSection />

            <div className="rounded-2xl bg-zinc-950/90 border border-sky-400/35 p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-300">
                <Shield className="w-4 h-4" />
                <span>3. Órdenes del Director Técnico (1 Aura cada una)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-sky-950/40 border border-sky-400/35 p-3">
                  <strong className="text-sky-200 block mb-1">+1 Armadura (1 vez por turno)</strong>
                  <p className="text-zinc-300 leading-snug">
                    Escudo extra para tu DT. Si el rival te hace 3 de daño y tenés 1 de Armadura, primero se gasta la Armadura y solo perdés 2 de Gol.
                  </p>
                </div>
                <div className="rounded-xl bg-amber-950/40 border border-amber-400/35 p-3">
                  <strong className="text-amber-200 block mb-1">+1 Ataque Directo (1 vez por turno)</strong>
                  <p className="text-zinc-300 leading-snug">
                    Un golpe de 1 de daño directo a cualquier carta rival (respetando Provocar) o directo al arco enemigo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EFFECT_GUIDE_ITEMS.map((item) => {
              const badgeColor =
                item.code === 'E1'
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                  : item.code === 'E2'
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : item.code === 'E6'
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                      : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300';
              return (
                <div
                  key={item.code}
                  className="rounded-xl bg-zinc-950/90 border border-white/15 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-white">
                      {item.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-black uppercase ${badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    {item.plainExplanation}
                  </p>
                  <p className="text-[11px] text-amber-300/90 italic">
                    Consejo: {item.tacticalTip}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm cursor-pointer"
          >
            ¡Listo, volver al partido!
          </button>
        </div>
      </div>
    </div>
  );
};
