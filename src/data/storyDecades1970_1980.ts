import {
  StoryClubBriefing,
  StoryDecadeChapter,
} from './storyCampaignTypes';

export const CHAPTER_1970: StoryDecadeChapter = {
  decade: 1970,
  chapterNumber: 1,
  title: 'La Redacción, la Radio Spika y los Tablones',
  decadeLabel: 'Capítulo 1 · Los Años 70',
  introQuote:
    'Olivetti sobre la mesa, radio Spika a pilas y el primer grito mundial celeste y blanco.',
  seleccionSpotlight:
    'Argentina 1978 · César Luis Menotti armó la Selección desde el juego asociativo: Fillol, Passarella, Ardiles y los goles del Matador Kempes en la noche del 25 de junio.',
  closingTitle: '¡Años 70 Archivados en Tinta Fresca!',
  closingSpeech:
    '¡Qué década domaste, Mateo! Desde el laboratorio de Zubeldía hasta el Rey de Copas en Avellaneda, pasando por Rosario en llamas y el 78 de nuestra Selección. Tomá la Copa Tablón y Radio para la vitrina: ¡ya mismo saco los VHS de los 80!',
  closingBackdrop: 'press_70s_radio',
  beats: [
    {
      id: '70-1',
      sceneTitle: 'La Máquina de Escribir de Horacio',
      eraLabel: 'Estudio del Abuelo · Presente',
      backdrop: 'press_70s_radio',
      backdropCaption:
        'Horacio desempolva su vieja Olivetti, credenciales de prensa y una radio Spika.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista deportivo retirado',
      mood: 'calido',
      dialogue:
        'Sentate acá, Mateo, dejá el celular boca abajo un ratito. Antes de jubilarme recorrí todas las canchas del país con credencial al cuello. Nunca elegí una sola camiseta porque mi verdadero amor fue el fútbol argentino entero... ¡y, por supuesto, nuestra Selección!',
      stageProp: 'none',
    },
    {
      id: '70-2',
      sceneTitle: 'Un Transistor Bajo el Saco',
      eraLabel: 'Confesión de Domingo · Años 70',
      backdrop: 'duo_intro',
      backdropCaption:
        'Mate y sobremesa mientras Horacio muestra la radio Spika todavía con olor a cuero.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¡Pará, abu! ¿En serio escuchabas partidos con esa cajita chiquita? Hoy miramos cuatro repeticiones por jugada... ¿cómo sabías si había sido penal o si el delantero se tiró a la pileta?',
      stageProp: 'none',
    },
    {
      id: '70-3',
      sceneTitle: 'La Picardía del Casamiento',
      eraLabel: '1970–1979 · Vida de Potrero',
      backdrop: 'kitchen_table',
      backdropCaption:
        'El Abuelo se ríe recordando los trucos para no perderse ni un gol de domingo.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista pícaro',
      mood: 'picaro',
      dialogue:
        '¡Ja! La radio te hacía imaginar el gol más lindo del mundo. Te confieso una de contrabando: en el casamiento de tu tío Alberto me metí la Spika en el bolsillo del saco con un auricular disimulado. Cuando gritó gol la radio, aplaudí justo cuando entraba la novia y quedé como un fenómeno.',
      stageProp: 'figuritas_fan',
    },
    {
      id: '70-4',
      sceneTitle: 'Dos Torneos y el País Entero',
      eraLabel: '1970–1979 · Metropolitano y Nacional',
      backdrop: 'stadium_sepia',
      backdropCaption:
        'Tablones de madera y cemento bajo lluvia de papelitos en los años setenta.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Enviado especial',
      mood: 'calido',
      dialogue:
        '¡Y qué campeonatos bravos había! Dos por año: el Metropolitano, bien áspero en Buenos Aires, La Plata y Rosario, y el Nacional, que traía monstruos de Córdoba, Tucumán y todo el interior. Se jugaba con pelota pesada cuando llovía y las medias caídas de tanto barro.',
      stageProp: 'figuritas_fan',
    },
    {
      id: '70-5',
      sceneTitle: 'Los Secretos del Vestuario',
      eraLabel: 'Vestuarios de la Década del 70',
      backdrop: 'locker_room_tunnel',
      backdropCaption:
        'Túnel de ladrillo y vestuario de madera antes del pitazo inicial.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¿Y en serio eran tan bravos los técnicos de antes? Un amigo me dijo que Bilardo y Zubeldía anotaban hasta si el marcador izquierdo dormía siesta...',
      stageProp: 'none',
    },
    {
      id: '70-6',
      sceneTitle: 'Alfileres, Recortes y Calle',
      eraLabel: 'Estudio Táctico · Años 70',
      backdrop: 'locker_room_tunnel',
      backdropCaption:
        'Pizarrón con tiza blanca y carpetas gastadas por la humedad del túnel.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Testigo de vestuario',
      mood: 'picaro',
      dialogue:
        '¡Peor, pibe! Estudiantes te achicaba la cancha con una línea milimétrica que dejaba en offside hasta al alcanzapelotas, el Toto Lorenzo pegaba recortes provocadores en la puerta del vestuario rival y los centrales te pisaban el empeine mientras sonreían al referí. Pura picardía criolla.',
      stageProp: 'none',
    },
    {
      id: '70-7',
      sceneTitle: 'Los Cuatro Gigantes de Papel',
      eraLabel: 'Hemeroteca 1971–1978',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Recortes originales de crónica deportiva desplegados sobre el mantel.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Archivo periodístico',
      mood: 'calido',
      dialogue:
        'Mirá estos recortes que guardé de mis guardias de domingo, con el borde amarillo todavía: la palomita de Poy en Central, el zurdazo de Zanabria en Arroyito, la Máquina del 75 de Labruna y el Independiente del Bocha levantando cuatro Libertadores al hilo. Tocá las pestañas del diario.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '70-8',
      sceneTitle: 'El Primer Grito Celeste y Blanco',
      eraLabel: '25 de Junio de 1978 · Selección Argentina',
      backdrop: 'duo_emocion',
      backdropCaption:
        'A Horacio todavía le brillan los ojos al recordar el Monumental lleno de papelitos.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Fanático de la Selección',
      mood: 'emocion',
      dialogue:
        'Y en el 78... ¡mamita mía, se me hace un nudo en la garganta todavía! Yo estaba en la cabina del Monumental bajo una tormenta blanca de papelitos. Menotti nos enseñó a creer en nuestra gambeta, Fillol volaba de palo a palo y Mario Kempes nos dio la primera Copa del Mundo. ¡Lloramos abrazados con desconocidos!',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '70-9',
      sceneTitle: 'La Línea Histórica sobre la Mesa',
      eraLabel: 'Reglas del Desafío · Tu Mazo Titular',
      backdrop: 'press_70s_radio',
      backdropCaption:
        'Horacio alinea las 8 fichas de los años 70 en estricto orden histórico.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Organizador del desafío',
      mood: 'epico',
      dialogue:
        'Ahora el técnico sos vos, Mateo. Vas a recorrer la línea histórica en orden: arrancás contra el Estudiantes de Zubeldía y el Vélez de Bianchi, seguís por Racing, Newell’s, River, Boca y Central... hasta el Independiente Rey de Copas. Cada triunfo te regala una carta rival. ¡No aflojes ni en el descuento!',
      stageProp: 'none',
    },
  ],
  figuritas: [
    {
      id: 'fig70-bochini',
      playerName: 'Ricardo Bochini',
      clubName: 'Independiente',
      year: '1973–78',
      role: 'Pared mágica y Rey de Copas',
      primaryColor: '#b91c1c',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig70-kempes',
      playerName: 'Mario Kempes',
      clubName: 'Rosario Central',
      year: '1974–76',
      role: 'Matador goleador y campeón 78',
      primaryColor: '#1d4ed8',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig70-alonso',
      playerName: 'Norberto Alonso',
      clubName: 'River Plate',
      year: '1975',
      role: 'Zurda de oro de La Máquina',
      primaryColor: '#dc2626',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig70-gatti',
      playerName: 'Hugo Gatti',
      clubName: 'Boca Juniors',
      year: '1977',
      role: 'El Loco de los penales coperos',
      primaryColor: '#1e3a8a',
      secondaryColor: '#facc15',
    },
  ],
  newspaperTabs: [
    {
      id: 'p70-rosario',
      tabLabel: 'Rosario en Llamas',
      clubTag: 'CENTRAL 71–73 & NEWELL’S 74',
      headline: 'LA PALOMITA DE POY Y EL ZURDAZO DE ZANABRIA',
      subheadline: 'El interior rompió la hegemonía porteña para siempre',
      dateLine: 'Diciembre 1971 – Junio 1974',
      body: 'Primero Carlos Timoteo Griguol moldeó un Rosario Central obrero y demoledor que gritó campeón en el 71 y 73. Al año siguiente, el Newell’s de Juan Carlos Montes dio la vuelta olímpica en Arroyito con aquel zurdazo inmortal de Mario Zanabria.',
      keyFigures: ['Aldo Pedro Poy', 'Mario Zanabria', 'Mario Kempes'],
      accentColor: '#facc15',
    },
    {
      id: 'p70-avellaneda',
      tabLabel: 'Rey de Copas',
      clubTag: 'INDEPENDIENTE 1972–1975',
      headline: 'CUATRO LIBERTADORES SEGUIDAS EN AVELLANEDA',
      subheadline: 'Bochini, Bertoni y el Pato Pastoriza escribieron una marca imbatible',
      dateLine: 'Avellaneda / Lima / Santiago · 1972–1975',
      body: 'Con mística copera irrepetible, Independiente convirtió la Libertadores en su patio trasero. Entre Bochini dibujando pases imposibles y Santoro cuidando el arco, el Rojo llegó a la cima de América cuatro años consecutivos.',
      keyFigures: ['Ricardo Bochini', 'Daniel Bertoni', 'José Omar Pastoriza'],
      accentColor: '#ef4444',
    },
    {
      id: 'p70-superclasico',
      tabLabel: 'River 75 y Boca 77',
      clubTag: 'BUENOS AIRES DE GALA',
      headline: 'DE LA VUELTA DE LABRUNA AL BICAMPEONATO DEL TOTO',
      subheadline: 'Sequía quebrada en Núñez y gloria intercontinental en La Boca',
      dateLine: '1975 – 1978',
      body: 'Ángel Labruna volvió a casa y liberó a River tras 18 años con Alonso, Morete y Fillol. Poco después, Juan Carlos Lorenzo armó un Boca pragmático y ganador que ganó dos Libertadores seguidas y goleó al Borussia en Alemania.',
      keyFigures: ['Ángel Labruna', 'Norberto Alonso', 'Juan Carlos Lorenzo'],
      accentColor: '#3b82f6',
    },
    {
      id: 'p70-seleccion',
      tabLabel: 'Selección 1978',
      clubTag: 'ARGENTINA CAMPEÓN DEL MUNDO',
      headline: '¡KEMPES Y FILLOL TOCAN EL CIELO EN EL MONUMENTAL!',
      subheadline: 'La Albiceleste bordó su primera estrella con sello de Menotti',
      dateLine: 'Buenos Aires · 25 de junio de 1978',
      body: 'Bajo una tormenta blanca de papelitos, Argentina venció 3-1 a Holanda en tiempo suplementario. Daniel Passarella alzó la Copa y el periodismo entero entendió que había nacido una nueva era para la Selección.',
      keyFigures: ['César Luis Menotti', 'Mario Kempes', 'Ubaldo Fillol'],
      accentColor: '#38bdf8',
    },
  ],
};

