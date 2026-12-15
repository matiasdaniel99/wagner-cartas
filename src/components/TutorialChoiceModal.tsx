import React, { useEffect } from 'react';
import { Compass, GraduationCap, Play, X } from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { soundFx } from '../utils/soundFx';

interface TutorialChoiceModalProps {
  isOpen: boolean;
  soundEnabled?: boolean;
  onStartMatchTutorial: () => void;
  onStartMenuTour: () => void;
  onClose: () => void;
}

export const TutorialChoiceModal: React.FC<TutorialChoiceModalProps> = ({
  isOpen,
  soundEnabled = true,
  onStartMatchTutorial,
  onStartMenuTour,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Elegir tipo de tutorial"
      data-testid="tutorial-choice-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border-2 border-[#c8a355]/60 bg-[#17100a] text-[#f6efe2] shadow-[0_24px_70px_rgba(0,0,0,0.85)] p-5 sm:p-7 space-y-5 my-auto"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <img
              src={GAME_ASSETS.storyAbueloCalido}
              alt="Abuelo Horacio"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover object-top border border-[#c8a355]/65 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Abuelo Horacio · Ayuda y Aprendizaje
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mt-0.5">
                ¿Qué tutorial querés hacer hoy?
              </h2>
              <p className="text-sm text-zinc-300 mt-1">
                Elegí si querés practicar cómo se juega un partido en la cancha o recorrer el menú y las Monedas.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="tutorial-choice-close-btn"
            aria-label="Cerrar selector de tutorial"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-[#261b12] hover:bg-[#352619] text-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            data-testid="tutorial-choice-pitch-btn"
            onClick={() => {
              soundFx.menuConfirm(soundEnabled);
              onStartMatchTutorial();
            }}
            className="group flex flex-col justify-between rounded-2xl bg-[#22170e] hover:bg-[#2c1e12] border border-[#c8a355]/45 hover:border-amber-300 p-5 text-left transition-all cursor-pointer min-h-[180px]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-400/45 text-emerald-300 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-200 transition-colors">
                  1. Partido Guiado en Cancha
                </h3>
                <p className="text-sm text-zinc-300 mt-1.5 leading-relaxed">
                  Aprendé paso a paso cómo leer las cartas (Aura, Ataque y Defensa), chocar rivales, usar al DT, romper muros y hacer goles.
                </p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              <Play className="w-4 h-4 fill-current" />
              Jugar partido de práctica
            </div>
          </button>

          <button
            type="button"
            data-testid="tutorial-choice-menu-btn"
            onClick={() => {
              soundFx.menuConfirm(soundEnabled);
              onStartMenuTour();
            }}
            className="group flex flex-col justify-between rounded-2xl bg-[#261a10] hover:bg-[#322215] border-2 border-amber-400/65 hover:border-amber-300 p-5 text-left transition-all cursor-pointer min-h-[180px]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/55 text-amber-300 flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-200 transition-colors">
                  2. Tour del Menú y Monedas
                </h3>
                <p className="text-sm text-zinc-200 mt-1.5 leading-relaxed">
                  Te explico bien claro para qué sirve La Torre, Historia, Draft 1 vs 1, el Kiosco (jugadores, DTs y hechizos), cómo ganar Monedas y armar tu mazo.
                </p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <Compass className="w-4 h-4" />
              Ver guía del menú paso a paso
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
