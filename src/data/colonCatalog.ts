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
  COLON_COACH_BIOGRAPHIES,
  COLON_PLAYER_BIOGRAPHIES,
} from './colonBiographies';

export const COLON_CLUB: Club = {
  id: 'col',
  name: 'Colón',
  shortName: 'COL',
  nickname: 'El Sabalero',
  stadiumName: 'Estadio Brigadier General Estanislao López',
  foundedYear: 1905,
  primaryColor: '#b91c1c',
  secondaryColor: '#0a0a0c',
  accentColor: '#f8fafc',
  towerOnly: true,
};

export const COLON_SEASONS: Season[] = [
  {
    id: 'col-h1',
    clubId: 'col',
    label: 'Histórico 1 (1970–1999)',
    shortTabLabel: 'Histórico 1',
    decadeStart: 1970,
    decadeEnd: 1999,
    coachId: 'coach-col-mohamed',
    order: 1,
    tagline: 'Corazón Sabalero y Cementerio de Elefantes',
    summary:
      'Referentes de las grandes campañas en Santa Fe bajo la conducción del Turco Mohamed.',
  },
  {
    id: 'col-h2',
    clubId: 'col',
    label: 'Histórico 2 (2000–2019)',
    shortTabLabel: 'Histórico 2',
    decadeStart: 2000,
    decadeEnd: 2019,
    coachId: 'coach-col-dominguez',
    order: 2,
    tagline: 'Goles del Bichi Fuertes y la gloria del Pulga',
    summary:
      'Generación que llevó al Sabalero a finales continentales y consolidó ídolos eternos en Santa Fe.',
  },
];

export const COLON_COACHES: Coach[] = [
  {
    id: 'coach-col-mohamed',
    clubId: 'col',
    seasonId: 'col-h1',
    name: 'Antonio Mohamed',
    nickname: 'El Turco',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: COLON_COACH_BIOGRAPHIES['coach-col-mohamed'],
  },
  {
    id: 'coach-col-dominguez',
    clubId: 'col',
    seasonId: 'col-h2',
    name: 'Eduardo Domínguez',
    nickname: 'El Barba',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    biography: COLON_COACH_BIOGRAPHIES['coach-col-dominguez'],
  },
];

function inferRarity(aura: number): Rarity {
  if (aura >= 8) return 'legendaria';
  if (aura === 7) return 'epica';
  if (aura >= 5) return 'rara';
  return 'comun';
}

interface ColonPlayerSeed {
  seasonId: string;
  numberInSeason: number;
  name: string;
  position: string;
  aura: number;
  attack: number;
  defense: number;
  effect: EffectCode;
}

