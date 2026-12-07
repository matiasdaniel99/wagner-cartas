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
  ESTUDIANTES_COACH_BIOGRAPHIES,
  ESTUDIANTES_PLAYER_BIOGRAPHIES,
} from './estudiantesBiographies';

export const ESTUDIANTES_CLUB: Club = {
  id: 'edlp',
  name: 'Estudiantes de La Plata',
  shortName: 'EDLP',
  nickname: 'El Pincha',
  stadiumName: 'Estadio Jorge Luis Hirschi (UNO)',
  foundedYear: 1905,
  primaryColor: '#dc2626',
  secondaryColor: '#ffffff',
  accentColor: '#991b1b',
  isDefault: true,
};

export const ESTUDIANTES_SEASONS: Season[] = [
  {
    id: 'edlp-1970',
    clubId: 'edlp',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-edlp-zubeldia',
    order: 1,
    tagline: 'La Mística Tricampeona y el Laboratorio',
    summary:
      'La escuela de Osvaldo Zubeldía, la tercera Libertadores al hilo en 1970 y grandes ídolos pincharratas como Poletti, Pachamé, Bilardo, Malbernat y la Bruja Verón.',
  },
  {
    id: 'edlp-1980',
    clubId: 'edlp',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-edlp-bilardo',
    order: 2,
    tagline: 'El Mediocampo de Lujo (1982–1983)',
    summary:
      'Bicampeonato Metropolitano 1982 y Nacional 1983 con un fútbol inolvidable liderado por Sabella, Trobbiani, Ponce, Russo, Abel Herrera y Bilardo.',
  },
  {
    id: 'edlp-1990',
    clubId: 'edlp',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-edlp-cordoba',
    order: 3,
    tagline: 'La Resurrección y la Camada del Profe',
    summary:
      'El regreso arrasador a Primera División en 1994/95 y el semillero dorado con Verón, Palermo, Calderón, Bossio, Prátola, Capria y Scaloni.',
  },
  {
    id: 'edlp-2000',
    clubId: 'edlp',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-edlp-sabella',
    order: 4,
    tagline: 'La Cuarta Libertadores en el Mineirão (2009)',
    summary:
      'La gloria eterna de América en 2009 bajo la conducción de Alejandro Sabella junto a Andújar, Desábato, Braña, Enzo Pérez, José Sosa y Boselli.',
  },
  {
    id: 'edlp-2010',
    clubId: 'edlp',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-edlp-pellegrino',
    order: 5,
    tagline: 'Campeón 2010, Semillero y Vuelta a UNO',
    summary:
      'El Apertura 2010 y la nueva generación de futbolistas surgidos en City Bell como Rulli, Rojo, Federico Fernández, Ascacíbar, Correa, Foyth y Carrillo.',
  },
];

