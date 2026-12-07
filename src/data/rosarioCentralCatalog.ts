import {
  Club,
  Coach,
  EffectCode,
  PlayerCardTemplate,
  Rarity,
  Season,
} from '../types/game';
import { STANDARD_COACH_POWER, EFFECT_CATALOG } from './effectCatalog';
import {
  ROSARIO_CENTRAL_COACH_BIOGRAPHIES,
  ROSARIO_CENTRAL_PLAYER_BIOGRAPHIES,
} from './rosarioCentralBiographies';

export const ROSARIO_CENTRAL_CLUB: Club = {
  id: 'carc',
  name: 'Rosario Central',
  shortName: 'CARC',
  nickname: 'El Canalla',
  stadiumName: 'Estadio Gigante de Arroyito',
  foundedYear: 1889,
  primaryColor: '#1d4ed8',
  secondaryColor: '#facc15',
  accentColor: '#facc15',
  isDefault: true,
};

export const ROSARIO_CENTRAL_SEASONS: Season[] = [
  {
    id: 'carc-1970',
    clubId: 'carc',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-griguol',
    order: 1,
    tagline: 'La Palomita y los Títulos Nacionales',
    summary:
      'La década inolvidable del Nacional 1971 y 1973 con Carlos Timoteo Griguol, Aldo Pedro Poy y el Matador Kempes.',
  },
  {
    id: 'carc-1980',
    clubId: 'carc',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-zof',
    order: 2,
    tagline: 'La Sinfónica de Don Ángel (1980 y 1986/87)',
    summary:
      'La era dorada de Ángel Tulio Zof que conquistó el Nacional 1980 y logró la hazaña histórica de ser campeón recién ascendido en 1986/87.',
  },
  {
    id: 'carc-1990',
    clubId: 'carc',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-bauza',
    order: 3,
    tagline: 'La Conmebol 1995 y el Despegue del Patón',
    summary:
      'La epopeya de la Copa Conmebol 1995 en Arroyito, el fútbol total de Palma y Da Silva, y el inicio del ciclo Bauza.',
  },
  {
    id: 'carc-2000',
    clubId: 'carc',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-russo',
    order: 4,
    tagline: 'Goles, Potrero y Pasión en Arroyito',
    summary:
      'La explosión de Ángel Di María, el Kily González, Luciano Figueroa y el temple de Miguel Ángel Russo en el banco.',
  },
  {
    id: 'carc-2010',
    clubId: 'carc',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-coudet',
    order: 5,
    tagline: 'La Copa Argentina 2018 y el Vértigo del Chacho',
    summary:
      'La vuelta al protagonismo continental, el juego eléctrico de Eduardo Coudet y la conquista de la Copa Argentina 2018.',
  },
];

export const ROSARIO_CENTRAL_COACHES: Coach[] = [
  {
    id: 'coach-griguol',
    clubId: 'carc',
    seasonId: 'carc-1970',
    name: 'Carlos Timoteo Griguol',
    nickname: 'El Maestro',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ROSARIO_CENTRAL_COACH_BIOGRAPHIES['coach-griguol'],
  },
  {
    id: 'coach-zof',
    clubId: 'carc',
    seasonId: 'carc-1980',
    name: 'Ángel Tulio Zof',
    nickname: 'Don Ángel',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ROSARIO_CENTRAL_COACH_BIOGRAPHIES['coach-zof'],
  },
  {
    id: 'coach-bauza',
    clubId: 'carc',
    seasonId: 'carc-1990',
    name: 'Edgardo Bauza',
    nickname: 'El Patón',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ROSARIO_CENTRAL_COACH_BIOGRAPHIES['coach-bauza'],
  },
  {
    id: 'coach-russo',
    clubId: 'carc',
    seasonId: 'carc-2000',
    name: 'Miguel Ángel Russo',
    nickname: 'Miguelo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ROSARIO_CENTRAL_COACH_BIOGRAPHIES['coach-russo'],
  },
  {
    id: 'coach-coudet',
    clubId: 'carc',
    seasonId: 'carc-2010',
    name: 'Eduardo "Chacho" Coudet',
    nickname: 'El Chacho',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ROSARIO_CENTRAL_COACH_BIOGRAPHIES['coach-coudet'],
  },
];

function inferCentralRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawCentralPlayerSeed {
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

const RAW_CENTRAL_PLAYERS: RawCentralPlayerSeed[] = [
  // TEMPORADA 1970–1979 (Carlos Timoteo Griguol)
  { seasonId: 'carc-1970', numberInSeason: 1, name: 'Carlos Biasutto', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'carc-1970', numberInSeason: 2, name: 'José Jorge González', position: 'Lateral derecho', aura: 6, attack: 3, defense: 4, effect: 'E5' },
  { seasonId: 'carc-1970', numberInSeason: 3, name: 'Aurelio Pascuttini', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E5' },
  { seasonId: 'carc-1970', numberInSeason: 4, name: 'Daniel Killer', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'carc-1970', numberInSeason: 5, name: 'Mario Killer', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'carc-1970', numberInSeason: 6, name: 'Carlos Aimar', position: 'Mediocampista derecho', aura: 5, attack: 4, defense: 2, effect: 'E4' },
  { seasonId: 'carc-1970', numberInSeason: 7, name: 'Ángel Landucci', position: 'Mediocampista central', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carc-1970', numberInSeason: 8, name: 'Aldo Pedro Poy', position: 'Mediocampista izquierdo', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'carc-1970', numberInSeason: 9, name: 'Ramón Bóveda', position: 'Extremo', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'carc-1970', numberInSeason: 10, name: 'Mario Alberto Kempes', position: 'Delantero', aura: 8, attack: 6, defense: 4, effect: 'E0' },
  { seasonId: 'carc-1970', numberInSeason: 11, name: 'Roberto Gramajo', position: 'Extremo', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carc-1970', numberInSeason: 12, name: 'Miguel Ángel Russo', position: 'Mediocampista central', aura: 3, attack: 3, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1970', numberInSeason: 13, name: 'Jorge Carrascosa', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1970', numberInSeason: 14, name: 'Roberto Cabral', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'carc-1970', numberInSeason: 15, name: 'Eduardo Solari', position: 'Mediocampista derecho', aura: 3, attack: 3, defense: 1, effect: 'E4' },

  // TEMPORADA 1980–1989 (Ángel Tulio Zof)
  { seasonId: 'carc-1980', numberInSeason: 1, name: 'Daniel Carnevali', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'carc-1980', numberInSeason: 2, name: 'Hernán Díaz', position: 'Lateral derecho', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'carc-1980', numberInSeason: 3, name: 'Edgardo Bauza', position: 'Defensor central', aura: 8, attack: 4, defense: 5, effect: 'E6' },
  { seasonId: 'carc-1980', numberInSeason: 4, name: 'Oscar Craiyacich', position: 'Defensor central', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1980', numberInSeason: 5, name: 'Jorge Balbis', position: 'Defensor central', aura: 5, attack: 3, defense: 3, effect: 'E1' },
  { seasonId: 'carc-1980', numberInSeason: 6, name: 'José Luis Gaitán', position: 'Mediocampista derecho', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'carc-1980', numberInSeason: 7, name: 'Adelqui Cornaglia', position: 'Mediocampista central', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1980', numberInSeason: 8, name: 'Eduardo Bacas', position: 'Mediocampista izquierdo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'carc-1980', numberInSeason: 9, name: 'Roberto Gasparini', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'carc-1980', numberInSeason: 10, name: 'Osvaldo Escudero', position: 'Delantero', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carc-1980', numberInSeason: 11, name: 'Víctor Marchetti', position: 'Delantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'carc-1980', numberInSeason: 12, name: 'Ariel Cuffaro Russo', position: 'Defensor central', aura: 3, attack: 2, defense: 2, effect: 'E1' },
  { seasonId: 'carc-1980', numberInSeason: 13, name: 'Félix Orte', position: 'Extremo', aura: 3, attack: 2, defense: 1, effect: 'E2' },
  { seasonId: 'carc-1980', numberInSeason: 14, name: 'Alfredo Killer', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E5' },
  { seasonId: 'carc-1980', numberInSeason: 15, name: 'Hugo Galloni', position: 'Mediocampista derecho', aura: 3, attack: 3, defense: 1, effect: 'E4' },

  // TEMPORADA 1990–1999 (Edgardo Bauza)
  { seasonId: 'carc-1990', numberInSeason: 1, name: 'Roberto Bonano', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'carc-1990', numberInSeason: 2, name: 'Diego Ordóñez', position: 'Lateral derecho', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1990', numberInSeason: 3, name: 'Federico Lussenhoff', position: 'Defensor central', aura: 4, attack: 3, defense: 2, effect: 'E6' },
  { seasonId: 'carc-1990', numberInSeason: 4, name: 'Maximiliano Cuberas', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'carc-1990', numberInSeason: 5, name: 'Juan Ramón Jara', position: 'Lateral izquierdo', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carc-1990', numberInSeason: 6, name: 'Eduardo "Chacho" Coudet', position: 'Mediocampista derecho', aura: 5, attack: 5, defense: 1, effect: 'E4' },
  { seasonId: 'carc-1990', numberInSeason: 7, name: 'Omar Palma', position: 'Mediocampista central', aura: 4, attack: 3, defense: 1, effect: 'E3' },
  { seasonId: 'carc-1990', numberInSeason: 8, name: 'Daniele "Dany" Fagiani', position: 'Mediocampista izquierdo', aura: 3, attack: 3, defense: 1, effect: 'E5' },
  { seasonId: 'carc-1990', numberInSeason: 9, name: 'Rubén "Polillita" Da Silva', position: 'Enganche', aura: 6, attack: 5, defense: 1, effect: 'E3' },
  { seasonId: 'carc-1990', numberInSeason: 10, name: 'Marcelo Delgado', position: 'Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'carc-1990', numberInSeason: 11, name: 'Martín Cardetti', position: 'Delantero', aura: 7, attack: 6, defense: 2, effect: 'E6' },
  { seasonId: 'carc-1990', numberInSeason: 12, name: 'Hernán Castellano', position: 'Arquero', aura: 2, attack: 1, defense: 2, effect: 'E1' },
  { seasonId: 'carc-1990', numberInSeason: 13, name: 'Roberto Abbondanzieri', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E1' },
  { seasonId: 'carc-1990', numberInSeason: 14, name: 'José Luis Rodríguez', position: 'Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'carc-1990', numberInSeason: 15, name: 'Raúl Gordillo', position: 'Mediocampista central', aura: 3, attack: 3, defense: 1, effect: 'E4' },

  // TEMPORADA 2000–2009 (Miguel Ángel Russo)
  { seasonId: 'carc-2000', numberInSeason: 1, name: 'Julio César Gaona', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'carc-2000', numberInSeason: 2, name: 'Gustavo Barros Schelotto', position: 'Mediocampista central', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2000', numberInSeason: 3, name: 'Daniel "Cata" Díaz', position: 'Defensor central', aura: 3, attack: 3, defense: 1, effect: 'E1' },
  { seasonId: 'carc-2000', numberInSeason: 4, name: 'Horacio Carbonari', position: 'Defensor central', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'carc-2000', numberInSeason: 5, name: 'Emiliano Papa', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-2000', numberInSeason: 6, name: 'Ezequiel González', position: 'Mediocampista derecho', aura: 5, attack: 4, defense: 1, effect: 'E3' },
  { seasonId: 'carc-2000', numberInSeason: 7, name: 'Cristian "Kily" González', position: 'Mediocampista izquierdo', aura: 5, attack: 5, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2000', numberInSeason: 8, name: 'Ángel Di María', position: 'Extremo', aura: 8, attack: 6, defense: 2, effect: 'E2' },
  { seasonId: 'carc-2000', numberInSeason: 9, name: 'Luciano Figueroa', position: 'Delantero', aura: 8, attack: 6, defense: 3, effect: 'E6' },
  { seasonId: 'carc-2000', numberInSeason: 10, name: 'César Delgado', position: 'Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'carc-2000', numberInSeason: 11, name: 'Juan Antonio Pizzi', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2000', numberInSeason: 12, name: 'Pablo "Vitamina" Sánchez', position: 'Mediocampista izquierdo', aura: 4, attack: 3, defense: 1, effect: 'E3' },
  { seasonId: 'carc-2000', numberInSeason: 13, name: 'Ronald Raldes', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E5' },
  { seasonId: 'carc-2000', numberInSeason: 14, name: 'Germán Rivarola', position: 'Lateral izquierdo', aura: 2, attack: 2, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2000', numberInSeason: 15, name: 'Damián Díaz', position: 'Enganche', aura: 4, attack: 3, defense: 1, effect: 'E3' },

  // TEMPORADA 2010–2019 (Eduardo "Chacho" Coudet)
  { seasonId: 'carc-2010', numberInSeason: 1, name: 'Mauricio Caranta', position: 'Arquero', aura: 1, attack: 1, defense: 1, effect: 'E1' },
  { seasonId: 'carc-2010', numberInSeason: 2, name: 'Paulo Ferrari', position: 'Lateral derecho', aura: 3, attack: 3, defense: 1, effect: 'E5' },
  { seasonId: 'carc-2010', numberInSeason: 3, name: 'Alejandro Donatti', position: 'Defensor central', aura: 4, attack: 3, defense: 2, effect: 'E6' },
  { seasonId: 'carc-2010', numberInSeason: 4, name: 'Javier Pinola', position: 'Defensor central', aura: 4, attack: 3, defense: 2, effect: 'E5' },
  { seasonId: 'carc-2010', numberInSeason: 5, name: 'Nahuel Molina', position: 'Lateral derecho', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2010', numberInSeason: 6, name: 'Hernán Encina', position: 'Mediocampista derecho', aura: 2, attack: 2, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2010', numberInSeason: 7, name: 'Leonardo Gil', position: 'Mediocampista central', aura: 4, attack: 4, defense: 1, effect: 'E5' },
  { seasonId: 'carc-2010', numberInSeason: 8, name: 'Franco Cervi', position: 'Mediocampista izquierdo', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'carc-2010', numberInSeason: 9, name: 'Giovani Lo Celso', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'carc-2010', numberInSeason: 10, name: 'Marco Ruben', position: 'Delantero', aura: 8, attack: 6, defense: 3, effect: 'E6' },
  { seasonId: 'carc-2010', numberInSeason: 11, name: 'Sebastián Abreu', position: 'Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'carc-2010', numberInSeason: 12, name: 'Jesús Méndez', position: 'Mediocampista central', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carc-2010', numberInSeason: 13, name: 'Damián Musto', position: 'Mediocampista central', aura: 2, attack: 2, defense: 1, effect: 'E5' },
  { seasonId: 'carc-2010', numberInSeason: 14, name: 'Fernando Zampedri', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'carc-2010', numberInSeason: 15, name: 'Jorge "Fatura" Broun', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E1' },
];

export const ROSARIO_CENTRAL_PLAYERS: PlayerCardTemplate[] = RAW_CENTRAL_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    ROSARIO_CENTRAL_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = ROSARIO_CENTRAL_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'carc',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferCentralRarity(seed.aura),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de Rosario Central.`,
    biography,
  };
});
