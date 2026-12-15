import {
  CatalogData,
  Club,
  Coach,
  EffectCode,
  EffectDefinition,
  PlayerCardTemplate,
  Rarity,
  Season,
} from '../types/game';
import {
  ROSARIO_CENTRAL_CLUB,
  ROSARIO_CENTRAL_COACHES,
  ROSARIO_CENTRAL_PLAYERS,
  ROSARIO_CENTRAL_SEASONS,
} from './rosarioCentralCatalog';
import {
  RIVER_PLATE_CLUB,
  RIVER_PLATE_COACHES,
  RIVER_PLATE_PLAYERS,
  RIVER_PLATE_SEASONS,
} from './riverPlateCatalog';
import {
  BOCA_JUNIORS_CLUB,
  BOCA_JUNIORS_COACHES,
  BOCA_JUNIORS_PLAYERS,
  BOCA_JUNIORS_SEASONS,
} from './bocaJuniorsCatalog';
import {
  INDEPENDIENTE_CLUB,
  INDEPENDIENTE_COACHES,
  INDEPENDIENTE_PLAYERS,
  INDEPENDIENTE_SEASONS,
} from './independienteCatalog';
import {
  RACING_CLUB,
  RACING_COACHES,
  RACING_PLAYERS,
  RACING_SEASONS,
} from './racingCatalog';
import {
  ESTUDIANTES_CLUB,
  ESTUDIANTES_COACHES,
  ESTUDIANTES_PLAYERS,
  ESTUDIANTES_SEASONS,
} from './estudiantesCatalog';
import {
  VELEZ_CLUB,
  VELEZ_COACHES,
  VELEZ_PLAYERS,
  VELEZ_SEASONS,
} from './velezCatalog';
import {
  ARGENTINOS_CLUB,
  ARGENTINOS_COACHES,
  ARGENTINOS_PLAYERS,
  ARGENTINOS_SEASONS,
} from './argentinosCatalog';
import {
  BANFIELD_CLUB,
  BANFIELD_COACHES,
  BANFIELD_PLAYERS,
  BANFIELD_SEASONS,
} from './banfieldCatalog';
import {
  COLON_CLUB,
  COLON_COACHES,
  COLON_PLAYERS,
  COLON_SEASONS,
} from './colonCatalog';
import {
  HURACAN_CLUB,
  HURACAN_COACHES,
  HURACAN_PLAYERS,
  HURACAN_SEASONS,
} from './huracanCatalog';
import {
  LANUS_CLUB,
  LANUS_COACHES,
  LANUS_PLAYERS,
  LANUS_SEASONS,
} from './lanusCatalog';
import {
  SAN_LORENZO_CLUB,
  SAN_LORENZO_COACHES,
  SAN_LORENZO_PLAYERS,
  SAN_LORENZO_SEASONS,
} from './sanLorenzoCatalog';

import {
  AURA_BUDGET_BY_COST,
  calculateCardPoints,
  EFFECT_CATALOG,
  getExpectedAuraFromStats,
  RARITY_LABELS,
  STANDARD_COACH_POWER,
} from './effectCatalog';
import {
  NEWELLS_COACH_BIOGRAPHIES,
  NEWELLS_PLAYER_BIOGRAPHIES,
} from './newellsBiographies';
import { DEFAULT_KIOSCO_CARDS } from './kioscoCatalog';

export {
  AURA_BUDGET_BY_COST,
  calculateCardPoints,
  EFFECT_CATALOG,
  getExpectedAuraFromStats,
  RARITY_LABELS,
  STANDARD_COACH_POWER,
};

export const NEWELLS_CLUB: Club = {
  id: 'nob',
  name: "Newell's Old Boys",
  shortName: 'NOB',
  nickname: 'La Lepra',
  stadiumName: 'Estadio Marcelo Bielsa (El Coloso del Parque)',
  foundedYear: 1903,
  primaryColor: '#b91c1c',
  secondaryColor: '#0a0a0c',
  accentColor: '#d4af37',
  isDefault: true,
};