export const ESTUDIANTES_COACHES: Coach[] = [
  {
    id: 'coach-edlp-zubeldia',
    clubId: 'edlp',
    seasonId: 'edlp-1970',
    name: 'Osvaldo Zubeldía',
    nickname: 'El Maestro',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ESTUDIANTES_COACH_BIOGRAPHIES['coach-edlp-zubeldia'],
  },
  {
    id: 'coach-edlp-bilardo',
    clubId: 'edlp',
    seasonId: 'edlp-1980',
    name: 'Carlos Salvador Bilardo',
    nickname: 'El Doctor',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ESTUDIANTES_COACH_BIOGRAPHIES['coach-edlp-bilardo'],
  },
  {
    id: 'coach-edlp-cordoba',
    clubId: 'edlp',
    seasonId: 'edlp-1990',
    name: 'Daniel Córdoba',
    nickname: 'El Profe',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ESTUDIANTES_COACH_BIOGRAPHIES['coach-edlp-cordoba'],
  },
  {
    id: 'coach-edlp-sabella',
    clubId: 'edlp',
    seasonId: 'edlp-2000',
    name: 'Alejandro Sabella',
    nickname: 'Pachorra',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ESTUDIANTES_COACH_BIOGRAPHIES['coach-edlp-sabella'],
  },
  {
    id: 'coach-edlp-pellegrino',
    clubId: 'edlp',
    seasonId: 'edlp-2010',
    name: 'Mauricio Pellegrino',
    nickname: 'El Flaco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ESTUDIANTES_COACH_BIOGRAPHIES['coach-edlp-pellegrino'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface EstudiantesPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_ESTUDIANTES_PLAYERS: EstudiantesPlayerSeed[] = [
  // DÉCADA 1970–1979 (Osvaldo Zubeldía) — Letanú defensa 0 -> 1 sin restar ataque
  { seasonId: 'edlp-1970', numberInSeason: 1, name: 'Alberto José Poletti', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E1' },
  { seasonId: 'edlp-1970', numberInSeason: 2, name: 'Néstor Togneri', position: 'Defensor central / Lateral', aura: 5, attack: 2, defense: 4, effect: 'E5' },
  { seasonId: 'edlp-1970', numberInSeason: 3, name: 'Oscar Malbernat', position: 'Lateral izquierdo', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'edlp-1970', numberInSeason: 4, name: 'Eduardo Manera', position: 'Lateral derecho', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 5, name: 'Rubén Pagnanini', position: 'Lateral derecho', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 6, name: 'José Luis Brown', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 7, name: 'Carlos Pachamé', position: 'Volante central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'edlp-1970', numberInSeason: 8, name: 'Carlos Salvador Bilardo', position: 'Volante', aura: 7, attack: 3, defense: 4, effect: 'E3' },
  { seasonId: 'edlp-1970', numberInSeason: 9, name: 'Juan Echecopar', position: 'Mediocampista creativo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'edlp-1970', numberInSeason: 10, name: 'Horacio Salinas', position: 'Volante', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 11, name: 'Carlos López', position: 'Volante ofensivo', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 12, name: 'Juan Ramón Verón "La Bruja"', position: 'Extremo / Delantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'edlp-1970', numberInSeason: 13, name: 'Marcos Conigliaro', position: 'Centrodelantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'edlp-1970', numberInSeason: 14, name: 'Hugo Gottardi', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-1970', numberInSeason: 15, name: 'Alfredo Letanú', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },

  // DÉCADA 1980–1989 (Carlos Salvador Bilardo) — Jeannoteguy corregido a Defensor central
  { seasonId: 'edlp-1980', numberInSeason: 1, name: 'Carlos Alberto Bertero', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'edlp-1980', numberInSeason: 2, name: 'Julián Camino', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1980', numberInSeason: 3, name: 'Abel Herrera', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'edlp-1980', numberInSeason: 4, name: 'Rubén Agüero', position: 'Defensor central / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1980', numberInSeason: 5, name: 'Néstor Craviotto', position: 'Lateral derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1980', numberInSeason: 6, name: 'Juan Carlos Ramírez', position: 'Defensor central / Lateral', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1980', numberInSeason: 7, name: 'Alejandro Sabella', position: 'Enganche', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'edlp-1980', numberInSeason: 8, name: 'Marcelo Trobbiani', position: 'Volante', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'edlp-1980', numberInSeason: 9, name: 'José Daniel Ponce "Bocha"', position: 'Mediocampista', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'edlp-1980', numberInSeason: 10, name: 'Miguel Ángel Russo', position: 'Volante central', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'edlp-1980', numberInSeason: 11, name: 'Roberto Trotta', position: 'Volante / Defensor', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'edlp-1980', numberInSeason: 12, name: 'Guillermo Trama', position: 'Delantero / Extremo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'edlp-1980', numberInSeason: 13, name: 'Sergio Gurrieri', position: 'Delantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'edlp-1980', numberInSeason: 14, name: 'Mariano Dalla Libera', position: 'Volante / Delantero', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1980', numberInSeason: 15, name: 'Claudio Jeannoteguy', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },

  // DÉCADA 1990–1999 (Daniel Córdoba "Profe")
  { seasonId: 'edlp-1990', numberInSeason: 1, name: 'Carlos Bossio', position: 'Arquero', aura: 6, attack: 2, defense: 5, effect: 'E5' },
  { seasonId: 'edlp-1990', numberInSeason: 2, name: 'Gastón Sessa', position: 'Arquero', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 3, name: 'Edgardo Prátola "Ruso"', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'edlp-1990', numberInSeason: 4, name: 'Ricardo Rojas', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 5, name: 'Leonardo Ramos', position: 'Defensor central / Volante', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'edlp-1990', numberInSeason: 6, name: 'Juan Manuel Azconzábal', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 7, name: 'Pablo Quatrocchi', position: 'Defensor central', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 8, name: 'Juan Sebastián Verón', position: 'Mediocampista', aura: 7, attack: 4, defense: 3, effect: 'E3' },
  { seasonId: 'edlp-1990', numberInSeason: 9, name: 'Rubén Capria "Mago"', position: 'Enganche', aura: 5, attack: 5, defense: 1, effect: 'E4' },
  { seasonId: 'edlp-1990', numberInSeason: 10, name: 'Claudio París', position: 'Volante', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 11, name: 'Manuel Aguilar', position: 'Mediocampista', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-1990', numberInSeason: 12, name: 'Lionel Scaloni', position: 'Lateral / Volante por derecha', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'edlp-1990', numberInSeason: 13, name: 'Martín Palermo', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'edlp-1990', numberInSeason: 14, name: 'José Luis Calderón', position: 'Centrodelantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'edlp-1990', numberInSeason: 15, name: 'Ernesto "Tecla" Farías', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },

  // DÉCADA 2000–2009 (Alejandro Sabella) — José Sosa (ícono campeón 2006/2010) a Aura 5 y Schiavi a Aura 4
  { seasonId: 'edlp-2000', numberInSeason: 1, name: 'Mariano Andújar', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E5' },
  { seasonId: 'edlp-2000', numberInSeason: 2, name: 'Leandro Desábato "Chavo"', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'edlp-2000', numberInSeason: 3, name: 'Rolando Schiavi', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'edlp-2000', numberInSeason: 4, name: 'Marcos Angeleri', position: 'Lateral derecho', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 5, name: 'Germán Ré', position: 'Defensor lateral / central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 6, name: 'Agustín Alayes', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 7, name: 'Rodrigo Braña "Chapu"', position: 'Volante central', aura: 8, attack: 3, defense: 5, effect: 'E7' },
  { seasonId: 'edlp-2000', numberInSeason: 8, name: 'José Sosa "Principito"', position: 'Mediocampista', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'edlp-2000', numberInSeason: 9, name: 'Leandro Benítez "Chino"', position: 'Volante izquierdo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'edlp-2000', numberInSeason: 10, name: 'Enzo Pérez', position: 'Volante por derecha', aura: 7, attack: 4, defense: 3, effect: 'E2' },
  { seasonId: 'edlp-2000', numberInSeason: 11, name: 'Diego Galván', position: 'Volante por derecha', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 12, name: 'Mauro Boselli', position: 'Centrodelantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'edlp-2000', numberInSeason: 13, name: 'Mariano Pavone "Tanque"', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 14, name: 'Gastón Fernández "Gata"', position: 'Delantero / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-2000', numberInSeason: 15, name: 'Pablo Piatti', position: 'Volante / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // DÉCADA 2010–2019 (Mauricio Pellegrino) — Carlos Auzqui ajustado a Aura 4
  { seasonId: 'edlp-2010', numberInSeason: 1, name: 'Gerónimo Rulli', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'edlp-2010', numberInSeason: 2, name: 'Agustín Orión', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 3, name: 'Marcos Rojo', position: 'Lateral / Defensor zurdo', aura: 7, attack: 3, defense: 4, effect: 'E2' },
  { seasonId: 'edlp-2010', numberInSeason: 4, name: 'Federico Fernández', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'edlp-2010', numberInSeason: 5, name: 'Jonathan Schunke', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 6, name: 'Facundo Roncaglia', position: 'Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 7, name: 'Juan Foyth', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 8, name: 'Santiago Ascacíbar', position: 'Volante central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'edlp-2010', numberInSeason: 9, name: 'Israel Damonte', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'edlp-2010', numberInSeason: 10, name: 'Joaquín Correa', position: 'Mediocampista / Delantero', aura: 6, attack: 4, defense: 2, effect: 'E3' },
  { seasonId: 'edlp-2010', numberInSeason: 11, name: 'Fernando Zuqui', position: 'Volante mixto', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 12, name: 'Guido Carrillo', position: 'Centrodelantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'edlp-2010', numberInSeason: 13, name: 'Duván Zapata', position: 'Delantero', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'edlp-2010', numberInSeason: 14, name: 'Carlos Auzqui', position: 'Delantero / Extremo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'edlp-2010', numberInSeason: 15, name: 'Ezequiel Cerutti', position: 'Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
];

export const ESTUDIANTES_PLAYERS: PlayerCardTemplate[] = RAW_ESTUDIANTES_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    ESTUDIANTES_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = ESTUDIANTES_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'edlp',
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
      `Integrante histórico de la generación ${seasonLabel} de Estudiantes de La Plata.`,
    biography,
  };
});
