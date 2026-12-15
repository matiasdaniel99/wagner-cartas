import { CombatLogEntry, PlayerCardTemplate } from '../types/game';

export const HAND_DRAG_TOUCH_ENGAGE_DY = -24;
export const HAND_DRAG_MOUSE_THRESHOLD_PX = 10;
export const ATTACK_DRAG_THRESHOLD_PX = 14;
export const LONG_PRESS_HOLD_MS = 380;
export const LONG_PRESS_MOVE_CANCEL_PX = 10;

export type CombatHistoryCategory =
  | 'gol'
  | 'duel'
  | 'spell'
  | 'summon'
  | 'coach'
  | 'turn'
  | 'system';

export interface ClassifiedHistoryEntry {
  category: CombatHistoryCategory;
  shortLabel: string;
}

export function classifyCombatLogEntry(
  entry: Pick<CombatLogEntry, 'message' | 'actionKind'>,
): ClassifiedHistoryEntry {
  if (entry.actionKind === 'gol') {
    return { category: 'gol', shortLabel: 'Gol al DT' };
  }
  if (entry.actionKind === 'duel') {
    return { category: 'duel', shortLabel: 'Duelo' };
  }
  if (entry.actionKind === 'spell') {
    return { category: 'spell', shortLabel: 'Hechizo' };
  }
  if (entry.actionKind === 'summon') {
    return { category: 'summon', shortLabel: 'Jugada' };
  }
  if (entry.actionKind === 'coach') {
    return { category: 'coach', shortLabel: 'Orden DT' };
  }

  const msg = entry.message;
  if (msg.includes('¡Gol') || msg.includes('Remate') || msg.includes('Gol de')) {
    return { category: 'gol', shortLabel: 'Gol al DT' };
  }
  if (msg.includes('choca') || msg.includes('duelo') || msg.includes('daño')) {
    return { category: 'duel', shortLabel: 'Duelo' };
  }
  if (msg.includes('lanzó') || msg.includes('Hechizo') || msg.includes('hechizo')) {
    return { category: 'spell', shortLabel: 'Hechizo' };
  }
  if (msg.includes('activó') || msg.includes('Orden del DT')) {
    return { category: 'coach', shortLabel: 'Orden DT' };
  }
  if (msg.includes('Turno ')) {
    return { category: 'turn', shortLabel: 'Turno' };
  }
  if (msg.includes('entra a la cancha') || msg.includes('convocó')) {
    return { category: 'summon', shortLabel: 'Jugada' };
  }
  return { category: 'system', shortLabel: 'Evento' };
}

export function evaluateHandDragIntent(params: {
  pointerType: string;
  dx: number;
  dy: number;
}): 'none' | 'scroll' | 'drag' {
  const { pointerType, dx, dy } = params;
  const dist = Math.hypot(dx, dy);

  if (pointerType === 'touch') {
    // Allow horizontal finger swipe through the hand tray without fighting scroll
    if (Math.abs(dx) > 14 && Math.abs(dx) >= Math.abs(dy)) {
      return 'scroll';
    }
    // Require a decisive upward pull on touch before detaching the card
    if (dy <= HAND_DRAG_TOUCH_ENGAGE_DY && Math.abs(dy) > Math.abs(dx) * 1.35) {
      return 'drag';
    }
    return 'none';
  }

  return dist >= HAND_DRAG_MOUSE_THRESHOLD_PX ? 'drag' : 'none';
}

export function isAttackDragGesture(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= ATTACK_DRAG_THRESHOLD_PX;
}

export function shouldCancelLongPress(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) > LONG_PRESS_MOVE_CANCEL_PX;
}

export interface RectBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function isPointInsideRect(
  x: number,
  y: number,
  rect: RectBounds | null | undefined,
): boolean {
  if (!rect) return false;
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

export interface MatchCinematicBanner {
  id: number;
  tone: 'legendaria' | 'golazo' | 'hechizo';
  title: string;
  subtitle: string;
}

export function buildLegendariaBanner(
  id: number,
  template: Pick<PlayerCardTemplate, 'name' | 'rarity'>,
): MatchCinematicBanner | null {
  if (template.rarity !== 'legendaria') return null;
  return {
    id,
    tone: 'legendaria',
    title: '¡FIGURA LEGENDARIA!',
    subtitle: `${template.name} pisa la cancha`,
  };
}

export function buildBigGoalBanner(
  id: number,
  damage: number,
  scorerName: string,
): MatchCinematicBanner | null {
  if (damage < 5) return null;
  return {
    id,
    tone: 'golazo',
    title: `¡GOLAZO HISTÓRICO! (-${damage})`,
    subtitle: `${scorerName} rompió el arco rival`,
  };
}
