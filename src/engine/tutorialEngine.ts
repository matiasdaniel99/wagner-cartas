import { resolveActiveDeck } from './deckBuilder';
import {
  canUnitAttack,
  createInitialMatch,
  RngFn,
} from './matchEngine';
import {
  CatalogData,
  EffectCode,
  MatchState,
  PlayerCardTemplate,
  Profile,
} from '../types/game';

export type GuidedTutorialStep =
  | 'anatomy'
  | 'summon_charge'
  | 'duel_damage'
  | 'coach_order'
  | 'summon_wall_end'
  | 'break_wall'
  | 'score_gol'
  | 'completed';

export interface TutorialTrophySpec {
  id: string;
  name: string;
  eraBadge: string;
  inscription: string;
  closingNote: string;
}

export const TUTORIAL_TROPHY: TutorialTrophySpec = {
  id: 'trophy-tutorial-debut',
  name: 'Copa Debutante del Potrero',
  eraBadge: 'Primer Partido Guiado',
  inscription: 'Por dominar las reglas, habilidades y duelos junto al Abuelo Horacio',
  closingNote:
    '“¡Así se juega, campeón! Ya sabés leer cada carta, entendiste el daño ida y vuelta, el Muro, la Carga y las órdenes del DT. En el Menú te esperan el Kiosco (la tienda con jugadores especiales, DTs y cartas de hechizo distintas), La Torre y el Modo Historia.”',
};

export interface TutorialStepInstruction {
  step: Exclude<GuidedTutorialStep, 'anatomy' | 'completed'>;
  stepNumber: number;
  totalSteps: number;
  title: string;
  hint: string;
}

export const TUTORIAL_STEP_COPY: Record<
  Exclude<GuidedTutorialStep, 'anatomy' | 'completed'>,
  TutorialStepInstruction
> = {
  summon_charge: {
    step: 'summon_charge',
    stepNumber: 1,
    totalSteps: 6,
    title: 'Convocá tu carta con Carga (E2)',
    hint: 'Tocá la carta resaltada en tu mano para bajarla. Como tiene Carga, entra lista para atacar en este mismo turno.',
  },
  duel_damage: {
    step: 'duel_damage',
    stepNumber: 2,
    totalSteps: 6,
    title: 'Duelo entre cartas (Daño ida y vuelta)',
    hint: 'Tocá tu jugador con borde verde y luego al defensor rival (1/1). Los dos se pegan su Ataque al mismo tiempo y las heridas quedan.',
  },
  coach_order: {
    step: 'coach_order',
    stepNumber: 3,
    totalSteps: 6,
    title: 'Usá una Orden del DT (1 Aura)',
    hint: 'Tocá "+1 Arm" para sumar Armadura que frena goles rivales, o "+1 Atq" para pegar 1 de daño directo.',
  },
  summon_wall_end: {
    step: 'summon_wall_end',
    stepNumber: 4,
    totalSteps: 6,
    title: 'Poné un Muro (Provocar) y pasá el turno',
    hint: 'Bajá tu carta con Provocar (entra con Zzz precalentando hasta el próximo turno) y después tocá Finalizar.',
  },
  break_wall: {
    step: 'break_wall',
    stepNumber: 5,
    totalSteps: 6,
    title: 'Rompé el Muro rival (Provocar)',
    hint: 'El rival puso un Provocar (escudo): mientras esté en cancha NO podés patear al arco. Derribalo primero con uno de tus jugadores.',
  },
  score_gol: {
    step: 'score_gol',
    stepNumber: 6,
    totalSteps: 6,
    title: '¡Camino libre: pateá directo al Arco!',
    hint: 'Tu jugador sin Carga ya despertó del Zzz. Tocalo y apuntá al escudo del DT rival arriba para gritar el ¡GOL!',
  },
};

export interface EffectGuideItem {
  code: EffectCode;
  name: string;
  badge: string;
  plainExplanation: string;
  tacticalTip: string;
}

