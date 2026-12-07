import { CatalogData } from '../types/game';

export type StoryBackdropKey = 'duo_intro' | 'duo_emocion' | 'stadium_sepia';

export type StorySpeaker = 'abuelo' | 'nieto' | 'relator';

export type StoryExpressionKey =
  | 'abuelo_calido'
  | 'abuelo_apasionado'
  | 'nieto_curioso'
  | 'nieto_asombrado';

export interface StoryNewspaperTab {
  id: string;
  tabLabel: string;
  clubTag: string;
  headline: string;
  subheadline: string;
  dateLine: string;
  body: string;
  keyFigures: string[];
  accentColor: string;
}

export interface StoryFiguritaShowcaseItem {
  id: string;
  playerName: string;
  clubName: string;
  year: string;
  role: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface StoryMatchSetupOption {
  id: string;
  label: string;
  subtitle: string;
  playerSeasonId: string;
  rivalSeasonId: string;
}

export interface StorySceneBeat {
  id: string;
  stepIndex: number;
  sceneTitle: string;
  eraLabel: string;
  backdrop: StoryBackdropKey;
  backdropCaption: string;
  speaker: StorySpeaker;
  speakerName: string;
  speakerRole: string;
  abueloExpression: 'abuelo_calido' | 'abuelo_apasionado';
  nietoExpression: 'nieto_curioso' | 'nieto_asombrado';
  dialogue: string;
  stageProp: 'none' | 'figuritas_fan' | 'newspaper_clipping' | 'match_challenge';
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  title: string;
  decadeLabel: string;
  introQuote: string;
  beats: StorySceneBeat[];
  figuritas: StoryFiguritaShowcaseItem[];
  newspaperTabs: StoryNewspaperTab[];
  matchOptions: StoryMatchSetupOption[];
}

export const STORY_CHAPTER_1970: StoryChapter = {
  id: 'cap-1970',
  chapterNumber: 1,
  title: 'La Caja de Figuritas y la Radio a Pilas',
  decadeLabel: 'Capítulo 1 · Los Años 70',
  introQuote: 'Domingo de sobremesa, mate amargo y una caja de zapatos guardada en el placard.',
  beats: [
    {
      id: 'beat-1',
      stepIndex: 1,
      sceneTitle: 'Domingo de sobremesa',
      eraLabel: 'El Presente · Casa del Abuelo',
      backdrop: 'duo_intro',
      backdropCaption: 'Mesa de roble, mate recién cebado y una caja llena de historia.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Socio vitalicio',
      abueloExpression: 'abuelo_calido',
      nietoExpression: 'nieto_curioso',
      dialogue:
        'Pibe, dejá un segundo el teléfono y acercate al mate. Mirá lo que encontré en el altillo mientras ordenaba: mi caja de figuritas de los años setenta. ¡Acá adentro está el fútbol argentino de verdad!',
      stageProp: 'none',
    },
    {
      id: 'beat-2',
      stepIndex: 2,
      sceneTitle: 'La Caja de Figuritas',
      eraLabel: '1970–1979 · Metropolitano y Nacional',
      backdrop: 'duo_intro',
      backdropCaption: 'Figuritas con bordes gastados, cromos de cartón y olor a kiosco de barrio.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      abueloExpression: 'abuelo_calido',
      nietoExpression: 'nieto_curioso',
      dialogue:
        '¿De qué año son estas, abu? Tienen el escudo distinto... ¡Mirá los bigotes y las medias bajas! ¿Cómo era ver un campeonato entero sin tele ni internet?',
      stageProp: 'figuritas_fan',
    },
    {
      id: 'beat-3',
      stepIndex: 3,
      sceneTitle: 'El País Pegado a la Radio',
      eraLabel: '1970–1979 · Dos Torneos por Año',
      backdrop: 'duo_emocion',
      backdropCaption: 'En los 70 convivían el Torneo Metropolitano y el Torneo Nacional.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Testigo de tablón',
      abueloExpression: 'abuelo_apasionado',
      nietoExpression: 'nieto_asombrado',
      dialogue:
        '¡Era una locura hermosa! Había dos torneos al año: el Metropolitano, bien bravo, y el Nacional, que traía monstruos de Rosario, Santa Fe y todo el interior. Nos juntábamos con la radio Spika a pilas escuchando los goles bajo una lluvia de papelitos.',
      stageProp: 'figuritas_fan',
    },
    {
      id: 'beat-4',
      stepIndex: 4,
      sceneTitle: 'La Hemeroteca del Domingo',
      eraLabel: 'Archivo 1971–1978 · Canchas Llenas',
      backdrop: 'stadium_sepia',
      backdropCaption: 'Escena de archivo · Tablones de cemento, papelitos y pelota de cuero cocida.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Archivo de diarios',
      abueloExpression: 'abuelo_apasionado',
      nietoExpression: 'nieto_asombrado',
      dialogue:
        'Guardé recortes de los equipazos de esa década: el Central de Griguol y Poy, la Lepra campeona del 74 en Arroyito, el Huracán de Menotti, Independiente Rey de Copas y el Boca del Toto Lorenzo. Tocá cada pestaña del diario para leer cómo jugaban.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: 'beat-5',
      stepIndex: 5,
      sceneTitle: 'Los Mejores Equipos de los 70',
      eraLabel: 'Archivo 1971–1978 · La Época Dorada',
      backdrop: 'stadium_sepia',
      backdropCaption: 'Rosario en vilo, Avellaneda copera y La Quema de fiesta.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      abueloExpression: 'abuelo_calido',
      nietoExpression: 'nieto_asombrado',
      dialogue:
        '¡No lo puedo creer, abu! Salían campeones equipos de todos lados, desde Huracán hasta los dos de Rosario y el semillero de Argentinos donde debutó el Diego. ¿Cuál de todos te hacía parar de la silla?',
      stageProp: 'newspaper_clipping',
    },
    {
      id: 'beat-6',
      stepIndex: 6,
      sceneTitle: 'Las Cartas Sobre el Mantel',
      eraLabel: 'Desafío de Capítulo · Clásico de los 70',
      backdrop: 'duo_emocion',
      backdropCaption: 'El abuelo separa dos mazos completos de los años 70 sobre la mesa.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'DT rival en la mesa',
      abueloExpression: 'abuelo_apasionado',
      nietoExpression: 'nieto_asombrado',
      dialogue:
        'Eso no se discute hablando, pibe: ¡se demuestra en la cancha! Te presto uno de mis planteles del 70 de la caja. Elegí si dirigís a la Lepra de Montes del 74 o al Central de Timoteo Griguol, y jugamos acá mismo.',
      stageProp: 'match_challenge',
    },
  ],
  figuritas: [
    {
      id: 'fig-kempes',
      playerName: 'Mario Kempes',
      clubName: 'Rosario Central',
      year: '1974–76',
      role: 'Goleador implacable',
      primaryColor: '#1d4ed8',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig-zanabria',
      playerName: 'Mario Zanabria',
      clubName: "Newell's Old Boys",
      year: '1974',
      role: 'Autor del gol eterno',
      primaryColor: '#b91c1c',
      secondaryColor: '#09090b',
    },
    {
      id: 'fig-houseman',
      playerName: 'René Houseman',
      clubName: 'Huracán',
      year: '1973',
      role: 'Gambeta pura de La Quema',
      primaryColor: '#dc2626',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig-bochini',
      playerName: 'Ricardo Bochini',
      clubName: 'Independiente',
      year: '1973–78',
      role: 'Cerebro Rey de Copas',
      primaryColor: '#b91c1c',
      secondaryColor: '#e5e7eb',
    },
  ],
  newspaperTabs: [
    {
      id: 'tab-central',
      tabLabel: 'Central · 1971 & 1973',
      clubTag: 'ROSARIO CENTRAL',
      headline: 'LA PALOMITA DE POY Y LA ORQUESTA DE GRIGUOL',
      subheadline: 'De la semifinal inmortal al grito campeón en el Monumental',
      dateLine: 'Buenos Aires / Rosario · Diciembre 1971 – 1973',
      body: 'Con Carlos Timoteo Griguol marcando una escuela de orden y entrega, Central conquistó sus primeros títulos nacionales en 1971 y 1973. Primero fue la palomita de Aldo Pedro Poy bajo la lluvia de Buenos Aires y luego un equipo sólido con Carlos Aimar, Killer y la explosión goleadora de Mario Kempes.',
      keyFigures: ['DT Carlos Timoteo Griguol', 'Aldo Pedro Poy', 'Mario Alberto Kempes'],
      accentColor: '#facc15',
    },
    {
      id: 'tab-newells',
      tabLabel: "Newell's · Metro 1974",
      clubTag: "NEWELL'S OLD BOYS",
      headline: 'EL ZURDAZO DE ZANABRIA DESATÓ EL CARNAVAL ROJINEGRO',
      subheadline: 'Juan Carlos Montes condujo a La Lepra al primer título de AFA',
      dateLine: 'Rosario · 2 de junio de 1974',
      body: 'En un cuadrangular final inolvidable y nada menos que en Arroyito, Newell’s remontó un partido imposible. Mario Zanabria clavó un zurdazo al ángulo que todavía retumba en el Parque Independencia. Fútbol atrevido, toque corto y mística joven con Santamaría, Gallego y Obberti.',
      keyFigures: ['DT Juan Carlos Montes', 'Mario Zanabria', 'Santiago Santamaría'],
      accentColor: '#ef4444',
    },
    {
      id: 'tab-gigantes',
      tabLabel: 'Huracán, Rojo y Boca',
      clubTag: 'PANORAMA NACIONAL 70s',
      headline: 'FÚTBOL CHAMPAGNE, MÍSTICA COPERA Y EL DEBUT DEL 10',
      subheadline: 'La década que cambió la historia táctica del fútbol argentino',
      dateLine: 'Parque Patricios, Avellaneda y La Boca · 1973–1978',
      body: 'Mientras el Huracán de César Luis Menotti enamoraba al país en 1973 con Brindisi, Babington y Houseman, Independiente levantaba cuatro Libertadores seguidas con Bochini y Bertoni, Boca conquistaba América y el mundo con el Toto Lorenzo, y en La Paternal asomaba un tal Maradona con 15 años.',
      keyFigures: ['Huracán 1973 (Menotti)', 'Independiente (Bochini)', 'Boca (Toto Lorenzo)'],
      accentColor: '#f59e0b',
    },
  ],
  matchOptions: [
    {
      id: 'demo-nob-vs-carc',
      label: "Dirigir a Newell's 1974",
      subtitle: 'Visitás Arroyito frente al Central de Timoteo Griguol (mazo completo de época)',
      playerSeasonId: 'nob-1970',
      rivalSeasonId: 'carc-1970',
    },
    {
      id: 'demo-carc-vs-nob',
      label: 'Dirigir a Rosario Central 70s',
      subtitle: 'Visitás El Coloso frente al Newell’s campeón de Montes (mazo completo de época)',
      playerSeasonId: 'carc-1970',
      rivalSeasonId: 'nob-1970',
    },
  ],
};

export function validateStoryChapterAgainstCatalog(
  chapter: StoryChapter,
  catalog: CatalogData,
): { valid: boolean; missingSeasonIds: string[] } {
  const missing: string[] = [];
  for (const option of chapter.matchOptions) {
    if (!catalog.seasons.some((s) => s.id === option.playerSeasonId)) {
      missing.push(option.playerSeasonId);
    }
    if (!catalog.seasons.some((s) => s.id === option.rivalSeasonId)) {
      missing.push(option.rivalSeasonId);
    }
  }
  return {
    valid: missing.length === 0,
    missingSeasonIds: Array.from(new Set(missing)),
  };
}
