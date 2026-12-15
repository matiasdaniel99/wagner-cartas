import { CatalogData, Club, Coach, PlayerCardTemplate } from '../types/game';
import { EFFECT_CATALOG, STANDARD_COACH_POWER } from './effectCatalog';
import { KIOSCO_OTROS_PLAYERS } from './kioscoOtrosPlayers';
import { KIOSCO_OTROS_BATCH2_PLAYERS } from './kioscoOtrosBatch2Players';
import { KIOSCO_EXTRA_DTS } from './kioscoDtCards';
import { KIOSCO_EXTRA_SPELLS } from './kioscoExtraSpells';

/**
 * Escudos / categorías visuales especiales del Kiosco del Álbum.
 * No forman parte de `catalog.clubs` (que mantiene los 14 clubes de liga/torre)
 * para no alterar Starter Draft, Modo Historia ni La Torre.
 */
export const KIOSCO_SPECIAL_CLUBS: Club[] = [
  {
    id: 'otros',
    name: 'Otros',
    shortName: 'OTR',
    nickname: 'Leyendas y Otros Clubes',
    stadiumName: 'Leyendas del Fútbol Mundial y Argentino',
    foundedYear: 1893,
    primaryColor: '#0ea5e9',
    secondaryColor: '#0f172a',
    accentColor: '#facc15',
    towerOnly: false,
  },
  {
    id: 'dt',
    name: 'Directores Técnicos',
    shortName: 'DT',
    nickname: 'Pizarrón y Vestuario',
    stadiumName: 'Banco de Suplentes Histórico',
    foundedYear: 1903,
    primaryColor: '#d97706',
    secondaryColor: '#18181b',
    accentColor: '#fde68a',
    towerOnly: false,
  },
  {
    id: 'hechizos',
    name: 'Cartas Hechizo',
    shortName: 'MÍST',
    nickname: 'Mística de Potrero',
    stadiumName: 'Táctica y Mística Futbolera',
    foundedYear: 1900,
    primaryColor: '#7c3aed',
    secondaryColor: '#f59e0b',
    accentColor: '#fde047',
    towerOnly: false,
  },
];

/**
 * Escudos / clubes y selecciones de origen visual para cartas del Kiosco.
 * No se suman al filtro desplegable de clubes del Álbum para evitar equipos con 1 sola carta;
 * en el Álbum siguen agrupadas en "Otros", pero muestran su escudo real y aparecen al buscar por club.
 */
