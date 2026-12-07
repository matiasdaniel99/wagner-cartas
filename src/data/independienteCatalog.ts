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
  INDEPENDIENTE_COACH_BIOGRAPHIES,
  INDEPENDIENTE_PLAYER_BIOGRAPHIES,
} from './independienteBiographies';

export const INDEPENDIENTE_CLUB: Club = {
  id: 'cai',
  name: 'Independiente',
  shortName: 'CAI',
  nickname: 'El Rojo',
  stadiumName: 'Estadio Libertadores de América - Ricardo Enrique Bochini',
  foundedYear: 1905,
  primaryColor: '#dc2626',
  secondaryColor: '#ffffff',
  accentColor: '#f8fafc',
  isDefault: true,
};

export const INDEPENDIENTE_SEASONS: Season[] = [
  {
    id: 'cai-1970',
    clubId: 'cai',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-cai-pastoriza',
    order: 1,
    tagline: 'El Rey de Copas y el Tetracampeonato de América',
    summary:
      'La mística copera inolvidable con cuatro Libertadores consecutivas (1972–1975), la Intercontinental 1973 y la magia de Bochini, Bertoni, Santoro y Pastoriza.',
  },
  {
    id: 'cai-1980',
    clubId: 'cai',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-cai-solari',
    order: 2,
    tagline: 'Paladar Negro y Campeón del Mundo 1984',
    summary:
      'La séptima Libertadores y la gloria en Tokio 1984 junto al Metropolitano 1983 y el título 1988/89 con Burruchaga, Villaverde, Giusti, Clausen y Marangoni.',
  },
  {
    id: 'cai-1990',
    clubId: 'cai',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-cai-brindisi',
    order: 3,
    tagline: 'El Vértigo del 94 y la Supercopa',
    summary:
      'El fútbol vistoso del Clausura 1994 y las conquistas internacionales de 1994 y 1995 con Gustavo López, Usuriaga, Islas, Mondragón, Garnero y Rambert.',
  },
  {
    id: 'cai-2000',
    clubId: 'cai',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-cai-gallego',
    order: 4,
    tagline: 'La Máquina del Apertura 2002 y el Kun',
    summary:
      'El título del Apertura 2002 bajo la conducción del Tolo Gallego y la irrupción de grandes figuras como Federico Insúa, Montenegro, Silvera, Pusineri y Sergio Agüero.',
  },
  {
    id: 'cai-2010',
    clubId: 'cai',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-cai-holan',
    order: 5,
    tagline: 'Las Sudamericanas 2010 y 2017 en el Maracaná',
    summary:
      'La reconquista continental con las Copas Sudamericanas de 2010 y 2017 lideradas por Tagliafico, Barco, Meza, Bustos, Gigliotti y Ariel Holan.',
  },
];

export const INDEPENDIENTE_COACHES: Coach[] = [
  {
    id: 'coach-cai-pastoriza',
    clubId: 'cai',
    seasonId: 'cai-1970',
    name: 'José Omar Pastoriza',
    nickname: 'El Pato',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: INDEPENDIENTE_COACH_BIOGRAPHIES['coach-cai-pastoriza'],
  },
  {
    id: 'coach-cai-solari',
    clubId: 'cai',
    seasonId: 'cai-1980',
    name: 'Jorge Solari',
    nickname: 'El Indio',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: INDEPENDIENTE_COACH_BIOGRAPHIES['coach-cai-solari'],
  },
  {
    id: 'coach-cai-brindisi',
    clubId: 'cai',
    seasonId: 'cai-1990',
    name: 'Miguel Ángel Brindisi',
    nickname: 'Miguelito',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: INDEPENDIENTE_COACH_BIOGRAPHIES['coach-cai-brindisi'],
  },
  {
    id: 'coach-cai-gallego',
    clubId: 'cai',
    seasonId: 'cai-2000',
    name: 'Américo Rubén Gallego',
    nickname: 'El Tolo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: INDEPENDIENTE_COACH_BIOGRAPHIES['coach-cai-gallego'],
  },
  {
    id: 'coach-cai-holan',
    clubId: 'cai',
    seasonId: 'cai-2010',
    name: 'Ariel Holan',
    nickname: 'El Profesor',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: INDEPENDIENTE_COACH_BIOGRAPHIES['coach-cai-holan'],
  },
];

function inferIndependienteRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawIndependientePlayerSeed {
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

const RAW_INDEPENDIENTE_PLAYERS: RawIndependientePlayerSeed[] = [
  // TEMPORADA 1970–1979 (José Omar Pastoriza)
  { seasonId: 'cai-1970', numberInSeason: 1, name: 'Miguel Ángel Santoro "Pepé"', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'cai-1970', numberInSeason: 2, name: 'Francisco Sá', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'cai-1970', numberInSeason: 3, name: 'Eduardo Commisso', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 4, name: 'Alejandro Semenewicz', position: 'Defensor', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'cai-1970', numberInSeason: 5, name: 'Enzo Trossero', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'cai-1970', numberInSeason: 6, name: 'Ricardo Enrique Bochini', position: 'Mediocampista / Enganche', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'cai-1970', numberInSeason: 7, name: 'José Omar Pastoriza', position: 'Mediocampista', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'cai-1970', numberInSeason: 8, name: 'Daniel Bertoni', position: 'Extremo / Mediocampista', aura: 5, attack: 5, defense: 1, effect: 'E4' },
  { seasonId: 'cai-1970', numberInSeason: 9, name: 'Eduardo Maglioni', position: 'Volante / Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 10, name: 'Hugo Saggioratto', position: 'Mediocampista', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 11, name: 'Omar Larrosa', position: 'Volante creativo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'cai-1970', numberInSeason: 12, name: 'Héctor "Chino" Yazalde', position: 'Delantero', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 13, name: 'Percy Rojas', position: 'Delantero / Extremo', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 14, name: 'Manuel Magán', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1970', numberInSeason: 15, name: 'Antonio Alzamendi', position: 'Delantero / Volante', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 1980–1989 (Jorge Solari)
  { seasonId: 'cai-1980', numberInSeason: 1, name: 'Carlos Goyén', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'cai-1980', numberInSeason: 2, name: 'Luis Islas', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'cai-1980', numberInSeason: 3, name: 'Néstor Clausen', position: 'Lateral derecho', aura: 6, attack: 3, defense: 4, effect: 'E5' },
  { seasonId: 'cai-1980', numberInSeason: 4, name: 'Hugo Villaverde', position: 'Defensor central', aura: 7, attack: 2, defense: 6, effect: 'E1' },
  { seasonId: 'cai-1980', numberInSeason: 5, name: 'Carlos "Cacho" Enrique', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cai-1980', numberInSeason: 6, name: 'Pedro Monzón', position: 'Defensor central / Lateral', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'cai-1980', numberInSeason: 7, name: 'Rodolfo Zimmermann', position: 'Defensor central / Lateral', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'cai-1980', numberInSeason: 8, name: 'Jorge Burruchaga', position: 'Mediocampista ofensivo', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'cai-1980', numberInSeason: 9, name: 'Ricardo Giusti', position: 'Volante', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'cai-1980', numberInSeason: 10, name: 'Claudio Marangoni', position: 'Volante central', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'cai-1980', numberInSeason: 11, name: 'Rubén Darío Insúa', position: 'Mediocampista', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'cai-1980', numberInSeason: 12, name: 'Carlos Alfaro Moreno', position: 'Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'cai-1980', numberInSeason: 13, name: 'José Percudani', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1980', numberInSeason: 14, name: 'Alejandro Barberón', position: 'Delantero / Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1980', numberInSeason: 15, name: 'Gabriel Calderón', position: 'Delantero / Volante', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 1990–1999 (Miguel Ángel Brindisi)
  { seasonId: 'cai-1990', numberInSeason: 1, name: 'Luis Islas', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E1' },
  { seasonId: 'cai-1990', numberInSeason: 2, name: 'Faryd Mondragón', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 3, name: 'Guillermo Ríos', position: 'Lateral / Defensor', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'cai-1990', numberInSeason: 4, name: 'Juan Carlos Ramírez', position: 'Defensor central', aura: 4, attack: 1, defense: 4, effect: 'E1' },
  { seasonId: 'cai-1990', numberInSeason: 5, name: 'Pablo Rotchen', position: 'Defensor central', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 6, name: 'Gabriel Milito', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 7, name: 'Gustavo López', position: 'Extremo / Volante izquierdo', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'cai-1990', numberInSeason: 8, name: 'Daniel Garnero', position: 'Volante ofensivo', aura: 5, attack: 4, defense: 2, effect: 'E4' },
  { seasonId: 'cai-1990', numberInSeason: 9, name: 'Diego Cagna', position: 'Volante', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 10, name: 'Roberto "Tito" Monserrat', position: 'Volante por derecha', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 11, name: 'Esteban Cambiasso', position: 'Volante creativo / mixto', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'cai-1990', numberInSeason: 12, name: 'Albeiro Usuriaga', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'cai-1990', numberInSeason: 13, name: 'Javier Mazzoni', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'cai-1990', numberInSeason: 14, name: 'José Luis Calderón', position: 'Centrodelantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'cai-1990', numberInSeason: 15, name: 'Claudio "Bichi" Borghi', position: 'Volante / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 2000–2009 (Américo Rubén Gallego)
  { seasonId: 'cai-2000', numberInSeason: 1, name: 'Fabián Assmann', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'cai-2000', numberInSeason: 2, name: 'Carlos Navarro Montoya', position: 'Arquero', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'cai-2000', numberInSeason: 3, name: 'Eduardo Tuzzio', position: 'Defensor central / Lateral', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'cai-2000', numberInSeason: 4, name: 'Juan Eluchans', position: 'Lateral / Volante izquierdo', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cai-2000', numberInSeason: 5, name: 'Carlos Matheu', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cai-2000', numberInSeason: 6, name: 'Mariano Pernía', position: 'Lateral izquierdo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'cai-2000', numberInSeason: 7, name: 'Federico Insúa', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'cai-2000', numberInSeason: 8, name: 'Lucas Pusineri', position: 'Volante', aura: 5, attack: 3, defense: 3, effect: 'E6' },
  { seasonId: 'cai-2000', numberInSeason: 9, name: 'Daniel Montenegro', position: 'Enganche / Mediocampista', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'cai-2000', numberInSeason: 10, name: 'Mariano Herrón', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'cai-2000', numberInSeason: 11, name: 'Andrés Silvera "Cuqui"', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'cai-2000', numberInSeason: 12, name: 'Sergio Agüero', position: 'Delantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'cai-2000', numberInSeason: 13, name: 'Germán Denis', position: 'Centrodelantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-2000', numberInSeason: 14, name: 'Ismael Sosa', position: 'Delantero / Extremo', aura: 1, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cai-2000', numberInSeason: 15, name: 'Leonel Núñez', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },

  // TEMPORADA 2010–2019 (Ariel Holan)
  { seasonId: 'cai-2010', numberInSeason: 1, name: 'Hilario Navarro', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'cai-2010', numberInSeason: 2, name: 'Fabricio Bustos', position: 'Lateral derecho', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'cai-2010', numberInSeason: 3, name: 'Alan Franco', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'cai-2010', numberInSeason: 4, name: 'Nicolás Tagliafico', position: 'Lateral izquierdo', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'cai-2010', numberInSeason: 5, name: 'Fernando Amorebieta', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'cai-2010', numberInSeason: 6, name: 'Maximiliano Meza', position: 'Volante / Extremo', aura: 6, attack: 4, defense: 2, effect: 'E3' },
  { seasonId: 'cai-2010', numberInSeason: 7, name: 'Pablo Hernández', position: 'Volante mixto', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cai-2010', numberInSeason: 8, name: 'Domingo Blanco', position: 'Volante', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'cai-2010', numberInSeason: 9, name: 'Federico Mancuello', position: 'Volante', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'cai-2010', numberInSeason: 10, name: 'Ezequiel Barco', position: 'Volante / Extremo', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'cai-2010', numberInSeason: 11, name: 'Silvio Romero', position: 'Centrodelantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-2010', numberInSeason: 12, name: 'Emmanuel Gigliotti', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'cai-2010', numberInSeason: 13, name: 'Facundo Parra', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'cai-2010', numberInSeason: 14, name: 'Emiliano Rigoni', position: 'Extremo / Volante', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cai-2010', numberInSeason: 15, name: 'Leandro Fernández', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
];

export const INDEPENDIENTE_PLAYERS: PlayerCardTemplate[] = RAW_INDEPENDIENTE_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    INDEPENDIENTE_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = INDEPENDIENTE_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'cai',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferIndependienteRarity(seed.aura),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de Independiente.`,
    biography,
  };
});
