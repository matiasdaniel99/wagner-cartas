import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { getMenuTourStep, MENU_TOUR_STEPS } from '../engine/menuTour';
import { soundFx } from '../utils/soundFx';

interface MenuTourOverlayProps {
  isOpen: boolean;
  soundEnabled?: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selectors: string[]): HTMLElement | null {
  for (const selector of selectors) {
    const candidates = document.querySelectorAll<HTMLElement>(selector);
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

export const MenuTourOverlay: React.FC<MenuTourOverlayProps> = ({
  isOpen,
  soundEnabled = true,
  onComplete,
  onSkip,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [placeCardAtTop, setPlaceCardAtTop] = useState(false);
  const [cardMaxHeightPx, setCardMaxHeightPx] = useState<number | null>(null);

  const step = getMenuTourStep(stepIndex);
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === MENU_TOUR_STEPS.length - 1;

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setSpotlightRect(null);
      setCardMaxHeightPx(null);
      return;
    }

    const measure = () => {
      const target = findVisibleTarget(step.targetSelectors);
      if (!target) {
        setSpotlightRect(null);
        setPlaceCardAtTop(false);
        setCardMaxHeightPx(null);
        return;
      }

      const rect = target.getBoundingClientRect();
      const pad = 6;
      const top = Math.max(4, rect.top - pad);
      const bottom = Math.min(window.innerHeight - 4, rect.top + rect.height + pad);
      const left = Math.max(4, rect.left - pad);
      const width = Math.min(window.innerWidth - 8, rect.width + pad * 2);
      const height = Math.max(24, bottom - top);

      setSpotlightRect({
        top,
        left,
        width,
        height,
      });

      const edgeMargin = window.innerWidth < 640 ? 12 : 24;
      const gapFromSpotlight = 10;
      const spaceAbove = Math.max(0, top - edgeMargin - gapFromSpotlight);
      const spaceBelow = Math.max(0, window.innerHeight - bottom - edgeMargin - gapFromSpotlight);
      const atTop = spaceAbove >= spaceBelow;
      const availableSpace = atTop ? spaceAbove : spaceBelow;
      const maxViewportCap = Math.floor(window.innerHeight * 0.78);

      setPlaceCardAtTop(atTop);
      setCardMaxHeightPx(Math.max(240, Math.min(availableSpace, maxViewportCap)));
    };

    const target = findVisibleTarget(step.targetSelectors);
    if (target) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    measure();

    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLast) {
          soundFx.menuConfirm(soundEnabled);
          onComplete();
        } else {
          soundFx.menuHover(soundEnabled);
          setStepIndex((prev) => Math.min(MENU_TOUR_STEPS.length - 1, prev + 1));
        }
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        e.preventDefault();
        soundFx.menuHover(soundEnabled);
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFirst, isLast, isOpen, onComplete, onSkip, soundEnabled]);

  if (!isOpen) return null;

  const alignmentClass = !spotlightRect
    ? 'items-center'
    : placeCardAtTop
      ? 'items-start pt-3 sm:pt-6'
      : 'items-end pb-3 sm:pb-6';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tour del menú: ${step.title}`}
      data-testid="menu-tour-overlay"
      className={`fixed inset-0 z-50 flex justify-center px-3 sm:px-6 ${alignmentClass}`}
    >
      {/* Dimmed backdrop when no target is spotlighted; otherwise spotlight ring supplies the backdrop */}
      {!spotlightRect && (
        <div
          aria-hidden="true"
          onClick={onSkip}
          className="fixed inset-0 bg-black/80"
        />
      )}

      {spotlightRect && (
        <>
          <div
            aria-hidden="true"
            onClick={onSkip}
            className="fixed inset-0 bg-transparent"
          />
          <div
            aria-hidden="true"
            data-testid="menu-tour-spotlight"
            className="pointer-events-none fixed rounded-2xl border-2 border-amber-300 transition-all duration-200"
            style={{
              top: spotlightRect.top,
              left: spotlightRect.left,
              width: spotlightRect.width,
              height: spotlightRect.height,
              boxShadow: '0 0 0 9999px rgba(8, 5, 3, 0.8)',
            }}
          />
        </>
      )}

      {/* Abuelo Horacio Plain-Language Guide Card */}
      <div
        className="relative z-10 flex w-full max-w-2xl max-h-[82vh] flex-col overflow-hidden rounded-2xl border-2 border-[#d4af37]/75 bg-[#17100a] text-[#f7f0e4] shadow-[0_24px_70px_rgba(0,0,0,0.92)] p-3.5 sm:p-6"
        style={cardMaxHeightPx ? { maxHeight: `${cardMaxHeightPx}px` } : undefined}
      >
        {/* Header Row (Pinned) */}
        <div className="shrink-0 flex items-start justify-between gap-3 border-b border-white/10 pb-2.5 sm:pb-3.5">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <img
              src={GAME_ASSETS.storyAbueloCalido}
              alt="Abuelo Horacio"
              referrerPolicy="no-referrer"
              className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl object-cover object-top border border-[#d4af37]/70 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                Abuelo Horacio · {step.kicker}
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight mt-0.5 text-balance">
                {step.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="menu-tour-skip-btn"
            onClick={onSkip}
            aria-label="Saltar guía del menú"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl bg-[#271b11] hover:bg-[#362517] text-xs font-semibold text-zinc-200 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Saltar guía</span>
          </button>
        </div>

        {/* Scrollable Explanation Body */}
        <div className="flex-1 min-h-0 overflow-y-auto py-3 sm:py-4 space-y-3 sm:space-y-4 pr-0.5">
          {/* Conversational Explanation */}
          <div className="space-y-1.5 sm:space-y-2">
            <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
              “{step.abueloSpeech}”
            </p>
            <p className="text-[13px] sm:text-sm text-zinc-300 leading-relaxed">
              {step.simpleSummary}
            </p>
          </div>

          {/* Clear Structured Takeaways */}
          <ul className="divide-y divide-white/10 rounded-xl bg-[#110b07] px-3.5 sm:px-4 py-0.5 sm:py-1">
            {step.facts.map((fact) => (
              <li key={fact.label} className="py-2 sm:py-2.5 text-[13px] sm:text-sm leading-relaxed">
                <span className="font-bold text-amber-300">{fact.label}: </span>
                <span className="text-zinc-200">{fact.detail}</span>
              </li>
            ))}
          </ul>

          {step.tip && (
            <p className="rounded-xl bg-[#24190f] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-amber-100 leading-relaxed">
              <strong className="text-amber-300">Consejo del Abuelo: </strong>
              {step.tip}
            </p>
          )}
        </div>

        {/* Footer Controls + Step Progress (Always Pinned) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 pt-2.5 sm:pt-3 border-t border-white/10">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {MENU_TOUR_STEPS.map((item, idx) => (
              <span
                key={item.id}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-6 bg-amber-400'
                    : idx < stepIndex
                      ? 'w-2 bg-amber-400/55'
                      : 'w-2 bg-zinc-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
            {!isFirst && (
              <button
                type="button"
                data-testid="menu-tour-prev-btn"
                onClick={() => {
                  soundFx.menuHover(soundEnabled);
                  setStepIndex((prev) => Math.max(0, prev - 1));
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#261b12] hover:bg-[#352619] text-sm font-semibold text-zinc-100 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Anterior
              </button>
            )}

            <button
              type="button"
              data-testid="menu-tour-next-btn"
              onClick={() => {
                soundFx.menuConfirm(soundEnabled);
                if (isLast) {
                  onComplete();
                } else {
                  setStepIndex((prev) => Math.min(MENU_TOUR_STEPS.length - 1, prev + 1));
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 min-h-[42px] sm:min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-105 text-stone-950 font-display text-sm sm:text-base font-black uppercase tracking-wide shadow-lg cursor-pointer whitespace-nowrap"
            >
              {isLast ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Listo, a jugar!
                </>
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