export const KIOSCO_ORIGIN_CLUBS: Club[] = [
  {
    id: 'afa',
    name: 'Selección Argentina (AFA)',
    shortName: 'AFA',
    nickname: 'La Albiceleste · Selección Argentina',
    stadiumName: 'Estadio Monumental · Campeones del Mundo',
    foundedYear: 1893,
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    accentColor: '#facc15',
    towerOnly: false,
  },
  {
    id: 'belgrano',
    name: 'Belgrano',
    shortName: 'CAB',
    nickname: 'El Pirata · Córdoba',
    stadiumName: 'Julio César Villagra (Gigante de Alberdi)',
    foundedYear: 1905,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    accentColor: '#38bdf8',
    towerOnly: false,
  },
  {
    id: 'atletico-tucuman',
    name: 'Atlético Tucumán',
    shortName: 'CAT',
    nickname: 'El Decano · Tucumán',
    stadiumName: 'Monumental José Fierro',
    foundedYear: 1902,
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    accentColor: '#0284c7',
    towerOnly: false,
  },
  {
    id: 'talleres',
    name: 'Talleres',
    shortName: 'TALL',
    nickname: 'La T · El Matador',
    stadiumName: 'La Boutique / Mario Alberto Kempes',
    foundedYear: 1913,
    primaryColor: '#1e3a8a',
    secondaryColor: '#ffffff',
    accentColor: '#93c5fd',
    towerOnly: false,
  },
  {
    id: 'central-cordoba-rosario',
    name: 'Central Córdoba (Rosario)',
    shortName: 'CCR',
    nickname: 'El Charrúa · Tablada',
    stadiumName: 'Gabino Sosa',
    foundedYear: 1906,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    accentColor: '#facc15',
    towerOnly: false,
  },
  {
    id: 'olimpo',
    name: 'Olimpo',
    shortName: 'OLI',
    nickname: 'El Aurinegro · Bahía Blanca',
    stadiumName: 'Roberto Natalio Carminatti',
    foundedYear: 1910,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    accentColor: '#fde047',
    towerOnly: false,
  },
  {
    id: 'all-boys',
    name: 'All Boys',
    shortName: 'ALLB',
    nickname: 'El Albo · Floresta',
    stadiumName: 'Islas Malvinas (Floresta)',
    foundedYear: 1913,
    primaryColor: '#ffffff',
    secondaryColor: '#111827',
    accentColor: '#d4d4d8',
    towerOnly: false,
  },
  {
    id: 'colombia',
    name: 'Selección Colombia',
    shortName: 'COL',
    nickname: 'La Tricolor · Colombia',
    stadiumName: 'Metropolitano Roberto Meléndez',
    foundedYear: 1924,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    accentColor: '#dc2626',
    towerOnly: false,
  },
  {
    id: 'uruguay',
    name: 'Selección Uruguay',
    shortName: 'URU',
    nickname: 'La Celeste · Uruguay',
    stadiumName: 'Estadio Centenario',
    foundedYear: 1900,
    primaryColor: '#38bdf8',
    secondaryColor: '#0f172a',
    accentColor: '#facc15',
    towerOnly: false,
  },
  {
    id: 'chile',
    name: 'Selección Chile',
    shortName: 'CHI',
    nickname: 'La Roja · Chile',
    stadiumName: 'Estadio Nacional',
    foundedYear: 1895,
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    accentColor: '#ffffff',
    towerOnly: false,
  },
  {
    id: 'tigre',
    name: 'Tigre',
    shortName: 'TIG',
    nickname: 'El Matador · Victoria',
    stadiumName: 'José Dellagiovanna',
    foundedYear: 1902,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    accentColor: '#ffffff',
    towerOnly: false,
  },
  {
    id: 'defensa-y-justicia',
    name: 'Defensa y Justicia',
    shortName: 'DYJ',
    nickname: 'El Halcón · Florencio Varela',
    stadiumName: 'Norberto Tomaghello',
    foundedYear: 1935,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    accentColor: '#ffffff',
    towerOnly: false,
  },
  {
    id: 'instituto',
    name: 'Instituto',
    shortName: 'IACC',
    nickname: 'La Gloria · Alta Córdoba',
    stadiumName: 'Monumental Presidente Perón',
    foundedYear: 1918,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    accentColor: '#111827',
    towerOnly: false,
  },
  {
    id: 'riestra',
    name: 'Deportivo Riestra',
    shortName: 'RIES',
    nickname: 'El Malevo · Bajo Flores',
    stadiumName: 'Guillermo Laza',
    foundedYear: 1931,
    primaryColor: '#111827',
    secondaryColor: '#ffffff',
    accentColor: '#d4d4d8',
    towerOnly: false,
  },
  {
    id: 'barracas-central',
    name: 'Barracas Central',
    shortName: 'BARR',
    nickname: 'El Guapo · Barracas',
    stadiumName: 'Claudio Fabián Tapia',
    foundedYear: 1904,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    accentColor: '#facc15',
    towerOnly: false,
  },
  {
    id: 'platense',
    name: 'Platense',
    shortName: 'CAP',
    nickname: 'El Calamar · Vicente López',
    stadiumName: 'Ciudad de Vicente López',
    foundedYear: 1905,
    primaryColor: '#78350f',
    secondaryColor: '#ffffff',
    accentColor: '#fef3c7',
    towerOnly: false,
  },
];

