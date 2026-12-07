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
  VELEZ_COACH_BIOGRAPHIES,
  VELEZ_PLAYER_BIOGRAPHIES,
} from './velezBiographies';

export const VELEZ_CLUB: Club = {
  id: 'vel',
  name: 'Vélez Sarsfield',
  shortName: 'VEL',
  nickname: 'El Fortín',
  stadiumName: 'Estadio José Amalfitani (El Fortín)',
  foundedYear: 1910,
  primaryColor: '#1d4ed8',
  secondaryColor: '#ffffff',
  accentColor: '#3b82f6',
  isDefault: true,
};

export const VELEZ_SEASONS: Season[] = [
  {
    id: 'vel-1970',
    clubId: 'vel',
    label: '1970–1979',
    decadeStart: 1970,
    decadeEnd: 1979,
    coachId: 'coach-vel-prieto',
    order: 1,
    tagline: 'Goles Históricos y la Magia de Liniers',
    summary:
      'Los inolvidables subcampeonatos de 1971 y 1979 junto a los 36 goles de Carlos Bianchi, la clase de Daniel Willington y pilares como Marín, Gallo y Julio Asad.',
  },
  {
    id: 'vel-1980',
    clubId: 'vel',
    label: '1980–1989',
    decadeStart: 1980,
    decadeEnd: 1989,
    coachId: 'coach-vel-basile',
    order: 2,
    tagline: 'Carácter, Potrero y Cantera Fortinera',
    summary:
      'Una década de equipos aguerridos y grandes talentos en el Amalfitani con Pumpido, Cuciuffo, Lucca, Comas, Larraquy, Gareca y el debut de Diego Simeone.',
  },
  {
    id: 'vel-1990',
    clubId: 'vel',
    label: '1990–1999',
    decadeStart: 1990,
    decadeEnd: 1999,
    coachId: 'coach-vel-bianchi',
    order: 3,
    tagline: 'Campeón de América y del Mundo (1994)',
    summary:
      'La era dorada de Carlos Bianchi: Copa Libertadores e Intercontinental en Tokio, tricampeonatos locales y figuras eternas como Chilavert, Trotta, Turu Flores y Asad.',
  },
  {
    id: 'vel-2000',
    clubId: 'vel',
    label: '2000–2009',
    decadeStart: 2000,
    decadeEnd: 2009,
    coachId: 'coach-vel-gareca',
    order: 4,
    tagline: 'Clausura 2005 y el Fútbol del Tigre (2009)',
    summary:
      'Títulos inolvidables en Liniers con Cubero, Maxi Moralez, Mauro Zárate, Otamendi, Gracián, Somoza y el Burrito Martínez.',
  },
  {
    id: 'vel-2010',
    clubId: 'vel',
    label: '2010–2019',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-vel-heinze',
    order: 5,
    tagline: 'Títulos de Primera y La Fábrica Fortinera',
    summary:
      'Consagraciones en 2011, 2012/13 y 2013/14 más la intensidad del Gringo Heinze con Barovero, Pratto, Tanque Silva, Ricky Álvarez, Gago y Thiago Almada.',
  },
];

