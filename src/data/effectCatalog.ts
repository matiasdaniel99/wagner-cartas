import { EffectCode, EffectDefinition, Rarity } from '../types/game';

export const EFFECT_CATALOG: Record<EffectCode, EffectDefinition> = {
  E0: {
    code: 'E0',
    name: 'Sin efecto',
    shortLabel: 'Base',
    budgetCost: 0,
    description:
      'No posee habilidad especial. Su rendimiento depende de sus estadísticas de Ataque y Defensa.',
  },
  E1: {
    code: 'E1',
    name: 'Provocar',
    shortLabel: 'Provocar',
    budgetCost: 1,
    description:
      'El futbolista obliga al rival a tenerlo en cuenta como objetivo prioritario de ataque, según las reglas de Provocar.',
  },
  E2: {
    code: 'E2',
    name: 'Carga',
    shortLabel: 'Carga',
    budgetCost: 2,
    description: 'Puede atacar durante el turno en el que entra en juego.',
  },
  E3: {
    code: 'E3',
    name: 'Grito: robar una carta',
    shortLabel: 'Grito: Robar',
    budgetCost: 2,
    description: 'Al activarse, permite robar una carta adicional.',
  },
  E4: {
    code: 'E4',
    name: 'Grito: +1 Ataque a un aliado',
    shortLabel: 'Grito: +1 ATQ',
    budgetCost: 1,
    description: 'Al activarse, otorga +1 Ataque a un futbolista aliado hasta el final del turno.',
  },
  E5: {
    code: 'E5',
    name: 'Grito: +1 Defensa a un aliado',
    shortLabel: 'Grito: +1 DEF',
    budgetCost: 1,
    description: 'Al activarse, otorga +1 Defensa a un futbolista aliado hasta el final del turno.',
  },
  E6: {
    code: 'E6',
    name: 'Estertor',
    shortLabel: 'Estertor',
    budgetCost: 1,
    description: 'Cuando el futbolista muere, inflige 1 punto de daño a un enemigo aleatorio.',
  },
  E7: {
    code: 'E7',
    name: 'Grito: +2 Armadura al DT',
    shortLabel: 'Grito: +2 ARM',
    budgetCost: 2,
    description: 'Al activarse, otorga 2 puntos de Armadura al Director Técnico.',
  },
};

export const AURA_BUDGET_BY_COST: Record<number, number> = {
  1: 3,
  2: 4,
  3: 5,
  4: 6,
  5: 7,
  6: 8,
  7: 9,
  8: 10,
  9: 11,
  10: 12,
};

export function calculateCardPoints(
  attack: number,
  defense: number,
  effect: EffectCode,
): number {
  return attack + defense + EFFECT_CATALOG[effect].budgetCost;
}

export function getExpectedAuraFromStats(
  attack: number,
  defense: number,
  effect: EffectCode,
): number {
  const total = calculateCardPoints(attack, defense, effect);
  return Math.max(1, Math.min(10, total - 2));
}

export const RARITY_LABELS: Record<Rarity, string> = {
  comun: 'Común',
  rara: 'Rara',
  epica: 'Épica',
  legendaria: 'Legendaria',
  pendiente: 'Sin asignar',
};

export const STANDARD_COACH_POWER = {
  powerName: 'Órdenes del DT',
  powerCost: 1,
  powerType: 'tactica_clasica' as const,
  powerDescription:
    '1 Aura: +1 Armadura al DT (acumulable) · 1 Aura: Ataque de 1 daño a carta o DT rival (1 vez c/u por turno).',
  shortBadge: '1A: +1 Armadura · 1A: Ataque 1',
  armorLabel: '+1 Armadura',
  armorDescription: 'Suma +1 de Armadura acumulable al DT (1 Aura, 1 vez por turno).',
  attackLabel: '+1 Ataque',
  attackDescription: 'Ataca con 1 de daño a una carta o al DT rival (1 Aura, 1 vez por turno).',
};