export const NEWELLS_SEASONS: Season[] = [
  {
    id: 'nob-1970',
    clubId: 'nob',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-montes',
    order: 1,
    tagline: 'El Primer Grito Campeón (1974)',
    summary:
      'La década fundacional de títulos en AFA con el histórico Metropolitano 1974 bajo la conducción de Juan Carlos Montes.',
  },
  {
    id: 'nob-1980',
    clubId: 'nob',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-yudica',
    order: 2,
    tagline: 'El Semillero del Mundo',
    summary:
      'La generación dorada formada en casa que conquistó el campeonato 1987/88 y alcanzó la final de América.',
  },
  {
    id: 'nob-1990',
    clubId: 'nob',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-bielsa',
    order: 3,
    tagline: 'La Revolución de Bielsa y Maradona',
    summary:
      'Bicampéon argentino con Marcelo Bielsa, finalista de Libertadores 1992 y la histórica llegada de Diego Armando Maradona.',
  },
  {
    id: 'nob-2000',
    clubId: 'nob',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-gallego',
    order: 4,
    tagline: 'La Mística del Tolo y El Apertura 2004',
    summary:
      'Temporada de carácter y fútbol ofensivo coronada en el Apertura 2004 con figuras como Ortega, Belluschi y Villar.',
  },
  {
    id: 'nob-2010',
    clubId: 'nob',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-martino',
    order: 5,
    tagline: 'El Toque del Tata y el Torneo Final 2013',
    summary:
      'Fútbol total, sentido de pertenencia y el regreso de grandes ídolos para conquistar el Torneo Final 2013.',
  },
];

export const NEWELLS_COACHES: Coach[] = [
  {
    id: 'coach-montes',
    clubId: 'nob',
    seasonId: 'nob-1970',
    name: 'Juan Carlos Montes',
    nickname: 'Don Juan Carlos',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: NEWELLS_COACH_BIOGRAPHIES['coach-montes'],
  },
  {
    id: 'coach-yudica',
    clubId: 'nob',
    seasonId: 'nob-1980',
    name: 'José Yudica',
    nickname: 'El Piojo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: NEWELLS_COACH_BIOGRAPHIES['coach-yudica'],
  },
  {
    id: 'coach-bielsa',
    clubId: 'nob',
    seasonId: 'nob-1990',
    name: 'Marcelo Bielsa',
    nickname: 'El Loco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: NEWELLS_COACH_BIOGRAPHIES['coach-bielsa'],
  },
  {
    id: 'coach-gallego',
    clubId: 'nob',
    seasonId: 'nob-2000',
    name: 'Américo Rubén Gallego',
    nickname: 'El Tolo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: NEWELLS_COACH_BIOGRAPHIES['coach-gallego'],
  },
  {
    id: 'coach-martino',
    clubId: 'nob',
    seasonId: 'nob-2010',
    name: 'Gerardo Martino',
    nickname: 'El Tata',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: NEWELLS_COACH_BIOGRAPHIES['coach-martino'],
  },
];

function inferRarity(aura: number, _effect: EffectCode): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
  rarity?: Rarity;
}

