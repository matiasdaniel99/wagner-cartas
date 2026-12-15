import { MatchState } from '../types/game';

export type MatchTensionLevel = 'calm' | 'heated' | 'clutch';

export function computeMatchTensionLevel(match: MatchState): MatchTensionLevel {
  if (match.winner) return 'clutch';
  const turnsLeft = match.maxTurns - match.turnNumber;
  const minGol = Math.min(match.player.golPoints, match.ai.golPoints);
  const diff = Math.abs(match.player.golPoints - match.ai.golPoints);
  const totalPitchUnits = match.player.pitch.length + match.ai.pitch.length;

  if (turnsLeft <= 3 || minGol <= 7 || (diff <= 3 && match.turnNumber >= 6)) {
    return 'clutch';
  }
  if (minGol <= 14 || totalPitchUnits >= 5 || match.turnNumber >= 7) {
    return 'heated';
  }
  return 'calm';
}
