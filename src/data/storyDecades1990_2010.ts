import {
  StoryClubBriefing,
  StoryDecadeChapter,
} from './storyCampaignTypes';

export const CHAPTER_1990: StoryDecadeChapter = {
  decade: 1990,
  chapterNumber: 3,
  title: 'Cintas VHS, El Café de la Redacción y el Fútbol Total',
  decadeLabel: 'Capítulo 3 · Los Años 90',
  introQuote:
    'Cintas VHS etiquetadas a mano, mesas de bar porteño y el vértigo de una nueva generación.',
  seleccionSpotlight:
    'De la épica de Italia 90 al Bicampeonato de América 91–93 con Batistuta, Caniggia y Redondo, y los pibes de Pekerman brillando en el mundo.',
  closingTitle: '¡Cintas de los 90 Rebobinadas y Ganadas!',
  closingSpeech:
    '¡Qué década frenética cerraste, Mateo! Desde la rebeldía del Mago Capria y el Patón Bauza hasta Bielsa, Ramón, Bianchi y aquel Vélez campeón de América y del mundo. Guardá la Copa Cinta de Oro: ¡se vienen las noches de Copa de los 2000!',
  closingBackdrop: 'cafe_90s_vhs',
  beats: [
    {
      id: '90-1',
      sceneTitle: 'El Café de la Redacción',
      eraLabel: 'Buenos Aires · Años 90',
      backdrop: 'cafe_90s_vhs',
      backdropCaption:
        'Carpetas de historial, cintas VHS rotuladas y un cortado frente al ventanal.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Jefe de sección deportes',
      mood: 'calido',
      dialogue:
        '¡Bienvenidos a los noventa, Mateo! Cambiamos la Olivetti por la videograbadora. Yo tenía pilas de VHS etiquetados a mano con goles del fin de semana, y los lunes nos juntábamos en este bar a discutir hasta que se enfriaba el café.',
      stageProp: 'none',
    },
    {
      id: '90-2',
      sceneTitle: 'Los Domingos de Torneos Cortos',
      eraLabel: '1991–1999 · Apertura y Clausura',
      backdrop: 'duo_intro',
      backdropCaption:
        'Horacio explica los torneos cortos de 19 fechas donde cada clásico valía oro.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'calido',
      dialogue:
        '¡Acá aparecen técnicos que todavía se nombran todos los días, abu! Bielsa, Ramón Díaz, Carlos Bianchi... ¿por qué eran tan frenéticos esos torneos de 19 fechas?',
      stageProp: 'figuritas_fan',
    },
    {
      id: '90-3',
      sceneTitle: 'Chicanas de Conferencia y Potrero',
      eraLabel: '1990–1999 · Picardía de Micrófono',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Horacio imita los gestos de los técnicos noventosos frente a los grabadores.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista pícaro',
      mood: 'picaro',
      dialogue:
        '¡No había descanso! Un traspié en la fecha 5 te dejaba afuera. Y qué picardía tenían: Ramón Díaz se acomodaba el saco y tiraba una frase en conferencia que dejaba temblando al rival, mientras Chilavert pateaba tiros libres y desafiaba a todo el estadio.',
      stageProp: 'figuritas_fan',
    },
    {
      id: '90-4',
      sceneTitle: 'Italia 90: Lágrimas y Milagros',
      eraLabel: 'Selección Argentina · Copa del Mundo 1990',
      backdrop: 'duo_emocion',
      backdropCaption:
        'El Abuelo aprieta el puño recordando los penales de Goycochea.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Fanático de la Selección',
      mood: 'emocion',
      dialogue:
        'Y en Italia 90 se nos paralizó el corazón, pibe. Con el tobillo de Diego hinchado como una naranja, le metió ese pase mágico a Caniggia para tumbar a Brasil, y después Goycochea se puso la capa de héroe atajando penales imposibles. ¡Nos hicieron sufrir y llorar como nunca!',
      stageProp: 'none',
    },
    {
      id: '90-5',
      sceneTitle: 'El Bicampeonato de América (91–93)',
      eraLabel: 'Selección Argentina · La Era Basile',
      backdrop: 'cafe_90s_vhs',
      backdropCaption:
        'Cinta marcada "Copas América 91-93" sobre el escritorio del café.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista de redacción',
      mood: 'calido',
      dialogue:
        'Después el Coco Basile armó una Selección de guitarras y bombos que estuvo 33 partidos invicta: Chile 91 y Ecuador 93 con Batistuta rompiendo arcos, Redondo pisándola con elegancia y Ruggeri ordenando todo.',
      stageProp: 'none',
    },
    {
      id: '90-6',
      sceneTitle: 'La Revolución de Rosario y Liniers',
      eraLabel: 'Bielsa · Bianchi · Bauza',
      backdrop: 'locker_room_tunnel',
      backdropCaption:
        'Vestuarios eléctricos entre charlas tácticas y salidas a cancha llena.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista de campo',
      mood: 'epico',
      dialogue:
        'En clubes fue una explosión: Marcelo Bielsa cambió para siempre la intensidad de Newell’s jugando al ataque en cualquier cancha; Central remontó un 0-4 épico en la Conmebol 95; y en Liniers, Carlos Bianchi llevó a Vélez a tumbar al Milan en Tokio.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '90-7',
      sceneTitle: 'El Tricampeonato y el Virrey Invicto',
      eraLabel: '1996–1999 · River de Ramón y Boca de Bianchi',
      backdrop: 'stadium_2000s_night',
      backdropCaption:
        'Tribunas colmadas bajo reflectores de Copa Libertadores.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista de clásicos',
      mood: 'epico',
      dialogue:
        'Y el cierre de la década fue un choque de trenes: River tricampeón y campeón de América 96 con Francescoli, Ortega y Gallardo; y luego el Boca de Bianchi encadenando 40 fechas invicto con Palermo y Riquelme.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '90-8',
      sceneTitle: 'Diego en el Parque y Pibes de Leyenda',
      eraLabel: '1993–1999 · Historias de Fútbol Codificado',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Figuritas plastificadas, anotadores y recuerdos del potrero noventoso.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'emocion',
      dialogue:
        '¡Y hasta Diego volvió a nuestro fútbol para ponerse la 10 de Newell’s en el 93! Qué locura hermosa tener tantas leyendas en una sola década, abu.',
      stageProp: 'none',
    },
    {
      id: '90-9',
      sceneTitle: 'Camino al Vélez Campeón del Mundo',
      eraLabel: 'Camino Histórico · Capítulo 3',
      backdrop: 'cafe_90s_vhs',
      backdropCaption:
        'Ocho planteles noventosos ordenados hasta la consagración de Liniers.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista mayor',
      mood: 'epico',
      dialogue:
        'Arrancás contra el Racing lírico de Cappa y el Estudiantes del Profe Córdoba, seguís contra el Rojo del Palomo Usuriaga, el Central de la Conmebol, el Newell’s de Bielsa y Maradona, River y Boca... y cerrás los 90 frente al Vélez campeón del mundo de Bianchi. ¡A la mesa!',
      stageProp: 'none',
    },
  ],
  figuritas: [
    {
      id: 'fig90-chilavert',
      playerName: 'José Luis Chilavert',
      clubName: 'Vélez Sarsfield',
      year: '1994',
      role: 'Arquero goleador y caudillo',
      primaryColor: '#1d4ed8',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig90-astrada',
      playerName: 'Leonardo Astrada',
      clubName: 'River Plate',
      year: '1996',
      role: 'El Jefe del tricampeonato',
      primaryColor: '#dc2626',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig90-bermudez',
      playerName: 'Jorge Bermúdez',
      clubName: 'Boca Juniors',
      year: '1998–99',
      role: 'Patrón del invicto histórico',
      primaryColor: '#1e3a8a',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig90-capria',
      playerName: 'Rubén Capria',
      clubName: 'Racing Club',
      year: '1995',
      role: 'Mago de zurda elegante',
      primaryColor: '#0284c7',
      secondaryColor: '#f8fafc',
    },
  ],
  newspaperTabs: [
    {
      id: 'p90-velez',
      tabLabel: 'Vélez 1994',
      clubTag: 'VÉLEZ SARSFIELD',
      headline: 'DE LINIERS A TOKIO: CHILAVERT Y ASAD BAJARON AL MILAN',
      subheadline: 'La obra maestra de Carlos Bianchi en el Morumbí y Japón',
      dateLine: '1994 · América y el Mundo',
      body: 'Con orden de acero, Basualdo, Trotta, Pompei, Turu Flores y la personalidad gigante de Chilavert, Vélez venció al San Pablo por penales y superó 2-0 al poderoso Milan en Tokio.',
      keyFigures: ['Carlos Bianchi', 'José Luis Chilavert', 'Omar Asad'],
      accentColor: '#38bdf8',
    },
    {
      id: 'p90-bielsa',
      tabLabel: 'Newell’s & Central',
      clubTag: 'ROSARIO NOVENTOSO',
      headline: 'BIELSA CAMPEÓN Y LA HAZAÑA CANALLA DEL 95',
      subheadline: 'La Lepra tocó la final de América y Central remontó un 0-4 épico',
      dateLine: 'Rosario · 1990 – 1995',
      body: 'Marcelo Bielsa revolucionó a Newell’s ganando 90/91 en La Bombonera y Clausura 92, y en 1993 Diego jugó en el Parque. En 1995, Central dio vuelta cuatro goles ante Mineiro para ganar la Conmebol.',
      keyFigures: ['Marcelo Bielsa', 'Diego Maradona', 'Edgardo Bauza'],
      accentColor: '#ef4444',
    },
    {
      id: 'p90-clasico',
      tabLabel: 'River 96 & Boca 98',
      clubTag: 'SÚPER POTENCIA',
      headline: 'RAMÓN TRICAMPEÓN Y LOS 40 INVICTOS DE BIANCHI',
      subheadline: 'Dos ciclos arrolladores que marcaron el fin del milenio',
      dateLine: 'Buenos Aires · 1996 – 1999',
      body: 'River brilló con Crespo, Francescoli, Ortega y Salas para ganar la Libertadores 96 y tres torneos locales al hilo. Luego Boca encadenó 40 fechas sin caer con Serna, Bermúdez, Palermo y Riquelme.',
      keyFigures: ['Ramón Díaz', 'Carlos Bianchi', 'Mauricio Serna'],
      accentColor: '#facc15',
    },
    {
      id: 'p90-seleccion',
      tabLabel: 'Selección 90–93',
      clubTag: 'ARGENTINA BICAMPEÓN',
      headline: 'DE GOYCO EN ITALIA A LA COPA AMÉRICA DE BATIGOL',
      subheadline: 'Dos estrellas continentales y el nacimiento de los juveniles',
      dateLine: '1990 – 1995',
      body: 'Tras la heroica final del 90, Alfio Basile construyó una Selección invicta por 33 partidos que conquistó las Copas América 1991 y 1993 con Ruggeri, Redondo, Simeone y Batistuta.',
      keyFigures: ['Sergio Goycochea', 'Gabriel Batistuta', 'Fernando Redondo'],
      accentColor: '#60a5fa',
    },
  ],
};

