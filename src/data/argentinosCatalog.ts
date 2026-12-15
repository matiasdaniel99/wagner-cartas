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
  ARGENTINOS_COACH_BIOGRAPHIES,
  ARGENTINOS_PLAYER_BIOGRAPHIES,
} from './argentinosBiographies';

export const ARGENTINOS_CLUB: Club = {
  id: 'aaaj',
  name: 'Argentinos Juniors',
  shortName: 'AAAJ',
  nickname: 'El Bicho',
  stadiumName: 'Estadio Diego Armando Maradona',
  foundedYear: 1904,
  primaryColor: '#dc2626',
  secondaryColor: '#ffffff',
  accentColor: '#f8fafc',
  towerOnly: true,
};

export const ARGENTINOS_SEASONS: Season[] = [
  {
    id: 'aaaj-h1',
    clubId: 'aaaj',
    label: 'Histórico 1 (1970–1989)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1970,
    decadeEnd: 1989,
    coachId: 'coach-aaaj-saporiti',
    order: 1,
    tagline: 'El Semillero del Mundo y la Libertadores 1985',
    summary:
      'Plantel histórico de La Paternal que unió la magia inicial de Maradona con los campeones de América de 1985.',
  },
  {
    id: 'aaaj-h2',
    clubId: 'aaaj',
    label: 'Histórico 2 (1990–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 1990,
    decadeEnd: 2019,
    coachId: 'coach-aaaj-borghi',
    order: 2,
    tagline: 'Chispa del Bicho y Clausura 2010',
    summary:
      'Generación de juego asociado, el Clausura 2010 del Bichi Borghi y figuras surgidas del semillero.',
  },
];

export const ARGENTINOS_COACHES: Coach[] = [
  {
    id: 'coach-aaaj-saporiti',
    clubId: 'aaaj',
    seasonId: 'aaaj-h1',
    name: 'Roberto Saporiti',
    nickname: 'El Sapo',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ARGENTINOS_COACH_BIOGRAPHIES['coach-aaaj-saporiti'],
  },
  {
    id: 'coach-aaaj-borghi',
    clubId: 'aaaj',
    seasonId: 'aaaj-h2',
    name: 'Claudio Borghi',
    nickname: 'El Bichi',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: ARGENTINOS_COACH_BIOGRAPHIES['coach-aaaj-borghi'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface ArgentinosPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_ARGENTINOS_PLAYERS: ArgentinosPlayerSeed[] = [
  // HISTÓRICO 1 (1970–1989) — Roberto Saporiti
  { seasonId: 'aaaj-h1', numberInSeason: 1, name: 'Enrique Vidallé', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'aaaj-h1', numberInSeason: 2, name: 'Jorge Pellegrini', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'aaaj-h1', numberInSeason: 3, name: 'Adrián Domenech "Pancho"', position: 'Defensor central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'aaaj-h1', numberInSeason: 4, name: 'José Luis Pavoni', position: 'Lateral izquierdo', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'aaaj-h1', numberInSeason: 5, name: 'Carmelo Villalba', position: 'Lateral derecho', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'aaaj-h1', numberInSeason: 6, name: 'Fabián Basualdo', position: 'Defensor lateral / central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'aaaj-h1', numberInSeason: 7, name: 'Diego Armando Maradona', position: 'Enganche / Mediocampista ofensivo', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'aaaj-h1', numberInSeason: 8, name: 'Sergio Batista "Checho"', position: 'Volante central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'aaaj-h1', numberInSeason: 9, name: 'Mario Videla', position: 'Volante', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'aaaj-h1', numberInSeason: 10, name: 'Carlos Fren', position: 'Mediocampista / Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'aaaj-h1', numberInSeason: 11, name: 'Pedro Pasculli', position: 'Centrodelantero', aura: 4, attack: 4, defense: 1, effect: 'E6' },
  { seasonId: 'aaaj-h1', numberInSeason: 12, name: 'Claudio Borghi "Bichi"', position: 'Enganche / Delantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'aaaj-h1', numberInSeason: 13, name: 'José Antonio Castro', position: 'Extremo / Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'aaaj-h1', numberInSeason: 14, name: 'Carlos Ereros', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'aaaj-h1', numberInSeason: 15, name: 'Emilio Commisso', position: 'Delantero / Volante', aura: 1, attack: 2, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (1990–2019) — Claudio Borghi
  { seasonId: 'aaaj-h2', numberInSeason: 1, name: 'Marcelo Pontiroli', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'aaaj-h2', numberInSeason: 2, name: 'Fernando Redondo', position: 'Volante central', aura: 8, attack: 4, defense: 4, effect: 'E3' },
  { seasonId: 'aaaj-h2', numberInSeason: 3, name: 'Fabricio Fuentes', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'aaaj-h2', numberInSeason: 4, name: 'Matías Caruzzo', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'aaaj-h2', numberInSeason: 5, name: 'Carlos Mac Allister', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'aaaj-h2', numberInSeason: 6, name: 'Esteban Cambiasso', position: 'Volante / Mediocampista', aura: 4, attack: 2, defense: 3, effect: 'E4' },
  { seasonId: 'aaaj-h2', numberInSeason: 7, name: 'Néstor Ortigoza', position: 'Volante central', aura: 7, attack: 3, defense: 4, effect: 'E7' },
  { seasonId: 'aaaj-h2', numberInSeason: 8, name: 'Juan Mercier', position: 'Volante central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'aaaj-h2', numberInSeason: 9, name: 'Juan Román Riquelme', position: 'Enganche', aura: 6, attack: 4, defense: 2, effect: 'E3' },
  { seasonId: 'aaaj-h2', numberInSeason: 10, name: 'Cristian Sánchez Prette', position: 'Mediocampista / Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'aaaj-h2', numberInSeason: 11, name: 'Alexis Mac Allister', position: 'Mediocampista ofensivo', aura: 6, attack: 4, defense: 3, effect: 'E4' },
  { seasonId: 'aaaj-h2', numberInSeason: 12, name: 'Facundo Sava', position: 'Centrodelantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'aaaj-h2', numberInSeason: 13, name: 'Ismael Sosa', position: 'Delantero / Extremo', aura: 3, attack: 2, defense: 1, effect: 'E2' },
  { seasonId: 'aaaj-h2', numberInSeason: 14, name: 'Gabriel Hauche', position: 'Delantero / Extremo', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'aaaj-h2', numberInSeason: 15, name: 'Nicolás González', position: 'Extremo izquierdo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
];

export const ARGENTINOS_PLAYERS: PlayerCardTemplate[] = RAW_ARGENTINOS_PLAYERS.map(
  (seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      ARGENTINOS_SEASONS.find((s) => s.id === seed.seasonId)?.label ??
      seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = ARGENTINOS_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'aaaj',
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
        `Integrante de ${seasonLabel} de Argentinos Juniors.`,
      biography,
    };
  },
);
