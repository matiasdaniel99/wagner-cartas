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
  LANUS_COACH_BIOGRAPHIES,
  LANUS_PLAYER_BIOGRAPHIES,
} from './lanusBiographies';

export const LANUS_CLUB: Club = {
  id: 'lan',
  name: 'Lanús',
  shortName: 'LAN',
  nickname: 'El Granate',
  stadiumName: 'Estadio Ciudad de Lanús - Néstor Díaz Pérez',
  foundedYear: 1915,
  primaryColor: '#881337',
  secondaryColor: '#ffffff',
  accentColor: '#f59e0b',
  towerOnly: true,
};

export const LANUS_SEASONS: Season[] = [
  {
    id: 'lan-h1',
    clubId: 'lan',
    label: 'Histórico 1 (1980–2009)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1980,
    decadeEnd: 2009,
    coachId: 'coach-lan-barros-schelotto',
    order: 1,
    tagline: 'Mística Granate y Estrellas en La Fortaleza',
    summary:
      'Referentes del ascenso, la Conmebol 1996 y el primer título local de Primera en 2007.',
  },
  {
    id: 'lan-h2',
    clubId: 'lan',
    label: 'Histórico 2 (2010–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-lan-almiron',
    order: 2,
    tagline: 'Fútbol Total 2016 y Goles de Pepe Sand',
    summary:
      'Generación campeona local, Sudamericana y finalista de América con identidad ofensiva en el Sur.',
  },
];

export const LANUS_COACHES: Coach[] = [
  {
    id: 'coach-lan-barros-schelotto',
    clubId: 'lan',
    seasonId: 'lan-h1',
    name: 'Guillermo Barros Schelotto',
    nickname: 'El Mellizo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: LANUS_COACH_BIOGRAPHIES['coach-lan-barros-schelotto'],
  },
  {
    id: 'coach-lan-almiron',
    clubId: 'lan',
    seasonId: 'lan-h2',
    name: 'Jorge Almirón',
    nickname: 'El Negro',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: LANUS_COACH_BIOGRAPHIES['coach-lan-almiron'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface LanusPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_LANUS_PLAYERS: LanusPlayerSeed[] = [
  // HISTÓRICO 1 (1980–2009) — Guillermo Barros Schelotto
  { seasonId: 'lan-h1', numberInSeason: 1, name: 'Carlos Bossio', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'lan-h1', numberInSeason: 2, name: 'Rodolfo Graieb', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'lan-h1', numberInSeason: 3, name: 'Gustavo Siviero', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'lan-h1', numberInSeason: 4, name: 'Mauricio Pellegrino', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E5' },
  { seasonId: 'lan-h1', numberInSeason: 5, name: 'Maximiliano Velázquez', position: 'Lateral izquierdo', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'lan-h1', numberInSeason: 6, name: 'Ariel Ibagaza "Caño"', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'lan-h1', numberInSeason: 7, name: 'Sebastián Salomón', position: 'Volante', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'lan-h1', numberInSeason: 8, name: 'Agustín Pelletieri', position: 'Volante central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'lan-h1', numberInSeason: 9, name: 'Eduardo Salvio "Toto"', position: 'Volante / Extremo', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'lan-h1', numberInSeason: 10, name: 'Diego Valeri', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'lan-h1', numberInSeason: 11, name: 'Hugo Morales', position: 'Mediapunta / Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'lan-h1', numberInSeason: 12, name: 'Ariel López', position: 'Centrodelantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'lan-h1', numberInSeason: 13, name: 'Rodrigo López', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'lan-h1', numberInSeason: 14, name: 'Santiago Silva', position: 'Centrodelantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'lan-h1', numberInSeason: 15, name: 'Silvio Romero', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (2010–2019) — Jorge Almirón
  { seasonId: 'lan-h2', numberInSeason: 1, name: 'Agustín Marchesín', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'lan-h2', numberInSeason: 2, name: 'Esteban Andrada', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'lan-h2', numberInSeason: 3, name: 'Paolo Goltz', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'lan-h2', numberInSeason: 4, name: 'José Luis Gómez', position: 'Lateral derecho', aura: 4, attack: 2, defense: 3, effect: 'E4' },
  { seasonId: 'lan-h2', numberInSeason: 5, name: 'Diego Braghieri', position: 'Defensor central / Lateral izquierdo', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'lan-h2', numberInSeason: 6, name: 'Gustavo Gómez', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'lan-h2', numberInSeason: 7, name: 'Nicolás Pasquini', position: 'Lateral / Volante izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'lan-h2', numberInSeason: 8, name: 'Víctor Ayala', position: 'Volante', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'lan-h2', numberInSeason: 9, name: 'Iván Marcone', position: 'Volante central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'lan-h2', numberInSeason: 10, name: 'Román Martínez', position: 'Mediocampista', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'lan-h2', numberInSeason: 11, name: 'Miguel Almirón', position: 'Volante ofensivo / Mediapunta', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'lan-h2', numberInSeason: 12, name: 'José Sand "Pepe"', position: 'Centrodelantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'lan-h2', numberInSeason: 13, name: 'Lautaro Acosta "Laucha"', position: 'Delantero / Extremo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'lan-h2', numberInSeason: 14, name: 'Junior Benítez', position: 'Delantero / Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'lan-h2', numberInSeason: 15, name: 'Marcelino Moreno', position: 'Mediocampista / Delantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },
];

export const LANUS_PLAYERS: PlayerCardTemplate[] = RAW_LANUS_PLAYERS.map(
  (seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      LANUS_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = LANUS_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'lan',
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
        `Integrante de ${seasonLabel} de Lanús.`,
      biography,
    };
  },
);
