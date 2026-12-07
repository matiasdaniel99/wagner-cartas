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
  RACING_COACH_BIOGRAPHIES,
  RACING_PLAYER_BIOGRAPHIES,
} from './racingBiographies';

export const RACING_CLUB: Club = {
  id: 'rac',
  name: 'Racing Club',
  shortName: 'RAC',
  nickname: 'La Academia',
  stadiumName: 'Estadio Presidente Perón (El Cilindro)',
  foundedYear: 1903,
  primaryColor: '#38bdf8',
  secondaryColor: '#ffffff',
  accentColor: '#0284c7',
  isDefault: true,
};

export const RACING_SEASONS: Season[] = [
  {
    id: 'rac-1970',
    clubId: 'rac',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-rac-pizzuti',
    order: 1,
    tagline: 'El Legado de José y los Ídolos del Cilindro',
    summary:
      'La huella imborrable de Juan José Pizzuti junto a referentes académicos de la talla de Perfumo, Cejas, Basile, Squeo, Scotta y el Chango Cárdenas.',
  },
  {
    id: 'rac-1980',
    clubId: 'rac',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-rac-basile',
    order: 2,
    tagline: 'La Supercopa 1988 del Coco Basile',
    summary:
      'El regreso a la gloria internacional en el Mineirão con el Coco Basile, Fillol, Costas, Rubén Paz, Walter Fernández, Colombatti y Fabbri.',
  },
  {
    id: 'rac-1990',
    clubId: 'rac',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-rac-cappa',
    order: 3,
    tagline: 'Buen Pie, Potrero y Corazón Académico',
    summary:
      'La década del Mago Capria, el Piojo López, el Chelo Delgado, Nacho González, Teté Quiroz, Úbeda y el Lagarto Fleita.',
  },
  {
    id: 'rac-2000',
    clubId: 'rac',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-rac-merlo',
    order: 4,
    tagline: 'Paso a Paso: El Campeón del 2001',
    summary:
      'El inolvidable Apertura 2001 con Mostaza Merlo que cortó 35 años de espera junto a Campagnuolo, Bastía, Loeschbor, Chatruc, Diego Milito y Licha López.',
  },
  {
    id: 'rac-2010',
    clubId: 'rac',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-rac-coudet',
    order: 5,
    tagline: 'Vértigo, Títulos y Nueva Era Dorada',
    summary:
      'Campeón 2014 y Superliga 2018/19 con el Chacho Coudet, Saja, Lautaro Martínez, Giovanni Moreno, Bou, Sigali, Zaracho y De Paul.',
  },
];

export const RACING_COACHES: Coach[] = [
  {
    id: 'coach-rac-pizzuti',
    clubId: 'rac',
    seasonId: 'rac-1970',
    name: 'Juan José Pizzuti',
    nickname: 'El Maestro José',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RACING_COACH_BIOGRAPHIES['coach-rac-pizzuti'],
  },
  {
    id: 'coach-rac-basile',
    clubId: 'rac',
    seasonId: 'rac-1980',
    name: 'Alfio "Coco" Basile',
    nickname: 'El Coco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RACING_COACH_BIOGRAPHIES['coach-rac-basile'],
  },
  {
    id: 'coach-rac-cappa',
    clubId: 'rac',
    seasonId: 'rac-1990',
    name: 'Ángel Cappa',
    nickname: 'Don Ángel',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RACING_COACH_BIOGRAPHIES['coach-rac-cappa'],
  },
  {
    id: 'coach-rac-merlo',
    clubId: 'rac',
    seasonId: 'rac-2000',
    name: 'Reinaldo "Mostaza" Merlo',
    nickname: 'Mostaza',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RACING_COACH_BIOGRAPHIES['coach-rac-merlo'],
  },
  {
    id: 'coach-rac-coudet',
    clubId: 'rac',
    seasonId: 'rac-2010',
    name: 'Eduardo "Chacho" Coudet',
    nickname: 'El Chacho',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RACING_COACH_BIOGRAPHIES['coach-rac-coudet'],
  },
];

function inferRacingRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawRacingPlayerSeed {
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

const RAW_RACING_PLAYERS: RawRacingPlayerSeed[] = [
  // TEMPORADA 1970–1979 (Juan José Pizzuti)
  { seasonId: 'rac-1970', numberInSeason: 1, name: 'Agustín Cejas', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'rac-1970', numberInSeason: 2, name: 'Roberto Perfumo', position: 'Defensor central', aura: 7, attack: 2, defense: 6, effect: 'E1' },
  { seasonId: 'rac-1970', numberInSeason: 3, name: 'Alfio Basile', position: 'Defensor central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'rac-1970', numberInSeason: 4, name: 'Oscar Martín', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1970', numberInSeason: 5, name: 'Rubén Díaz "Panadero"', position: 'Lateral izquierdo', aura: 5, attack: 3, defense: 3, effect: 'E6' },
  { seasonId: 'rac-1970', numberInSeason: 6, name: 'Julio Ricardo Villa', position: 'Defensor / Volante', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1970', numberInSeason: 7, name: 'Carlos Squeo', position: 'Volante / Defensor', aura: 7, attack: 3, defense: 4, effect: 'E3' },
  { seasonId: 'rac-1970', numberInSeason: 8, name: 'Juan Carlos Cárdenas', position: 'Volante / Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'rac-1970', numberInSeason: 9, name: 'Néstor "Tola" Scotta', position: 'Delantero', aura: 6, attack: 4, defense: 2, effect: 'E2' },
  { seasonId: 'rac-1970', numberInSeason: 10, name: 'Enrique "Quique" Wolff', position: 'Lateral / Volante', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'rac-1970', numberInSeason: 11, name: 'Miguel Ángel Giachello', position: 'Mediocampista', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1970', numberInSeason: 12, name: 'Hugo Gottardi', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'rac-1970', numberInSeason: 13, name: 'Daniel Killer', position: 'Defensor / Delantero', aura: 3, attack: 2, defense: 2, effect: 'E1' },
  { seasonId: 'rac-1970', numberInSeason: 14, name: 'Roberto Salomone', position: 'Delantero', aura: 4, attack: 4, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1970', numberInSeason: 15, name: 'Osvaldo Lamelza', position: 'Delantero / Extremo', aura: 1, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 1980–1989 (Alfio "Coco" Basile)
  { seasonId: 'rac-1980', numberInSeason: 1, name: 'Ubaldo Matildo Fillol', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E5' },
  { seasonId: 'rac-1980', numberInSeason: 2, name: 'Julio César Balerio', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 3, name: 'Gustavo Costas', position: 'Defensor central / Lateral', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'rac-1980', numberInSeason: 4, name: 'Cosme Zaccanti', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 5, name: 'Néstor Fabbri', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'rac-1980', numberInSeason: 6, name: 'Carlos Olarán', position: 'Defensor lateral / central', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 7, name: 'Néstor Sicher', position: 'Defensor lateral / central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 8, name: 'Jorge "Camote" Acuña', position: 'Volante central', aura: 3, attack: 1, defense: 3, effect: 'E6' },
  { seasonId: 'rac-1980', numberInSeason: 9, name: 'Miguel Ángel Brindisi', position: 'Volante', aura: 5, attack: 4, defense: 2, effect: 'E4' },
  { seasonId: 'rac-1980', numberInSeason: 10, name: 'Rubén Paz', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'rac-1980', numberInSeason: 11, name: 'Julio Olarticoechea', position: 'Volante / Lateral', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 12, name: 'Hugo Lamadrid', position: 'Volante central', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1980', numberInSeason: 13, name: 'Miguel Ángel Colombatti', position: 'Volante / Enganche', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'rac-1980', numberInSeason: 14, name: 'Walter Fernández', position: 'Delantero / Extremo', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'rac-1980', numberInSeason: 15, name: 'Norberto Ortega Sánchez', position: 'Delantero / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 1990–1999 (Ángel Cappa)
  { seasonId: 'rac-1990', numberInSeason: 1, name: 'Carlos "Lechuga" Roa', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'rac-1990', numberInSeason: 2, name: 'Gastón Sessa', position: 'Arquero', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 3, name: 'Carlos Galván', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'rac-1990', numberInSeason: 4, name: 'Fernando Quiroz "Teté"', position: 'Volante / Defensor', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'rac-1990', numberInSeason: 5, name: 'Claudio Úbeda', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 6, name: 'Mariano Dalla Libera', position: 'Volante / Lateral', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 7, name: 'Martín Vitali', position: 'Defensor central / Lateral', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 8, name: 'Rubén Capria "Mago"', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'rac-1990', numberInSeason: 9, name: 'Roberto "Tito" Pompei', position: 'Volante creativo', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'rac-1990', numberInSeason: 10, name: 'Marcelo Delgado', position: 'Delantero / Volante', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'rac-1990', numberInSeason: 11, name: 'Néstor Clausen', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 12, name: 'Claudio "Piojo" López', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'rac-1990', numberInSeason: 13, name: 'Claudio García "Turco"', position: 'Delantero / Mediapunta', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'rac-1990', numberInSeason: 14, name: 'Maximiliano Estévez "Chanchi"', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'rac-1990', numberInSeason: 15, name: 'Juan "Lagarto" Fleita', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },

  // TEMPORADA 2000–2009 (Reinaldo "Mostaza" Merlo)
  { seasonId: 'rac-2000', numberInSeason: 1, name: 'Gustavo Campagnuolo', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E5' },
  { seasonId: 'rac-2000', numberInSeason: 2, name: 'Pablo Migliore', position: 'Arquero', aura: 3, attack: 1, defense: 3, effect: 'E1' },
  { seasonId: 'rac-2000', numberInSeason: 3, name: 'Gabriel Loeschbor', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E6' },
  { seasonId: 'rac-2000', numberInSeason: 4, name: 'Carlos Arano', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'rac-2000', numberInSeason: 5, name: 'Diego Crosa', position: 'Defensor central / Lateral', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'rac-2000', numberInSeason: 6, name: 'José Chatruc', position: 'Volante / Lateral', aura: 4, attack: 2, defense: 3, effect: 'E4' },
  { seasonId: 'rac-2000', numberInSeason: 7, name: 'Adrián Bastía "Polaco"', position: 'Volante central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'rac-2000', numberInSeason: 8, name: 'Francisco Maciel', position: 'Lateral / Volante derecho', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'rac-2000', numberInSeason: 9, name: 'Diego Villar', position: 'Volante / Mediapunta', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'rac-2000', numberInSeason: 10, name: 'Cristian Pellerano', position: 'Volante central', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'rac-2000', numberInSeason: 11, name: 'Lisandro "Licha" López', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'rac-2000', numberInSeason: 12, name: 'Diego Milito', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'rac-2000', numberInSeason: 13, name: 'Facundo Sava', position: 'Centrodelantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'rac-2000', numberInSeason: 14, name: 'Rubén Ramírez "Tito"', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'rac-2000', numberInSeason: 15, name: 'Pablo Lugüercio', position: 'Delantero / Extremo', aura: 5, attack: 3, defense: 2, effect: 'E2' },

  // TEMPORADA 2010–2019 (Eduardo "Chacho" Coudet)
  { seasonId: 'rac-2010', numberInSeason: 1, name: 'Sebastián Saja', position: 'Arquero', aura: 6, attack: 1, defense: 5, effect: 'E7' },
  { seasonId: 'rac-2010', numberInSeason: 2, name: 'Gabriel Arias', position: 'Arquero', aura: 3, attack: 1, defense: 3, effect: 'E5' },
  { seasonId: 'rac-2010', numberInSeason: 3, name: 'Leonardo Sigali', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'rac-2010', numberInSeason: 4, name: 'Alejandro Donatti', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'rac-2010', numberInSeason: 5, name: 'Iván Pillud', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'rac-2010', numberInSeason: 6, name: 'Marcelo Díaz', position: 'Volante central', aura: 5, attack: 2, defense: 3, effect: 'E3' },
  { seasonId: 'rac-2010', numberInSeason: 7, name: 'Matías Zaracho', position: 'Volante / Extremo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'rac-2010', numberInSeason: 8, name: 'Augusto Solari', position: 'Volante / Extremo derecho', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'rac-2010', numberInSeason: 9, name: 'Ricardo Centurión', position: 'Extremo / Volante', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'rac-2010', numberInSeason: 10, name: 'Rodrigo De Paul', position: 'Volante / Extremo', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'rac-2010', numberInSeason: 11, name: 'Gustavo Bou', position: 'Centrodelantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'rac-2010', numberInSeason: 12, name: 'Luciano Vietto', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'rac-2010', numberInSeason: 13, name: 'Giovanni Moreno', position: 'Enganche', aura: 6, attack: 5, defense: 1, effect: 'E3' },
  { seasonId: 'rac-2010', numberInSeason: 14, name: 'Lautaro Martínez', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'rac-2010', numberInSeason: 15, name: 'Teófilo Gutiérrez', position: 'Centrodelantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
];

export const RACING_PLAYERS: PlayerCardTemplate[] = RAW_RACING_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    RACING_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = RACING_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'rac',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferRacingRarity(seed.aura),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de Racing Club.`,
    biography,
  };
});
