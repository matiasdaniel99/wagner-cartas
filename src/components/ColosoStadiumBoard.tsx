import React, { useEffect, useRef, useState } from 'react';
import type { MatchTensionLevel } from '../engine/matchTension';
import { mountColosoStadium, StadiumController } from '../three/colosoStadiumScene';
import { getStadiumVisualProfile } from '../three/stadiumProfiles';
import { soundFx } from '../utils/soundFx';

interface ColosoStadiumBoardProps {
  stadiumClubId?: string;
  goalFlashSide?: 'player' | 'ai' | null;
  goalShotEvent?: { id: number; side: 'player' | 'ai' } | null;
  tensionLevel?: MatchTensionLevel;
  flashEventId?: number;
  soundEnabled?: boolean;
}

export const ColosoStadiumBoard: React.FC<ColosoStadiumBoardProps> = ({
  stadiumClubId = 'nob',
  goalFlashSide = null,
  goalShotEvent = null,
  tensionLevel = 'calm',
  flashEventId = 0,
  soundEnabled = true,
}) => {
  const profile = getStadiumVisualProfile(stadiumClubId);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<StadiumController | null>(null);
  const [floodlightsBoost, setFloodlightsBoost] = useState(true);
  const [smokeActive, setSmokeActive] = useState(false);
  const [cheerCount, setCheerCount] = useState(0);
  const smokeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = mountColosoStadium(container, { clubId: stadiumClubId });
    controller.setTensionLevel(tensionLevel);
    controllerRef.current = controller;

    const onResize = () => controller.resize();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      if (smokeTimerRef.current) {
        window.clearTimeout(smokeTimerRef.current);
      }
      controller.dispose();
      controllerRef.current = null;
    };
  }, [stadiumClubId]);

  useEffect(() => {
    controllerRef.current?.setFloodlights(floodlightsBoost);
  }, [floodlightsBoost]);

  useEffect(() => {
    controllerRef.current?.setTensionLevel(tensionLevel);
  }, [tensionLevel]);

  useEffect(() => {
    if (!flashEventId) return;
    controllerRef.current?.triggerCameraFlashes(14);
  }, [flashEventId]);

  useEffect(() => {
    if (!goalShotEvent) return;
    controllerRef.current?.triggerGoalShot(goalShotEvent.side);
    setSmokeActive(true);
    if (smokeTimerRef.current) window.clearTimeout(smokeTimerRef.current);
    smokeTimerRef.current = window.setTimeout(() => setSmokeActive(false), 4800);
  }, [goalShotEvent]);

  const handleAlentar = () => {
    soundFx.crowdRoar(soundEnabled);
    controllerRef.current?.triggerCheerBurst(1.25);
    setCheerCount((c) => c + 1);
    setSmokeActive(true);
    if (smokeTimerRef.current) {
      window.clearTimeout(smokeTimerRef.current);
    }
    smokeTimerRef.current = window.setTimeout(() => setSmokeActive(false), 4400);
  };

  return (
    <div
      data-testid="coloso-3d-stadium"
      data-stadium-club={stadiumClubId}
      data-stadium-style={profile.architectureStyle}
      data-tension-level={tensionLevel}
      data-smoke-active={smokeActive ? 'true' : 'false'}
      data-alentar-count={cheerCount}
      data-goal-celebration-id={goalShotEvent?.id ?? 0}
      style={{ backgroundColor: profile.bgColor }}
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* Dedicated Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Subtle Goal Flash Edge Tint */}
      {goalFlashSide && (
        <div
          className={`pointer-events-none absolute inset-x-0 ${
            goalFlashSide === 'ai' ? 'top-0 h-1/3' : 'bottom-0 h-1/3'
          } bg-gradient-to-b ${profile.goalFlashGradientClass}`}
        />
      )}

      {/* Subtle Vignette for HUD Readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />

      {/* Clickable Interactive Stadium Props */}
      <button
        type="button"
        onClick={handleAlentar}
        aria-label={profile.cheerButtonAria}
        title={profile.cheerButtonTooltip}
        className={`pointer-events-auto hidden desktop-tall:flex items-center gap-1.5 absolute bottom-3 left-3 px-3 py-1.5 rounded-lg text-[11px] font-display font-bold uppercase tracking-wider shadow-lg hover:scale-105 transition-transform cursor-pointer z-30 ${profile.alentarBtnClass}`}
      >
        <span className={`w-2 h-2 rounded-full ${profile.alentarDotClass}`} />
        Alentar
      </button>

      <button
        type="button"
        onClick={() => setFloodlightsBoost((v) => !v)}
        aria-pressed={floodlightsBoost}
        title={profile.reflectorsTooltip}
        className="pointer-events-auto hidden desktop-tall:flex items-center gap-1.5 absolute bottom-3 right-3 px-2.5 py-1.5 rounded-lg bg-zinc-950/95 border border-amber-300/60 text-[11px] font-display font-bold text-amber-200 uppercase tracking-wider shadow-[0_0_16px_rgba(253,224,71,0.3)] hover:scale-105 transition-transform cursor-pointer z-30"
      >
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            floodlightsBoost ? 'bg-amber-200' : 'bg-zinc-600'
          }`}
        />
        Reflectores
      </button>
    </div>
  );
};