export const CHAPTER_1980: StoryDecadeChapter = {
  decade: 1980,
  chapterNumber: 2,
  title: 'Del Metropolitano del Diego al Cielo del 86',
  decadeLabel: 'Capítulo 2 · Los Años 80',
  introQuote:
    'Televisor a color en el living, revistas en la mesa ratona y el Barrilete Cósmico.',
  seleccionSpotlight:
    'México 1986 · Carlos Bilardo, el Tata Brown, Valdano, Burruchaga y el mejor futbolista de todos los tiempos firmando la obra maestra en el Azteca.',
  closingTitle: '¡Años 80 Consagrados en el Living!',
  closingSpeech:
    '¡Qué batalla linda, pibe! De Boca campeón con Diego en el 81 hasta aquel Newell’s de puro semillero de Yudica en el 88, con la gloria del 86 latiendo en el medio. Sumás el Trofeo México y Potrero a tu vitrina: ¡vamos al café de los 90!',
  closingBackdrop: 'living_80s_worldcup',
  beats: [
    {
      id: '80-1',
      sceneTitle: 'Llegó el Color a la Pantalla',
      eraLabel: 'Living Familiar · Años 80',
      backdrop: 'living_80s_worldcup',
      backdropCaption:
        'Tele de tubo a color, revistas deportivas apiladas y bufanda celeste y blanca.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista en televisión y gráfica',
      mood: 'calido',
      dialogue:
        '¡Miralo a ese televisor de tubo, Mateo! En los ochenta nos volvimos locos viendo por primera vez el verde del césped y los goles a color los domingos a la noche. ¡Parecía que teníamos la cancha adentro del living!',
      stageProp: 'none',
    },
    {
      id: '80-2',
      sceneTitle: 'El Pibe de Rulos de Fiorito',
      eraLabel: '1981 · La Llegada de Diego',
      backdrop: 'duo_intro',
      backdropCaption:
        'Horacio recuerda la primera vez que vio a Maradona hacer magia en vivo.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Testigo de cancha',
      mood: 'emocion',
      dialogue:
        'Y si la década arrancó eléctrica fue porque un pibe de rulos de Fiorito hacía cosas que ni en historieta se creían. Cuando entraba a precalentar con los cordones desatados, hasta los hinchas rivales se paraban a mirarlo haciendo jueguito con los hombros.',
      stageProp: 'figuritas_fan',
    },
    {
      id: '80-3',
      sceneTitle: 'La Grieta del Café: Menotti o Bilardo',
      eraLabel: '1982–1986 · Dos Escuelas',
      backdrop: 'kitchen_table',
      backdropCaption:
        'Anotaciones tácticas y café compartido entre discusiones eternas.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'picaro',
      dialogue:
        '¡En el colegio todavía nos peleamos por eso, abu! ¿Es verdad que los amigos se dejaban de hablar en el bar por discutir entre el fútbol lírico de Menotti y la obsesión táctica de Bilardo?',
      stageProp: 'figuritas_fan',
    },
    {
      id: '80-4',
      sceneTitle: 'El Ballet Táctico del Doctor',
      eraLabel: 'Estudiantes 82 · Ferro · Central',
      backdrop: 'locker_room_tunnel',
      backdropCaption:
        'Táctica en el pizarrón y charla encendida antes de pisar el césped.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Observador pícaro',
      mood: 'picaro',
      dialogue:
        '¡Se tiraban con las cucharitas del café! Pero te digo un secreto que pocos cuentan: al Doctor le decían defensivo, y en el Estudiantes del 82 puso cuatro números 10 juntos —Sabella, Trobbiani, Ponce y Russo— que tocaban de primera mientras él se volvía loco gritando por los botines y el alfiler.',
      stageProp: 'none',
    },
    {
      id: '80-5',
      sceneTitle: 'Un Abuelo y un Padre en la Tribuna',
      eraLabel: '1984–1988 · Fútbol en Familia',
      backdrop: 'duo_emocion',
      backdropCaption:
        'Las generaciones unidas por los mismos colores y los mismos abrazos de gol.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Padre y abuelo',
      mood: 'emocion',
      dialogue:
        '¿Sabés qué es lo más lindo de esta década, Mateo? Que empecé a llevar a tu papá a la cancha de la mano. Cuando gritábamos un gol, no importaba la edad ni si la semana había sido dura: nos abrazábamos como dos chicos. Eso es lo que quiero revivir con vos.',
      stageProp: 'none',
    },
    {
      id: '80-6',
      sceneTitle: '1986: El Año que Tocamos el Cielo',
      eraLabel: 'Selección Argentina · Azteca 86',
      backdrop: 'living_80s_worldcup',
      backdropCaption:
        'El Abuelo revive el pase de Diego a Burruchaga frente al televisor.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Enviado en México 86',
      mood: 'emocion',
      dialogue:
        'Yo viajé a México como periodista acreditado. Te juro por mi máquina de escribir que contra Inglaterra me temblaba la birome: primero la picardía infinita de la Mano de Dios, y cuatro minutos después el gol más hermoso de todos los tiempos para hacer llorar a todo un país.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '80-7',
      sceneTitle: 'River del Mundo, Rojo Rey y Academia',
      eraLabel: '1984–1988 · Copas Internacionales',
      backdrop: 'stadium_sepia',
      backdropCaption:
        'Horacio relata las vueltas olímpicas de Tokio y la Supercopa del 88.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista internacional',
      mood: 'epico',
      dialogue:
        'Y nuestros clubes en el mundo mandaban con autoridad: Independiente bajó al Liverpool en Tokio en el 84 con Marangoni y Burruchaga; River ganó todo en el 86 con el Bambino Veira; y el Racing del Coco Basile levantó la Supercopa del 88 en Brasil.',
      stageProp: 'newspaper_clipping',
    },
    {
      id: '80-8',
      sceneTitle: 'El Semillero Histórico de Rosario',
      eraLabel: '1987–1988 · Hazaña Canalla y Leprosa',
      backdrop: 'coloso_menu',
      backdropCaption:
        'Rosario entera celebrando dos campeonatos seguidos inéditos.',
      speaker: 'abuelo',
      speakerName: 'Abuelo Horacio',
      speakerRole: 'Cronista federal',
      mood: 'calido',
      dialogue:
        'Y cerramos los 80 en Rosario con dos locuras hermosas: Don Ángel Zof sacando campeón a Central recién ascendido de la B en el 87, y al año siguiente el Newell’s del Piojo Yudica campeón con once jugadores formados en la casa. ¡Ni un guionista inventa eso!',
      stageProp: 'none',
    },
    {
      id: '80-9',
      sceneTitle: 'Ocho Estaciones Rumbo al 88',
      eraLabel: 'Camino Histórico · Capítulo 2',
      backdrop: 'living_80s_worldcup',
      backdropCaption:
        'Las tarjetas de los 80 ya están en orden sobre la mesa ratona.',
      speaker: 'nieto',
      speakerName: 'Mateo',
      speakerRole: 'El nieto',
      mood: 'epico',
      dialogue:
        '¡Me convenciste del todo, abu! Quiero enfrentarlos a todos: el Vélez del Coco, Estudiantes de Bilardo, Racing, el Boca de Diego del 81, River del 86, Central, el Rojo del 84 y el Newell’s del semillero. ¡Poné la primera ficha en la línea!',
      stageProp: 'none',
    },
  ],
  figuritas: [
    {
      id: 'fig80-diego',
      playerName: 'Diego Maradona',
      clubName: 'Boca Juniors',
      year: '1981',
      role: 'Genio irrepetible del Metro 81 y 86',
      primaryColor: '#1e3a8a',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig80-burru',
      playerName: 'Jorge Burruchaga',
      clubName: 'Independiente',
      year: '1984',
      role: 'Cerebro campeón del mundo 84 y 86',
      primaryColor: '#b91c1c',
      secondaryColor: '#f8fafc',
    },
    {
      id: 'fig80-bauza',
      playerName: 'Edgardo Bauza',
      clubName: 'Rosario Central',
      year: '1986–87',
      role: 'Patón goleador de la Sinfónica',
      primaryColor: '#1d4ed8',
      secondaryColor: '#facc15',
    },
    {
      id: 'fig80-batistuta',
      playerName: 'Gabriel Batistuta',
      clubName: "Newell's Old Boys",
      year: '1988',
      role: 'El León que nacía en el Parque',
      primaryColor: '#b91c1c',
      secondaryColor: '#09090b',
    },
  ],
  newspaperTabs: [
    {
      id: 'p80-boca81',
      tabLabel: 'Boca 81 y Diego',
      clubTag: 'BOCA JUNIORS 1981',
      headline: 'DIEGO Y BRINDISI ENCIENDEN EL METROPOLITANO',
      subheadline: 'Noches mágicas en La Bombonera bajo la conducción de Marzolini',
      dateLine: 'Buenos Aires · Agosto de 1981',
      body: 'Con apenas 20 años, Diego Maradona aterrizó en La Boca para formar una dupla letal con Miguel Ángel Brindisi. Gambetas bajo la lluvia frente a River y títulos que quedaron tatuados en la memoria.',
      keyFigures: ['Diego Maradona', 'Miguel Ángel Brindisi', 'DT Silvio Marzolini'],
      accentColor: '#facc15',
    },
    {
      id: 'p80-tokio',
      tabLabel: 'Tokio 84 y 86',
      clubTag: 'INDEPENDIENTE 84 & RIVER 86',
      headline: 'AVELLANEDA Y NÚÑEZ MANDARON EN JAPÓN',
      subheadline: 'El Rojo tumbó al Liverpool y River venció al Steaua Bucarest',
      dateLine: 'Tokio · 1984 y 1986',
      body: 'Primero Independiente de Solari y Pastoriza dio cátedra ante el Liverpool con gol de Percudani. Dos años después, el River del Bambino Veira, Ruggeri, Gallego y Alzamendi ganó todo en una sola temporada.',
      keyFigures: ['Jorge Burruchaga', 'Claudio Marangoni', 'Antonio Alzamendi'],
      accentColor: '#ef4444',
    },
    {
      id: 'p80-rosario87',
      tabLabel: 'Rosario Campeón',
      clubTag: 'CENTRAL 86/87 & NEWELL’S 87/88',
      headline: 'DE LA B AL TÍTULO Y DEL SEMILLERO A LA GLORIA',
      subheadline: 'Dos años consecutivos con la copa viajando por Avenida Pellegrini',
      dateLine: 'Rosario · 1987 – 1988',
      body: 'Ángel Tulio Zof armó la Sinfónica canalla para ser campeón apenas ascendido. Al año siguiente, José Yudica consagró a un Newell’s compuesto íntegramente por chicos formados en el club.',
      keyFigures: ['Ángel Tulio Zof', 'Gerardo Martino', 'José Yudica'],
      accentColor: '#38bdf8',
    },
    {
      id: 'p80-azteca',
      tabLabel: 'México 86',
      clubTag: 'SELECCIÓN ARGENTINA',
      headline: '¡BARRILETE CÓSMICO: ARGENTINA BICAMPEÓN MUNDIAL!',
      subheadline: '3-2 sobre Alemania Federal en una final para el infarto',
      dateLine: 'Estadio Azteca · 29 de junio de 1986',
      body: 'Con pase quirúrgico de Maradona a Burruchaga a seis minutos del final, la Selección de Carlos Bilardo tocó el cielo. Un grupo solidario, pícaro y brillante que todavía hoy eriza la piel.',
      keyFigures: ['Carlos Bilardo', 'Diego Maradona', 'Jorge Burruchaga'],
      accentColor: '#60a5fa',
    },
  ],
};

