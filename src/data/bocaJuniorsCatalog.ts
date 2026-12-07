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
  BOCA_JUNIORS_COACH_BIOGRAPHIES,
  BOCA_JUNIORS_PLAYER_BIOGRAPHIES,
} from './bocaJuniorsBiographies';

export const BOCA_JUNIORS_CLUB: Club = {
  id: 'cabj',
  name: 'Boca Juniors',
  shortName: 'CABJ',
  nickname: 'El Xeneize',
  stadiumName: 'Estadio Alberto J. Armando (La Bombonera)',
  foundedYear: 1905,
  primaryColor: '#1d4ed8',
  secondaryColor: '#facc15',
  accentColor: '#facc15',
  isDefault: true,
};

export const BOCA_JUNIORS_SEASONS: Season[] = [
  {
    id: 'cabj-1970',
    clubId: 'cabj',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-cabj-lorenzo',
    order: 1,
    tagline: 'La Mística del Toto y el Bicampeonato de América',
    summary:
      'Bicampeón de América (1977 y 1978) y Campeón del Mundo 1977 con Juan Carlos Lorenzo en el banco, Gatti, Mouzo, Suñé y Pernía.',
  },
  {
    id: 'cabj-1980',
    clubId: 'cabj',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-cabj-marzolini',
    order: 2,
    tagline: 'El Metropolitano 81 con Diego y Brindisi',
    summary:
      'La magia inolvidable de Diego Armando Maradona en 1981 junto a Miguel Brindisi, Gareca, Ruggeri y Jorge Comas con Silvio Marzolini como DT.',
  },
  {
    id: 'cabj-1990',
    clubId: 'cabj',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-cabj-bianchi',
    order: 3,
    tagline: 'El Invicto y el Despegue del Virrey',
    summary:
      'La solidez de Córdoba, Bermúdez, Samuel y Chicho Serna, el récord de 40 partidos invictos y el inicio del ciclo histórico de Carlos Bianchi.',
  },
  {
    id: 'cabj-2000',
    clubId: 'cabj',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-cabj-russo',
    order: 4,
    tagline: 'La Era Dorada: Libertadores e Intercontinentales',
    summary:
      'Conquistas en América y el mundo coronadas con la Libertadores 2007 de Miguel Ángel Russo junto a Riquelme, Palermo, Battaglia, Ibarra y Tevez.',
  },
  {
    id: 'cabj-2010',
    clubId: 'cabj',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-cabj-falcioni',
    order: 5,
    tagline: 'Solidez Defensiva y Garra Xeneize',
    summary:
      'El campeón invicto del Apertura 2011 con Julio César Falcioni, bicampeonatos locales y figuras como Benedetto, Barrios, Nández, Gago y Andrada.',
  },
];

export const BOCA_JUNIORS_COACHES: Coach[] = [
  {
    id: 'coach-cabj-lorenzo',
    clubId: 'cabj',
    seasonId: 'cabj-1970',
    name: 'Juan Carlos Lorenzo',
    nickname: 'El Toto',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BOCA_JUNIORS_COACH_BIOGRAPHIES['coach-cabj-lorenzo'],
  },
  {
    id: 'coach-cabj-marzolini',
    clubId: 'cabj',
    seasonId: 'cabj-1980',
    name: 'Silvio Marzolini',
    nickname: 'El Elegante',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BOCA_JUNIORS_COACH_BIOGRAPHIES['coach-cabj-marzolini'],
  },
  {
    id: 'coach-cabj-bianchi',
    clubId: 'cabj',
    seasonId: 'cabj-1990',
    name: 'Carlos Bianchi',
    nickname: 'El Virrey',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BOCA_JUNIORS_COACH_BIOGRAPHIES['coach-cabj-bianchi'],
  },
  {
    id: 'coach-cabj-russo',
    clubId: 'cabj',
    seasonId: 'cabj-2000',
    name: 'Miguel Ángel Russo',
    nickname: 'Miguelo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BOCA_JUNIORS_COACH_BIOGRAPHIES['coach-cabj-russo'],
  },
  {
    id: 'coach-cabj-falcioni',
    clubId: 'cabj',
    seasonId: 'cabj-2010',
    name: 'Julio César Falcioni',
    nickname: 'El Emperador',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BOCA_JUNIORS_COACH_BIOGRAPHIES['coach-cabj-falcioni'],
  },
];

function inferBocaRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface RawBocaPlayerSeed {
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

const RAW_BOCA_PLAYERS: RawBocaPlayerSeed[] = [
  // TEMPORADA 1970–1979 (Juan Carlos Lorenzo)
  { seasonId: 'cabj-1970', numberInSeason: 1, name: 'Hugo Orlando Gatti', position: 'Arquero', aura: 7, attack: 2, defense: 5, effect: 'E3' },
  { seasonId: 'cabj-1970', numberInSeason: 2, name: 'Vicente Pernía', position: 'Lateral derecho', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'cabj-1970', numberInSeason: 3, name: 'Roberto Mouzo', position: 'Defensor central', aura: 7, attack: 2, defense: 5, effect: 'E7' },
  { seasonId: 'cabj-1970', numberInSeason: 4, name: 'Alberto Tarantini', position: 'Lateral izquierdo', aura: 6, attack: 3, defense: 3, effect: 'E2' },
  { seasonId: 'cabj-1970', numberInSeason: 5, name: 'Francisco Sá', position: 'Defensor central', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'cabj-1970', numberInSeason: 6, name: 'Silvio Marzolini', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cabj-1970', numberInSeason: 7, name: 'Rubén Suñé', position: 'Volante central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'cabj-1970', numberInSeason: 8, name: 'Mario Zanabria', position: 'Mediocampista creativo', aura: 5, attack: 4, defense: 2, effect: 'E4' },
  { seasonId: 'cabj-1970', numberInSeason: 9, name: 'Carlos Pachamé', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'cabj-1970', numberInSeason: 10, name: 'Raúl Savoy', position: 'Mediocampista', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cabj-1970', numberInSeason: 11, name: 'Carlos María García Cambón', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1970', numberInSeason: 12, name: 'Hugo Paulino Sánchez', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1970', numberInSeason: 13, name: 'Ángel Clemente Rojas "Rojitas"', position: 'Delantero / Enganche', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'cabj-1970', numberInSeason: 14, name: 'Severiano Pavoni', position: 'Extremo / Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1970', numberInSeason: 15, name: 'Antonio Roma', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },

  // TEMPORADA 1980–1989 (Silvio Marzolini)
  { seasonId: 'cabj-1980', numberInSeason: 1, name: 'Carlos Fernando Navarro Montoya', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'cabj-1980', numberInSeason: 2, name: 'Oscar Ruggeri', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'cabj-1980', numberInSeason: 3, name: 'Juan Simón', position: 'Defensor central', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 4, name: 'José Luis Brown', position: 'Defensor central', aura: 3, attack: 1, defense: 3, effect: 'E5' },
  { seasonId: 'cabj-1980', numberInSeason: 5, name: 'Abel Alves', position: 'Lateral / Defensor', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 6, name: 'Fabián Carrizo', position: 'Defensor / Volante', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 7, name: 'Julio Olarticoechea', position: 'Defensor / Volante', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 8, name: 'Diego Armando Maradona', position: 'Mediocampista / Enganche', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'cabj-1980', numberInSeason: 9, name: 'Miguel Ángel Brindisi', position: 'Mediocampista', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'cabj-1980', numberInSeason: 10, name: 'Roberto Passucci', position: 'Volante central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'cabj-1980', numberInSeason: 11, name: 'Claudio Marangoni', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'cabj-1980', numberInSeason: 12, name: 'Ricardo Gareca', position: 'Delantero', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 13, name: 'Jorge Comas', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'cabj-1980', numberInSeason: 14, name: 'Jorge Rinaldi', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1980', numberInSeason: 15, name: 'Alfredo Graciani', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },

  // TEMPORADA 1990–1999 (Carlos Bianchi)
  { seasonId: 'cabj-1990', numberInSeason: 1, name: 'Óscar Córdoba', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'cabj-1990', numberInSeason: 2, name: 'Jorge Bermúdez', position: 'Defensor central', aura: 7, attack: 2, defense: 6, effect: 'E1' },
  { seasonId: 'cabj-1990', numberInSeason: 3, name: 'Walter Samuel', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'cabj-1990', numberInSeason: 4, name: 'Rodolfo Arruabarrena', position: 'Lateral izquierdo', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'cabj-1990', numberInSeason: 5, name: 'Néstor Fabbri', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cabj-1990', numberInSeason: 6, name: 'Carlos Mac Allister', position: 'Lateral izquierdo', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'cabj-1990', numberInSeason: 7, name: 'Alberto Márcico', position: 'Mediocampista / Enganche', aura: 6, attack: 4, defense: 2, effect: 'E3' },
  { seasonId: 'cabj-1990', numberInSeason: 8, name: 'Blas Armando Giunta', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'cabj-1990', numberInSeason: 9, name: 'Diego Cagna', position: 'Volante mixto', aura: 4, attack: 3, defense: 3, effect: 'E0' },
  { seasonId: 'cabj-1990', numberInSeason: 10, name: 'Mauricio "Chicho" Serna', position: 'Volante central', aura: 7, attack: 2, defense: 5, effect: 'E7' },
  { seasonId: 'cabj-1990', numberInSeason: 11, name: 'Gustavo Barros Schelotto', position: 'Mediocampista', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1990', numberInSeason: 12, name: 'Roberto Cabañas', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-1990', numberInSeason: 13, name: 'Guillermo Barros Schelotto', position: 'Delantero / Extremo', aura: 3, attack: 3, defense: 1, effect: 'E1' },
  { seasonId: 'cabj-1990', numberInSeason: 14, name: 'Claudio Caniggia', position: 'Delantero', aura: 2, attack: 2, defense: 1, effect: 'E2' },
  { seasonId: 'cabj-1990', numberInSeason: 15, name: 'Diego Latorre', position: 'Delantero / Enganche', aura: 2, attack: 4, defense: 1, effect: 'E0' },

  // TEMPORADA 2000–2009 (Miguel Ángel Russo)
  { seasonId: 'cabj-2000', numberInSeason: 1, name: 'Roberto "Pato" Abbondanzieri', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'cabj-2000', numberInSeason: 2, name: 'Hugo Benjamín Ibarra', position: 'Lateral derecho', aura: 6, attack: 3, defense: 4, effect: 'E4' },
  { seasonId: 'cabj-2000', numberInSeason: 3, name: 'Rolando Schiavi', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'cabj-2000', numberInSeason: 4, name: 'Nicolás Burdisso', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'cabj-2000', numberInSeason: 5, name: 'Clemente Rodríguez', position: 'Lateral izquierdo', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'cabj-2000', numberInSeason: 6, name: 'Juan Krupoviesa', position: 'Lateral izquierdo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2000', numberInSeason: 7, name: 'Juan Román Riquelme', position: 'Mediocampista / Enganche', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'cabj-2000', numberInSeason: 8, name: 'Sebastián Battaglia', position: 'Volante central', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'cabj-2000', numberInSeason: 9, name: 'Fabián Vargas', position: 'Mediocampista', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'cabj-2000', numberInSeason: 10, name: 'Cristian "Kily" González', position: 'Volante por izquierda', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2000', numberInSeason: 11, name: 'Éver Banega', position: 'Volante central', aura: 4, attack: 2, defense: 2, effect: 'E3' },
  { seasonId: 'cabj-2000', numberInSeason: 12, name: 'Martín Palermo', position: 'Delantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'cabj-2000', numberInSeason: 13, name: 'Marcelo "Chelo" Delgado', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2000', numberInSeason: 14, name: 'Carlos Tevez', position: 'Delantero', aura: 3, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'cabj-2000', numberInSeason: 15, name: 'Rodrigo Palacio', position: 'Delantero', aura: 2, attack: 4, defense: 1, effect: 'E0' },

  // TEMPORADA 2010–2019 (Julio César Falcioni)
  { seasonId: 'cabj-2010', numberInSeason: 1, name: 'Esteban Andrada', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'cabj-2010', numberInSeason: 2, name: 'Carlos Izquierdoz', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'cabj-2010', numberInSeason: 3, name: 'Daniel "Cata" Díaz', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'cabj-2010', numberInSeason: 4, name: 'Facundo Roncaglia', position: 'Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 5, name: 'Frank Fabra', position: 'Lateral izquierdo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'cabj-2010', numberInSeason: 6, name: 'Fernando Gago', position: 'Volante central', aura: 6, attack: 3, defense: 3, effect: 'E3' },
  { seasonId: 'cabj-2010', numberInSeason: 7, name: 'Wilmar Barrios', position: 'Volante central', aura: 7, attack: 2, defense: 5, effect: 'E7' },
  { seasonId: 'cabj-2010', numberInSeason: 8, name: 'Nahitan Nández', position: 'Mediocampista', aura: 7, attack: 3, defense: 4, effect: 'E2' },
  { seasonId: 'cabj-2010', numberInSeason: 9, name: 'Pablo Pérez', position: 'Mediocampista', aura: 4, attack: 3, defense: 2, effect: 'E6' },
  { seasonId: 'cabj-2010', numberInSeason: 10, name: 'Alexis Mac Allister', position: 'Mediocampista', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 11, name: 'Rodrigo Bentancur', position: 'Mediocampista', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 12, name: 'Leandro Paredes', position: 'Mediocampista', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 13, name: 'Darío Benedetto', position: 'Delantero', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 14, name: 'Cristian Pavón', position: 'Extremo / Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'cabj-2010', numberInSeason: 15, name: 'Ricardo Centurión', position: 'Extremo', aura: 3, attack: 3, defense: 1, effect: 'E2' },
];

export const BOCA_JUNIORS_PLAYERS: PlayerCardTemplate[] = RAW_BOCA_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    BOCA_JUNIORS_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = BOCA_JUNIORS_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'cabj',
    seasonId: seed.seasonId,
    numberInSeason: seed.numberInSeason,
    name: seed.name,
    position: seed.position,
    aura: seed.aura,
    attack: seed.attack,
    defense: seed.defense,
    effect: seed.effect,
    effectDescription: EFFECT_CATALOG[seed.effect].description,
    rarity: seed.rarity ?? inferBocaRarity(seed.aura),
    historicalNote:
      biography?.potreroFact ??
      `Integrante histórico de la generación ${seasonLabel} de Boca Juniors.`,
    biography,
  };
});
