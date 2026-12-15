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
  SAN_LORENZO_COACH_BIOGRAPHIES,
  SAN_LORENZO_PLAYER_BIOGRAPHIES,
} from './sanLorenzoBiographies';

export const SAN_LORENZO_CLUB: Club = {
  id: 'casla',
  name: 'San Lorenzo',
  shortName: 'CASLA',
  nickname: 'El Ciclón',
  stadiumName: 'Estadio Pedro Bidegain (El Nuevo Gasómetro)',
  foundedYear: 1908,
  primaryColor: '#1d4ed8',
  secondaryColor: '#dc2626',
  accentColor: '#f8fafc',
  towerOnly: true,
};

export const SAN_LORENZO_SEASONS: Season[] = [
  {
    id: 'casla-h1',
    clubId: 'casla',
    label: 'Histórico 1 (1970–1999)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1970,
    decadeEnd: 1999,
    coachId: 'coach-casla-insua',
    order: 1,
    tagline: 'Mística de Boedo, Bicampeones y 1995',
    summary:
      'Idolos históricos del Ciclón desde el Viejo Gasómetro hasta el festejo inolvidable del Clausura 1995.',
  },
  {
    id: 'casla-h2',
    clubId: 'casla',
    label: 'Histórico 2 (2000–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 2000,
    decadeEnd: 2019,
    coachId: 'coach-casla-bauza',
    order: 2,
    tagline: 'Garra Azulgrana y la Libertadores 2014',
    summary:
      'Generación que rompió récords locales, ganó la Sudamericana 2002 y levantó la Copa Libertadores 2014.',
  },
];

export const SAN_LORENZO_COACHES: Coach[] = [
  {
    id: 'coach-casla-insua',
    clubId: 'casla',
    seasonId: 'casla-h1',
    name: 'Rubén Darío Insúa',
    nickname: 'El Gallego',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: SAN_LORENZO_COACH_BIOGRAPHIES['coach-casla-insua'],
  },
  {
    id: 'coach-casla-bauza',
    clubId: 'casla',
    seasonId: 'casla-h2',
    name: 'Edgardo Bauza',
    nickname: 'El Patón',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: SAN_LORENZO_COACH_BIOGRAPHIES['coach-casla-bauza'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface SanLorenzoPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_SAN_LORENZO_PLAYERS: SanLorenzoPlayerSeed[] = [
  // HISTÓRICO 1 (1970–1999) — Rubén Darío Insúa
  { seasonId: 'casla-h1', numberInSeason: 1, name: 'Agustín Irusta', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'casla-h1', numberInSeason: 2, name: 'Jorge Olguín', position: 'Lateral derecho', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'casla-h1', numberInSeason: 3, name: 'Ramón Heredia "Cacho"', position: 'Defensor central', aura: 7, attack: 3, defense: 5, effect: 'E1' },
  { seasonId: 'casla-h1', numberInSeason: 4, name: 'Oscar Ruggeri', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'casla-h1', numberInSeason: 5, name: 'Iván Córdoba', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'casla-h1', numberInSeason: 6, name: 'Victorio Cocco', position: 'Mediocampista', aura: 6, attack: 3, defense: 3, effect: 'E7' },
  { seasonId: 'casla-h1', numberInSeason: 7, name: 'Rubén Darío Insúa', position: 'Mediocampista', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'casla-h1', numberInSeason: 8, name: 'Néstor "Pipo" Gorosito', position: 'Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'casla-h1', numberInSeason: 9, name: 'Héctor "Bambino" Veira', position: 'Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h1', numberInSeason: 10, name: 'Rodolfo Fischer "Lobo"', position: 'Centrodelantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'casla-h1', numberInSeason: 11, name: 'Claudio "Piojo" López', position: 'Delantero', aura: 3, attack: 2, defense: 1, effect: 'E2' },
  { seasonId: 'casla-h1', numberInSeason: 12, name: 'Alberto Acosta "Beto"', position: 'Delantero', aura: 4, attack: 5, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h1', numberInSeason: 13, name: 'Guillermo Franco', position: 'Delantero / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h1', numberInSeason: 14, name: 'Bernardo Romeo', position: 'Centrodelantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h1', numberInSeason: 15, name: 'Gonzalo Bergessio', position: 'Delantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (2000–2019) — Edgardo Bauza
  { seasonId: 'casla-h2', numberInSeason: 1, name: 'Sebastián Saja', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E5' },
  { seasonId: 'casla-h2', numberInSeason: 2, name: 'Sebastián Torrico', position: 'Arquero', aura: 6, attack: 1, defense: 6, effect: 'E1' },
  { seasonId: 'casla-h2', numberInSeason: 3, name: 'Aldo Paredes', position: 'Lateral / Defensor zurdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'casla-h2', numberInSeason: 4, name: 'Fabricio Coloccini', position: 'Defensor central', aura: 4, attack: 2, defense: 4, effect: 'E0' },
  { seasonId: 'casla-h2', numberInSeason: 5, name: 'Mario Yepes', position: 'Defensor central', aura: 6, attack: 2, defense: 5, effect: 'E1' },
  { seasonId: 'casla-h2', numberInSeason: 6, name: 'Santiago Gentiletti', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E6' },
  { seasonId: 'casla-h2', numberInSeason: 7, name: 'Julio Buffarini', position: 'Lateral / Volante por derecha', aura: 5, attack: 3, defense: 3, effect: 'E4' },
  { seasonId: 'casla-h2', numberInSeason: 8, name: 'Ezequiel Lavezzi "Pocho"', position: 'Delantero / Mediocampista ofensivo', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'casla-h2', numberInSeason: 9, name: 'Leandro "Pipi" Romagnoli', position: 'Mediocampista ofensivo / Enganche', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'casla-h2', numberInSeason: 10, name: 'Juan Ignacio Mercier', position: 'Volante central', aura: 3, attack: 2, defense: 2, effect: 'E1' },
  { seasonId: 'casla-h2', numberInSeason: 11, name: 'Ignacio Piatti', position: 'Volante ofensivo / Extremo', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'casla-h2', numberInSeason: 12, name: 'Néstor Ortigoza', position: 'Volante central', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'casla-h2', numberInSeason: 13, name: "Andrés D'Alessandro", position: 'Enganche', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h2', numberInSeason: 14, name: 'Ángel Correa', position: 'Extremo / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'casla-h2', numberInSeason: 15, name: 'Mauro Matos', position: 'Delantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },
];

export const SAN_LORENZO_PLAYERS: PlayerCardTemplate[] =
  RAW_SAN_LORENZO_PLAYERS.map((seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      SAN_LORENZO_SEASONS.find((s) => s.id === seed.seasonId)?.label ??
      seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = SAN_LORENZO_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'casla',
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
        `Integrante de ${seasonLabel} de San Lorenzo.`,
      biography,
    };
  });
