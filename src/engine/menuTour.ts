import { KIOSCO_REWARDS } from './kioscoEngine';
import { Profile } from '../types/game';

export type MenuTourTargetId =
  | 'welcome'
  | 'torre'
  | 'historia'
  | 'draft'
  | 'kiosco'
  | 'coins'
  | 'album'
  | 'utilities';

export interface MenuTourFact {
  label: string;
  detail: string;
}

export interface MenuTourStep {
  id: MenuTourTargetId;
  stepNumber: number;
  title: string;
  kicker: string;
  abueloSpeech: string;
  simpleSummary: string;
  facts: MenuTourFact[];
  tip?: string;
  /** CSS selectors checked in order; first visible element gets spotlighted */
  targetSelectors: string[];
}

export const MENU_TOUR_STEPS: MenuTourStep[] = [
  {
    id: 'welcome',
    stepNumber: 1,
    title: '¡Bienvenido al Menú Principal!',
    kicker: 'Guía paso a paso · Paso 1 de 8',
    abueloSpeech:
      '¡Sentate tranquilo en la mesa! Desde acá manejás todo tu club: elegís qué torneo jugar, juntás figuritas, ganás Monedas y armás tu equipo titular.',
    simpleSummary:
      'Usá los botones «Siguiente» y «Anterior» para recorrer cada parte de la pantalla sin apuro.',
    facts: [
      {
        label: 'Tu objetivo principal',
        detail:
          'Jugar partidos, destrabar figuritas de los 14 clubes argentinos y armar el plantel más fuerte.',
      },
      {
        label: 'A tu ritmo',
        detail:
          'No hay reloj ni apuro en el menú. Siempre podés volver a ver esta guía tocando «Tutorial» arriba.',
      },
    ],
    targetSelectors: [],
  },
  {
    id: 'torre',
    stepNumber: 2,
    title: 'La Torre Histórica (Desafíos uno por uno)',
    kicker: 'Modo de juego · Paso 2 de 8',
    abueloSpeech:
      'Acá enfrentás a todos los planteles del juego, uno tras otro. Es el mejor lugar para empezar a ganar tus primeras cartas y muchas Monedas.',
    simpleSummary:
      'Cada vez que vencés a un equipo por primera vez, elegís 1 figurita (o DT) de ese rival para tu álbum.',
    facts: [
      {
        label: 'Cómo funciona',
        detail:
          'Elegís un club y una década rival y jugás contra la computadora con tu mazo titular.',
      },
      {
        label: 'Premio al ganar',
        detail: `Elegís 1 de 16 cartas del plantel derrotado + ${KIOSCO_REWARDS.BASE_WIN} Monedas base + ${KIOSCO_REWARDS.FIRST_WIN_TORRE} Monedas extra en tu primera victoria contra ese equipo.`,
      },
    ],
    tip: 'Si un rival te cuesta mucho, jugá otros partidos antes para sumar mejores cartas en tu mazo.',
    targetSelectors: [
      '[data-testid="menu-pillar-torre"]',
      '[data-testid="mobile-pillar-torre"]',
    ],
  },
  {
    id: 'historia',
    stepNumber: 3,
    title: 'Modo Historia: El Álbum por Décadas',
    kicker: 'Modo campaña · Paso 3 de 8',
    abueloSpeech:
      '¿Querés revivir el fútbol década por década? Arrancamos en los años 70 y vamos avanzando hasta los 2010 con charlas, copas y relatos.',
    simpleSummary:
      'Elegís la dificultad (Fácil, Mediano o Difícil) y vas destrabando fechas históricas en orden.',
    facts: [
      {
        label: 'Premios por fecha',
        detail: `Al ganar destrabás 1 carta del rival, sumás ${KIOSCO_REWARDS.BASE_WIN} Monedas base y +${KIOSCO_REWARDS.FIRST_WIN_HISTORIA} Monedas la primera vez que superás esa fecha.`,
      },
      {
        label: 'Copas y bono de club',
        detail: `Si completás las 8 fechas de una década ganás su Copa histórica, y si completás todas las décadas de un club sumás +${KIOSCO_REWARDS.STORY_CLUB_COMPLETE} Monedas extra.`,
      },
    ],
    tip: 'Si sos principiante o jugás con chicos, elegí dificultad «Fácil» para disfrutar la historia tranquilo.',
    targetSelectors: [
      '[data-testid="menu-pillar-historia"]',
      '[data-testid="mobile-pillar-historia"]',
    ],
  },
  {
    id: 'draft',
    stepNumber: 4,
    title: 'Draft 1 vs 1 (Para jugar de a dos)',
    kicker: 'Misma pantalla · Paso 4 de 8',
    abueloSpeech:
      '¿Tenés a un amigo, hijo o nieto al lado? En Draft 1 vs 1 arman dos equipos desde cero en la misma compu o celular y juegan un partido mano a mano.',
    simpleSummary:
      'Tienen TODAS las cartas del álbum disponibles para elegir en 30 rondas rápidas por turnos.',
    facts: [
      {
        label: 'Todo desbloqueado para el duelo',
        detail:
          'No hace falta tener las cartas en tu álbum: acá pueden probar ídolos de cualquier club y década.',
      },
      {
        label: 'Importante (sin premios)',
        detail:
          'Como es un partido amistoso de a dos, no suma Monedas ni destraba cartas permanentes.',
      },
    ],
    targetSelectors: [
      '[data-testid="menu-pillar-draft"]',
      '[data-testid="mobile-pillar-draft"]',
    ],
  },
  {
    id: 'kiosco',
    stepNumber: 5,
    title: 'Kiosco del Álbum: Cartas, DTs y Hechizos',
    kicker: 'Tienda sin azar · Paso 5 de 8',
    abueloSpeech:
      '¡Atención acá! El Kiosco es la tienda del álbum. No hay sobres sorpresa ni azar: ves cada carta, su precio exacto en Monedas y elegís vos cuál canjear.',
    simpleSummary:
      'Adentro tenés 3 categorías distintas para reforzar tu mazo con estrategias nuevas:',
    facts: [
      {
        label: 'Cartas de Jugadores',
        detail:
          'Leyendas y figuras especiales (como Maradona Mundial ’86) con habilidades únicas. Van de a 1 sola copia en el mazo.',
      },
      {
        label: 'Cartas de DT',
        detail:
          'Directores Técnicos especiales (como Caruso Lombardi) para dirigir tu equipo desde el banco.',
      },
      {
        label: 'Cartas de Hechizo',
        detail:
          'Jugadas mágicas instantáneas con efectos distintos —por ejemplo «Festejo a lo Tanque Silva» (+2 de Ataque fijo en cancha) y muchos más que se irán sumando.',
      },
    ],
    tip: 'En cualquier carta del Kiosco podés tocar «Seguir» para ver en el menú cuántas Monedas te faltan.',
    targetSelectors: [
      '[data-testid="menu-pillar-kiosco"]',
      '[data-testid="mobile-pillar-kiosco"]',
    ],
  },
  {
    id: 'coins',
    stepNumber: 6,
    title: '¿Cómo se ganan las Monedas?',
    kicker: 'Economía clara · Paso 6 de 8',
    abueloSpeech:
      'Todos arrancamos con 0 Monedas y cada partido oficial que jugás te acerca a la carta que querés. ¡Nunca te vas con las manos vacías!',
    simpleSummary:
      'Las Monedas se juntan jugando en La Torre Histórica o en el Modo Historia (y cobrando Hitos en el Kiosco):',
    facts: [
      {
        label: 'Cada partido oficial',
        detail: `+${KIOSCO_REWARDS.BASE_WIN} Monedas si ganás, o +${KIOSCO_REWARDS.BASE_DRAW_OR_LOSS} Monedas si empatás o perdés.`,
      },
      {
        label: 'Bono de Primera Victoria',
        detail: `+${KIOSCO_REWARDS.FIRST_WIN_TORRE} Monedas (La Torre) o +${KIOSCO_REWARDS.FIRST_WIN_HISTORIA} Monedas (Historia) la 1ª vez que vencés a un rival.`,
      },
      {
        label: 'Hitos del Álbum',
        detail:
          'Entrá al Kiosco → pestaña «Hitos del Álbum» para cobrar premios grandes por juntar 60 o 150 cartas, ganar partidos o completar clubes.',
      },
      {
        label: '¿Qué modos NO dan Monedas?',
        detail:
          'El Tutorial en cancha y el Draft 1 vs 1 entre dos personas dan 0 Monedas.',
      },
    ],
    targetSelectors: [
      '[data-testid="menu-header-coins"]',
      '[data-testid="menu-pillar-kiosco"]',
      '[data-testid="mobile-pillar-kiosco"]',
    ],
  },
  {
    id: 'album',
    stepNumber: 7,
    title: 'Mi Álbum y Armador de Mazo',
    kicker: 'Tu plantel · Paso 7 de 8',
    abueloSpeech:
      'A medida que ganás cartas y comprás hechizos en el Kiosco, entrá acá para ponerlos en tu equipo titular o armar varios mazos distintos.',
    simpleSummary:
      'Podés mirar tu colección completa por club y editar las 30 cartas de cada mazo cuando quieras.',
    facts: [
      {
        label: 'Regla fácil del mazo',
        detail:
          'Cada mazo lleva exactamente 30 cartas + 1 Director Técnico. Si te faltan o sobran, el Armador te avisa en pantalla.',
      },
      {
        label: 'Copias permitidas',
        detail:
          'Podés poner hasta 2 copias de cada futbolista de club, y 1 copia única de cada carta especial o hechizo del Kiosco.',
      },
      {
        label: 'Atajo rápido',
        detail:
          'El botón «Armador de Mazo» (en madera) te lleva directo a cambiar cartas y DT sin vueltas.',
      },
    ],
    targetSelectors: [
      '[data-testid="menu-open-decks-btn"]',
      '[data-testid="menu-pillar-album"]',
      '[data-testid="mobile-pillar-album"]',
    ],
  },
  {
    id: 'utilities',
    stepNumber: 8,
    title: 'Trofeos, Perfiles y No Perder tu Progreso',
    kicker: 'Último paso · Paso 8 de 8',
    abueloSpeech:
      'Para cerrar: arriba tenés todo lo necesario para cuidar tu álbum, ver tus copas y jugar en familia.',
    simpleSummary:
      'Todo se guarda automáticamente en tu dispositivo, y además podés respaldarlo en la nube o en un archivo:',
    facts: [
      {
        label: 'Tutorial (arriba)',
        detail:
          'Tocando «Tutorial» elegís en cualquier momento si querés practicar un partido en cancha o volver a ver esta guía del menú.',
      },
      {
        label: 'Trofeos',
        detail:
          'Muestra tus estadísticas, las copas ganadas y las tapas del diario El Gráfico de tus mejores partidos.',
      },
      {
        label: 'Hasta 3 perfiles y Google',
        detail:
          'Con «Cambiar» creás hasta 3 perfiles distintos en la misma compu/celular. Y con «Entrar con Google» guardás tu álbum en la nube para abrirlo en otro lado.',
      },
      {
        label: 'Opciones',
        detail:
          'Ajustá el sonido del estadio, descargá copia de respaldo (.json) o la versión para jugar sin internet.',
      },
    ],
    tip: '¡Ya sabés todo! Tocá «¡Listo, a jugar!» y arrancá por La Torre Histórica o el Modo Historia.',
    targetSelectors: [
      '[data-testid="menu-util-tutorial"]',
      '[data-testid="mobile-util-tutorial"]',
      '[data-testid="menu-header-coins"]',
    ],
  },
];

export function getMenuTourStep(index: number): MenuTourStep {
  const clamped = Math.max(0, Math.min(MENU_TOUR_STEPS.length - 1, Math.trunc(index)));
  return MENU_TOUR_STEPS[clamped];
}

export function shouldAutoStartMenuTour(
  profile: Pick<Profile, 'menuTourCompleted'> | null | undefined,
): boolean {
  if (!profile) return false;
  return profile.menuTourCompleted === false;
}