const RAW_PLAYERS: RawPlayerSeed[] = [
  // DÉCADA 1970–1979 (Juan Carlos Montes)
  { seasonId: 'nob-1970', numberInSeason: 1, name: 'Alberto Carrasco', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'nob-1970', numberInSeason: 2, name: 'Andrés Rebottaro', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 3, name: 'Ricardo Giusti', position: 'Volante derecho', aura: 3, attack: 2, defense: 2, effect: 'E5' },
  { seasonId: 'nob-1970', numberInSeason: 4, name: 'Armando Capurro', position: 'Segundo marcador central', aura: 3, attack: 2, defense: 2, effect: 'E1' },
  { seasonId: 'nob-1970', numberInSeason: 5, name: 'Daniel Killer', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 6, name: 'Américo Rubén Gallego', position: 'Volante central', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 7, name: 'José Orlando Berta', position: 'Volante derecho', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 8, name: 'Mario Zanabria', position: 'Volante izquierdo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'nob-1970', numberInSeason: 9, name: 'Santiago Santamaría', position: 'Extremo derecho', aura: 6, attack: 4, defense: 2, effect: 'E2' },
  { seasonId: 'nob-1970', numberInSeason: 10, name: 'Alfredo Obberti', position: 'Centrodelantero', aura: 5, attack: 4, defense: 3, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 11, name: 'Jorge Valdano', position: 'Extremo izquierdo', aura: 8, attack: 5, defense: 3, effect: 'E3' },
  { seasonId: 'nob-1970', numberInSeason: 12, name: 'Juan Simón', position: 'Primer marcador central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'nob-1970', numberInSeason: 13, name: 'Mario Killer', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 14, name: 'Víctor Rogelio Ramos', position: 'Centrodelantero', aura: 7, attack: 5, defense: 4, effect: 'E0' },
  { seasonId: 'nob-1970', numberInSeason: 15, name: 'Roque Alfaro', position: 'Volante izquierdo', aura: 6, attack: 4, defense: 3, effect: 'E6' },

  // DÉCADA 1980–1989 (José Yudica)
  { seasonId: 'nob-1980', numberInSeason: 1, name: 'Norberto Scoponi', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'nob-1980', numberInSeason: 2, name: 'Fabián Basualdo', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1980', numberInSeason: 3, name: 'Jorge Theiler', position: 'Primer marcador central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'nob-1980', numberInSeason: 4, name: 'Jorge Pautasso', position: 'Segundo marcador central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'nob-1980', numberInSeason: 5, name: 'Roberto Sensini', position: 'Lateral izquierdo', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'nob-1980', numberInSeason: 6, name: 'Juan Manuel Llop', position: 'Volante central', aura: 5, attack: 3, defense: 3, effect: 'E5' },
  { seasonId: 'nob-1980', numberInSeason: 7, name: 'Gerardo Martino', position: 'Volante derecho', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'nob-1980', numberInSeason: 8, name: 'Miguel Fullana', position: 'Volante izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1980', numberInSeason: 9, name: 'Gabriel Batistuta', position: 'Extremo derecho', aura: 9, attack: 6, defense: 3, effect: 'E2' },
  { seasonId: 'nob-1980', numberInSeason: 10, name: 'Gustavo Dezotti', position: 'Centrodelantero', aura: 4, attack: 4, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1980', numberInSeason: 11, name: 'Abel Balbo', position: 'Extremo izquierdo', aura: 7, attack: 4, defense: 3, effect: 'E2' },
  { seasonId: 'nob-1980', numberInSeason: 12, name: 'Fernando Gamboa', position: 'Primer marcador central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'nob-1980', numberInSeason: 13, name: 'Ariel Cozzoni', position: 'Centrodelantero', aura: 3, attack: 1, defense: 2, effect: 'E2' },
  { seasonId: 'nob-1980', numberInSeason: 14, name: 'Mauricio Pochettino', position: 'Segundo marcador central', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1980', numberInSeason: 15, name: 'Julio Saldaña', position: 'Volante derecho', aura: 3, attack: 1, defense: 2, effect: 'E3' },

  // DÉCADA 1990–1999 (Marcelo Bielsa)
  { seasonId: 'nob-1990', numberInSeason: 1, name: 'Sebastián Cejas', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'nob-1990', numberInSeason: 2, name: 'Diego Crosa', position: 'Lateral derecho', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1990', numberInSeason: 3, name: 'Eduardo Berizzo', position: 'Primer marcador central', aura: 5, attack: 3, defense: 3, effect: 'E1' },
  { seasonId: 'nob-1990', numberInSeason: 4, name: 'Ricardo Lunari', position: 'Volante derecho', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'nob-1990', numberInSeason: 5, name: 'Juan Pablo Vojvoda', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1990', numberInSeason: 6, name: 'Alfredo Berti', position: 'Volante central', aura: 5, attack: 3, defense: 3, effect: 'E5' },
  { seasonId: 'nob-1990', numberInSeason: 7, name: 'Diego Maradona', position: 'Volante derecho', aura: 10, attack: 6, defense: 4, effect: 'E3' },
  { seasonId: 'nob-1990', numberInSeason: 8, name: 'Damián Manso', position: 'Volante izquierdo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'nob-1990', numberInSeason: 9, name: 'Julio César Zamora', position: 'Extremo derecho', aura: 7, attack: 4, defense: 3, effect: 'E2' },
  { seasonId: 'nob-1990', numberInSeason: 10, name: 'Alfredo Mendoza', position: 'Centrodelantero', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1990', numberInSeason: 11, name: 'Cristian Domizzi', position: 'Extremo izquierdo', aura: 4, attack: 2, defense: 2, effect: 'E2' },
  { seasonId: 'nob-1990', numberInSeason: 12, name: 'Walter Samuel', position: 'Primer marcador central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'nob-1990', numberInSeason: 13, name: 'Lionel Scaloni', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-1990', numberInSeason: 14, name: 'Gustavo Raggio', position: 'Defensor central', aura: 6, attack: 4, defense: 4, effect: 'E0' },
  { seasonId: 'nob-1990', numberInSeason: 15, name: 'Luis Islas', position: 'Arquero', aura: 3, attack: 1, defense: 3, effect: 'E1' },

  // DÉCADA 2000–2009 (Américo Rubén Gallego)
  { seasonId: 'nob-2000', numberInSeason: 1, name: 'Justo Villar', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'nob-2000', numberInSeason: 2, name: 'Luciano Vella', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-2000', numberInSeason: 3, name: 'Julián Maidana', position: 'Primer marcador central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'nob-2000', numberInSeason: 4, name: 'Sebastián Domínguez', position: 'Segundo marcador central', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'nob-2000', numberInSeason: 5, name: 'Germán Ré', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 2, effect: 'E5' },
  { seasonId: 'nob-2000', numberInSeason: 6, name: 'Fernando Belluschi', position: 'Volante derecho', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'nob-2000', numberInSeason: 7, name: 'Ariel Rosada', position: 'Volante central', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'nob-2000', numberInSeason: 8, name: 'Guillermo Marino', position: 'Volante izquierdo', aura: 3, attack: 1, defense: 2, effect: 'E3' },
  { seasonId: 'nob-2000', numberInSeason: 9, name: 'Ariel Ortega', position: 'Enganche', aura: 9, attack: 5, defense: 4, effect: 'E3' },
  { seasonId: 'nob-2000', numberInSeason: 10, name: 'Cristian "Ogro" Fabbiani', position: 'Centrodelantero', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-2000', numberInSeason: 11, name: 'Joaquín Boghossian', position: 'Centrodelantero', aura: 5, attack: 3, defense: 2, effect: 'E2' },
  { seasonId: 'nob-2000', numberInSeason: 12, name: 'Rolando Schiavi', position: 'Primer marcador central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'nob-2000', numberInSeason: 13, name: 'Mauro Formica', position: 'Enganche', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'nob-2000', numberInSeason: 14, name: 'Óscar Cardozo', position: 'Centrodelantero', aura: 4, attack: 2, defense: 2, effect: 'E2' },
  { seasonId: 'nob-2000', numberInSeason: 15, name: 'Leonel Vangioni', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 2, effect: 'E5' },

  // DÉCADA 2010–2019 (Gerardo Martino)
  { seasonId: 'nob-2010', numberInSeason: 1, name: 'Nahuel Guzmán', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'nob-2010', numberInSeason: 2, name: 'Marcos Cáceres', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-2010', numberInSeason: 3, name: 'Santiago Vergini', position: 'Primer marcador central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'nob-2010', numberInSeason: 4, name: 'Rinaldo Cruzado', position: 'Volante izquierdo', aura: 3, attack: 2, defense: 2, effect: 'E4' },
  { seasonId: 'nob-2010', numberInSeason: 5, name: 'Milton Casco', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'nob-2010', numberInSeason: 6, name: 'Hernán Villalba', position: 'Volante central', aura: 6, attack: 3, defense: 4, effect: 'E5' },
  { seasonId: 'nob-2010', numberInSeason: 7, name: 'Pablo Pérez', position: 'Volante derecho', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'nob-2010', numberInSeason: 8, name: 'Víctor Figueroa', position: 'Volante izquierdo', aura: 4, attack: 2, defense: 2, effect: 'E3' },
  { seasonId: 'nob-2010', numberInSeason: 9, name: 'Éver Banega', position: 'Volante derecho', aura: 8, attack: 4, defense: 4, effect: 'E3' },
  { seasonId: 'nob-2010', numberInSeason: 10, name: 'David Trezeguet', position: 'Centrodelantero', aura: 4, attack: 2, defense: 2, effect: 'E2' },
  { seasonId: 'nob-2010', numberInSeason: 11, name: 'Lucas Bernardi', position: 'Volante izquierdo', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'nob-2010', numberInSeason: 12, name: 'Ignacio Scocco', position: 'Delantero', aura: 8, attack: 5, defense: 3, effect: 'E2' },
  { seasonId: 'nob-2010', numberInSeason: 13, name: 'Maximiliano Rodríguez', position: 'Volante derecho', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'nob-2010', numberInSeason: 14, name: 'Diego Mateo', position: 'Volante izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'nob-2010', numberInSeason: 15, name: 'Gabriel Heinze', position: 'Segundo marcador central', aura: 3, attack: 1, defense: 3, effect: 'E1' },
];

export const NEWELLS_PLAYERS: PlayerCardTemplate[] = RAW_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    NEWELLS_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = NEWELLS_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'nob',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferRarity(seed.aura, seed.effect),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de Newell's Old Boys.`,
    biography,
  };
});

export function createDefaultCatalog(): CatalogData {
  return {
    version: 24,
    clubs: [
      structuredClone(NEWELLS_CLUB),
      structuredClone(ROSARIO_CENTRAL_CLUB),
      structuredClone(RIVER_PLATE_CLUB),
      structuredClone(BOCA_JUNIORS_CLUB),
      structuredClone(INDEPENDIENTE_CLUB),
      structuredClone(RACING_CLUB),
      structuredClone(ESTUDIANTES_CLUB),
      structuredClone(VELEZ_CLUB),
      structuredClone(ARGENTINOS_CLUB),
      structuredClone(BANFIELD_CLUB),
      structuredClone(COLON_CLUB),
      structuredClone(HURACAN_CLUB),
      structuredClone(LANUS_CLUB),
      structuredClone(SAN_LORENZO_CLUB),
    ],
    seasons: [
      ...structuredClone(NEWELLS_SEASONS),
      ...structuredClone(ROSARIO_CENTRAL_SEASONS),
      ...structuredClone(RIVER_PLATE_SEASONS),
      ...structuredClone(BOCA_JUNIORS_SEASONS),
      ...structuredClone(INDEPENDIENTE_SEASONS),
      ...structuredClone(RACING_SEASONS),
      ...structuredClone(ESTUDIANTES_SEASONS),
      ...structuredClone(VELEZ_SEASONS),
      ...structuredClone(ARGENTINOS_SEASONS),
      ...structuredClone(BANFIELD_SEASONS),
      ...structuredClone(COLON_SEASONS),
      ...structuredClone(HURACAN_SEASONS),
      ...structuredClone(LANUS_SEASONS),
      ...structuredClone(SAN_LORENZO_SEASONS),
    ],
    coaches: [
      ...structuredClone(NEWELLS_COACHES),
      ...structuredClone(ROSARIO_CENTRAL_COACHES),
      ...structuredClone(RIVER_PLATE_COACHES),
      ...structuredClone(BOCA_JUNIORS_COACHES),
      ...structuredClone(INDEPENDIENTE_COACHES),
      ...structuredClone(RACING_COACHES),
      ...structuredClone(ESTUDIANTES_COACHES),
      ...structuredClone(VELEZ_COACHES),
      ...structuredClone(ARGENTINOS_COACHES),
      ...structuredClone(BANFIELD_COACHES),
      ...structuredClone(COLON_COACHES),
      ...structuredClone(HURACAN_COACHES),
      ...structuredClone(LANUS_COACHES),
      ...structuredClone(SAN_LORENZO_COACHES),
    ],
    players: [
      ...structuredClone(NEWELLS_PLAYERS),
      ...structuredClone(ROSARIO_CENTRAL_PLAYERS),
      ...structuredClone(RIVER_PLATE_PLAYERS),
      ...structuredClone(BOCA_JUNIORS_PLAYERS),
      ...structuredClone(INDEPENDIENTE_PLAYERS),
      ...structuredClone(RACING_PLAYERS),
      ...structuredClone(ESTUDIANTES_PLAYERS),
      ...structuredClone(VELEZ_PLAYERS),
      ...structuredClone(ARGENTINOS_PLAYERS),
      ...structuredClone(BANFIELD_PLAYERS),
      ...structuredClone(COLON_PLAYERS),
      ...structuredClone(HURACAN_PLAYERS),
      ...structuredClone(LANUS_PLAYERS),
      ...structuredClone(SAN_LORENZO_PLAYERS),
    ],
    kioscoCards: structuredClone(DEFAULT_KIOSCO_CARDS),
  };
}