const RAW_COLON_PLAYERS: ColonPlayerSeed[] = [
  // HISTÓRICO 1 (1970–1999) — Antonio Mohamed
  { seasonId: 'col-h1', numberInSeason: 1, name: 'Jorge Fossati', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'col-h1', numberInSeason: 2, name: 'Darío Franco', position: 'Defensor central / Lateral', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'col-h1', numberInSeason: 3, name: 'Daniel "Milonguita" Heredia', position: 'Enganche / Mediapunta', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'col-h1', numberInSeason: 4, name: 'Marcelo Saralegui', position: 'Volante', aura: 4, attack: 2, defense: 3, effect: 'E4' },
  { seasonId: 'col-h1', numberInSeason: 5, name: 'Cristian "Pachi" Castillo', position: 'Mediocampista / Delantero', aura: 3, attack: 4, defense: 1, effect: 'E0' },
  { seasonId: 'col-h1', numberInSeason: 6, name: 'Carlos Morete', position: 'Delantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
  { seasonId: 'col-h1', numberInSeason: 7, name: 'Claudio "Turco" García', position: 'Delantero / Mediapunta', aura: 4, attack: 3, defense: 1, effect: 'E2' },
  { seasonId: 'col-h1', numberInSeason: 8, name: 'Pedro Pasculli', position: 'Centrodelantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'col-h1', numberInSeason: 9, name: 'Marcelo Goux', position: 'Defensor central', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'col-h1', numberInSeason: 10, name: 'Ronald Raldes', position: 'Defensor central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'col-h1', numberInSeason: 11, name: 'Iván Moreno y Fabianesi', position: 'Volante por derecha', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'col-h1', numberInSeason: 12, name: 'Giovanni Hernández', position: 'Enganche', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'col-h1', numberInSeason: 13, name: 'Rubén Ramírez "Tito"', position: 'Delantero', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'col-h1', numberInSeason: 14, name: 'Ismael Blanco', position: 'Delantero', aura: 4, attack: 4, defense: 1, effect: 'E4' },
  { seasonId: 'col-h1', numberInSeason: 15, name: 'Nicolás Leguizamón', position: 'Delantero / Extremo', aura: 1, attack: 2, defense: 1, effect: 'E0' },

  // HISTÓRICO 2 (2000–2019) — Eduardo Domínguez
  { seasonId: 'col-h2', numberInSeason: 1, name: 'Leonardo Burián', position: 'Arquero', aura: 5, attack: 1, defense: 5, effect: 'E5' },
  { seasonId: 'col-h2', numberInSeason: 2, name: 'Marcos Díaz', position: 'Arquero', aura: 3, attack: 1, defense: 4, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 3, name: 'Pablo Aguilar', position: 'Defensor central', aura: 5, attack: 2, defense: 4, effect: 'E1' },
  { seasonId: 'col-h2', numberInSeason: 4, name: 'Germán Conti', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E6' },
  { seasonId: 'col-h2', numberInSeason: 5, name: 'Emanuel Olivera', position: 'Defensor central', aura: 4, attack: 2, defense: 3, effect: 'E1' },
  { seasonId: 'col-h2', numberInSeason: 6, name: 'Guillermo Ortiz', position: 'Defensor central / Lateral', aura: 3, attack: 2, defense: 3, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 7, name: 'Alex Vigo', position: 'Lateral derecho', aura: 3, attack: 3, defense: 2, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 8, name: 'Gonzalo Escobar', position: 'Lateral / Volante izquierdo', aura: 1, attack: 2, defense: 1, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 9, name: 'Matías Fritzler', position: 'Volante central', aura: 2, attack: 1, defense: 3, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 10, name: 'Fernando Zuqui', position: 'Volante mixto', aura: 2, attack: 3, defense: 1, effect: 'E0' },
  { seasonId: 'col-h2', numberInSeason: 11, name: 'Federico Lértora', position: 'Volante central', aura: 6, attack: 2, defense: 4, effect: 'E7' },
  { seasonId: 'col-h2', numberInSeason: 12, name: 'Cristian Bernardi', position: 'Mediocampista / Extremo', aura: 4, attack: 3, defense: 2, effect: 'E4' },
  { seasonId: 'col-h2', numberInSeason: 13, name: 'Luis Miguel "Pulga" Rodríguez', position: 'Delantero / Mediapunta', aura: 8, attack: 6, defense: 2, effect: 'E3' },
  { seasonId: 'col-h2', numberInSeason: 14, name: 'Esteban "Bichi" Fuertes', position: 'Delantero', aura: 7, attack: 6, defense: 1, effect: 'E2' },
  { seasonId: 'col-h2', numberInSeason: 15, name: 'Lucas Alario', position: 'Centrodelantero', aura: 6, attack: 5, defense: 2, effect: 'E6' },
];

export const COLON_PLAYERS: PlayerCardTemplate[] = RAW_COLON_PLAYERS.map(
  (seed) => {
    const slug = seed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const seasonLabel =
      COLON_SEASONS.find((s) => s.id === seed.seasonId)?.label ?? seed.seasonId;
    const cardId = `${seed.seasonId}-${seed.numberInSeason}-${slug}`;
    const biography = COLON_PLAYER_BIOGRAPHIES[cardId];

    return {
      id: cardId,
      clubId: 'col',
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
        `Integrante de ${seasonLabel} de Colón.`,
      biography,
    };
  },
);
