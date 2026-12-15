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
  BANFIELD_COACH_BIOGRAPHIES,
  BANFIELD_PLAYER_BIOGRAPHIES,
} from './banfieldBiographies';

export const BANFIELD_CLUB: Club = {
  id: 'ban',
  name: 'Banfield',
  shortName: 'BAN',
  nickname: 'El Taladro',
  stadiumName: 'Estadio Florencio Sola',
  foundedYear: 1896,
  primaryColor: '#15803d',
  secondaryColor: '#ffffff',
  accentColor: '#facc15',
  towerOnly: true,
};

export const BANFIELD_SEASONS: Season[] = [
  {
    id: 'ban-h1',
    clubId: 'ban',
    label: 'Histórico 1 (1970–2009)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1970,
    decadeEnd: 2009,
    coachId: 'coach-ban-falcioni',
    order: 1,
    tagline: 'Solidez del Taladro y Apertura 2009',
    summary:
      'Referentes históricos del Florencio Sola coronados con el histórico título de Primera División en 2009.',
  },
  {
    id: 'ban-h2',
    clubId: 'ban',
    label: 'Histórico 2 (2010–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 2010,
    decadeEnd: 2019,
    coachId: 'coach-ban-almeyda',
    order: 2,
    tagline: 'Verticalidad, James y Garrafa en el Sur',
    summary:
      'Generación de vértigo ofensivo y figuras queridas por la tribuna del Taladro en la última década.',
  },
];

export const BANFIELD_COACHES: Coach[] = [
  {
    id: 'coach-ban-falcioni',
    clubId: 'ban',
    seasonId: 'ban-h1',
    name: 'Julio César Falcioni',
    nickname: 'El Emperador',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BANFIELD_COACH_BIOGRAPHIES['coach-ban-falcioni'],
  },
  {
    id: 'coach-ban-almeyda',
    clubId: 'ban',
    seasonId: 'ban-h2',
    name: 'Matías Almeyda',
    nickname: 'El Pelado',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: BANFIELD_COACH_BIOGRAPHIES['coach-ban-almeyda'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface BanfieldPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_BANFIELD_PLAYERS: BanfieldPlayerSeed[] = [
  // HISTÓRICO 1 (1970–2009) — Julio César Falcioni
  { seasonId: 'ban-h1', numberInSeason: 1, name: 'Cristian Lucchetti', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'ban-h1', numberInSeason: 2, name: 'Ricardo La Volpe', position: 'Arquero', aura: 4, attack: 1, defense: 4, effect: 'E1' },
  { seasonId: 'ban-h1', numberInSeason: 3, name: 'Javier Sanguinetti "Archu"', position: 'Defensor', aura: 7, attack: 2, defense: 5, effect: 'E7' },
  { seasonId: 'ban-h1', numberInSeason: 4, name: 'Cristian Tavio', position: 'Lateral / Defensor', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'ban-h1', numberInSeason: 5, name: 'Sebastián Méndez', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'ban-h1', numberInSeason: 6, name: 'Víctor López', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'ban-h1', numberInSeason: 7, name: 'Marcelo Bustamante', position: 'Lateral izquierdo', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'ban-h1', numberInSeason: 8, name: 'Gabriel Paletta', position: 'Defensor central', aura: 6, attack: 3, defense: 4, effect: 'E1' },
  { seasonId: 'ban-h1', numberInSeason: 9, name: 'Marcelo Quinteros', position: 'Volante', aura: 2, attack: 2, defense: 2, effect: 'E0' },
  { seasonId: 'ban-h1', numberInSeason: 10, name: 'Rodrigo Palacio', position: 'Delantero / Volante', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'ban-h1', numberInSeason: 11, name: 'Walter Erviti', position: 'Volante izquierdo', aura: 6, attack: 3, defense: 3, effect: 'E3' },
  { seasonId: 'ban-h1', numberInSeason: 12, name: 'Ariel Broggi', position: 'Volante / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'ban-h1', numberInSeason: 13, name: 'Marcelo Carrusca', position: 'Volante ofensivo / Mediapunta', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'ban-h1', numberInSeason: 14, name: 'Daniel Delfino', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'ban-h1', numberInSeason: 15, name: 'Eduardo Pipino', position: 'Delantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (2010–2019) — Matías Almeyda
  { seasonId: 'ban-h2', numberInSeason: 1, name: 'Mauricio Arboleda', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'ban-h2', numberInSeason: 2, name: 'Renato Civelli', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'ban-h2', numberInSeason: 3, name: 'Gustavo Toledo', position: 'Lateral derecho', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'ban-h2', numberInSeason: 4, name: 'Fabián Noguera', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'ban-h2', numberInSeason: 5, name: 'James Rodríguez', position: 'Enganche / Mediapunta', aura: 7, attack: 5, defense: 2, effect: 'E3' },
  { seasonId: 'ban-h2', numberInSeason: 6, name: 'Nicolás Bertolo', position: 'Volante / Extremo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'ban-h2', numberInSeason: 7, name: 'Iván Rossi', position: 'Volante central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'ban-h2', numberInSeason: 8, name: 'Jesús Dátolo', position: 'Volante izquierdo', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'ban-h2', numberInSeason: 9, name: 'Josemir Lujambio', position: 'Centrodelantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'ban-h2', numberInSeason: 10, name: 'Darío Cvitanich', position: 'Delantero', aura: 6, attack: 5, defense: 1, effect: 'E2' },
  { seasonId: 'ban-h2', numberInSeason: 11, name: 'Santiago Silva', position: 'Centrodelantero', aura: 7, attack: 5, defense: 2, effect: 'E2' },
  { seasonId: 'ban-h2', numberInSeason: 12, name: 'Sebastián Fernández "Papelito"', position: 'Delantero / Extremo', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'ban-h2', numberInSeason: 13, name: 'Andrés Chávez', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'ban-h2', numberInSeason: 14, name: 'José Luis "Garrafa" Sánchez', position: 'Delantero / Mediapunta', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'ban-h2', numberInSeason: 15, name: 'Facundo Ferreyra', position: 'Delantero', aura: 1, attack: 2, defense: 1, effect: 'E0' },
];

export const BANFIELD_PLAYERS: PlayerCardTemplate[] = RAW_BANFIELD_PLAYERS.map(
  (seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      BANFIELD_SEASONS.find((s) => s.id === seed.seasonId)?.label ??
      seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = BANFIELD_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'ban',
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
        `Integrante de ${seasonLabel} de Banfield.`,
      biography,
    };
  },
);