export const EFFECT_GUIDE_ITEMS: EffectGuideItem[] = [
  {
    code: 'E1',
    name: 'Provocar (Muro)',
    badge: 'Defensa',
    plainExplanation:
      'Obliga al rival a atacar primero a esta carta antes de poder pegarle a tus otros jugadores o a tu DT.',
    tacticalTip: 'Ideal para cuidar tu arco cuando tenés pocos puntos de Gol.',
  },
  {
    code: 'E2',
    name: 'Carga (Rápido)',
    badge: 'Ataque ya',
    plainExplanation:
      'Las cartas normales entran con Zzz (precalentando 1 turno). Las de Carga atacan apenas pisan la cancha.',
    tacticalTip: 'Perfectas para rematar partidos o limpiar un defensor urgente.',
  },
  {
    code: 'E3',
    name: 'Grito: Robar Carta',
    badge: '+1 Carta',
    plainExplanation:
      'Al entrar a la cancha te hace agarrar 1 carta extra de tu mazo al instante.',
    tacticalTip: 'Te mantiene con opciones en la mano en partidos largos.',
  },
  {
    code: 'E4',
    name: 'Grito: +1 Ataque',
    badge: '+1 ATQ',
    plainExplanation:
      'Al bajar a la cancha elegís a un compañero que ya esté jugando y le sumás +1 de Ataque en ese turno.',
    tacticalTip: 'Sirve para alcanzar justo la Defensa de un rival duro.',
  },
  {
    code: 'E5',
    name: 'Grito: +1 Defensa',
    badge: '+1 DEF',
    plainExplanation:
      'Al bajar a la cancha le das +1 de Defensa extra a un compañero aliado en ese turno.',
    tacticalTip: 'Ayuda a que tu Muro o goleador aguante otro choque más.',
  },
  {
    code: 'E6',
    name: 'Despedida (Estertor)',
    badge: 'Al salir',
    plainExplanation:
      'Cuando su Defensa llega a 0 y deja la cancha, pega 1 de daño automático a una carta rival o a su DT.',
    tacticalTip: 'Aunque salga lesionada, siempre se lleva algo del rival.',
  },
  {
    code: 'E7',
    name: 'Grito: +2 Armadura DT',
    badge: '+2 Arm',
    plainExplanation:
      'Al entrar suma +2 de Armadura sobre tu Director Técnico para frenar los próximos goles.',
    tacticalTip: 'La Armadura absorbe daño antes de descontar tus puntos de Gol.',
  },
];

export function pickTutorialChargeCard(
  catalog: CatalogData,
  preferredIds: string[],
): PlayerCardTemplate {
  const playerMap = new Map(catalog.players.map((p) => [p.id, p]));
  const deckPlayers = preferredIds
    .map((id) => playerMap.get(id))
    .filter((p): p is PlayerCardTemplate => Boolean(p));

  const deckSturdyCharge = deckPlayers
    .filter((p) => p.effect === 'E2' && p.defense >= 2 && p.attack >= 1)
    .sort((a, b) => a.aura - b.aura)[0];
  if (deckSturdyCharge) return deckSturdyCharge;

  const catalogSturdyCharge = [...catalog.players]
    .filter((p) => p.effect === 'E2' && p.defense >= 2 && p.attack >= 1)
    .sort((a, b) => a.aura - b.aura)[0];
  if (catalogSturdyCharge) return catalogSturdyCharge;

  const anyCharge = [...catalog.players]
    .filter((p) => p.effect === 'E2')
    .sort((a, b) => a.aura - b.aura)[0];

  return anyCharge ?? catalog.players[0];
}

export function pickTutorialProvokeCard(
  catalog: CatalogData,
  preferredIds: string[],
): PlayerCardTemplate {
  const playerMap = new Map(catalog.players.map((p) => [p.id, p]));
  const deckPlayers = preferredIds
    .map((id) => playerMap.get(id))
    .filter((p): p is PlayerCardTemplate => Boolean(p));

  const deckWall = deckPlayers
    .filter((p) => p.effect === 'E1' && p.aura <= 3)
    .sort((a, b) => a.aura - b.aura)[0];
  if (deckWall) return deckWall;

  const catalogWall = [...catalog.players]
    .filter((p) => p.effect === 'E1')
    .sort((a, b) => a.aura - b.aura)[0];

  return catalogWall ?? catalog.players[0];
}

