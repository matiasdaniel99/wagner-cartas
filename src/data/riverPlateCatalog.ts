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
  RIVER_PLATE_COACH_BIOGRAPHIES,
  RIVER_PLATE_PLAYER_BIOGRAPHIES,
} from './riverPlateBiographies';

export const RIVER_PLATE_CLUB: Club = {
  id: 'carp',
  name: 'River Plate',
  shortName: 'CARP',
  nickname: 'El Millonario',
  stadiumName: 'Estadio Mâs Monumental',
  foundedYear: 1901,
  primaryColor: '#dc2626',
  secondaryColor: '#ffffff',
  accentColor: '#f59e0b',
  isDefault: true,
};

export const RIVER_PLATE_SEASONS: Season[] = [
  {
    id: 'carp-1970',
    clubId: 'carp',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-carp-labruna',
    order: 1,
    tagline: 'La Máquina del 75 y el Fin de la Sequía',
    summary:
      'El histórico bicampeonato de 1975 bajo la conducción de Ángel Labruna, liderado por Fillol, Passarella, Perfumo y el Beto Alonso.',
  },
  {
    id: 'carp-1980',
    clubId: 'carp',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-carp-veira',
    order: 2,
    tagline: 'Campeón de América y del Mundo (1986)',
    summary:
      'La conquista de la primera Copa Libertadores y la Copa Intercontinental en Tokio 1986 con Ruggeri, Gallego, Pumpido y el Príncipe Francescoli.',
  },
  {
    id: 'carp-1990',
    clubId: 'carp',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-carp-ramon',
    order: 3,
    tagline: 'La Era Dorada y la Libertadores 1996',
    summary:
      'Tricampeonato local, Supercopa 1997 y la gloria continental de 1996 con Francescoli, Ortega, Gallardo, Salas, Crespo y Saviola.',
  },
  {
    id: 'carp-2000',
    clubId: 'carp',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-carp-pellegrini',
    order: 4,
    tagline: 'Talento Puro y Estrellas de Exportación',
    summary:
      'La década del fútbol asociado con D\'Alessandro, Lucho González, Mascherano, Cavenaghi, Falcao y Gonzalo Higuaín.',
  },
  {
    id: 'carp-2010',
    clubId: 'carp',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-carp-gallardo',
    order: 5,
    tagline: 'La Era Gallardo y la Gloria Eterna',
    summary:
      'Dos Copas Libertadores (2015 y 2018 en Madrid) y un equipo inolvidable comandado por Ponzio, Armani, Enzo Pérez, Quintero y el Pity Martínez.',
  },
];

export const RIVER_PLATE_COACHES: Coach[] = [
  {
    id: 'coach-carp-labruna',
    clubId: 'carp',
    seasonId: 'carp-1970',
    name: 'Ángel Labruna',
    nickname: 'El Feo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RIVER_PLATE_COACH_BIOGRAPHIES['coach-carp-labruna'],
  },
  {
    id: 'coach-carp-veira',
    clubId: 'carp',
    seasonId: 'carp-1980',
    name: 'Héctor "Bambino" Veira',
    nickname: 'El Bambino',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RIVER_PLATE_COACH_BIOGRAPHIES['coach-carp-veira'],
  },
  {
    id: 'coach-carp-ramon',
    clubId: 'carp',
    seasonId: 'carp-1990',
    name: 'Ramón Ángel Díaz',
    nickname: 'El Pelado',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RIVER_PLATE_COACH_BIOGRAPHIES['coach-carp-ramon'],
  },
  {
    id: 'coach-carp-pellegrini',
    clubId: 'carp',
    seasonId: 'carp-2000',
    name: 'Manuel Pellegrini',
    nickname: 'El Ingeniero',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RIVER_PLATE_COACH_BIOGRAPHIES['coach-carp-pellegrini'],
  },
  {
    id: 'coach-carp-gallardo',
    clubId: 'carp',
    seasonId: 'carp-2010',
    name: 'Marcelo Gallardo',
    nickname: 'El Muñeco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: RIVER_PLATE_COACH_BIOGRAPHIES['coach-carp-gallardo'],
  },
];

function inferRiverRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawRiverPlayerSeed {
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

const RAW_RIVER_PLAYERS: RawRiverPlayerSeed[] = [
  // TEMPORADA 1970–1979 (Ángel Labruna)
  { seasonId: 'carp-1970', numberInSeason: 1, name: 'Ubaldo Matildo Fillol', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E5' },
  { seasonId: 'carp-1970', numberInSeason: 2, name: 'Daniel Alberto Passarella', position: 'Defensor central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'carp-1970', numberInSeason: 3, name: 'Jorge Dominichi', position: 'Defensor central', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 4, name: 'Pablo Comelles', position: 'Lateral / Defensor', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'carp-1970', numberInSeason: 5, name: 'Héctor Artico', position: 'Defensor', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 6, name: 'Eduardo Saporiti', position: 'Lateral derecho', aura: 5, attack: 3, defense: 4, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 7, name: 'Roberto Perfumo', position: 'Defensor central', aura: 8, attack: 2, defense: 6, effect: 'E3' },
  { seasonId: 'carp-1970', numberInSeason: 8, name: 'Reinaldo "Mostaza" Merlo', position: 'Volante central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'carp-1970', numberInSeason: 9, name: 'Norberto Alonso', position: 'Volante / Enganche', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'carp-1970', numberInSeason: 10, name: 'Alejandro Sabella', position: 'Volante', aura: 4, attack: 3, defense: 2, effect: 'E1' },
  { seasonId: 'carp-1970', numberInSeason: 11, name: 'Emilio Commisso', position: 'Volante / Mediapunta', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 12, name: 'Oscar "Pinino" Más', position: 'Extremo izquierdo', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 13, name: 'Leopoldo Jacinto Luque', position: 'Centrodelantero', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'carp-1970', numberInSeason: 14, name: 'Víctor Marchetti', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1970', numberInSeason: 15, name: 'Daniel Onega', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },

  // TEMPORADA 1980–1989 (Héctor "Bambino" Veira)
  { seasonId: 'carp-1980', numberInSeason: 1, name: 'Nery Pumpido', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E5' },
  { seasonId: 'carp-1980', numberInSeason: 2, name: 'Sergio Goycochea', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 3, name: 'Oscar Ruggeri', position: 'Defensor central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'carp-1980', numberInSeason: 4, name: 'Jorge Gordillo', position: 'Lateral / Defensor', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 5, name: 'Enrique "Quique" Wolff', position: 'Defensor / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 6, name: 'Héctor Enrique', position: 'Volante / Lateral', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'carp-1980', numberInSeason: 7, name: 'Pedro Troglio', position: 'Volante', aura: 5, attack: 3, defense: 3, effect: 'E6' },
  { seasonId: 'carp-1980', numberInSeason: 8, name: 'Claudio Borghi', position: 'Volante / Enganche', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 9, name: 'Américo Rubén Gallego', position: 'Volante central', aura: 8, attack: 3, defense: 5, effect: 'E7' },
  { seasonId: 'carp-1980', numberInSeason: 10, name: 'Mario Kempes', position: 'Volante / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 11, name: 'Roque Alfaro', position: 'Volante / Extremo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'carp-1980', numberInSeason: 12, name: 'Néstor Gorosito', position: 'Enganche', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1980', numberInSeason: 13, name: 'Ramón Ángel Díaz', position: 'Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'carp-1980', numberInSeason: 14, name: 'Enzo Francescoli', position: 'Delantero / Enganche', aura: 6, attack: 5, defense: 1, effect: 'E3' },
  { seasonId: 'carp-1980', numberInSeason: 15, name: 'Abel Balbo', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 1990–1999 (Ramón Ángel Díaz)
  { seasonId: 'carp-1990', numberInSeason: 1, name: 'Germán Burgos', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E1' },
  { seasonId: 'carp-1990', numberInSeason: 2, name: 'Roberto Bonano', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'carp-1990', numberInSeason: 3, name: 'Celso Ayala', position: 'Defensor central', aura: 7, attack: 2, defense: 6, effect: 'E1' },
  { seasonId: 'carp-1990', numberInSeason: 4, name: 'Guillermo Rivarola', position: 'Defensor central / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'carp-1990', numberInSeason: 5, name: 'Juan Pablo Sorín', position: 'Lateral izquierdo', aura: 6, attack: 4, defense: 3, effect: 'E6' },
  { seasonId: 'carp-1990', numberInSeason: 6, name: 'Leonardo Astrada', position: 'Volante central', aura: 8, attack: 3, defense: 5, effect: 'E7' },
  { seasonId: 'carp-1990', numberInSeason: 7, name: 'Marcelo Gallardo', position: 'Mediocampista / Enganche', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'carp-1990', numberInSeason: 8, name: 'Ariel Ortega', position: 'Volante / Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'carp-1990', numberInSeason: 9, name: 'Matías Almeyda', position: 'Volante central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'carp-1990', numberInSeason: 10, name: 'Pablo Aimar', position: 'Enganche', aura: 4, attack: 3, defense: 1, effect: 'E3' },
  { seasonId: 'carp-1990', numberInSeason: 11, name: 'Nelson Cuevas', position: 'Delantero / Extremo', aura: 3, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carp-1990', numberInSeason: 12, name: 'Enzo Francescoli', position: 'Delantero / Enganche', aura: 6, attack: 4, defense: 2, effect: 'E3' },
  { seasonId: 'carp-1990', numberInSeason: 13, name: 'Marcelo Salas', position: 'Delantero', aura: 3, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carp-1990', numberInSeason: 14, name: 'Hernán Crespo', position: 'Delantero', aura: 2, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'carp-1990', numberInSeason: 15, name: 'Javier Saviola', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },

  // TEMPORADA 2000–2009 (Manuel Pellegrini)
  { seasonId: 'carp-2000', numberInSeason: 1, name: 'Juan Pablo Carrizo', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'carp-2000', numberInSeason: 2, name: 'Germán Lux', position: 'Arquero', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'carp-2000', numberInSeason: 3, name: 'Mario Yepes', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'carp-2000', numberInSeason: 4, name: 'Martín Demichelis', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'carp-2000', numberInSeason: 5, name: 'Paulo Ferrari', position: 'Lateral derecho', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'carp-2000', numberInSeason: 6, name: 'Eduardo Tuzzio', position: 'Defensor central / Lateral', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'carp-2000', numberInSeason: 7, name: 'Luis "Lucho" González', position: 'Volante mixto', aura: 7, attack: 4, defense: 3, effect: 'E3' },
  { seasonId: 'carp-2000', numberInSeason: 8, name: 'Javier Mascherano', position: 'Volante central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'carp-2000', numberInSeason: 9, name: "Andrés D'Alessandro", position: 'Enganche', aura: 6, attack: 5, defense: 1, effect: 'E3' },
  { seasonId: 'carp-2000', numberInSeason: 10, name: 'Diego Buonanotte', position: 'Enganche / Mediapunta', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'carp-2000', numberInSeason: 11, name: 'Alexis Sánchez', position: 'Extremo / Delantero', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carp-2000', numberInSeason: 12, name: 'Fernando Cavenaghi', position: 'Centrodelantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'carp-2000', numberInSeason: 13, name: 'Radamel Falcao García', position: 'Delantero', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'carp-2000', numberInSeason: 14, name: 'Maximiliano López', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'carp-2000', numberInSeason: 15, name: 'Gonzalo Higuaín', position: 'Delantero', aura: 2, attack: 4, defense: 1, effect: 'E0' },

  // TEMPORADA 2010–2019 (Marcelo Gallardo)
  { seasonId: 'carp-2010', numberInSeason: 1, name: 'Franco Armani', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'carp-2010', numberInSeason: 2, name: 'Marcelo Barovero', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E1' },
  { seasonId: 'carp-2010', numberInSeason: 3, name: 'Gabriel Mercado', position: 'Lateral derecho', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'carp-2010', numberInSeason: 4, name: 'Gonzalo Montiel', position: 'Lateral derecho', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'carp-2010', numberInSeason: 5, name: 'Milton Casco', position: 'Lateral polifuncional', aura: 4, attack: 3, defense: 2, effect: 'E5' },
  { seasonId: 'carp-2010', numberInSeason: 6, name: 'Ramiro Funes Mori', position: 'Defensor central', aura: 2, attack: 2, defense: 1, effect: 'E6' },
  { seasonId: 'carp-2010', numberInSeason: 7, name: 'Enzo Pérez', position: 'Volante central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'carp-2010', numberInSeason: 8, name: 'Leonardo Ponzio', position: 'Volante central', aura: 8, attack: 3, defense: 5, effect: 'E7' },
  { seasonId: 'carp-2010', numberInSeason: 9, name: 'Ignacio "Nacho" Fernández', position: 'Mediocampista creativo', aura: 4, attack: 3, defense: 1, effect: 'E3' },
  { seasonId: 'carp-2010', numberInSeason: 10, name: 'Exequiel Palacios', position: 'Volante mixto', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'carp-2010', numberInSeason: 11, name: 'Carlos Sánchez', position: 'Volante por derecha', aura: 3, attack: 3, defense: 1, effect: 'E4' },
  { seasonId: 'carp-2010', numberInSeason: 12, name: 'Juan Fernando Quintero', position: 'Enganche / Mediocampista', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'carp-2010', numberInSeason: 13, name: 'Rodrigo Mora', position: 'Delantero', aura: 3, attack: 3, defense: 1, effect: 'E6' },
  { seasonId: 'carp-2010', numberInSeason: 14, name: 'Julián Álvarez', position: 'Delantero / Extremo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'carp-2010', numberInSeason: 15, name: 'Gonzalo "Pity" Martínez', position: 'Extremo / Mediocampista', aura: 5, attack: 3, defense: 2, effect: 'E2' },
];

export const RIVER_PLATE_PLAYERS: PlayerCardTemplate[] = RAW_RIVER_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    RIVER_PLATE_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = RIVER_PLATE_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'carp',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferRiverRarity(seed.aura),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de River Plate.`,
    biography,
  };
});