export const CHAPTER_2000: StoryDecadeChapter = {
  decade: 2000,
  chapterNumber: 4,
  title: 'Noches de Copa, Lluvia de Papelitos y Mística Popular',
  decadeLabel: 'Capítulo 4 · Los Años 2000',
  introQuote:
    'Estadios reventados de noche, bengalas, bombos y vueltas olímpicas que esperaron décadas.',
  seleccionSpotlight:
    'Oro Olímpico en Atenas 2004 y Pekín 2008 · Bielsa, Tevez, Mascherano, Riquelme y la aparición de una generación irrepetible con la 10.',
  closingTitle: '¡Las Noches de Copa Ya Son Tuyas!',
  closingSpeech:
    '¡Qué década intensa vivimos, pibe! Viste a Racing gritar tras 35 años, al Rojo campeón con el Kun asomando, al Vélez de Gareca, al Pincha de Sabella en Brasil y al Boca copero de Riquelme. Te llevás la Copa Noche de Libertadores: ¡vamos al último capítulo!',
  closingBackdrop: 'stadium_2000s_night',
  beats: [
    {
      id: '00-1',
      sceneTitle: 'Tribuna Iluminada en la Noche',
      eraLabel: 'Cabina de Prensa · Años 2000',
      backdrop: 'stadium_2000s_night',
      backdropCaption:
        'Reflectores encendidos, lluvia de papelitos y el grabador en la cabina.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista nocturno',
      mood: 'calido',
      dialogue:
        '¡Escuchá ese ruido de tribuna bajo las luces, Mateo! Los años 2000 se jugaron de noche, con Libertadores inolvidables, equipos que cortaron sequías que dolían en el alma y pibes que salían del potrero directo a la Selección.',
      stageProp: 'none',
    },
    {
      id: '00-2',
      sceneTitle: 'La Cábala del Paso a Paso',
      eraLabel: '2001 · El Despertar de Avellaneda',
      backdrop: 'duo_intro',
      backdropCaption:
        'Horacio rememora las supersticiones de la década del 2000.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¡A Mostaza Merlo le hicieron una estatua en Racing! ¿Posta no dejaba que nadie dijera la palabra campeón hasta el último pitazo?',
      stageProp: 'figuritas_fan',
    },
    {
      id: '00-3',
      sceneTitle: 'Sequías Rotas en Todo el País',
      eraLabel: '2001–2004 · Racing, Rojo y Newell’s',
      backdrop: 'duo_emocion',
      backdropCaption:
        'Horacio recuerda la emoción popular de las grandes caravanas del 2001 al 2004.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Testigo de caravanas',
      mood: 'emocion',
      dialogue:
        '¡Hacía cuernitos si alguien la mencionaba! Racing rompió 35 años de lágrimas llenando dos estadios el mismo día. En 2002 el Independiente del Tolo Gallego bailó a todos, y en 2004 el mismo Tolo llevó 40 mil hinchas de Newell’s a Avellaneda. ¡Cómo lloraban los abuelos en la popular!',
      stageProp: 'figuritas_fan',
    },
    {
      id: '00-4',
      sceneTitle: 'Oro Olímpico y Joyas de Exportación',
      eraLabel: 'Selección Argentina · Atenas 2004 & Pekín 2008',
      backdrop: 'archive_2010s_present',
      backdropCaption:
        'Camisetas celestes y blancas colgadas junto a los trofeos del periodista.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Fanático de la Selección',
      mood: 'emocion',
      dialogue:
        'Y en los Juegos Olímpicos tocamos el oro dos veces seguidas: en Atenas 2004 con el equipo invicto de Bielsa y Tevez, y en Pekín 2008 con Riquelme, Di María picándola en la final y un chico rosarino llamado Lionel Messi empezando a cambiar la historia.',
      stageProp: 'none',
    },
    {
      id: '00-5',
      sceneTitle: 'Belo Horizonte, Liniers y Núñez',
      eraLabel: '2003–2009 · Sabella, Gareca y Pellegrini',
      backdrop: 'stadium_2000s_night',
      backdropCaption:
        'Hemeroteca nocturna de partidos épicos bajo las luces del continente.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista continental',
      mood: 'epico',
      dialogue:
        '¡Y mirá qué técnicos! Pellegrini hizo volar a Mascherano y Lucho González en River; Gareca armó en Vélez aquella final inolvidable bajo la lluvia en el 2009; y Don Alejandro Sabella llevó a Estudiantes a conquistar el Mineirão.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '00-6',
      sceneTitle: 'El Enganche que Paraba el Reloj',
      eraLabel: '2000–2007 · La Magia de Román',
      backdrop: 'locker_room_tunnel',
      backdropCaption:
        'El túnel antes de una noche de Copa Libertadores.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¡Y el Boca copero de Riquelme, Palermo, Tevez y Palacio! Contame la verdad, abu: ¿cómo hacían para marcar a Román cuando pisaba la pelota de espaldas?',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '00-7',
      sceneTitle: 'Picardía Nocturna de Copa',
      eraLabel: '2000–2009 · Noches de Bombonera',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Horacio sonríe recordando la pausa infinita del 10 en las noches coperas.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista pícaro',
      mood: 'picaro',
      dialogue:
        '¡No podían! Iban dos a morderlo y Román escondía la pelota con la suela mientras miraba para otro lado; los dos defensores terminaban chocando entre ellos y él metía un pase filtrado de cuarenta metros. Puro arte de vereda.',
      stageProp: 'none',
    },
    {
      id: '00-8',
      sceneTitle: 'A Jugar los 8 Capítulos de los 2000',
      eraLabel: 'Camino Histórico · Capítulo 4',
      backdrop: 'stadium_2000s_night',
      backdropCaption:
        'Horacio prepara las fichas del 2000 al 2009 sobre el escritorio de prensa.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista mayor',
      mood: 'epico',
      dialogue:
        'Arrancás en Arroyito con el Central de Russo y un pibe Ángel Di María, seguís con Newell’s 2004, Racing 2001, Rojo 2002, Vélez de Gareca, River de Pellegrini y el Pincha de Sabella... ¡hasta la final brava frente al Boca de Riquelme! ¡Que empiece la noche de Copa!',
      stageProp: 'none',
    },
  ],
  figuritas: [
    {
      id: 'fig00-riquelme',
      playerName: 'Juan Román Riquelme',
      clubName: 'Boca Juniors',
      year: '2007',
      role: 'Pausa, caño y Copa Libertadores',
      primaryColor: '#1e3a8a',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig00-milito',
      playerName: 'Diego Milito',
      clubName: 'Racing Club',
      year: '2001',
      role: 'Príncipe del paso a paso',
      primaryColor: '#0284c7',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig00-veron',
      playerName: 'Juan Sebastián Verón',
      clubName: 'Estudiantes LP',
      year: '2009',
      role: 'Brujita campeona de América',
      primaryColor: '#dc2626',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig00-dimaria',
      playerName: 'Ángel Di María',
      clubName: 'Rosario Central',
      year: '2005–07',
      role: 'Zurda eléctrica de Arroyito',
      primaryColor: '#1d4ed8',
      secondaryColor: '#facc15',
    },
  ],
  newspaperTabs: [
    {
      id: 'p00-racing-rojo',
      tabLabel: 'Avellaneda 01–02',
      clubTag: 'RACING 2001 & ROJO 2002',
      headline: 'PASO A PASO Y LA MÁQUINA DEL TOLO EN DOS AÑOS',
      subheadline: 'La ciudad entera celebró títulos que quedaron en el alma',
      dateLine: 'Avellaneda · Diciembre 2001 – Diciembre 2002',
      body: 'Con Mostaza Merlo y la dupla Estévez–Milito, Racing quebró 35 años de espera en cancha de Vélez. Doce meses después, el Independiente del Tolo Gallego arrolló al torneo con Insúa, Montenegro, Pusineri y Silvera.',
      keyFigures: ['Mostaza Merlo', 'Diego Milito', 'Federico Insúa'],
      accentColor: '#38bdf8',
    },
    {
      id: 'p00-pincha-velez',
      tabLabel: 'Estudiantes & Vélez',
      clubTag: '2009 INOLVIDABLE',
      headline: 'GARECA EN LINIERS Y SABELLA EN EL MINEIRÃO',
      subheadline: 'El fútbol argentino tocó dos cumbres en una misma semana de julio',
      dateLine: 'Julio de 2009',
      body: 'Vélez venció 1-0 a Huracán en una definición electrizante con Maxi Moralez y Otamendi. Diez días después, el Estudiantes de Sabella, Verón, Boselli y Enzo Pérez silenció Belo Horizonte para alzar la cuarta Libertadores.',
      keyFigures: ['Alejandro Sabella', 'Ricardo Gareca', 'Maxi Moralez'],
      accentColor: '#ef4444',
    },
    {
      id: 'p00-boca07',
      tabLabel: 'Boca Copero',
      clubTag: 'BOCA JUNIORS 2000–2007',
      headline: 'RIQUELME Y RUSSO CONQUISTAN AMÉRICA CON FÚTBOL TOTAL',
      subheadline: 'La sexta Libertadores coronó una década irrepetible en La Boca',
      dateLine: 'Porto Alegre · Junio de 2007',
      body: 'Tras los títulos de Bianchi (2000, 2001 y 2003), Miguel Ángel Russo potenció a un Juan Román Riquelme en estado de gracia junto a Palermo, Palacio y Banega para barrer 5-0 el global en la final ante Gremio.',
      keyFigures: ['Juan Román Riquelme', 'Martín Palermo', 'Miguel Ángel Russo'],
      accentColor: '#facc15',
    },
    {
      id: 'p00-seleccion',
      tabLabel: 'Oros Olímpicos',
      clubTag: 'SELECCIÓN ARGENTINA',
      headline: 'ATENAS 2004 Y PEKÍN 2008: ARGENTINA BICAMPEÓN OLÍMPICO',
      subheadline: 'Tevez, Mascherano, Riquelme y Di María bañaron en oro la camiseta',
      dateLine: '2004 – 2008',
      body: 'Con la valla invicta en Grecia y con fútbol de altísimo vuelo en China, la Albiceleste confirmó que su cantera seguía siendo la más talentosa del planeta.',
      keyFigures: ['Carlos Tevez', 'Javier Mascherano', 'Ángel Di María'],
      accentColor: '#60a5fa',
    },
  ],
};