export function pickTutorialAiWallCard(
  catalog: CatalogData,
  rivalClubId: string,
): PlayerCardTemplate {
  const clubWall = [...catalog.players]
    .filter((p) => p.clubId === rivalClubId && p.effect === 'E1' && p.aura <= 2)
    .sort((a, b) => a.aura - b.aura)[0];
  if (clubWall) return clubWall;

  const anyCheapWall = [...catalog.players]
    .filter((p) => p.effect === 'E1')
    .sort((a, b) => a.aura - b.aura)[0];
  return anyCheapWall ?? catalog.players[0];
}

export function createTutorialMatch(params: {
  catalog: CatalogData;
  profile: Profile;
  rng?: RngFn;
}): {
  match: MatchState;
  recommendedChargeTemplateId: string;
  recommendedProvokeTemplateId: string;
} {
  const { catalog, profile, rng = Math.random } = params;
  const resolvedDeck = resolveActiveDeck(profile, catalog);

  // Pick a friendly rival season from the 1970s (preferring another club)
  const rivalSeason =
    catalog.seasons.find(
      (s) => s.decadeStart === 1970 && s.clubId !== resolvedDeck.coach.clubId,
    ) ??
    catalog.seasons.find((s) => s.clubId !== resolvedDeck.coach.clubId) ??
    catalog.seasons[0];

  const base = createInitialMatch({
    catalog,
    playerName: profile.name,
    playerClubId: resolvedDeck.coach.clubId || profile.clubId,
    rivalClubId: rivalSeason.clubId,
    stadiumClubId: resolvedDeck.coach.clubId || profile.clubId,
    playerSeasonId: profile.seasonId,
    rivalSeasonId: rivalSeason.id,
    playerCoachId: resolvedDeck.coach.id,
    customPlayerFullDeckIds: resolvedDeck.cardTemplateIds,
    mode: 'amistoso',
    aiDifficulty: 'facil',
    rng,
  });

  // Hand guarantees: [0] E2 Carga (survives 1 counter-dmg), [1] E1 Provocar (cheap wall), [2] E3/E7/low-cost card
  const chargeTpl = pickTutorialChargeCard(catalog, resolvedDeck.cardTemplateIds);
  const provokeTpl = pickTutorialProvokeCard(catalog, resolvedDeck.cardTemplateIds);
  const bonusTpl =
    catalog.players.find(
      (p) =>
        p.id !== chargeTpl.id &&
        p.id !== provokeTpl.id &&
        (p.effect === 'E3' || p.effect === 'E7') &&
        p.aura <= 3,
    ) ??
    catalog.players.find(
      (p) => p.id !== chargeTpl.id && p.id !== provokeTpl.id && p.aura <= 2,
    ) ??
    chargeTpl;

  const openingIds = [chargeTpl.id, provokeTpl.id, bonusTpl.id];

  // Enough Aura on Turn 1 to summon Carga + use 1 DT order + summon E1 Muro
  const startingAura = Math.min(
    10,
    Math.max(5, chargeTpl.aura + 1 + provokeTpl.aura),
  );

  // Pre-place 1 friendly training defender (1 ATQ / 1 DEF, no Provocar) on rival pitch
  // so Turn 1 explicitly teaches mutual card-vs-card damage and survival injury!
  const rivalTrainingTpl =
    catalog.players.find(
      (p) => p.clubId === rivalSeason.clubId && p.effect === 'E0' && p.aura <= 3,
    ) ??
    catalog.players.find((p) => p.clubId === rivalSeason.clubId) ??
    catalog.players[0];

  // Ensure rival hand[0] is a cheap E1 Provocar card so AI plays a Muro on Turn 1 response
  const aiWallTpl = pickTutorialAiWallCard(catalog, rivalSeason.clubId);
  const aiRemainingHand = base.ai.hand.slice(0, 2);

  const tutorialMatch: MatchState = {
    ...base,
    isTutorial: true,
    player: {
      ...base.player,
      golPoints: 20,
      maxGolPoints: 20,
      aura: startingAura,
      maxAura: startingAura,
      hand: openingIds.map((templateId, idx) => ({
        handCardId: `tut-hand-${idx}-${templateId}`,
        templateId,
      })),
    },
    ai: {
      ...base.ai,
      golPoints: 10,
      maxGolPoints: 10,
      aura: Math.max(2, aiWallTpl.aura + 1),
      maxAura: Math.max(2, aiWallTpl.aura + 1),
      hand: [
        { handCardId: `tut-ai-wall-${aiWallTpl.id}`, templateId: aiWallTpl.id },
        ...aiRemainingHand,
      ],
      pitch: [
        {
          instanceId: 'tut-rival-sparring-1',
          templateId: rivalTrainingTpl.id,
          clubId: rivalSeason.clubId,
          name: rivalTrainingTpl.name,
          position: rivalTrainingTpl.position,
          baseAura: 1,
          baseAttack: 1,
          baseDefense: 1,
          tempAttackMod: 0,
          tempDefenseMod: 0,
          persistentDefenseBuff: 0,
          damageTaken: 0,
          effect: 'E0',
          effectDescription: 'Jugador de práctica para aprender el daño ida y vuelta.',
          rarity: rivalTrainingTpl.rarity,
          photoId: rivalTrainingTpl.photoId,
          summonedTurn: 0,
          hasAttackedThisTurn: false,
        },
      ],
    },
    combatLog: [
      {
        id: 'log-tutorial-start',
        turn: 1,
        side: 'system',
        message:
          'Debut Guiado junto al Abuelo Horacio (10 Gol): aprendé qué hace cada carta, el daño ida y vuelta, Muro, Carga y DT.',
      },
    ],
  };

  return {
    match: tutorialMatch,
    recommendedChargeTemplateId: chargeTpl.id,
    recommendedProvokeTemplateId: provokeTpl.id,
  };
}

