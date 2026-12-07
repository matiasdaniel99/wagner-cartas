export interface LiveAbueloCommentParams {
  kind: 'player_big_goal' | 'ai_big_goal';
  damage: number;
  attackerName: string;
  rivalClubName: string;
  decade?: number;
}

const PLAYER_BIG_HIT_LINES = [
  '¡Anotalo en la libreta, pibe! ¡Bombazo de {attacker} (-{dmg} Gol) directo al ángulo como en las mejores tardes del fútbol nuestro!',
  '¡Pará la rotativa, Mateo! ¡Qué zapatazo de {attacker} para meter {dmg} goles de golpe! ¡Eso no lo saca ni Fillol en un día inspirado!',
  '¡Golazo con olor a potrero! Cuando {attacker} encara así (-{dmg} Gol), los defensores de {club} quedan mirando el número de la camiseta.',
  '¡Te digo como viejo cronista de la Selección: esa pegada de {attacker} (-{dmg} Gol) merece tapa entera de El Gráfico el martes!',
  '¡Qué picardía bárbara! Metiste {dmg} de una sola estocada con {attacker}. ¡Así se ganan los partidos bravos de visitante!',
];

const AI_BIG_HIT_LINES = [
  '¡Guardia arriba, Mateo! {attacker} te clavó -{dmg} de Gol en un suspiro... ¡Acomodá la defensa antes de que te madruguen otra vez!',
  '¡Uy, qué dormida en la marca! Con ese golpe de {attacker} (-{dmg} Gol), el técnico de {club} ya está festejando en el banco.',
  '¡Tranquilo, pibe, que esto recién empieza! Te entraron {dmg} de golpe con {attacker}; respirá hondo y buscá un Provocar para frenar la sangría.',
  '¡Mamita querida, cómo pegó {attacker}! (-{dmg} Gol). En mis crónicas de los {decade}s vi remontadas peores: ¡sacá el orgullo argentino!',
  '¡Te agarraron de contragolpe! Ese -{dmg} Gol de {attacker} dolió, pero un buen DT ajusta las marcas y responde en el próximo turno.',
];

export function pickLiveAbueloComment(params: LiveAbueloCommentParams): string {
  const pool =
    params.kind === 'player_big_goal' ? PLAYER_BIG_HIT_LINES : AI_BIG_HIT_LINES;
  const seed =
    params.damage +
    params.attackerName.length +
    params.rivalClubName.length +
    Math.floor(Date.now() / 1000);
  const template = pool[Math.abs(seed) % pool.length];
  const decadeText = params.decade ? String(params.decade) : '70';

  return template
    .replace(/\{attacker\}/g, params.attackerName)
    .replace(/\{dmg\}/g, String(params.damage))
    .replace(/\{club\}/g, params.rivalClubName)
    .replace(/\{decade\}/g, decadeText);
}