export const CHAPTER_2010: StoryDecadeChapter = {
  decade: 2010,
  chapterNumber: 5,
  title: 'El Legado Completo y la Mesa del Periodista',
  decadeLabel: 'Capítulo 5 · Los Años 2010',
  introQuote:
    'Estudios modernos, camisetas enmarcadas y la última gran vuelta por nuestros clubes.',
  seleccionSpotlight:
    'De la epopeya de Sabella en Brasil 2014 hasta la siembra de la generación campeona del mundo que creció en estas mismas canchas.',
  closingTitle: '¡Completaste las 40 Temporadas del Fútbol Argentino!',
  closingSpeech:
    '¡No me alcanza la tinta para agradecerte, Mateo! Recorriste cincuenta años de fútbol argentino, desde la Spika del 70 hasta el Monumental moderno, jugando con tu propio mazo y aprendiendo cada picardía. Recibí la Pluma de Oro del Periodista: ¡este álbum ya es tan tuyo como mío!',
  closingBackdrop: 'archive_2010s_present',
  beats: [
    {
      id: '10-1',
      sceneTitle: 'La Sala de Trofeos y Camisetas',
      eraLabel: 'Estudio Moderno · 2010–Presente',
      backdrop: 'archive_2010s_present',
      backdropCaption:
        'Horacio y un Mateo ya más grande repasan el último tomo frente a las camisetas de la Selección.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Periodista decano',
      mood: 'emocion',
      dialogue:
        'Mirate, Mateo... arrancaste esta historia mirando figuritas en sepia mientras mirabas el teléfono de reojo, y hoy ya dirigís como un técnico de ley. Llegamos a la última década del archivo: del 2010 al 2019.',
      stageProp: 'none',
    },
    {
      id: '10-2',
      sceneTitle: 'Cuando el Papel Se Cruzó con el Celular',
      eraLabel: '2010–2019 · Cambio de Época',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Libretas de cuero, lapicera gastada y recuerdos de medio siglo.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¡Esta década sí la viví despierto, abu! Igual admití que aunque te quejes del fútbol moderno, vos también mirabas los resúmenes en la tablet antes de dormir...',
      stageProp: 'figuritas_fan',
    },
    {
      id: '10-3',
      sceneTitle: 'La Esencia Que Nunca Cambió',
      eraLabel: '2010–2019 · Potrero en Alta Definición',
      backdrop: 'cafe_90s_vhs',
      backdropCaption:
        'Horacio compara las notas tácticas actuales con las viejas libretas de cuero.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'El Abuelo',
      mood: 'calido',
      dialogue:
        '¡No me mandes al frente, sinvergüenza! Cambiaron las cámaras, los botines de colores y las estadísticas, pero cuando la pelota entra en el minuto 89, la piel de gallina y el abrazo en la mesa siguen siendo idénticos a los de 1970.',
      stageProp: 'figuritas_fan',
    },
    {
      id: '10-4',
      sceneTitle: 'Del Tata y Holan al Chacho y Gallardo',
      eraLabel: '2010–2019 · Equipos con Sello Propio',
      backdrop: 'stadium_2000s_night',
      backdropCaption:
        'Estadios iluminados y campañas modernas de alto voltaje.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'calido',
      dialogue:
        'El Newell’s del Tata Martino del 2013, Independiente levantando la Sudamericana en el Maracaná, Central campeón en Mendoza, Racing con Milito y Lautaro, y la era Gallardo en River... ¡qué nivel tiene este último capítulo!',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '10-5',
      sceneTitle: 'Brasil 2014 y el Semillero del Mundo',
      eraLabel: 'Selección Argentina · Corazón Celeste y Blanco',
      backdrop: 'duo_emocion',
      backdropCaption:
        'Camisetas número 10 enmarcadas en el estudio familiar.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Fanático de la Selección',
      mood: 'emocion',
      dialogue:
        'Y mirá cuánto le dieron estas canchas a nuestra Selección: tras aquella batalla inolvidable de Sabella en Brasil 2014, de estos mismos vestuarios salieron Tagliafico, Paredes, Mac Allister, Lo Celso y Lautaro Martínez para devolvernos la felicidad eterna.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '10-6',
      sceneTitle: 'El Verdadero Premio del Álbum',
      eraLabel: 'Presente · Abuelo y Nieto',
      backdrop: 'duo_emocion',
      backdropCaption:
        'Horacio guarda su birome y le apoya la mano en el hombro a Mateo.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Tu Abuelo',
      mood: 'emocion',
      dialogue:
        'Yo ya estoy grande para andar subiendo escalones en todas las tribunas, Mateo. Por eso junté estas tarjetas: para que cada vez que saques un ídolo de antes o de hoy, sientas que no importa en qué año naciste... el fútbol nos sienta en la misma mesa.',
      stageProp: 'none',
    },
    {
      id: '10-7',
      sceneTitle: 'El Último Partido es por la Pluma de Oro',
      eraLabel: 'Camino Histórico · Capítulo 5',
      backdrop: 'archive_2010s_present',
      backdropCaption:
        'Ocho paradas finales separan a Mateo de completar las 40 temporadas.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'El Abuelo',
      mood: 'epico',
      dialogue:
        'Tenés el Mazo Titular curtido por cuatro décadas. Enfrentamos al Rojo de Holan, Newell’s del Tata, Estudiantes, Vélez, Central del Chacho, Boca, Racing de Milito y cerramos la epopeya ante el River de Marcelo Gallardo. ¡Saltá a la recta final, campeón!',
      stageProp: 'none',
    },
  ],
  figuritas: [
    {
      id: 'fig10-scocco',
      playerName: 'Ignacio Scocco',
      clubName: "Newell's Old Boys",
      year: '2013',
      role: 'Goleador del equipo del Tata',
      primaryColor: '#b91c1c',
      secondaryColor: '#09090b',
    },
    {
      id: 'fig10-lautaro',
      playerName: 'Lautaro Martínez',
      clubName: 'Racing Club',
      year: '2017–19',
      role: 'El Toro de Avellaneda y la Selección',
      primaryColor: '#0284c7',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig10-locelso',
      playerName: 'Giovani Lo Celso',
      clubName: 'Rosario Central',
      year: '2015–18',
      role: 'Zurda exquisita de Arroyito',
      primaryColor: '#1d4ed8',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig10-ponzio',
      playerName: 'Leonardo Ponzio',
      clubName: 'River Plate',
      year: '2014–18',
      role: 'León capitán de la Era Gallardo',
      primaryColor: '#dc2626',
      secondaryColor: '#f8fafc',
    },
  ],
  newspaperTabs: [
    {
      id: 'p10-rojo-tata',
      tabLabel: 'Tata 13 & Rojo 17',
      clubTag: 'NEWELL’S 2013 & INDEPENDIENTE 2017',
      headline: 'EL TOQUE DEL PARQUE Y EL ROJO CAMPEÓN EN EL MARACANÁ',
      subheadline: 'Martino enamoró al país y Holan recuperó la mística copera',
      dateLine: '2013 – Diciembre 2017',
      body: 'Con Scocco, Maxi Rodríguez, Guzmán y Heinze, Newell’s desplegó un juego vistoso para ganar el Torneo Final 2013. Años después, Independiente volvió a dar una vuelta en el Maracaná con Tagliafico y Barco.',
      keyFigures: ['Gerardo Martino', 'Ignacio Scocco', 'Ariel Holan'],
      accentColor: '#ef4444',
    },
    {
      id: 'p10-central-racing',
      tabLabel: 'Central & Racing',
      clubTag: '2014 – 2019',
      headline: 'EL VÉRTIGO DEL CHACHO Y LA ACADEMIA DE MILITO',
      subheadline: 'De la Copa Argentina 2018 a las estrellas de Avellaneda',
      dateLine: '2014 – 2019',
      body: 'Rosario Central rompió el maleficio ganando la Copa Argentina 2018 con Marco Ruben y Ledesma tras años de fútbol vertical. En Racing, Diego Milito encabezó un renacimiento institucional coronado con títulos en 2014 y 2018/19.',
      keyFigures: ['Eduardo Coudet', 'Marco Ruben', 'Diego Milito'],
      accentColor: '#38bdf8',
    },
    {
      id: 'p10-river',
      tabLabel: 'Era Gallardo',
      clubTag: 'RIVER PLATE 2014–2019',
      headline: 'DE LA SUDAMERICANA A MADRID: UN CICLO DE ORO',
      subheadline: 'Marcelo Gallardo convirtió al Millonario en una máquina competitiva',
      dateLine: '2014 – 2018',
      body: 'Con Ponzio, Maidana, Enzo Pérez, Pratto y el Pity Martínez, River conquistó dos Libertadores (2015 y la histórica final de 2018 ante Boca en Madrid) además de títulos locales y coperos.',
      keyFigures: ['Marcelo Gallardo', 'Leonardo Ponzio', 'Enzo Pérez'],
      accentColor: '#dc2626',
    },
    {
      id: 'p10-seleccion',
      tabLabel: 'Semillero Albiceleste',
      clubTag: 'SELECCIÓN ARGENTINA',
      headline: 'DE LAS CANCHAS DEL PAÍS AL MUNDO ENTERO',
      subheadline: 'El legado de Brasil 2014 y la camada joven que creció acá',
      dateLine: '2010 – 2019',
      body: 'Tras la emocionante campaña liderada por Alejandro Sabella y Messi en 2014, jóvenes nacidos en Boca, River, Racing, Central, Estudiantes e Independiente empezaron a tejer el futuro celeste y blanco.',
      keyFigures: ['Alejandro Sabella', 'Lautaro Martínez', 'Alexis Mac Allister'],
      accentColor: '#60a5fa',
    },
  ],
};