export const VELEZ_COACHES: Coach[] = [
  {
    id: 'coach-vel-prieto',
    clubId: 'vel',
    seasonId: 'vel-1970',
    name: 'Andrés Prieto',
    nickname: 'Don Andrés',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: VELEZ_COACH_BIOGRAPHIES['coach-vel-prieto'],
  },
  {
    id: 'coach-vel-basile',
    clubId: 'vel',
    seasonId: 'vel-1980',
    name: 'Alfio "Coco" Basile',
    nickname: 'El Coco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: VELEZ_COACH_BIOGRAPHIES['coach-vel-basile'],
  },
  {
    id: 'coach-vel-bianchi',
    clubId: 'vel',
    seasonId: 'vel-1990',
    name: 'Carlos Bianchi',
    nickname: 'El Virrey',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: VELEZ_COACH_BIOGRAPHIES['coach-vel-bianchi'],
  },
  {
    id: 'coach-vel-gareca',
    clubId: 'vel',
    seasonId: 'vel-2000',
    name: 'Ricardo Gareca',
    nickname: 'El Tigre',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: VELEZ_COACH_BIOGRAPHIES['coach-vel-gareca'],
  },
  {
    id: 'coach-vel-heinze',
    clubId: 'vel',
    seasonId: 'vel-2010',
    name: 'Gabriel Heinze',
    nickname: 'El Gringo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: VELEZ_COACH_BIOGRAPHIES['coach-vel-heinze'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface VelezPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_VELEZ_PLAYERS: VelezPlayerSeed[] = [
  // DÉCADA 1970–1979 (Andrés Prieto) — reemplazos reales de Vélez 70s
  { seasonId: 'vel-1970', numberInSeason: 1, name: 'Miguel Ángel "Patota" Marín', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'vel-1970', numberInSeason: 2, name: 'Julio César Jiménez', position: 'Volante ofensivo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 3, name: 'Luis Gregorio Gallo', position: 'Lateral derecho', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'vel-1970', numberInSeason: 4, name: 'Eduardo Zótola', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'vel-1970', numberInSeason: 5, name: 'Heriberto Correa', position: 'Lateral izquierdo', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 6, name: 'José Bautista Romero', position: 'Defensor / Volante', aura: 1, attack: 1, defense: 2, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 7, name: 'Carlos Bianchi', position: 'Centrodelantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'vel-1970', numberInSeason: 8, name: 'José Luis Luna', position: 'Extremo derecho', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 9, name: 'Miguel Ángel Reguera', position: 'Defensor / Volante', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 10, name: 'Armando Quinteros', position: 'Volante', aura: 4, attack: 2, defense: 3, effect: 'E5' },
  { seasonId: 'vel-1970', numberInSeason: 11, name: 'Julio Asad "Turco"', position: 'Mediocampista ofensivo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'vel-1970', numberInSeason: 12, name: 'Miguel Ángel Benito', position: 'Delantero / Mediapunta', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1970', numberInSeason: 13, name: 'Juan Carlos Carone', position: 'Centrodelantero', aura: 5, attack: 5, defense: 1, effect: 'E6' },
  { seasonId: 'vel-1970', numberInSeason: 14, name: 'Daniel Willington', position: 'Enganche / Delantero', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'vel-1970', numberInSeason: 15, name: 'Ermindo Onega', position: 'Enganche / Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },

  // DÉCADA 1980–1989 (Alfio "Coco" Basile) — reemplazos reales de Vélez 80s
  { seasonId: 'vel-1980', numberInSeason: 1, name: 'Nery Pumpido', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'vel-1980', numberInSeason: 2, name: 'Juan Carlos Bujedo', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 3, name: 'Mario Lucca', position: 'Defensor central', aura: 7, attack: 3, defense: 4, effect: 'E3' },
  { seasonId: 'vel-1980', numberInSeason: 4, name: 'Omar Jorge', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 5, name: 'José Luis Cuciuffo', position: 'Defensor central / Lateral', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'vel-1980', numberInSeason: 6, name: 'Carlos Ischia', position: 'Volante / Defensor', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'vel-1980', numberInSeason: 7, name: 'Carlos Ángel "Zurdo" López', position: 'Mediocampista ofensivo', aura: 6, attack: 5, defense: 2, effect: 'E4' },
  { seasonId: 'vel-1980', numberInSeason: 8, name: 'Fabián Vázquez', position: 'Volante', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 9, name: 'Diego Simeone', position: 'Volante central', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 10, name: 'Sergio "Ratón" Zárate', position: 'Delantero / Extremo', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'vel-1980', numberInSeason: 11, name: 'Osvaldo Escudero', position: 'Extremo / Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 12, name: 'Jorge "Loco" Comas', position: 'Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'vel-1980', numberInSeason: 13, name: 'Omar Da Fonseca', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1980', numberInSeason: 14, name: 'Pedro Larraquy', position: 'Defensor / Volante', aura: 4, attack: 3, defense: 2, effect: 'E6' },
  { seasonId: 'vel-1980', numberInSeason: 15, name: 'Ricardo Gareca', position: 'Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },

  // DÉCADA 1990–1999 (Carlos Bianchi) — Basualdo ajustado a 2/3 E4 y Rolando Zárate defensa 0 -> 1
  { seasonId: 'vel-1990', numberInSeason: 1, name: 'José Luis Félix Chilavert', position: 'Arquero', aura: 8, attack: 3, defense: 5, effect: 'E3' },
  { seasonId: 'vel-1990', numberInSeason: 2, name: 'Roberto Trotta', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'vel-1990', numberInSeason: 3, name: 'Mauricio Pellegrino', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E5' },
  { seasonId: 'vel-1990', numberInSeason: 4, name: 'Flavio Zandoná', position: 'Lateral derecho', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'vel-1990', numberInSeason: 5, name: 'Héctor Almandoz', position: 'Defensor lateral / central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1990', numberInSeason: 6, name: 'José Basualdo', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E4' },
  { seasonId: 'vel-1990', numberInSeason: 7, name: 'Marcelo "Chicho" Gómez', position: 'Volante central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1990', numberInSeason: 8, name: 'Roberto "Tito" Pompei', position: 'Volante polifuncional', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'vel-1990', numberInSeason: 9, name: 'Claudio Husaín', position: 'Volante central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-1990', numberInSeason: 10, name: 'Lucas Castromán', position: 'Volante / Delantero', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'vel-1990', numberInSeason: 11, name: 'Omar Asad "Turco"', position: 'Centrodelantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'vel-1990', numberInSeason: 12, name: 'José Oscar Flores "Turu"', position: 'Delantero / Extremo', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'vel-1990', numberInSeason: 13, name: 'Martín Posse', position: 'Delantero / Extremo', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1990', numberInSeason: 14, name: 'Patricio Camps', position: 'Delantero / Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'vel-1990', numberInSeason: 15, name: 'Rolando Zárate', position: 'Delantero', aura: 1, attack: 3, defense: 1, effect: 'E0' },

  // DÉCADA 2000–2009 (Ricardo Gareca) — Leandro Gracián (x Gaitán) y Darío Husaín (x Castromán duplicado)
  { seasonId: 'vel-2000', numberInSeason: 1, name: 'Germán Montoya', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'vel-2000', numberInSeason: 2, name: 'Gastón Sessa', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E1' },
  { seasonId: 'vel-2000', numberInSeason: 3, name: 'Nicolás Otamendi', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'vel-2000', numberInSeason: 4, name: 'Sebastián Domínguez', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 5, name: 'Emiliano Papa', position: 'Lateral izquierdo', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 6, name: 'Fabián Cubero', position: 'Defensor / Volante', aura: 7, attack: 2, defense: 5, effect: 'E7' },
  { seasonId: 'vel-2000', numberInSeason: 7, name: 'Maximiliano Pellegrino', position: 'Defensor central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 8, name: 'Maximiliano Moralez', position: 'Enganche / Mediapunta', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'vel-2000', numberInSeason: 9, name: 'Leandro Somoza', position: 'Volante central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'vel-2000', numberInSeason: 10, name: 'Jonás Gutiérrez', position: 'Volante / Extremo', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 11, name: 'Leandro Gracián', position: 'Enganche', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 12, name: 'Alejandro Cabral', position: 'Volante', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'vel-2000', numberInSeason: 13, name: 'Juan Manuel Martínez "Burrito"', position: 'Extremo / Delantero', aura: 5, attack: 4, defense: 1, effect: 'E2' },
  { seasonId: 'vel-2000', numberInSeason: 14, name: 'Mauro Zárate', position: 'Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'vel-2000', numberInSeason: 15, name: 'Darío Husaín', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },

  // DÉCADA 2010–2019 (Gabriel Heinze) — Facundo Ferreyra ajustado a 5/1 E2 Aura 6
  { seasonId: 'vel-2010', numberInSeason: 1, name: 'Marcelo Barovero', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'vel-2010', numberInSeason: 2, name: 'Fernando Tobio', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 3, name: 'Gino Peruzzi', position: 'Lateral derecho', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 4, name: 'Lautaro Giannetti', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'vel-2010', numberInSeason: 5, name: 'Francisco Ortega', position: 'Lateral izquierdo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 6, name: 'Augusto Fernández', position: 'Volante mixto', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'vel-2010', numberInSeason: 7, name: 'Fernando Gago', position: 'Volante central', aura: 6, attack: 3, defense: 3, effect: 'E3' },
  { seasonId: 'vel-2010', numberInSeason: 8, name: 'Nicolás Domínguez', position: 'Volante mixto', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 9, name: 'Thiago Almada', position: 'Volante / Enganche', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 10, name: 'Ricardo Álvarez "Ricky"', position: 'Volante ofensivo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'vel-2010', numberInSeason: 11, name: 'Federico Insúa', position: 'Enganche', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'vel-2010', numberInSeason: 12, name: 'Facundo Ferreyra', position: 'Centrodelantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'vel-2010', numberInSeason: 13, name: 'Lucas Pratto', position: 'Centrodelantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'vel-2010', numberInSeason: 14, name: 'Agustín Bouzat', position: 'Extremo / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'vel-2010', numberInSeason: 15, name: 'Santiago Silva "Tanque"', position: 'Centrodelantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
];

export const VELEZ_PLAYERS: PlayerCardTemplate[] = RAW_VELEZ_PLAYERS.map((seed) => {
  const slug = seed.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const seasonLabel =
    VELEZ_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;

  const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
  const biography = VELEZ_PLAYER_BIOGRAPHIES[cardId];

  return {
    id: cardId,
    clubId: 'vel',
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
      `Integrante histórico de la generación ${seasonLabel} de Vélez Sarsfield.`,
    biography,
  };
});
