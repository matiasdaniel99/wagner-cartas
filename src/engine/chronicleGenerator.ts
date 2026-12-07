import { CatalogData, MatchChronicle, MatchState } from '../types/game';

function hashPick(seed: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

export function buildMatchChronicle(params: {
  match: MatchState;
  catalog: CatalogData;
  editionNumber: number;
  dateIso?: string;
}): MatchChronicle {
  const { match, catalog, editionNumber, dateIso = new Date().toISOString() } = params;

  const playerClub =
    catalog.clubs.find((c) => c.id === match.player.clubId) ?? catalog.clubs[0];
  const rivalClub =
    catalog.clubs.find((c) => c.id === match.ai.clubId) ?? catalog.clubs[0];

  const playerSeason = catalog.seasons.find((s) => s.id === match.player.seasonId);
  const rivalSeason = catalog.seasons.find((s) => s.id === match.ai.seasonId);

  const winnerSide = match.winner ?? 'draw';
  const winnerParticipant =
    winnerSide === 'player' ? match.player : winnerSide === 'ai' ? match.ai : match.player;
  const winnerClub =
    winnerSide === 'ai' ? rivalClub : playerClub;

  const winnerGolLeft = winnerParticipant.golPoints;
  const isBlowout = winnerSide !== 'draw' && winnerGolLeft >= 20;
  const isNailBiter = winnerSide !== 'draw' && winnerGolLeft <= 5;
  const isLongBattle = match.turnNumber >= 16;

  const seed = `${match.id}-${match.turnNumber}-${winnerGolLeft}`;

  let headlines: string[];
  let subheadlines: string[];
  let quotes: string[];

  if (winnerSide === 'draw') {
    headlines = [
      'EMPATE DE HIERRO',
      'TABLAS CON DIENTES APRETADOS',
      'NO SE SACARON VENTAJAS',
    ];
    subheadlines = [
      `${match.player.name} y ${match.ai.name} dejaron todo en ${match.turnNumber} turnos y repartieron honores.`,
      `Duelo parejo de principio a fin entre ${playerClub.name} y ${rivalClub.name}.`,
    ];
    quotes = [
      '"Fue un partido de ajedrez con pierna fuerte; ninguno regaló medio metro."',
      '"Faltó la última estocada, pero la tribuna se fue con la garganta rota."',
    ];
  } else if (isBlowout) {
    const label = match.isLocalPvp ? winnerParticipant.name.toUpperCase() : winnerClub.shortName;
    headlines = [
      `¡BAILE HISTÓRICO DE ${label}!`,
      `PALIZA MEMORABLE: ${label} ARRASA`,
      `CONCERT DE FÚTBOL DE ${label}`,
    ];
    subheadlines = [
      `${winnerParticipant.name} liquidó el pleito con ${winnerGolLeft} puntos de Gol todavía intactos.`,
      `Superioridad aplastante de la pizarra de ${winnerParticipant.coach.name} en apenas ${match.turnNumber} turnos.`,
    ];
    quotes = [
      '"Cuando el equipo agarra este ritmo, no hay defensor que alcance para frenarlo."',
      '"Hoy se jugó con smoking en el barro: efectividad letal y tribuna delirando."',
      '"La charla técnica salió calcada; el rival nunca encontró la pelota."',
    ];
  } else if (isNailBiter) {
    headlines = [
      '¡AGONÍA Y GLORIA EN EL FINAL!',
      'CON EL CORAZÓN EN LA BOCA',
      'TRIUNFO PARA EL INFARTO',
    ];
    subheadlines = [
      `${winnerParticipant.name} resistió al borde del abismo (${winnerGolLeft} Gol restante) y lo definió sobre la hora.`,
      `Partidazo dramático de ${match.turnNumber} turnos donde cada carta valió oro.`,
    ];
    quotes = [
      '"Se ganó con los dientes apretados, mirando el reloj y empujando desde la popular."',
      '"Al filo del nocaut apareció la mística del vestuario para dar vuelta la historia."',
      '"Un gol más del rival y cambiaba todo; hoy la suerte estuvo del lado valiente."',
    ];
  } else if (isLongBattle) {
    headlines = [
      'BATALLA TÁCTICA Y FESTEJO',
      'LO GANÓ A PURO CORAJE',
      'FINAL DE PURO TEMPERAMENTO',
    ];
    subheadlines = [
      `${winnerParticipant.name} impuso su ley tras ${match.turnNumber} turnos de desgaste total.`,
      `La estrategia de ${winnerParticipant.coach.name} terminó inclinando la balanza.`,
    ];
    quotes = [
      '"Partidos así se ganan desde el banco y sosteniendo el orden hasta el final."',
      '"Nadie se guardó nada; cada choque en mitad de cancha sacó chispas."',
    ];
  } else {
    headlines = [
      `FIESTA DE ${winnerClub.shortName} EN LA CANCHA`,
      'GOLPE DE AUTORIDAD Y TRIUNFO',
      'TRIUNFO CON SELLO PROPIO',
    ];
    subheadlines = [
      `${winnerParticipant.name} (${winnerParticipant.coach.name}) se quedó con un duelo vibrante en ${match.turnNumber} turnos.`,
      `Buen funcionamiento colectivo y contundencia en los momentos clave.`,
    ];
    quotes = [
      '"El equipo entendió cuándo esperar y cuándo lastimar directo al arco."',
      '"Contundencia arriba y personalidad atrás: receta clásica de campeón."',
    ];
  }

  const headline = headlines[hashPick(seed + 'h', headlines.length)];
  const subheadline = subheadlines[hashPick(seed + 's', subheadlines.length)];
  const piquantQuote = quotes[hashPick(seed + 'q', quotes.length)];

  // Top scorer & hero photo resolution
  const scorerEntries = Object.values(match.playerGoalsByTemplate ?? {}).sort(
    (a, b) => b.goals - a.goals,
  );
  const topScorer = scorerEntries[0];
  const lastScorer = match.lastGoalScorer;

  const heroTemplateId =
    lastScorer?.side === winnerSide && lastScorer.templateId
      ? lastScorer.templateId
      : topScorer?.templateId;
  const heroCoachId = winnerParticipant.coach.id;

  const heroTitle =
    lastScorer && lastScorer.side === winnerSide
      ? `${lastScorer.name} (Gol decisivo)`
      : topScorer
        ? `${topScorer.name} (${topScorer.goals} Gol)`
        : `DT ${winnerParticipant.coach.name}`;

  const topScorerSummary =
    scorerEntries.length > 0
      ? scorerEntries
          .slice(0, 3)
          .map((s) => `${s.name} (${s.goals})`)
          .join(' · ')
      : `Dominio táctico de ${winnerParticipant.coach.name}`;

  const playerDmg = match.damageDealtToRival ?? 0;
  const rivalDmg = match.damageDealtToPlayer ?? 0;
  const playerCards = match.cardsPlayedCount ?? 0;
  const rivalCards = match.aiCardsPlayedCount ?? 0;

  const summaryParagraph =
    winnerSide === 'draw'
      ? `Tras ${match.turnNumber} turnos de máxima paridad entre ${match.player.name} (${playerClub.name}) y ${match.ai.name} (${rivalClub.name}), el marcador cerró igualado con ${match.player.golPoints} a ${match.ai.golPoints} puntos de Gol.`
      : `En ${match.turnNumber} turnos intensos, ${winnerParticipant.name} (${winnerClub.name}, DT ${winnerParticipant.coach.name}) se impuso y cerró la jornada con ${winnerGolLeft} puntos de Gol en pie. ${
          topScorer
            ? `El ataque más filoso llevó la firma de ${topScorer.name} con ${topScorer.goals} tantos convertidos directo al arco.`
            : `El planteo desde el banco terminó siendo determinante.`
        }`;

  return {
    id: `chron-${match.id}`,
    dateIso,
    editionNumber,
    mode: match.mode,
    isLocalPvp: Boolean(match.isLocalPvp),
    winnerSide,
    winnerName: winnerSide === 'draw' ? 'Empate' : winnerParticipant.name,
    winnerClubName: winnerSide === 'draw' ? `${playerClub.name} vs ${rivalClub.name}` : winnerClub.name,
    winnerClubShort: winnerSide === 'draw' ? playerClub.shortName : winnerClub.shortName,
    winnerClubPrimary: winnerClub.primaryColor,
    winnerClubSecondary: winnerClub.secondaryColor,
    playerName: match.player.name,
    playerClubName: playerClub.name,
    playerCoachName: match.player.coach.name,
    playerSeasonLabel:
      match.mode === 'draft' ? 'Plantel Draft' : playerSeason?.label ?? match.player.seasonId,
    playerRemainingGol: match.player.golPoints,
    playerCardsPlayed: playerCards,
    playerDamageDealt: playerDmg,
    rivalName: match.ai.name,
    rivalClubName: rivalClub.name,
    rivalCoachName: match.ai.coach.name,
    rivalSeasonLabel:
      match.mode === 'draft' ? 'Plantel Draft' : rivalSeason?.label ?? match.ai.seasonId,
    rivalRemainingGol: match.ai.golPoints,
    rivalCardsPlayed: rivalCards,
    rivalDamageDealt: rivalDmg,
    turns: match.turnNumber,
    headline,
    subheadline,
    piquantQuote,
    heroTitle,
    heroTemplateId,
    heroCoachId,
    topScorerSummary,
    summaryParagraph,
  };
}
