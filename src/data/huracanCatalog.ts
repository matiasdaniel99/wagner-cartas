import {
  Club,
  Coach,
  EffectCode,
  PlayerCardTemplate,
  Rarity,
  Season,
} from '../types/game';
import { EFFECT_CATALOG, STANDARD_COACH_POWER } from './effectCatalog';
import {
  HURACAN_COACH_BIOGRAPHIES,
  HURACAN_PLAYER_BIOGRAPHIES,
} from './huracanBiographies';

export const HURACAN_CLUB: Club = {
  id: 'hur',
  name: 'Huracán',
  shortName: 'HUR',
  nickname: 'El Globo',
  stadiumName: 'Estadio Tomás Adolfo Ducó',
  foundedYear: 1908,
  primaryColor: '#dc2626',
  secondaryColor: '#ffffff',
  accentColor: '#f8fafc',
  towerOnly: true,
};

export const HURACAN_SEASONS: Season[] = [
  {
    id: 'hur-h1',
    clubId: 'hur',
    label: 'Histórico 1 (1970–1999)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1970,
    decadeEnd: 1999,
    coachId: 'coach-hur-menotti',
    order: 1,
    tagline: 'La Revolución del 73 y el Huracán de Menotti',
    summary:
      'El fútbol vistoso e inolvidable de Parque Patricios campeón en 1973 junto a figuras que marcaron época.',
  },
  {
    id: 'hur-h2',
    clubId: 'hur',
    label: 'Histórico 2 (2000–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 2000,
    decadeEnd: 2019,
    coachId: 'coach-hur-cappa',
    order: 2,
    tagline: 'Los Ángeles de Cappa y las Copas del Globo',
    summary:
      'Del tiki-tiki del 2009 a la conquista de la Copa Argentina y Supercopa en el Tomás Adolfo Ducó.',
  },
];

export const HURACAN_COACHES: Coach[] = [
  {
    id: 'coach-hur-menotti',
    clubId: 'hur',
    seasonId: 'hur-h1',
    name: 'César Luis Menotti',
    nickname: 'El Flaco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: HURACAN_COACH_BIOGRAPHIES['coach-hur-menotti'],
  },
  {
    id: 'coach-hur-cappa',
    clubId: 'hur',
    seasonId: 'hur-h2',
    name: 'Ángel Cappa',
    nickname: 'Don Ángel',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: HURACAN_COACH_BIOGRAPHIES['coach-hur-cappa'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface HuracanPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_HURACAN_PLAYERS: HuracanPlayerSeed[] = [
  // HISTÓRICO 1 (1970–1999) — César Luis Menotti
  { seasonId: 'hur-h1', numberInSeason: 1, name: 'Héctor Rogelio Baley', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'hur-h1', numberInSeason: 2, name: 'Jorge Carrascosa', position: 'Lateral / Defensor izquierdo', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'hur-h1', numberInSeason: 3, name: 'Alfio "Coco" Basile', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E5' },
  { seasonId: 'hur-h1', numberInSeason: 4, name: 'Osvaldo Cortés', position: 'Defensor central / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 5, name: 'Nelson Chabay', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 6, name: 'Miguel Ángel Brindisi', position: 'Volante ofensivo / Enganche', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'hur-h1', numberInSeason: 7, name: 'Carlos Babington', position: 'Enganche', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'hur-h1', numberInSeason: 8, name: 'Omar Larrosa', position: 'Volante', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'hur-h1', numberInSeason: 9, name: 'Osvaldo Ardiles', position: 'Volante', aura: 4, attack: 4, defense: 2, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 10, name: 'Roque Avallay', position: 'Centrodelantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'hur-h1', numberInSeason: 11, name: 'René Houseman "Loco"', position: 'Extremo / Delantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'hur-h1', numberInSeason: 12, name: 'Claudio Morresi', position: 'Delantero / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 13, name: 'Antonio Mohamed "Turco"', position: 'Delantero / Mediapunta', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 14, name: 'Hugo Morales', position: 'Mediapunta / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'hur-h1', numberInSeason: 15, name: 'Matías Defederico', position: 'Delantero / Extremo', aura: 1, attack: 2, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (2000–2019) — Ángel Cappa
  { seasonId: 'hur-h2', numberInSeason: 1, name: 'Gastón Monzón', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'hur-h2', numberInSeason: 2, name: 'Marcos Díaz', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E1' },
  { seasonId: 'hur-h2', numberInSeason: 3, name: 'Paolo Goltz', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'hur-h2', numberInSeason: 4, name: 'Carlos Arano', position: 'Lateral / Volante zurdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h2', numberInSeason: 5, name: 'Eduardo Domínguez', position: 'Defensor central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'hur-h2', numberInSeason: 6, name: 'Martín Nervo', position: 'Defensor central / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h2', numberInSeason: 7, name: 'Federico Mancinelli', position: 'Defensor central / Lateral', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h2', numberInSeason: 8, name: 'Mario Bolatti', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'hur-h2', numberInSeason: 9, name: 'Javier Pastore', position: 'Enganche / Mediapunta', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'hur-h2', numberInSeason: 10, name: 'Matías Fritzler', position: 'Volante central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'hur-h2', numberInSeason: 11, name: 'Patricio Toranzo', position: 'Volante creativo', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'hur-h2', numberInSeason: 12, name: 'Alejandro Romero Gamarra "Kaku"', position: 'Mediocampista / Extremo zurdo', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'hur-h2', numberInSeason: 13, name: 'Federico Nieto', position: 'Centrodelantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'hur-h2', numberInSeason: 14, name: 'Ramón "Wanchope" Ábila', position: 'Centrodelantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'hur-h2', numberInSeason: 15, name: 'Lucas Gamba', position: 'Delantero / Extremo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
];

export const HURACAN_PLAYERS: PlayerCardTemplate[] = RAW_HURACAN_PLAYERS.map(
  (seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      HURACAN_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = HURACAN_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'hur',
      seasonId: seed.seasonId,
      numberInSeason: seed.numberInSeason,
      name: seed.name,
      position: seed.position,
      aura: seed.aura,
      attack: seed.attack,
      defense: seed.defense,
      effect: seed.effect,
      effectDescription: EFFECT_CATALOG[seed.effect].description,
      rarity: inferRarity(seed.aura),
      historicalNote:
        biography?.potreroFact ??
        `Integrante de ${seasonLabel} de Huracán.`,
      biography,
    };
  },
);