export const STORY_BRIEFINGS_1970_1980: StoryClubBriefing[] = [
  // ======================== 1970s (8 Clubs in Historical Order) ========================
  {
    seasonId: 'edlp-1970',
    decade: 1970,
    clubId: 'edlp',
    headline: 'El Laboratorio de Don Osvaldo en 1 y 57',
    eraBadge: '1970 · Paso 1 de 8',
    historicalFact:
      'Osvaldo Zubeldía revolucionó el fútbol argentino: pelota parada estudiada al milímetro, achique en línea para dejar en offside al rival y mística copera tricampeona.',
    picardiaNote:
      'Dicen en la redacción que Bilardo, Pachamé y La Bruja Verón entraban a la cancha sabiendo hasta cuántos pasos daba el marcador izquierdo rival antes de centrar.',
    featuredIcons: ['DT Osvaldo Zubeldía', 'Juan Ramón Verón', 'Carlos Bilardo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Abrimos los años 70 en La Plata, Mateo. En 1 y 57 el fútbol dejó de improvisarse y empezó a estudiarse en pizarrón: Don Osvaldo Zubeldía inventó jugadas preparadas que volvían locos hasta a los europeos.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'press_70s_radio',
        dialogue:
          '¡Mirá ese mediocampo con Pachamé y un joven Carlos Bilardo adentro de la cancha! Decime la verdad, abu: ¿es cierto lo de los alfileres y los córners ensayados?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡No te dejan respirar ni cuando vas a tomar agua! Achican la defensa todos juntos para dejarte en offside y La Bruja Verón te pica por atrás mientras el arquero todavía acomoda la barrera.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Es tu primer paso en la Línea Histórica, pibe. Jugá con inteligencia, no regales ni un centímetro y mostrales que este mazo nuevo tiene sangre de potrero. ¡A la cancha!',
      },
    ],
  },
  {
    seasonId: 'vel-1970',
    decade: 1970,
    clubId: 'vel',
    headline: 'La Pólvora de Liniers: Bianchi y Willington',
    eraBadge: '1970 · Paso 2 de 8',
    historicalFact:
      'Con el legado del Nacional 68 fresco, Vélez peleó los primeros años 70 con la pegada mágica de Daniel Willington y la máquina de hacer goles llamada Carlos Bianchi.',
    picardiaNote:
      'Contaba el Negro Willington que no necesitaba correr diez kilómetros si con un pase de cuarenta metros dejaba a Bianchi mano a mano frente al arquero.',
    featuredIcons: ['DT Andrés Prieto', 'Carlos Bianchi', 'Daniel Willington'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'calido',
        backdrop: 'stadium_sepia',
        dialogue:
          'Nos vamos para Liniers, pibe. En los primeros años 70 Vélez tenía a un delantero que metía miedo en cada área chica: un flaco tranquilo pero letal llamado Carlos Bianchi.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'kitchen_table',
        dialogue:
          '¿Bianchi de jugador? ¡Yo lo conocía nada más que como el Virrey ganador de Copas! ¿En serio metía tantos goles de pibe?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡Un animal del área! Y encima atrás suyo caminaba la cancha Daniel Willington, que te la ponía con la mano desde la mitad de la cancha para no transpirar de más. "El famoso tiro libre del Cordobés", le decían.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'epico',
        backdrop: 'stadium_sepia',
        dialogue:
          'Si le dejás espacio en el área a Carlitos te vacuna sin avisar. Apretá la marca desde el arranque y buscá los espacios por afuera. ¡Vamos que el Amalfitani ya ruge!',
      },
    ],
  },
  {
    seasonId: 'rac-1970',
    decade: 1970,
    clubId: 'rac',
    headline: 'La Herencia del Equipo de José en el Cilindro',
    eraBadge: '1970 · Paso 3 de 8',
    historicalFact:
      'Juan José Pizzuti había convertido al Cilindro en templo mundial y en los 70 Racing mantuvo su identidad brava con Roberto Perfumo, Carlos Squeo y el Bocha Maschio.',
    picardiaNote:
      'En Avellaneda decían que enfrentar al Mariscal Perfumo era como intentar pasar una pared de ladrillo que además salía jugando con la cabeza levantada.',
    featuredIcons: ['DT Juan José Pizzuti', 'Roberto Perfumo', 'Carlos Squeo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'emocion',
        backdrop: 'duo_intro',
        dialogue:
          'Entramos al Cilindro de Avellaneda, Mateo. Ese cemento todavía vibraba con el recuerdo del Equipo de José campeón del mundo del 67, el primer argentino en tocar esa cima.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'stadium_sepia',
        dialogue:
          '¡El Mariscal Perfumo atrás! Mi viejo siempre dice que era tan elegante como áspero para marcar.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Tenía dos velocidades: elegante con la pelota y terremoto cuando ibas al choque! En el Cilindro te aplauden un caño hermoso, pero si entrás blandito a la dividida te pasan por arriba como tren de carga.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'epico',
        backdrop: 'stadium_sepia',
        dialogue:
          'Guardate un buen atacante para romper la línea del Mariscal y no regales tu arco al principio. ¡Demostrá carácter en Avellaneda!',
      },
    ],
  },
  {
    seasonId: 'nob-1970',
    decade: 1970,
    clubId: 'nob',
    headline: 'La Lepra Campeona en Arroyito (Metro 1974)',
    eraBadge: '1970 · Paso 4 de 8',
    historicalFact:
      'El 2 de junio de 1974, Newell’s empató 2-2 un clásico infernal en cancha de Central y gritó su primer campeón de AFA bajo la batuta de Juan Carlos Montes.',
    picardiaNote:
      'Cuando Zanabria clavó ese zurdazo inolvidable al ángulo, medio Parque Independencia salió corriendo por Boulevard Oroño sin saber ni dónde había dejado la campera.',
    featuredIcons: ['DT Juan Carlos Montes', 'Mario Zanabria', 'Jorge Valdano'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'emocion',
        backdrop: 'coloso_menu',
        dialogue:
          '¡Agarrate porque viajamos a Rosario, Mateo! El Newell’s del 74 tenía un fútbol atrevido, juvenil y picante: Obberti, Santamaría, el Tolo Gallego, Jorge Valdano... ¡y la zurda de Mario Zanabria!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_emocion',
        dialogue:
          '¿Posta dieron la vuelta olímpica en la cancha de Central? ¡La cargada que habrá sido al lunes siguiente en los bares de Rosario!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡No sabés lo que fue esa tarde del 2 de junio! Iban perdiendo 2-0 y cuando Zanabria la clavó en el ángulo desde afuera del área, un colega mío rosarino tiró el sombrero por el balcón de la cabina y nunca más lo bajó.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'coloso_menu',
        dialogue:
          'Juegan al toque corto y te marean si les dejás armar paredes en el medio. Cortales el circuito de Zanabria y salí rápido de contra. ¡Se juega en el Coloso!',
      },
    ],
  },
  {
    seasonId: 'carp-1970',
    decade: 1970,
    clubId: 'carp',
    headline: 'La Máquina del 75 y el Fin de los 18 Años',
    eraBadge: '1970 · Paso 5 de 8',
    historicalFact:
      'Ángel Labruna asumió en 1975 para romper la racha más larga sin títulos de River, ganando el Metro y el Nacional con Fillol, Passarella, Merlo, J.J. López y el Beto Alonso.',
    picardiaNote:
      'En los pasillos del Monumental contaban que cuando Labruna se sentaba en el banco, ya ganaba medio partido por presencia: conocía cada centímetro del área rival.',
    featuredIcons: ['DT Ángel Labruna', 'Norberto Alonso', 'Daniel Passarella'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'emocion',
        backdrop: 'press_70s_radio',
        dialogue:
          '¡Año 1975 en Núñez, Mateo! Pasaron dieciocho largos años sin vueltas olímpicas hasta que volvió el ídolo eterno, Ángel Labruna, y devolvió la sonrisa a todo River Plate.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'stadium_sepia',
        dialogue:
          'Fillol en el arco, Passarella atrás, Mostaza Merlo en el medio y el Beto Alonso adelante... ¡prácticamente medio campeón del mundo del 78 junto!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Y Labruna tenía una picardía de vestuario tremenda! Antes de pisar la cancha adversaria se tapaba la nariz mirando el banco rival y les hacía creer a sus jugadores que ya tenían el partido ganado desde la entrada en calor.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista acreditado',
        mood: 'epico',
        backdrop: 'press_70s_radio',
        dialogue:
          'Atento con los tiros libres de Passarella y los tacos del Beto. Tenés con qué hacerle fuerza si golpeás en el momento justo. ¡Saltá al Monumental!',
      },
    ],
  },
  {
    seasonId: 'cabj-1970',
    decade: 1970,
    clubId: 'cabj',
    headline: 'La Mística del Toto Lorenzo y América',
    eraBadge: '1970 · Paso 6 de 8',
    historicalFact:
      'Juan Carlos Lorenzo transformó a Boca entre 1976 y 1978 en una máquina competitiva: bicampeón de Libertadores (77 y 78) y campeón del mundo en Alemania.',
    picardiaNote:
      'El Toto tenía carpetas secretas hasta de lo que cenaba el lateral rival. Y en los penales del Centenario del 77, el Loco Gatti se puso frente a Vanderley y le adivinó el alma.',
    featuredIcons: ['DT Juan Carlos Lorenzo', 'Hugo Gatti', 'Roberto Mouzo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de copas',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Cuidado con este Boca del Toto Lorenzo, pibe! Venían de ganarle una final inolvidable a River en el 76 bajo la neblina y después salieron a conquistar América y el mundo entero.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡El Loco Gatti saliendo a jugar casi de líbero con la vincha puesta! Y encima Mouzo, Suñé y Felman... ¿qué inventaba el Toto en los entrenamientos?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'El Toto era un zorro viejo: mandaba a regar un solo sector de la cancha para frenar al wing rápido rival, y tenía libretas secretas con cada maña de los arqueros brasileños antes de la final del 77.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de copas',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Va a ser una guerra táctica a 30 puntos de Gol. Si perdés la paciencia en defensa te madrugan de contragolpe. ¡Cabeza fría y corazón caliente!',
      },
    ],
  },
  {
    seasonId: 'carc-1970',
    decade: 1970,
    clubId: 'carc',
    headline: 'Timoteo Griguol, la Palomita y el Matador',
    eraBadge: '1970 · Paso 7 de 8',
    historicalFact:
      'Rosario Central conquistó los Nacionales 1971 y 1973. De la palomita de Aldo Pedro Poy en el Monumental al fútbol dinámico y goleador de Carlos Timoteo Griguol con Mario Kempes.',
    picardiaNote:
      'Cada 19 de diciembre los hinchas canallas siguen recreando la palomita de Poy en cualquier rincón del planeta: es probablemente el gol más festejado del folklore argentino.',
    featuredIcons: ['DT Carlos Timoteo Griguol', 'Mario Kempes', 'Aldo Pedro Poy'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'emocion',
        backdrop: 'arroyito_menu',
        dialogue:
          'Entramos a un Gigante de Arroyito que tiembla hasta los cimientos, Mateo. En el 71 y el 73 Rosario Central demostró que en el interior también se cocinaban campeones enormes.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista paternal',
        mood: 'calido',
        backdrop: 'press_70s_radio',
        dialogue:
          'Timoteo Griguol era un maestro de la vida: les enseñaba hasta a ahorrar plata y comprarse su casa antes que el auto. ¡Pero adentro de la cancha metían miedo con Killer, Aimar, Poy y el Matador Mario Kempes!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡La palomita de Aldo Pedro Poy en el Monumental todavía la festejan todos los 19 de diciembre! Y Kempes de zurda era imparable...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'arroyito_menu',
        dialogue:
          'Paso 7 de 8: si sobrevivís al rugido de Arroyito, te queda un solo escalón para coronar la década del 70. ¡A dejarlo todo!',
      },
    ],
  },
  {
    seasonId: 'cai-1970',
    decade: 1970,
    clubId: 'cai',
    headline: 'Final de Década: El Rey de Copas Tetracampeón',
    eraBadge: '1970 · Final de Década (8 de 8)',
    historicalFact:
      'Independiente ganó las Copas Libertadores de 1972, 1973, 1974 y 1975, además del Nacional 77 con ocho jugadores frente a Talleres en Córdoba.',
    picardiaNote:
      'En Córdoba en enero del 78, con tres expulsados y todo en contra, Pastoriza reunió a ocho leones y Bochini tiró la pared imposible: "Sean hombres y jueguen al fútbol".',
    featuredIcons: ['DT José Omar Pastoriza', 'Ricardo Bochini', 'Daniel Bertoni'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista mayor',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          'Llegamos al jefe final de los años 70, Mateo... ¡sacate el sombrero! Enfrente tenés al Independiente del Pato Pastoriza y Ricardo Enrique Bochini, el Rey de Copas tetracampeón de América.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'stadium_sepia',
        dialogue:
          '¿Cómo hicieron para ganar esa final en Córdoba del 77 con ocho jugadores contra once y perdiendo 2-1 faltando siete minutos?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista emocionado',
        mood: 'emocion',
        backdrop: 'kitchen_table',
        dialogue:
          'Porque Pastoriza los miró a los ojos y les dijo: "Vayan, sean hombres y jueguen al fútbol". Y el Bocha metió una pared mágica con Bertoni que silenció al estadio entero. Esa noche entendí que la mística existe.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista mayor',
        mood: 'epico',
        backdrop: 'stadium_sepia',
        dialogue:
          'Si tumbás al Rey de Copas en esta final, cerrás los años 70 y guardás la Copa Tablón y Radio en nuestra vitrina. ¡Que empiece la final!',
      },
    ],
  },

  // ======================== 1980s (8 Clubs in Historical Order) ========================
  {
    seasonId: 'vel-1980',
    decade: 1980,
    clubId: 'vel',
    headline: 'El Carácter Fortinero del Coco y el Tigre',
    eraBadge: '1980 · Paso 1 de 8',
    historicalFact:
      'En los años 80 Vélez consolidó una cantera tremenda y equipos aguerridos con Alfio Basile, Carlos Ischia y la llegada goleadora de Ricardo Gareca.',
    picardiaNote:
      'El Coco Basile decía que a Liniers había que ir con los tapones bien lustrados y la voz ronca, porque ahí nadie regalaba ni un lateral.',
    featuredIcons: ['DT Alfio Basile', 'Ricardo Gareca', 'Mario Lucca'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de los 80',
        mood: 'calido',
        backdrop: 'living_80s_worldcup',
        dialogue:
          '¡Arrancamos los ochenta en el Amalfitani! Acá empezó a forjarse el carácter duro de Vélez con el Coco Basile en el banco, Mario Lucca atrás y el Tigre Gareca metiendo goles de cabeza y zurda.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Con voz ronca y saco cruzado dirigía el Coco! Me imagino la charla técnica antes de salir a la cancha...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Decía "tengo un equipo de hombres, nene" y con eso ya les inflaba el pecho a los pibes de inferiores. No te regalan ni un lateral en Liniers.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de los 80',
        mood: 'epico',
        backdrop: 'living_80s_worldcup',
        dialogue:
          'Primer escalón del Capítulo 2. Afiná la puntería y arrancá firme en la Línea Histórica de los 80. ¡Vamos!',
      },
    ],
  },
  {
    seasonId: 'edlp-1980',
    decade: 1980,
    clubId: 'edlp',
    headline: 'El Mediocampo de Lujo del Doctor (1982–83)',
    eraBadge: '1980 · Paso 2 de 8',
    historicalFact:
      'Antes de agarrar la Selección campeona del 86, Carlos Bilardo armó un Estudiantes exquisito con cuatro números 10: Sabella, Trobbiani, Ponce y Russo campeón 82 y 83.',
    picardiaNote:
      'A los que acusaban a Bilardo de defensivo, Horacio siempre les mostraba el video del 82: cuatro enganches tocando de primera mientras el Doctor gritaba por la hidratación y el alfiler.',
    featuredIcons: ['DT Carlos Bilardo', 'Alejandro Sabella', 'Miguel Ángel Russo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo del 82',
        mood: 'calido',
        backdrop: 'kitchen_table',
        dialogue:
          '¡Mirá bien este equipo, Mateo! Todo el mundo repite que Bilardo solo pensaba en defender, pero en este Estudiantes del 82 juntó a Sabella, Trobbiani, el Bocha Ponce y Miguelito Russo. ¡Un ballet con dientes apretados!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'duo_intro',
        dialogue:
          '¡Cuatro enganches juntos! Y me contaron que el Doctor les medía hasta los gramos antes de entrenar y escondía códigos en los botines...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Tenía mil cábalas! Si ganaban escuchando un cassette en el micro, repetía la misma canción cincuenta viajes seguidos aunque el plantel supiera hasta las propagandas de memoria.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Testigo del 82',
        mood: 'epico',
        backdrop: 'living_80s_worldcup',
        dialogue:
          'De acá salieron el Tata Brown y el propio Doctor rumbo a levantar la Copa en México 86. ¡Respeto total en la mitad de la cancha!',
      },
    ],
  },
  {
    seasonId: 'rac-1980',
    decade: 1980,
    clubId: 'rac',
    headline: 'De Volver de la B a la Supercopa en el Mineirão',
    eraBadge: '1980 · Paso 3 de 8',
    historicalFact:
      'Racing sufrió el ascenso pero renació con el Coco Basile en 1988, ganando la primera Supercopa Sudamericana en Brasil con Rubén Paz, Colombatti y Costas.',
    picardiaNote:
      'Cuando Rubén Paz acomodaba la pelota en un tiro libre, el Cilindro entero dejaba de respirar: sabían que iba directo al ángulo.',
    featuredIcons: ['DT Alfio Basile', 'Rubén Paz', 'Walter Fernández'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'emocion',
        backdrop: 'duo_emocion',
        dialogue:
          'Si querés entender qué es levantarse después de tocar fondo en el fútbol argentino, mirá a este Racing del 88. Volvió de la B y el Coco Basile lo sacó campeón de América en la primera Supercopa.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Con el Pato Fillol en el arco, Costas matándose atrás y Rubén Paz tirando tiros libres! Qué equipazo.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'living_80s_worldcup',
        dialogue:
          'En el Cilindro decían que cuando Rubén Paz besaba la pelota antes de un tiro libre al borde del área, la barrera rival ya empezaba a mirar al arquero pidiendo perdón.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Avellaneda',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          '¡Ojo con los remates de media distancia de la Academia! Defendé firme el medio y salí a buscar la victoria.',
      },
    ],
  },
  {
    seasonId: 'cabj-1980',
    decade: 1980,
    clubId: 'cabj',
    headline: 'El Metropolitano 81 de Diego y Brindisi',
    eraBadge: '1980 · Paso 4 de 8',
    historicalFact:
      'En 1981 Boca rompió el mercado incorporando a Diego Maradona y ganó un Metropolitano inolvidable de la mano de Silvio Marzolini y Miguel Ángel Brindisi.',
    picardiaNote:
      'En aquel famoso 3-0 bajo la lluvia frente a River, Diego dejó gateando a Fillol y a Tarantini en una baldosa barrosa. Puro potrero con cámara lenta.',
    featuredIcons: ['DT Silvio Marzolini', 'Diego Maradona', 'Jorge Comas'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista en La Bombonera',
        mood: 'emocion',
        backdrop: 'living_80s_worldcup',
        dialogue:
          '¡Preparate la bufanda, Mateo, porque toca enfrentar al Boca de 1981! Ese año Diego se puso la azul y oro y cada domingo La Bombonera parecía un carnaval eterno.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'emocion',
        backdrop: 'duo_intro',
        dialogue:
          '¡Ese gol bajo el diluvio contra River dejándolos desparramados en el barro! Lo vi mil veces en videos y sigue pareciendo de otro planeta.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Y ojo con la dupla con Miguel Ángel Brindisi: se entendían de memoria con una mirada pícara y te dejaban pintado mientras Silvio Marzolini fumaba tranquilo en el banco.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista en La Bombonera',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Te dan vuelta un partido en un parpadeo si te dormís. ¡A jugar el partido más concentrado de tu campaña!',
      },
    ],
  },
  {
    seasonId: 'carp-1980',
    decade: 1980,
    clubId: 'carp',
    headline: 'River 1986: Campeón de América y del Mundo',
    eraBadge: '1980 · Paso 5 de 8',
    historicalFact:
      'Con la pelota naranja en La Bombonera y la copa intercontinental en Tokio, el River del Bambino Veira arrasó 1986 con Ruggeri, Gallego, Alonso, Francescoli y Alzamendi.',
    picardiaNote:
      'El Bambino tenía sus frases de pizarrón y su "¡belleza, nene!", pero ese equipo de Ruggeri y el Tolo Gallego no te dejaba respirar ni en los laterales.',
    featuredIcons: ['DT Héctor Veira', 'Oscar Ruggeri', 'Américo Gallego'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Enviado a Tokio 86',
        mood: 'calido',
        backdrop: 'duo_intro',
        dialogue:
          '¡Qué año fue 1986 para los argentinos! En junio festejamos México con la Selección y en diciembre este River del Bambino Veira coronó el año perfecto levantando la Intercontinental en Tokio.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          '¡La famosa tarde de la pelota naranja con dos goles del Beto Alonso! ¿Es verdad que el Bambino les decía "la base está" antes de cada final?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'locker_room_tunnel',
        dialogue:
          '¡Y "belleza, nene"! Pero detrás de la risa del Bambino había fierros de verdad: Ruggeri, el Tolo Gallego, Alzamendi... si te distraés un segundo, te pintan la cara.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Enviado a Tokio 86',
        mood: 'epico',
        backdrop: 'stadium_2000s_night',
        dialogue:
          'Estás en la mitad del camino de los 80. ¡Mostrá por qué tu plantel puede jugarle de igual a igual al campeón del mundo!',
      },
    ],
  },
  {
    seasonId: 'carc-1980',
    decade: 1980,
    clubId: 'carc',
    headline: 'La Sinfónica de Don Ángel Tulio Zof (1986/87)',
    eraBadge: '1980 · Paso 6 de 8',
    historicalFact:
      'Rosario Central logró una proeza única en Argentina: ascender de la B y, acto seguido, consagrarse campeón de Primera División 1986/87 bajo el mando de Ángel Tulio Zof.',
    picardiaNote:
      'Don Ángel decía con tonada pausada que el fútbol era simple si tenías al Patón Bauza tirando penales y a Omar Palma manejando los tiempos como reloj suizo.',
    featuredIcons: ['DT Ángel Tulio Zof', 'Edgardo Bauza', 'Roberto Gasparini'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'emocion',
        backdrop: 'arroyito_menu',
        dialogue:
          'Volvemos a Rosario, Mateo, para una hazaña que no tiene igual en la historia del planeta: Don Ángel Zof agarró a Central recién subido de la B y al torneo siguiente lo sacó campeón de Primera.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'living_80s_worldcup',
        dialogue:
          '¿Recién ascendido y campeón al toque? ¡Eso suena imposible hoy en día! ¿Cómo jugaba ese equipo?',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Le decían La Sinfónica porque tocaban de memoria: el Negro Palma manejaba los tiempos como reloj suizo, Gasparini metía magia y el Patón Bauza te clavaba penales tan fuertes que rompían la red.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista federal',
        mood: 'epico',
        backdrop: 'arroyito_menu',
        dialogue:
          'Arroyito no perdona la tibieza. ¡Salí decidido a marcar territorio desde el primer minuto!',
      },
    ],
  },
  {
    seasonId: 'cai-1980',
    decade: 1980,
    clubId: 'cai',
    headline: 'Paladar Negro y Campeón del Mundo 1984',
    eraBadge: '1980 · Paso 7 de 8',
    historicalFact:
      'Con Jorge Solari primero y Pastoriza después, Independiente brilló con un mediocampo lírico: Bochini, Marangoni, Burruchaga y Giusti, venciendo al Liverpool en Tokio.',
    picardiaNote:
      'Cuando Percudani picó al vacío en Japón tras el pase de Marangoni, Horacio tiró la taza de café en la redacción de puro festejo.',
    featuredIcons: ['DT Jorge Solari', 'Hugo Villaverde', 'Jorge Burruchaga'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Tokio',
        mood: 'emocion',
        backdrop: 'press_70s_radio',
        dialogue:
          '¡Anteúltima parada de los 80 y qué espectáculo tenés enfrente! El Independiente de 1984 que fue a Tokio y le dio cátedra de fútbol al gigante Liverpool de Inglaterra.',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Villaverde y Trossero atrás, Giusti, Marangoni, el Bocha y Burruchaga en el medio... ¡ese mediocampo parece una selección entera!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'duo_emocion',
        dialogue:
          'Cuando Percudani picó solo en Japón y metió ese gol, tiré la taza de café en la redacción y abracé al cadete de la emoción. Paladar negro puro: te esconden la pelota con paredes cortas.',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de Tokio',
        mood: 'epico',
        backdrop: 'locker_room_tunnel',
        dialogue:
          'Paso 7 de 8: ganás este duelo de alto vuelo y vas por la final de los años 80. ¡No regales el mediocampo!',
      },
    ],
  },
  {
    seasonId: 'nob-1980',
    decade: 1980,
    clubId: 'nob',
    headline: 'Final de Década: El Semillero Campeón de Yudica',
    eraBadge: '1980 · Final de Década (8 de 8)',
    historicalFact:
      'Newell’s Old Boys ganó el campeonato 1987/88 con José Yudica y un plantel íntegramente formado en sus divisiones inferiores, semillero de figuras como Martino, Sensini, Balbo y Batistuta.',
    picardiaNote:
      'Contaba el Tata Martino que se conocían tanto desde los doce años en Bella Vista que podían pasarse la pelota hasta con las luces del estadio apagadas.',
    featuredIcons: ['DT José Yudica', 'Gabriel Batistuta', 'Abel Balbo'],
    beats: [
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de cierre',
        mood: 'emocion',
        backdrop: 'coloso_menu',
        dialogue:
          'Cerramos los años 80 en el Parque Independencia, Mateo, con una obra de arte única en el planeta: ¡el Newell’s campeón 87/88 del Piojo Yudica, cien por ciento pibes criados en sus inferiores!',
      },
      {
        speaker: 'nieto',
        speakerName: 'Mateo',
        speakerRole: 'El nieto',
        mood: 'calido',
        backdrop: 'duo_intro',
        dialogue:
          '¡Todo el equipo de la cantera! Martino, Sensini, Llop, Balbo y un tal Gabriel Batistuta que recién empezaba...',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista pícaro',
        mood: 'picaro',
        backdrop: 'kitchen_table',
        dialogue:
          'Me contaba el Tata que se conocían tanto desde los doce años que podían jugar con los ojos vendados. ¡Hasta se sabían qué pie usaba el compañero para atarse los cordones!',
      },
      {
        speaker: 'abuelo',
        speakerName: 'Abuelo Horacio',
        speakerRole: 'Cronista de cierre',
        mood: 'epico',
        backdrop: 'duo_emocion',
        dialogue:
          'Final de capítulo, Mateo: vencé a esta generación inolvidable y llevate el Trofeo México y Potrero a nuestra vitrina. ¡Vamos con todo!',
      },
    ],
  },
];
