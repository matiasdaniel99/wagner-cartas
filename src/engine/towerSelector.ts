import { PlayerCardTemplate } from '../types/game';

export type PesPositionLine = 'gk' | 'def' | 'mid' | 'fwd';

export interface PesPositionTag {
  code: string;
  line: PesPositionLine;
}

/**
 * Maps authentic catalog positions (e.g. "Arquero", "Primer marcador central",
 * "Enganche", "Centrodelantero") into crisp 2-3 letter PES-style role codes
 * and tactical line colors.
 */
export function getPesPositionTag(position: string): PesPositionTag {
  const norm = position.toLowerCase().trim();

  if (norm.includes('arquero')) {
    return { code: 'ARQ', line: 'gk' };
  }

  // Attacking wingers & strikers (check before mid/def so "Delantero / ..." stays forward)
  if (norm.startsWith('extremo derecho')) {
    return { code: 'ED', line: 'fwd' };
  }
  if (norm.startsWith('extremo izquierdo')) {
    return { code: 'EI', line: 'fwd' };
  }
  if (norm.startsWith('extremo')) {
    return { code: 'EX', line: 'fwd' };
  }
  if (norm.startsWith('centrodelantero') || norm.startsWith('delantero')) {
    return { code: 'CD', line: 'fwd' };
  }

  // Defenders & fullbacks
  if (norm.startsWith('lateral') && norm.includes('derech')) {
    return { code: 'LD', line: 'def' };
  }
  if (
    norm.startsWith('lateral') &&
    (norm.includes('izquierd') || norm.includes('zurdo'))
  ) {
    return { code: 'LI', line: 'def' };
  }
  if (
    norm.includes('marcador central') ||
    norm.startsWith('defensor central')
  ) {
    return { code: 'DFC', line: 'def' };
  }
  if (norm.startsWith('lateral') || norm.startsWith('defensor')) {
    return { code: 'DF', line: 'def' };
  }

  // Midfielders & playmakers
  if (
    norm.startsWith('enganche') ||
    norm.includes('mediapunta') ||
    norm.includes('ofensivo') ||
    norm.includes('creativo')
  ) {
    return { code: 'MP', line: 'mid' };
  }
  if (norm.includes('derech')) {
    return { code: 'MD', line: 'mid' };
  }
  if (norm.includes('izquierd') || norm.includes('zurdo')) {
    return { code: 'MI', line: 'mid' };
  }
  if (norm.includes('volante') || norm.includes('mediocampista')) {
    return { code: 'MC', line: 'mid' };
  }

  return { code: 'JUG', line: 'mid' };
}

/**
 * Splits a sorted squad roster into two balanced vertical columns like classic
 * console team selection screens (left column top-to-bottom, then right column).
 */
export function splitRosterColumns(
  players: PlayerCardTemplate[],
): [PlayerCardTemplate[], PlayerCardTemplate[]] {
  const ordered = [...players].sort(
    (a, b) => a.numberInSeason - b.numberInSeason,
  );
  const splitPoint = Math.ceil(ordered.length / 2);
  return [ordered.slice(0, splitPoint), ordered.slice(splitPoint)];
}

/**
 * Wraps selector indices cleanly when stepping left/right across clubs or decades.
 */
export function cycleSelectorIndex(
  currentIndex: number,
  delta: number,
  length: number,
): number {
  if (length <= 0) return 0;
  return (((currentIndex + delta) % length) + length) % length;
}