export function resolveNextTutorialStep(
  current: GuidedTutorialStep,
  action: 'start_pitch' | 'summon' | 'coach' | 'attack' | 'turn_started',
  matchState?: MatchState,
  attackTargetId?: string,
): GuidedTutorialStep {
  if (current === 'completed') return 'completed';

  if (current === 'anatomy' && action === 'start_pitch') {
    return 'summon_charge';
  }

  if (current === 'summon_charge' && action === 'summon') {
    const hasReadyUnit = matchState
      ? matchState.player.pitch.some((u) => canUnitAttack(u, matchState.turnNumber))
      : true;
    if (!hasReadyUnit) return current;
    if (matchState && matchState.ai.pitch.length === 0) {
      return 'coach_order';
    }
    return 'duel_damage';
  }

  if (current === 'duel_damage' && action === 'attack') {
    return 'coach_order';
  }

  if (current === 'coach_order' && action === 'coach') {
    return 'summon_wall_end';
  }

  if (current === 'summon_wall_end' && action === 'turn_started') {
    if (matchState && matchState.ai.pitch.some((u) => u.effect === 'E1')) {
      return 'break_wall';
    }
    return 'score_gol';
  }

  if (current === 'break_wall' && action === 'attack') {
    const rivalStillHasWall = matchState
      ? matchState.ai.pitch.some((u) => u.effect === 'E1')
      : false;
    return rivalStillHasWall ? 'break_wall' : 'score_gol';
  }

  if (current === 'score_gol' && action === 'attack') {
    if (!attackTargetId || attackTargetId === 'rival_dt') {
      return 'completed';
    }
    return current;
  }

  return current;
}

export function advanceTutorialStep(
  current: GuidedTutorialStep,
  action: 'start_pitch' | 'summon' | 'coach' | 'attack' | 'turn_started',
  matchState?: MatchState,
  attackTargetId?: string,
): GuidedTutorialStep {
  return resolveNextTutorialStep(current, action, matchState, attackTargetId);
}