export const STORY_BRIEFINGS_1990_2010: StoryClubBriefing[] = [
  // ======================== 1990s (8 Clubs) ========================
  {
    seasonId: 'rac-1990',
    decade: 1990,
    clubId: 'rac',
    headline: 'Buen Pie y Potrero en el Cilindro de Cappa',
    eraBadge: '1990 · Paso 1 de 8',
    historicalFact:
      'Racing enamoró con la zurda mágica del Mago Capria, la velocidad endiablada del Piojo López y las llegadas de Chelo Delgado y Nacho González.',
    picardiaNote:
      'Ángel Cappa pedía "jugar al fútbol como si estuvieran en la vereda del barrio", y Capria le hacía caso tirando sombreros en la mitad de la cancha.',
    featuredIcons: ['DT Ángel Cappa', 'Rubén Capria', 'Claudio López'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del café',
        mood: 'calido',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          'Abrimos los noventa con un equipo que daba gusto mirar aunque uno fuera neutral: el Racing de Ángel Cappa, con la zurda elegante del Mago Capria y el Piojo López picando a cien por hora.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¿El Chelo Delgado y el Piojo López tirando diagonales juntos? ¡Si dejamos espacios largos atrás nos matan de contra!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Y Cappa gritaba desde la raya que cuidaran la pelota como si estuvieran en la vereda del barrio! El Mago Capria te tiraba un sombrero en la mitad de la cancha solamente para escuchar el "oooh" de la popular.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del café',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'No te dejes hipnotizar por el toque lindo. Cerrá bien las líneas y salí a lastimar en cuanto recuperes. ¡Arranca el Capítulo 3!',
      },
    ],
  },
  {
    seasonId: 'edlp-1990',
    decade: 1990,
    clubId: 'edlp',
    headline: 'La Resurrección del Profe Córdoba y los Pibes',
    eraBadge: '1990 · Paso 2 de 8',
    historicalFact:
      'El Profe Daniel Córdoba devolvió a Estudiantes a Primera y potenció a una camada dorada: Juan Sebastián Verón, Martín Palermo, Bossio, Azconzábal y Galletti.',
    picardiaNote:
      'El Profe motivaba a sus jugadores con charlas que duraban horas y una regla sagrada: correr hasta la última pelota dividida.',
    featuredIcons: ['DT Daniel Córdoba', 'Juan Sebastián Verón', 'Martín Palermo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista platense',
        mood: 'emocion',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Ojo con subestimar a este Estudiantes del Profe Córdoba! Volvió del ascenso con hambre de gloria y lanzó juntos a dos fenómenos: la Brujita Verón y un joven Martín Palermo.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡Palermo antes de Boca y Verón tirando pases de cuarenta metros! ¿El arquero Bossio también metía goles de cabeza?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡Chiquito Bossio subía a cabecear córners en el minuto 90 y los metía! El Profe Córdoba les daba charlas motivacionales que duraban horas hasta que los pibes salían mordiendo el césped.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista platense',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Puro entusiasmo juvenil mezclado con picardía de 1 y 57. ¡No les regales ni una pelota parada!',
      },
    ],
  },
  {
    seasonId: 'cai-1990',
    decade: 1990,
    clubId: 'cai',
    headline: 'El Vértigo del Clausura 94 y la Supercopa',
    eraBadge: '1990 · Paso 3 de 8',
    historicalFact:
      'Miguel Ángel Brindisi dirigió un Independiente eléctrico que ganó Clausura 94, Supercopa 94 y Recopa 95 con Gustavo López, Rambert, Gareca y el Palomo Usuriaga.',
    picardiaNote:
      'El Palomo Usuriaga medía casi un metro noventa pero bailaba cumbia con la pelota pegada al pie; cada domingo inventaba un festejo nuevo.',
    featuredIcons: ['DT Miguel Ángel Brindisi', 'Gustavo López', 'Albeiro Usuriaga'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Cómo jugaba aquel Rojo de Brindisi en 1994! Gustavo López desbordando por izquierda, Pascualito Rambert metiendo diagonales y el inolvidable Palomo Usuriaga.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡Y ese 4-0 en la final contra Huracán para dar la vuelta olímpica en Avellaneda! Me dijiste que el Palomo tenía una onda increíble.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_emocion',
        dialogue:
          '¡Medía casi un metro noventa pero bailaba cumbia con la pelota pegada al pie! Cada domingo inventaba un bailecito distinto después del gol mientras el pobre lateral rival seguía buscando la cintura.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Tienen pólvora en todas las líneas y mística copera intacta. ¡A concentrarse desde el primer turno!',
      },
    ],
  },
  {
    seasonId: 'carc-1990',
    decade: 1990,
    clubId: 'carc',
    headline: 'La Conmebol 1995 y el Milagro de Arroyito',
    eraBadge: '1990 · Paso 4 de 8',
    historicalFact:
      'Tras caer 0-4 en Belo Horizonte, Rosario Central igualó 4-0 en el Gigante y levantó la Copa Conmebol 1995 por penales; luego Edgardo Bauza consolidó otra gran camada.',
    picardiaNote:
      'En Rosario juran que esa noche en Arroyito el aliento de la gente empujaba la pelota adentro del arco brasileño antes de que patearan.',
    featuredIcons: ['DT Edgardo Bauza', 'Martín Cardetti', 'Omar Palma'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'emocion',
        backdrop: 'arroyito_menu',
        dialogue:
          'Si alguien te dice alguna vez que un 0-4 en una final no se da vuelta, mostralo este cassette de Central en la Conmebol 95. ¡Esa noche en Arroyito la tierra tembló de verdad!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡Remontar cuatro goles contra Atlético Mineiro y ganarlo por penales! Con el Negro Palma y Polillita Da Silva volando...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'En Rosario todavía juran que los gritos de la popular empujaron la pelota adentro del arco antes del pitazo. Y ahora en el banco está el Patón Bauza con el Chapulín Cardetti listo para morder cada rebote.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'arroyito_menu',
        dialogue:
          '¡No te confíes ni ganando por tres! En Arroyito el partido no termina hasta que el árbitro guarda el silbato.',
      },
    ],
  },
  {
    seasonId: 'nob-1990',
    decade: 1990,
    clubId: 'nob',
    headline: 'La Revolución de Bielsa y el Paso del 10',
    eraBadge: '1990 · Paso 5 de 8',
    historicalFact:
      'Marcelo Bielsa ganó dos campeonatos (1990/91 y Clausura 92) y alcanzó la final de América; y en 1993 Diego Maradona revolucionó Rosario poniéndose la 10 rojinegra.',
    picardiaNote:
      'Cuando Bielsa gritó "¡Newell’s carajo!" bajo la lluvia en La Bombonera por penales en el 91, nació uno de los técnicos más obsesivos de la historia.',
    featuredIcons: ['DT Marcelo Bielsa', 'Diego Maradona', 'Julio César Zamora'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo en La Bombonera 91',
        mood: 'emocion',
        backdrop: 'coloso_menu',
        dialogue:
          '¡Atención máxima, Mateo! Te toca el Newell’s de Marcelo Bielsa: presión asfixiante en toda la cancha, tres defensores valientes y el plus legendario de haber tenido al Diego con la 10 rojinegra en el 93.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          '¡Ese banderazo y Diego haciendo jueguito en la presentación del Coloso! ¿Es cierto que Bielsa miraba cincuenta videos de cada rival antes de dormir?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡Y más también! Contaban que cronometraba hasta cuánto tardaba en volver cada lateral después de un córner. Cuando gritó "¡Newell’s carajo!" bajo el diluvio de La Bombonera en el 91, nos dejó helados a todos los cronistas.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo en La Bombonera 91',
        mood: 'epico',
        backdrop: 'coloso_menu',
        dialogue:
          'Van a presionarte desde el segundo cero. Cuidá tu Aura y no regales cartas sin respaldo. ¡A jugar a lo grande!',
      },
    ],
  },
  {
    seasonId: 'carp-1990',
    decade: 1990,
    clubId: 'carp',
    headline: 'La Era Dorada de Ramón y la Copa del 96',
    eraBadge: '1990 · Paso 6 de 8',
    historicalFact:
      'Ramón Díaz conquistó la Libertadores 1996 y el Tricampeonato local (Apertura 96, Clausura 97, Apertura 97) con Francescoli, Ortega, Crespo, Salas, Sorín y Astrada.',
    picardiaNote:
      'Ramón miraba la formación rival, se acomodaba el saco y tiraba una chicana en conferencia que volvía locos a todos los cronistas del país.',
    featuredIcons: ['DT Ramón Ángel Díaz', 'Leonardo Astrada', 'Celso Ayala'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Núñez',
        mood: 'picaro',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡Conferencia picante antes del partido, Mateo! Enfrente está Ramón Díaz, que en los noventa ganaba campeonatos como quien junta figuritas repetidas y nos volvía locos a los periodistas con sus chicanas.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'stadium_2000s_night',
        dialogue:
          'Francescoli, el Burrito Ortega, Crespo metiendo goles en la final del 96, el Matador Salas y un joven Marcelo Gallardo... ¡era un abuso de talento!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Ramón miraba la formación rival, sonreía medio de costado y te soltaba: "Mañana hacemos tres goles". Lo peor es que al día siguiente Astrada comía el mediocampo, Celso Ayala ganaba todo arriba y te clavaban los tres.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Núñez',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          'Paso 6 de 8: no les dejes agarrar ritmo en ataque o te arman un baile en Núñez. ¡Firme atrás!',
      },
    ],
  },
  {
    seasonId: 'cabj-1990',
    decade: 1990,
    clubId: 'cabj',
    headline: 'El Invicto de 40 Fechas del Virrey Bianchi',
    eraBadge: '1990 · Paso 7 de 8',
    historicalFact:
      'Carlos Bianchi asumió en 1998 y transformó a Boca en una aplanadora: bicampeón local y 40 partidos consecutivos sin perder con Córdoba, Bermúdez, Samuel, Serna, Riquelme y Palermo.',
    picardiaNote:
      'Chicho Serna solía decir que en ese vestuario el respeto se ganaba trabando con la cabeza si hacía falta.',
    featuredIcons: ['DT Carlos Bianchi', 'Jorge Bermúdez', 'Mauricio Serna'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de La Boca',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Paso 7 y qué muralla tenés delante! Carlos Bianchi llegó a Boca en el 98 y armó una base colombiana impasable con Óscar Córdoba, el Patrón Bermúdez y Chicho Serna que estuvo 40 partidos sin perder.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'duo_intro',
        dialogue:
          '¡Cuarenta fechas invicto! Y adelante Martín Palermo embocando hasta de cabeza desde treinta metros mientras Riquelme recién deslumbraba...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Bianchi tenía ese "celular de Dios" invisible: mandaba a la cancha al suplente menos pensado y a los dos minutos metía el gol del triunfo. ¡Y pobre del delantero que intentara pasar por el lado de Bermúdez y Walter Samuel!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de La Boca',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Si tumbás este invicto legendario, te ponés cara a cara con la final de los noventa. ¡Dejá el corazón en la cancha!',
      },
    ],
  },
  {
    seasonId: 'vel-1990',
    decade: 1990,
    clubId: 'vel',
    headline: 'Final de Década: Vélez Campeón de América y del Mundo',
    eraBadge: '1990 · Final de Década (8 de 8)',
    historicalFact:
      'En 1994, el Vélez de Carlos Bianchi conquistó América en el Morumbí y la Copa Intercontinental en Tokio venciendo 2-0 al Milan de Capello, además de arrasar torneos locales.',
    picardiaNote:
      'Cuando Chilavert salió a patear el primer penal en San Pablo con guantes puestos y cara de pocos amigos, los brasileños ya sabían que estaban en problemas.',
    featuredIcons: ['DT Carlos Bianchi', 'José Luis Chilavert', 'Turu Flores'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Enviado a Tokio 94',
        mood: 'emocion',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          '¡La gran final de los 90 es en Liniers, Mateo! Este Vélez del 94 es una de las gestas más lindas que cubrí: un equipo de barrio tumbando al San Pablo de Telê Santana y al Milan de Italia en Tokio.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡José Luis Chilavert! Arquero, capitán, goleador de tiro libre y dueño de toda la personalidad de la cancha...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_emocion',
        dialogue:
          'Cuando Chila caminó hacia el punto penal en el Morumbí con los guantes puestos y mirada de hierro, el estadio entero se quedó mudo. Y con Trotta, Basualdo, Bassedas y el Turco Asad bajaron al gigante italiano 2-0.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Enviado a Tokio 94',
        mood: 'epico',
        backdrop: 'duo_emocion',
        dialogue:
          'Ganá esta final noventosa y alzate con la Copa Cinta de Oro para la vitrina. ¡Que ruede la pelota!',
      },
    ],
  },

  // ======================== 2000s (8 Clubs) ========================
  {
    seasonId: 'carc-2000',
    decade: 2000,
    clubId: 'carc',
    headline: 'Pasión en Arroyito: Russo y el Joven Fideo',
    eraBadge: '2000 · Paso 1 de 8',
    historicalFact:
      'En la década del 2000 Rosario Central combinó campañas bravas con Miguel Ángel Russo, los goles de Lucho Figueroa y la explosión juvenil de Ángel Di María.',
    picardiaNote:
      'Contaban en la pensión de Central que al flaquito Di María le costaba hacerse lugar por físico hasta que agarraba la pelota en velocidad y dejaba desparramado a medio equipo.',
    featuredIcons: ['DT Miguel Ángel Russo', 'Ángel Di María', 'Luciano Figueroa'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'calido',
        backdrop: 'arroyito_menu',
        dialogue:
          'Arrancamos los 2000 en un Arroyito eléctrico, Mateo. Miguel Ángel Russo dirigía con pulso firme mientras asomaba un pibe flaco y zurdo que después nos haría campeones olímpicos y del mundo: Ángel Di María.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡El Fideo jugando en el Gigante de jovencito! Y encima Lucho Figueroa metiendo goles a montones...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Contaban en el vestuario que el flaquito parecía que se volaba con el viento del Paraná... hasta que arrancaba con la pelota pegada a la zurda y dejaba desparramados a dos defensores grandotes juntos.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'arroyito_menu',
        dialogue:
          'Si les dejás la banda izquierda abierta nos llenan la canasta. ¡Empezá el Capítulo 4 pisando fuerte!',
      },
    ],
  },
  {
    seasonId: 'nob-2000',
    decade: 2000,
    clubId: 'nob',
    headline: 'La Mística del Tolo y los 40 Mil en Avellaneda (2004)',
    eraBadge: '2000 · Paso 2 de 8',
    historicalFact:
      'Américo Rubén Gallego condujo a Newell’s al título del Apertura 2004 con Justo Villar, Schiavi/Maidana, Rosada, Belluschi, el Burrito Ortega y Scocco.',
    picardiaNote:
      'El día que Newell’s dio la vuelta en Avellaneda contra Independiente, los micrófonos de la cabina temblaban como si la tribuna fuera a despegar del cemento.',
    featuredIcons: ['DT Américo Gallego', 'Ariel Ortega', 'Fernando Belluschi'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del 2004',
        mood: 'emocion',
        backdrop: 'coloso_menu',
        dialogue:
          '¡Preparate para la gambeta del Burrito Ortega, pibe! En 2004 el Tolo Gallego agarró a Newell’s, cerró el arco con Justo Villar y desató una fiesta rojinegra inolvidable.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Y viajaron 40.000 hinchas de Rosario a llenar toda Avellaneda en la última fecha! Qué locura hermosa.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_emocion',
        dialogue:
          'El Tolo festejaba cada pelota trabada como un gol en el banco, y adentro el Burrito te tiraba un quiebre de cintura que te dejaba comprando diarios mientras Belluschi y Scocco definían el partido.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del 2004',
        mood: 'epico',
        backdrop: 'coloso_menu',
        dialogue:
          'Saben aguantar el 1-0 y también lastimar de contra. ¡A marcar el enganche con inteligencia!',
      },
    ],
  },
  {
    seasonId: 'rac-2000',
    decade: 2000,
    clubId: 'rac',
    headline: 'Paso a Paso: El Racing Campeón del 2001',
    eraBadge: '2000 · Paso 3 de 8',
    historicalFact:
      'Mostaza Merlo cortó 35 años sin títulos en el Apertura 2001 con Campagnuolo, Úbeda, Bastía, Chatruc, Estévez y un joven Diego Milito, llenando dos estadios el mismo día.',
    picardiaNote:
      'Mostaza no dejaba que nadie pronunciara la palabra "campeón" hasta el último pitazo en Liniers: "Paso a paso", repetía con los dedos cruzados.',
    featuredIcons: ['DT Reinaldo Merlo', 'Diego Milito', 'Lisandro López'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo de Liniers 2001',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡No sabés lo que fue diciembre de 2001, Mateo! Racing rompió 35 años de espera llenando la cancha de Vélez y al mismo tiempo metiendo 40 mil personas en el Cilindro frente a una pantalla gigante.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡Paso a paso y los cuernitos de Mostaza Merlo! ¿Y qué me decís del Príncipe Diego Milito y el Polaco Bastía corriendo toda la cancha?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Si alguien decía "vuelta olímpica" en el vestuario, Mostaza lo miraba tan serio que el pobre muchacho terminaba tocando madera diez minutos! Se ganaron el respeto de todo el país a fuerza de humildad y entrega.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo de Liniers 2001',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Van a pelear cada pelota como si llevaran 35 años esperando este partido. ¡No regales ni un metro!',
      },
    ],
  },
  {
    seasonId: 'cai-2000',
    decade: 2000,
    clubId: 'cai',
    headline: 'La Máquina del Apertura 2002 y el Despegue del Kun',
    eraBadge: '2000 · Paso 4 de 8',
    historicalFact:
      'Independiente arrasó el Apertura 2002 con el Tolo Gallego, Milito, Guiñazú, Pusineri, Federico Insúa, Daniel Montenegro y Silvera; y luego vio debutar con 15 años a Sergio Agüero.',
    picardiaNote:
      'El gol agónico de cabeza de Lucas Pusineri a Boca en Avellaneda prácticamente definió el campeonato en el último suspiro.',
    featuredIcons: ['DT Américo Gallego', 'Federico Insúa', 'Sergio Agüero'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'calido',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Fútbol champagne versión 2002! El Rojo del Pocho Insúa, el Rolfi Montenegro y el Cuqui Silvera bailaba a todos en la cancha con una soltura tremenda.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_intro',
        dialogue:
          '¡Y poquito después debutó con 15 años el Kun Agüero y metió aquel golazo tremendo en el clásico de Avellaneda!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Era un diablillo el Kun! Dejaba sentados a los defensores grandes en la raya y se reía. Y en el 2002 aquel cabezazo agónico de Lucas Pusineri contra Boca hizo estallar la Doble Visera como pocas veces escuché.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'epico',
        backdrop: 'duo_intro',
        dialogue:
          'Mucho toque, media distancia brava y un goleador letal. ¡Concentrado desde el turno 1!',
      },
    ],
  },
  {
    seasonId: 'vel-2000',
    decade: 2000,
    clubId: 'vel',
    headline: 'El Fútbol Atrevido del Tigre Gareca (2009)',
    eraBadge: '2000 · Paso 5 de 8',
    historicalFact:
      'Vélez ganó el Clausura 2005 con Russo y alcanzó su máxima expresión estética en el Clausura 2009 con Ricardo Gareca, Otamendi, Fabián Cubero, Moralez y Rodrigo López.',
    picardiaNote:
      'En aquella final bajo diluvio frente al Huracán de Cappa, Maxi Moralez pescó el rebote decisivo en el minuto 83 mientras todo Liniers contenía el aliento.',
    featuredIcons: ['DT Ricardo Gareca', 'Fabián Cubero', 'Maxi Moralez'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del 2009',
        mood: 'calido',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Cómo jugaba el Vélez del Tigre Gareca en el 2009! Poroto Cubero dejando la piel atrás, un joven Nicolás Otamendi imponiendo respeto y Frasquito Moralez desequilibrando entre líneas.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Esa final contra el Huracán de Ángel Cappa bajo el granizo y el diluvio en Liniers! Fue de película esa definición en la última fecha.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'El Tigre siempre daba indicaciones calmas, pero sus jugadores volaban por las bandas. Cuando Maxi Moralez pescó aquel rebote en el minuto 83, Liniers entero gritó hasta quedarse sin voz.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista del 2009',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          'Partido de ida y vuelta, dinámico y sin respiro. ¡Mantené firme tu cancha y buscá el golpe!',
      },
    ],
  },
  {
    seasonId: 'carp-2000',
    decade: 2000,
    clubId: 'carp',
    headline: 'La Cantera Millonaria del Ingeniero Pellegrini',
    eraBadge: '2000 · Paso 6 de 8',
    historicalFact:
      'Manuel Pellegrini ganó el Clausura 2003 con un equipo repleto de talento de exportación: D’Alessandro, Cavenaghi, Lucho González, Demichelis y Javier Mascherano.',
    picardiaNote:
      'Contaban en Núñez que Mascherano debutó primero en la Selección Mayor de Bielsa antes que en la Primera de River: ¡ya jugaba como veterano con 19 años!',
    featuredIcons: ['DT Manuel Pellegrini', 'Javier Mascherano', 'Lucho González'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Núñez',
        mood: 'calido',
        backdrop: 'cafe_90s_vhs',
        dialogue:
          'Mirá los nombres de este River del Ingeniero Pellegrini, Mateo: Mascherano quitando todo, Lucho González llegando al área, Demichelis y Cavenaghi...',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡Y Andrés D’Alessandro tirando "la boba" por la banda! ¿Es cierto que Mascherano jugó primero en la Selección Mayor antes de debutar en Primera de River?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Tal cual! Con 19 años ya hablaba y ordenaba el vestuario como si llevara diez mundiales encima. Y el Cabezón D’Alessandro escondía la pelota con la suela y te dejaba pagando de un amague.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Núñez',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          'Varios de estos muchachos llevaron después la celeste y blanca hasta la final del mundo. ¡Respeto y pierna firme!',
      },
    ],
  },
  {
    seasonId: 'edlp-2000',
    decade: 2000,
    clubId: 'edlp',
    headline: 'La Cuarta Libertadores en el Mineirão (2009)',
    eraBadge: '2000 · Paso 7 de 8',
    historicalFact:
      'Alejandro Sabella condujo a Estudiantes al título de América en 2009 remontando en Brasil frente a Cruzeiro con Andújar, Schiavi, Desábato, Verón, Braña, Enzo Pérez y Boselli.',
    picardiaNote:
      'Pachorra Sabella estudió cada detalle del Cruzeiro en silencio y en el entretiempo del Mineirão les dijo: "Con orden y coraje, la copa vuelve a La Plata".',
    featuredIcons: ['DT Alejandro Sabella', 'Rodrigo Braña', 'Enzo Pérez'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Admirador de Pachorra',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Anteúltimo paso de los 2000 y enfrente está Don Alejandro Sabella! Un maestro respetado por todo el país que llevó a Estudiantes a dar vuelta la final de la Libertadores 2009 en pleno Mineirão.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Con la Brujita Verón, el Chapu Braña mordiendo los tobillos, Enzo Pérez por derecha y el cabezazo inmortal de Boselli...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista emocionado',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          'Pachorra no gritaba ni hacía circo: hablaba bajito en el entretiempo de Brasil cuando iban perdiendo y los convenció de que podían hacer historia. Meses después casi tumban al mejor Barcelona de Guardiola.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Admirador de Pachorra',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'No te regalan un milímetro ni en el mediocampo ni en el área. ¡Ganá este duelo táctico y pasás a la final de la década!',
      },
    ],
  },
  {
    seasonId: 'cabj-2000',
    decade: 2000,
    clubId: 'cabj',
    headline: 'Final de Década: Riquelme, Palermo y la Era Dorada',
    eraBadge: '2000 · Final de Década (8 de 8)',
    historicalFact:
      'La década más ganadora de Boca en el plano internacional se coronó con la Libertadores 2007 bajo Miguel Ángel Russo y una exhibición histórica de Juan Román Riquelme.',
    picardiaNote:
      'Cuando Román pisaba la pelota de espaldas contra la raya, los dos marcadores que iban a apretarlo terminaban chocando entre sí.',
    featuredIcons: ['DT Miguel Ángel Russo', 'Juan Román Riquelme', 'Martín Palermo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista mayor',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Gran final de los 2000 en La Bombonera de noche! Tenés enfrente a uno de los planteles más temibles de la historia sudamericana: Riquelme, Palermo, Palacio, Banega y Battaglia.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_intro',
        dialogue:
          '¡Esa Libertadores 2007 de Riquelme fue una locura absoluta! Ganaron 5-0 el global en la final contra Gremio en Brasil...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Miguel Russo les dijo una frase simple: "Diviértanse con responsabilidad". Y Román la pisaba de espaldas contra la raya, dejaba que chocaran los dos marcadores y te filtraba un pase imposible al Loco Palermo.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista mayor',
        mood: 'epico',
        backdrop: 'duo_emocion',
        dialogue:
          'Vencelos en esta final nocturna y llevate la Copa Noche de Libertadores para abrir el quinto y último capítulo de nuestro álbum. ¡Con todo!',
      },
    ],
  },

  // ======================== 2010s (8 Clubs) ========================
  {
    seasonId: 'cai-2010',
    decade: 2010,
    clubId: 'cai',
    headline: 'El Maracaná Rojo de Ariel Holan (2017)',
    eraBadge: '2010 · Paso 1 de 8',
    historicalFact:
      'Independiente conquistó la Copa Sudamericana 2010 y luego, en 2017, Ariel Holan armó un equipo audaz con Tagliafico, Bustos, Meza, Barco y Gigliotti para dar la vuelta olímpica en el Maracaná.',
    picardiaNote:
      'Cuando Ezequiel Barco con 18 años pidió patear el penal decisivo frente a 70 mil brasileños en el Maracaná, Horacio se paró en su estudio y aplaudió al televisor.',
    featuredIcons: ['DT Ariel Holan', 'Nicolás Tagliafico', 'Ezequiel Barco'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista moderno',
        mood: 'calido',
        backdrop: 'archive_2010s_present',
        dialogue:
          '¡Arrancamos la última década del archivo! Independiente volvió a su vieja mística copera ganando dos Sudamericanas, incluida aquella noche épica del 2017 en el Maracaná.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Ahí jugaba Nico Tagliafico de capitán! Qué locura cómo fue a plantarse ese equipo en Río de Janeiro contra 70 mil hinchas del Flamengo.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista emocionado',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          'Cuando el pibe Ezequiel Barco con apenas 18 años agarró la pelota para patear ese penal caliente en el Maracaná, me paré del sillón a aplaudirlo solo frente a la tele. Puro coraje de potrero.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista moderno',
        mood: 'epico',
        backdrop: 'archive_2010s_present',
        dialogue:
          'Equipo rápido, valiente y muy intenso por las bandas. ¡Arrancá el último capítulo con victoria!',
      },
    ],
  },
  {
    seasonId: 'nob-2010',
    decade: 2010,
    clubId: 'nob',
    headline: 'El Toque del Tata Martino y Scocco (2013)',
    eraBadge: '2010 · Paso 2 de 8',
    historicalFact:
      'Gerardo Martino volvió a su casa para sacar a Newell’s de la zona baja y consagrarlo campeón del Torneo Final 2013 con fútbol de posesión: Guzmán, Heinze, Bernardi, Banega, Maxi y Scocco.',
    picardiaNote:
      'Nacho Scocco estaba tan encendido en ese 2013 que hasta las pelotas divididas le caían al pie listas para clavarla en el ángulo.',
    featuredIcons: ['DT Gerardo Martino', 'Ignacio Scocco', 'Éver Banega'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista rosarino',
        mood: 'emocion',
        backdrop: 'coloso_menu',
        dialogue:
          '¡Qué clase de fútbol nos regaló el Newell’s del Tata Martino en 2013! Volvió cuando el club peleaba abajo y lo sacó campeón jugando la pelota al ras del piso desde el arco.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'archive_2010s_present',
        dialogue:
          'Patón Guzmán en el arco, Heinze mandando en la defensa, Bernardi, Maxi Rodríguez, Banega y Nacho Scocco... ¡la rompía toda ese equipo!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Scocco estaba tan derecho ese año que hasta un rebote mordido en el borde del área lo mandaba al ángulo. Y el Gringo Heinze gritaba tanto para acomodar la defensa que lo escuchaban desde el otro lado del parque.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista rosarino',
        mood: 'epico',
        backdrop: 'coloso_menu',
        dialogue:
          'Cuidate de la posesión y los pases filtrados de Banega. ¡No corras detrás de la pelota sin plan!',
      },
    ],
  },
  {
    seasonId: 'edlp-2010',
    decade: 2010,
    clubId: 'edlp',
    headline: 'Campeón 2010, Semillero y Vuelta a Casa (UNO)',
    eraBadge: '2010 · Paso 3 de 8',
    historicalFact:
      'Estudiantes abrió la década gritando campeón del Apertura 2010 y consolidó una cantera tremenda con Marcos Rojo, Gerónimo Rulli, Correa, Carrillo y Santiago Ascacíbar hasta regresar a 1 y 57.',
    picardiaNote:
      'El Ruso Ascacíbar corría tantos kilómetros por partido que los rivales creían que Estudiantes jugaba con dos volantes centrales repetidos.',
    featuredIcons: ['DT Mauricio Pellegrino', 'Marcos Rojo', 'Santiago Ascacíbar'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista platense',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Seguimos en La Plata en la década moderna: este Estudiantes mezcló la garra campeona del 2010 con una fábrica increíble de pibes como Marcos Rojo, Gerónimo Rulli, Tucu Correa y el Ruso Ascacíbar.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡El Ruso Ascacíbar recuperaba pelotas hasta afuera de la línea de cal! Parecía que había dos cinco en la cancha.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          'Y esa emoción de volver a inaugurar su estadio nuevo en 1 y 57 después de tantos años afuera... Esa mística platense se siente apenas entrás al túnel.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista platense',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Mucho rigor defensivo y cero espacios libres. ¡Buscá goles limpios sin apurarte!',
      },
    ],
  },
  {
    seasonId: 'vel-2010',
    decade: 2010,
    clubId: 'vel',
    headline: 'Títulos Fortineros y La Fábrica de Heinze',
    eraBadge: '2010 · Paso 4 de 8',
    historicalFact:
      'Vélez ganó el Clausura 2011, Inicial 2012 y Superfinal 2012/13 con Lucas Pratto y el Tanque Silva, y cerró la década renovado por el vértigo juvenil de Gabriel Heinze.',
    picardiaNote:
      'El Tanque Silva celebraba los goles con una furia contagiosa mientras Lucas Pratto aguantaba solo a dos centrales de espaldas.',
    featuredIcons: ['DT Gabriel Heinze', 'Lucas Pratto', 'Santiago Silva'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Liniers',
        mood: 'calido',
        backdrop: 'archive_2010s_present',
        dialogue:
          'En los 2010 Vélez siguió cosechando títulos y sacando pibes como pan caliente: primero los bombazos del Tanque Silva y el Oso Pratto, y después la intensidad eléctrica de Gabriel Heinze.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'duo_intro',
        dialogue:
          '¡Ese Vélez de Heinze presionaba tan arriba que no te dejaba ni sacar del arco! Y salieron pibes como Thiago Almada.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'El Tanque Silva festejaba cada gol como si hubiera ganado la guerra de Troya mientras Lucas Pratto aguantaba solo a dos defensores grandotes de espaldas. ¡No aflojan nunca!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Liniers',
        mood: 'epico',
        backdrop: 'archive_2010s_present',
        dialogue:
          'Equipo físico, directo y muy bien trabajado. ¡Cuidá el medio y respondé golpe por golpe!',
      },
    ],
  },
  {
    seasonId: 'carc-2010',
    decade: 2010,
    clubId: 'carc',
    headline: 'El Vértigo del Chacho y la Copa Argentina 2018',
    eraBadge: '2010 · Paso 5 de 8',
    historicalFact:
      'Con Eduardo Coudet Rosario Central jugó un fútbol vertical inolvidable junto a Marco Ruben, Lo Celso y Cervi; y en 2018 por fin celebró la Copa Argentina en Mendoza por penales.',
    picardiaNote:
      'Cuando Ledesma atajó en Mendoza y Caruzzo metió el penal definitivo tras tantas finales esquivas, toda Rosario salió al Monumento hasta el amanecer.',
    featuredIcons: ['DT Eduardo Coudet', 'Marco Ruben', 'Giovani Lo Celso'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'emocion',
        backdrop: 'arroyito_menu',
        dialogue:
          '¡Agarrate con el ritmo de este Central del Chacho Coudet! Marco Ruben metía goles de todos los colores, Giovani Lo Celso dibujaba pases imposibles y el equipo atacaba por oleadas.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Y después de perder tres finales seguidas rompieron la racha ganando la Copa Argentina 2018 por penales en Mendoza!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡El Chacho vivía los partidos saltando en el banco con la bufanda como si jugara él! Y cuando Conan Ledesma atajó ese penal en Mendoza, Rosario entera festejó hasta que salió el sol en el Paraná.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'arroyito_menu',
        dialogue:
          'Partido de altísimo voltaje en Arroyito. ¡Si pestañeás en transición te liquidan!',
      },
    ],
  },
  {
    seasonId: 'cabj-2010',
    decade: 2010,
    clubId: 'cabj',
    headline: 'Invicto de Falcioni, Garra y Goles Xeneizes',
    eraBadge: '2010 · Paso 6 de 8',
    historicalFact:
      'Boca arrancó la década invicto y campeón del Apertura 2011 con Julio César Falcioni (apenas 6 goles en contra), sumó bicampeonatos locales y lanzó figuras como Paredes y Mac Allister.',
    picardiaNote:
      'Al Boca del Emperador Falcioni le decían el candado perfecto: si se ponía 1-0 arriba, costaba un mundo entrarle al área.',
    featuredIcons: ['DT Julio César Falcioni', 'Darío Benedetto', 'Alexis Mac Allister'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista en La Boca',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Frente a frente con el Boca de la década del 2010: solidez pura de Julio César Falcioni invicto, la garra de Barrios y Nández, los goles de Benedetto... ¡y dos jovencitos campeones del mundo: Paredes y Mac Allister!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'archive_2010s_present',
        dialogue:
          '¡Apenas seis goles en contra en todo el torneo del 2011! Qué difícil era entrarle al área cuando el Emperador cerraba las líneas.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Le decían el candado perfecto: se ponían 1-0 y te cerraban todos los caminos mientras el Pipa Benedetto te esperaba afilado arriba para liquidarte de un bombazo.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista en La Boca',
        mood: 'epico',
        backdrop: 'archive_2010s_present',
        dialogue:
          'Paso 6 de 8 de la última década. ¡Usá tu mejor estrategia para abrir esa defensa!',
      },
    ],
  },
  {
    seasonId: 'rac-2010',
    decade: 2010,
    clubId: 'rac',
    headline: 'La Academia de Milito, Licha, el Toro y el Chacho',
    eraBadge: '2010 · Paso 7 de 8',
    historicalFact:
      'Racing recuperó protagonismo total ganando los campeonatos 2014 y 2018/19 con referentes inmensos como Diego Milito, Sebastián Saja, Lisandro López, Gustavo Bou y el nacimiento de Lautaro Martínez.',
    picardiaNote:
      'En el Cilindro contaban que cuando Licha López y el Toro Lautaro presionaban juntos, el defensor rival tenía medio segundo para pensar antes de perder la pelota.',
    featuredIcons: ['DT Eduardo Coudet', 'Lautaro Martínez', 'Gustavo Bou'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'emocion',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Anteúltimo obstáculo de toda la campaña, Mateo! Este Racing de los 2010 tiene alma de campeón: Diego Milito volviendo para dar la vuelta, Licha López, Bou y un pibe llamado Lautaro Martínez.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          '¡El Toro Lautaro debutando en Primera! Y Licha López metiendo goles y dejando la vida en cada pelota dividida.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Contaban en Avellaneda que cuando Licha y Lautaro te salían a presionar juntos, el zaguero rival tenía medio segundo para decidir... y casi siempre elegía mal. ¡Una delantera feroz!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'epico',
        backdrop: 'duo_emocion',
        dialogue:
          '¡Un triunfo más y llegamos al partido número 40 de toda la historia! ¡Vamos con todo ante la Academia!',
      },
    ],
  },
  {
    seasonId: 'carp-2010',
    decade: 2010,
    clubId: 'carp',
    headline: 'Gran Final de la Historia: La Era Gallardo',
    eraBadge: '2010 · Capítulo Final (8 de 8 · Partido 40)',
    historicalFact:
      'Marcelo Gallardo encabezó el ciclo más ganador e intenso de la historia de River: Sudamericana 2014, Libertadores 2015 y la épica Libertadores 2018 frente a Boca en Madrid.',
    picardiaNote:
      'Decían los propios rivales que los equipos del Muñeco parecían tener un tanque extra de oxígeno en los últimos veinte minutos de cada copa.',
    featuredIcons: ['DT Marcelo Gallardo', 'Enzo Pérez', 'Leonardo Ponzio'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista decano',
        mood: 'emocion',
        backdrop: 'archive_2010s_present',
        dialogue:
          'Llegaste al partido número 40, Mateo... ¡el cierre definitivo de cincuenta años de fútbol argentino! Enfrente está el River de Marcelo Gallardo, Ponzio, Maidana, Enzo Pérez y el Pity Martínez.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          '¡No puedo creer todo lo que recorrimos desde aquella caja de figuritas y la radio Spika, abu! Me sé nombres y goles de cinco generaciones distintas.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Tu Abuelo',
        mood: 'emocion',
        backdrop: 'kitchen_table',
        dialogue:
          'Ese era mi único sueño cuando abrimos el primer tomo en la mesa: que entendieras por qué el fútbol argentino nos emociona hasta las lágrimas. Pero ojo, que el Muñeco Gallardo no te va a regalar ni un centímetro en la final.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'El Abuelo',
        mood: 'epico',
        backdrop: 'duo_emocion',
        dialogue:
          'Demostrá todo lo que aprendimos juntos. Ganá este duelo final de 30 goles y llevate la Pluma de Oro del Periodista para completar El Álbum del Abuelo para siempre. ¡Saltá a la cancha, campeón!',
      },
    ],
  },
];