/**
 * Catálogo inicial oficial del Kiosco del Álbum:
 * - 62 Cartas de Jugadores (Otros): Diego Maradona (Mundial '86) + 61 leyendas y figuras
 * - 13 Cartas de DT: Caruso Lombardi + 12 Directores Técnicos
 * - 38 Cartas de Hechizo: 9 clásicos originales + 29 hechizos de streamers, periodistas y memes
 * Todas son compra libre y otorgan 1 copia única por mazo.
 */
export const DEFAULT_KIOSCO_CARDS: PlayerCardTemplate[] = [
  {
    id: 'kiosco-arg-maradona-86',
    clubId: 'otros',
    displayClubId: 'afa',
    seasonId: 'kiosco-otros',
    numberInSeason: 1,
    name: "Diego Maradona (Mundial '86)",
    position: 'Enganche · Selección Argentina',
    aura: 10,
    attack: 6,
    defense: 3,
    effect: 'E2',
    effectDescription: EFFECT_CATALOG.E2.description,
    rarity: 'legendaria',
    historicalNote:
      'México 1986: gambetas imposibles frente a Inglaterra y Bélgica para levantar la Copa del Mundo con la 10 albiceleste.',
    biography: {
      bio: 'La cumbre absoluta de un futbolista en una Copa del Mundo. En México 86 capitaneó a la Selección con 5 goles, 5 asistencias y dos tantos inolvidables en el Azteca.',
      trayectoria: 'Selección Argentina · Argentinos Juniors · Boca · Barcelona · Napoli · Sevilla · Newell’s.',
      palmares: 'Campeón del Mundo México 1986 · Balón de Oro del Mundial 1986.',
      potreroFact: 'Cuando entra a la cancha ya arranca a gambetear: tiene Carga para definir en el mismo turno.',
    },
    cardKind: 'player',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 650,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
  },
  ...KIOSCO_OTROS_PLAYERS,
  ...KIOSCO_OTROS_BATCH2_PLAYERS,
  {
    id: 'kiosco-dt-caruso-lombardi',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 1,
    name: 'Caruso Lombardi',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription:
      'Táctica Clásica (1 Aura): sumá +1 Armadura al DT o infligí 1 daño directo por turno.',
    rarity: 'epica',
    historicalNote:
      'Especialista en levantadas épicas, vestuarios calientes y planteos de emergencia para salvar campañas imposibles.',
    biography: {
      bio: 'Técnico carismático del fútbol argentino, célebre por motivar planteles al límite y cambiar la energía de un equipo en la recta final.',
      trayectoria: 'Director Técnico en Newell’s, Racing, San Lorenzo, Tigre, Argentinos Juniors, Quilmes y Sarmiento.',
      palmares: 'Múltiples permanencias heroicas en Primera División y ascenso con Tigre.',
      potreroFact: 'Con 1 de Aura ordena el equipo desde la raya con la misma Táctica Clásica de los grandes DTs.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 350,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
  },
  ...KIOSCO_EXTRA_DTS,
  {
    id: 'kiosco-hechizo-tanque-silva',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 1,
    name: 'Festejo a lo Tanque Silva',
    position: 'Hechizo Instantáneo',
    aura: 3,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription:
      'Elegí un futbolista propio en cancha para darle +2 ATQ fijo mientras siga en juego.',
    rarity: 'rara',
    historicalNote:
      'Grito desaforado de área y puño apretado que enciende al nueve y potencia su pegada hasta el pitazo final.',
    biography: {
      bio: 'Hechizo instantáneo inspirado en los festejos inolvidables de Santiago "El Tanque" Silva en las áreas argentinas.',
      trayectoria: 'Banfield · Vélez Sarsfield · Boca Juniors · Lanús · Newell’s Old Boys.',
      palmares: 'Goleador del Apertura 2009 con Banfield y del Apertura 2010 con Vélez.',
      potreroFact: 'El +2 de ataque queda fijo en el jugador elegido mientras siga parado en la cancha.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    spellEffect: {
      kind: 'buff_ally',
      value: 2,
      secondaryValue: 0,
      requiresTarget: 'ally',
    },
  },
  {
    id: 'kiosco-hechizo-tatatatan',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 2,
    name: 'Tatatatán',
    position: 'Hechizo Instantáneo',
    aura: 4,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription:
      'Restaurá 4 Goles de tu DT y robá 1 carta extra de tu mazo.',
    rarity: 'epica',
    historicalNote:
      'El grito sagrado de la tribuna y el relator cuando la jugada pide épica: aliento que recupera goles y trae aire fresco desde el banco.',
    biography: {
      bio: 'Hechizo instantáneo de mística futbolera argentina con relato sonoro propio al entrar en acción.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Recupera hasta 4 Goles en momentos límite y acelera el mazo con +1 robo.',
      potreroFact:
        'Al lanzarlo suena su audio exclusivo "Tatatatán", cura 4 Goles (sin superar el máximo) y te da 1 carta extra.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    spellEffect: {
      kind: 'heal_gol',
      value: 4,
      secondaryValue: 1,
      audioPath: '/assets/aistudio/tatatatan_9770af3e.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-cvitanich',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 3,
    name: 'Señora te confunde con Cvitanich',
    position: 'Hechizo Instantáneo',
    aura: 4,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription:
      'Infligí 2 de daño a todos los futbolistas en cancha (propios y del rival).',
    rarity: 'epica',
    historicalNote:
      'Reclamo furioso de tribuna que barre toda la cancha sin distinguir camisetas cuando el partido pide sacudir el tablero.',
    biography: {
      bio: 'Hechizo instantáneo de caos futbolero argentino con audio propio para barrer los planteos de ambos equipos.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Limpia unidades chicas en ambos lados de la cancha con 2 de daño global.',
      potreroFact:
        'Al lanzarlo suena su audio exclusivo y reparte 2 de daño parejo a cada jugador parado en la cancha.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    spellEffect: {
      kind: 'damage_all_units',
      value: 2,
      secondaryValue: 0,
      audioPath: '/assets/aistudio/cvitanich_05bd0f87.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-martiiin',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 4,
    name: 'Martiiin',
    position: 'Hechizo Instantáneo',
    aura: 3,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription:
      'Elegí un futbolista propio en cancha para darle +2 ATQ y +1 DEF fijos mientras siga en juego.',
    rarity: 'rara',
    historicalNote:
      'Grito de gol inolvidable que enciende al delantero elegido con más pegada y aguante hasta el final del partido.',
    biography: {
      bio: 'Hechizo instantáneo del Kiosco del Álbum listo para potenciar a tu figura principal en cancha.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Suma +2 de Ataque y +1 de Defensa fijos mientras el jugador siga en juego.',
      potreroFact:
        'A diferencia de un refuerzo pasajero, la mejora de +2 ATQ y +1 DEF no se borra al terminar el turno.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-martiiin',
    spellEffect: {
      kind: 'buff_ally',
      value: 2,
      secondaryValue: 1,
      requiresTarget: 'ally',
      audioPath: '/assets/spells/kiosco-hechizo-martiiin.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-kiko-zona-sur',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 5,
    name: 'Kiko de zona sur',
    position: 'Hechizo · Jugador en Cancha',
    aura: 4,
    attack: 2,
    defense: 3,
    effect: 'E0',
    effectDescription:
      'Al entrar, otorga +1 ATQ fijo a tus otros jugadores en cancha y queda en juego (2/3).',
    rarity: 'epica',
    historicalNote:
      'Emblema de potrero del conurbano sur que ordena el vestuario al entrar y empuja al ataque a todo el equipo.',
    biography: {
      bio: 'Hechizo con presencia física en cancha: al jugarlo alienta a tus compañeros y se suma a la formación.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Mejora con +1 ATQ fijo a tus demás jugadores en cancha y pelea como carta 2/3.',
      potreroFact:
        'El +1 de Ataque queda fijo para tus otros jugadores en cancha; Kiko entra directamente con 2 ATQ y 3 DEF.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-kiko-zona-sur',
    spellEffect: {
      kind: 'buff_all_allies',
      value: 1,
      secondaryValue: 0,
      summonSelf: true,
      audioPath: '/assets/spells/kiosco-hechizo-kiko-zona-sur.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-cerrar-estadio',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 6,
    name: 'Tenés que cerrar el estadio',
    position: 'Hechizo · Jugador en Cancha',
    aura: 6,
    attack: 5,
    defense: 3,
    effect: 'E0',
    effectDescription:
      'Al entrar, otorga +1 ATQ y +1 DEF fijos a tus otros jugadores en cancha y queda en juego (5/3).',
    rarity: 'legendaria',
    historicalNote:
      'La sentencia definitiva de la tribuna cuando una jugada histórica levanta a todo el plantel y deja a la estrella en cancha.',
    biography: {
      bio: 'Hechizo legendario del Kiosco que combina refuerzo colectivo permanente con una carta ofensiva 5/3 en cancha.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Otorga +1 ATQ / +1 DEF fijos a tus demás jugadores y entra con 5 ATQ / 3 DEF.',
      potreroFact:
        'Los demás compañeros en cancha conservan la mejora fija mientras sigan en juego.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 600,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-cerrar-estadio',
    spellEffect: {
      kind: 'buff_all_allies',
      value: 1,
      secondaryValue: 1,
      summonSelf: true,
      audioPath: '/assets/spells/kiosco-hechizo-cerrar-estadio.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-estamos-en-la-b',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 7,
    name: 'Estamos en la B',
    position: 'Hechizo · Jugador en Cancha',
    aura: 5,
    attack: 3,
    defense: 3,
    effect: 'E0',
    effectDescription:
      'Al entrar, destruye todas las cartas en cancha (propias y rivales) con 4 o más ATQ y queda en juego (3/3).',
    rarity: 'epica',
    historicalNote:
      'Sacudón dramático del tablero que barre a los pesos pesados de ambos equipos cuando la tabla quema.',
    biography: {
      bio: 'Hechizo táctico de limpieza global contra delanteros y figuras de 4 o más de Ataque en ambos lados.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Elimina toda carta con ATQ >= 4 y se planta en cancha con 3 ATQ y 3 DEF.',
      potreroFact:
        'Al tener 3 de Ataque propio, sobrevive a su propia barrida y queda firme en tu formación.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 500,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-estamos-en-la-b',
    spellEffect: {
      kind: 'destroy_high_attack_units',
      value: 4,
      secondaryValue: 0,
      summonSelf: true,
      audioPath: '/assets/spells/kiosco-hechizo-estamos-en-la-b.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-a-la-cancha-bobo',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 8,
    name: 'A la cancha bobo',
    position: 'Hechizo · Jugador en Cancha',
    aura: 4,
    attack: 2,
    defense: 3,
    effect: 'E0',
    effectDescription:
      'Al entrar, inflige 3 de daño directo al rival, restaura 3 Goles propios y queda en juego (2/3).',
    rarity: 'epica',
    historicalNote:
      'Guapeada icónica que da vuelta el ánimo del partido: golpea al DT contrario, recupera aire y entra a pelear.',
    biography: {
      bio: 'Hechizo mixto de ataque y recuperación que golpea al rival, cura tus Goles y queda parado en cancha.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Inflige 3 de daño directo al DT rival (descontando Armadura primero), cura 3 Goles y entra 2/3.',
      potreroFact:
        'Un solo hechizo genera una diferencia de hasta 6 Goles en el marcador y suma cuerpo en cancha.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 500,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-a-la-cancha-bobo',
    spellEffect: {
      kind: 'drain_gol',
      value: 3,
      secondaryValue: 3,
      summonSelf: true,
      audioPath: '/assets/spells/kiosco-hechizo-a-la-cancha-bobo.mp3',
    },
  },
  {
    id: 'kiosco-hechizo-15-pesos-paty',
    clubId: 'hechizos',
    seasonId: 'kiosco-hechizos',
    numberInSeason: 9,
    name: '15 pesos un paty',
    position: 'Hechizo · Jugador en Cancha',
    aura: 3,
    attack: 2,
    defense: 2,
    effect: 'E0',
    effectDescription:
      'Al entrar, te da una Moneda (0 Aura: +1 Aura extra en cualquier turno) en la mano y queda en juego (2/2).',
    rarity: 'epica',
    historicalNote:
      'Clásico de la salida de la cancha que te deja vuelto en el bolsillo para acelerar una jugada clave.',
    biography: {
      bio: 'Hechizo económico del Kiosco que deja una unidad 2/2 en cancha y una moneda de 0 Aura en tu mano.',
      trayectoria: 'Edición Especial del Kiosco del Álbum · Mística de Potrero.',
      palmares: 'Genera una carta Moneda de Paty (0 Aura -> +1 Aura ese turno) y entra con 2/2.',
      potreroFact:
        'Podés guardar la Moneda en tu mano varios turnos y gastarla justo cuando necesités 1 Aura extra.',
    },
    cardKind: 'hechizo',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: {
      type: 'free',
      label: 'Compra libre',
    },
    audioId: 'audio:kiosco-hechizo-15-pesos-paty',
    spellEffect: {
      kind: 'grant_aura_coin',
      value: 1,
      secondaryValue: 0,
      summonSelf: true,
      audioPath: '/assets/spells/kiosco-hechizo-15-pesos-paty.mp3',
    },
  },
  ...KIOSCO_EXTRA_SPELLS,
];

export const KIOSCO_TOKEN_CARDS: PlayerCardTemplate[] = [
  {
    id: 'token-moneda-paty',
    clubId: 'hechizos',
    seasonId: 'kiosco-tokens',
    numberInSeason: 99,
    name: 'Moneda de Paty',
    position: 'Hechizo Instantáneo',
    aura: 0,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: '0 Aura: sumá +1 Aura extra disponible solo durante este turno.',
    rarity: 'comun',
    historicalNote: 'El vuelto justo del paty de cancha para habilitar una jugada más.',
    cardKind: 'hechizo',
    isKioscoCard: false,
    spellEffect: {
      kind: 'gain_temp_aura',
      value: 1,
      secondaryValue: 0,
    },
  },
];

export function isSummoningSpell(card?: Pick<PlayerCardTemplate, 'cardKind' | 'spellEffect' | 'attack' | 'defense'>): boolean {
  if (!card || card.cardKind !== 'hechizo') return false;
  return Boolean(card.spellEffect?.summonSelf || card.attack > 0 || card.defense > 0);
}

export function findSpecialClub(clubId?: string): Club | undefined {
  if (!clubId) return undefined;
  return (
    KIOSCO_ORIGIN_CLUBS.find((c) => c.id === clubId) ??
    KIOSCO_SPECIAL_CLUBS.find((c) => c.id === clubId)
  );
}

export function resolveClubWithSpecial(
  catalog: Pick<CatalogData, 'clubs'>,
  clubId?: string,
): Club | undefined {
  if (!clubId) return undefined;
  return (
    catalog.clubs.find((c) => c.id === clubId) ?? findSpecialClub(clubId)
  );
}

export function resolveCardClub(
  catalog: Pick<CatalogData, 'clubs'>,
  card?: Pick<PlayerCardTemplate, 'clubId' | 'displayClubId'> | null,
): Club | undefined {
  if (!card) return undefined;
  const targetClubId = card.displayClubId || card.clubId;
  return (
    resolveClubWithSpecial(catalog, targetClubId) ??
    resolveClubWithSpecial(catalog, card.clubId)
  );
}

export function getCardOriginSearchText(
  catalog: Pick<CatalogData, 'clubs'> | undefined,
  card: Pick<PlayerCardTemplate, 'clubId' | 'displayClubId'>,
): string {
  const originClub = catalog
    ? resolveCardClub(catalog, card)
    : findSpecialClub(card.displayClubId || card.clubId);
  const parts: string[] = [];
  if (originClub) {
    parts.push(originClub.name, originClub.shortName, originClub.nickname);
  }
  const id = card.displayClubId || card.clubId;
  if (id === 'afa') parts.push('afa seleccion argentina');
  if (id === 'all-boys') parts.push('allboys all boys');
  if (id === 'central-cordoba-rosario') parts.push('central cordoba rosario charrua');
  if (id === 'atletico-tucuman') parts.push('atletico tucuman decano');
  if (id === 'carp') parts.push('river plate millonario');
  if (id === 'cabj') parts.push('boca juniors xeneize');
  if (id === 'casla') parts.push('san lorenzo ciclon boedo');
  if (id === 'tigre') parts.push('tigre matador victoria');
  if (id === 'defensa-y-justicia') parts.push('defensa y justicia halcon varela');
  if (id === 'instituto') parts.push('instituto gloria alta cordoba');
  if (id === 'riestra') parts.push('deportivo riestra malevo bajo flores');
  if (id === 'barracas-central') parts.push('barracas central guapo');
  if (id === 'platense') parts.push('platense calamar vicente lopez');
  return parts.join(' ');
}

export function kioscoCardToCoach(card: PlayerCardTemplate): Coach {
  return {
    id: card.id,
    clubId: card.clubId || 'dt',
    seasonId: card.seasonId || 'kiosco-dt',
    name: card.name,
    nickname: card.position || 'Director Técnico',
    powerName: STANDARD_COACH_POWER.powerName,
    powerCost: STANDARD_COACH_POWER.powerCost,
    powerType: STANDARD_COACH_POWER.powerType,
    powerDescription: STANDARD_COACH_POWER.powerDescription,
    photoId: card.photoId || `player:${card.id}`,
    biography: card.biography,
  };
}

export function getAllPlayableCoaches(
  catalog: Pick<CatalogData, 'coaches' | 'kioscoCards'>,
): Coach[] {
  const kioscoDts = (catalog.kioscoCards ?? [])
    .filter((c) => c.cardKind === 'dt')
    .map(kioscoCardToCoach);
  if (kioscoDts.length === 0) return catalog.coaches;
  return [...catalog.coaches, ...kioscoDts];
}

export function findAnyCoach(
  catalog: Pick<CatalogData, 'coaches' | 'kioscoCards'>,
  coachId?: string,
): Coach | undefined {
  if (!coachId) return undefined;
  const base = catalog.coaches.find((c) => c.id === coachId);
  if (base) return base;
  const kioscoDt = (catalog.kioscoCards ?? []).find(
    (c) => c.id === coachId && c.cardKind === 'dt',
  );
  return kioscoDt ? kioscoCardToCoach(kioscoDt) : undefined;
}

export function getAllPlayableCards(
  catalog: Pick<CatalogData, 'players' | 'kioscoCards'>,
): PlayerCardTemplate[] {
  const extra = (catalog.kioscoCards ?? []).filter((c) => c.cardKind !== 'dt');
  if (extra.length === 0) return catalog.players;
  return [...catalog.players, ...extra];
}

export function findAnyPlayableCard(
  catalog: Pick<CatalogData, 'players' | 'kioscoCards'>,
  templateId: string,
): PlayerCardTemplate | undefined {
  return (
    catalog.players.find((p) => p.id === templateId) ??
    (catalog.kioscoCards ?? []).find(
      (p) => p.id === templateId && p.cardKind !== 'dt',
    ) ??
    KIOSCO_TOKEN_CARDS.find((t) => t.id === templateId)
  );
}
