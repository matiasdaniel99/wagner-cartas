import { PlayerCardTemplate } from '../types/game';

const FREE_RULE = {
  type: 'free' as const,
  label: 'Compra libre',
};

const CLASSIC_DT_DESCRIPTION =
  'Táctica Clásica (1 Aura): sumá +1 Armadura al DT o infligí 1 daño directo por turno.';

export const KIOSCO_EXTRA_DTS: PlayerCardTemplate[] = [
  {
    id: 'kiosco-dt-kudelka',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 2,
    name: 'Frank Darío Kudelka',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'rara',
    historicalNote:
      'Arquitecto de equipos protagonistas en Santa Fe, Córdoba, Rosario y Parque Patricios con fútbol vertical y presión alta.',
    biography: {
      bio: 'Entrenador santafesino de sólida trayectoria en Primera División y ascenso. Dejó campañas recordadas devolviendo a Unión y Talleres a la élite, clasificando a Newell’s a copas y peleando títulos en Huracán y Universidad de Chile.',
      trayectoria:
        'Boca Unidos · Unión de Santa Fe · Instituto · Huracán · Talleres de Córdoba · Universidad de Chile · Newell’s Old Boys · Lanús.',
      palmares:
        'Campeón Primera B Nacional invicto 2016 y ascenso con Talleres · Ascenso 2011 con Unión · Subcampeón de Liga con Huracán y U. de Chile.',
      potreroFact:
        'Ordena la presión desde la raya con la Táctica Clásica de 1 Aura.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-zielinski',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 3,
    name: 'Ricardo Zielinski',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'El Ruso: maestro del orden táctico, protagonista de la histórica Promoción 2011 con Belgrano y campañas épicas en Tucumán y La Plata.',
    biography: {
      bio: 'Técnico pragmático y cerebral, especialista en construir equipos rocosos, solidarios y letales de pelota parada y contragolpe. Ídolo eterno de Belgrano, llevó a Atlético Tucumán a cuartos de Libertadores y devolvió mística copera a Estudiantes.',
      trayectoria:
        'Ituzaingó · Defensa y Justicia · Chacarita · Patronato · Belgrano · Racing Club · Atlético Tucumán · Estudiantes LP · Nacional (Uruguay) · Independiente · Lanús.',
      palmares:
        'Histórico ascenso a Primera 2011 con Belgrano · Ascenso 2008/09 con Chacarita · Subcampeón Copa Argentina 2017 con Atlético Tucumán.',
      potreroFact:
        'Con el Ruso en el banco cada punto de Armadura pesa como cemento armado.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 350,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-berti',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 4,
    name: 'Alfredo Berti',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'rara',
    historicalNote:
      'Discípulo bielsista nacido en el Coloso: heredó el Newell’s campeón 2013 y condujo a Independiente Rivadavia al histórico ascenso a Primera.',
    biography: {
      bio: 'Exvolante central campeón con Newell’s en los noventa y entrenador de fuerte identidad ofensiva. Dirigió a la Lepra rosarina tras la salida de Martino, realizó grandes campañas en Argentinos Juniors y logró ascender con Independiente Rivadavia.',
      trayectoria:
        'Newell’s Old Boys (2013–2014) · Aldosivi · Independiente Rivadavia · Argentinos Juniors · Belgrano · Central Córdoba (SdE) · Sportivo Luqueño · Barracas Central.',
      palmares:
        'Campeón Primera Nacional 2023 y ascenso histórico con Independiente Rivadavia · Ascenso con Argentinos Juniors (coordinación/ciclo) y campañas de Copa.',
      potreroFact:
        'Fiel a la escuela rosarina: intensidad constante y pelota al pie desde el banco.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-sanguinetti',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 5,
    name: 'Javier Sanguinetti',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'rara',
    historicalNote:
      'El Archu: ídolo histórico de Banfield con más de 400 partidos como jugador y finalista nacional como entrenador del Taladro.',
    biography: {
      bio: 'Símbolo eterno de Banfield tanto dentro de la cancha como desde la raya. Tras acompañar a Julio César Falcioni en grandes campañas, llevó a Banfield a la final de la Copa Diego Maradona 2020 y también dirigió en Paraguay y Rosario.',
      trayectoria:
        'Sol de América · Sportivo Luqueño · Banfield · Newell’s Old Boys · Sarmiento de Junín.',
      palmares:
        'Subcampeón Copa Diego Maradona 2020 con Banfield · Clasificación a Copa Sudamericana con Newell’s y campañas coperas en Paraguay.',
      potreroFact:
        'Transmite oficio de zaguero histórico y orden táctico al plantel en cada turno.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 300,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-crespo',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 6,
    name: 'Hernán Crespo',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'Valdanito en el banco: fútbol audaz y ofensivo para conquistar la Copa Sudamericana 2020 con Defensa y Justicia, el Paulistão y la Champions de Asia.',
    biography: {
      bio: 'Goleador legendario de River, Europa y la Selección Argentina que trasladó su ambición ofensiva al banco de suplentes. Transformó a Defensa y Justicia en campeón continental, dirigió al São Paulo y coronó en Qatar y Emiratos Árabes.',
      trayectoria:
        'Modena · Banfield · Defensa y Justicia · São Paulo · Al-Duhail · Al-Ain.',
      palmares:
        'Copa Sudamericana 2020 (Defensa y Justicia) · Campeonato Paulista 2021 (São Paulo) · Liga y Copas de Qatar (Al-Duhail) · AFC Champions League 2023/24 (Al-Ain).',
      potreroFact:
        'Equipo corto y audaz: siempre mira el arco rival con 1 punto de daño táctico.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-beccacece',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 7,
    name: 'Sebastián Beccacece',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'Energía inagotable al borde del campo: subcampeón de Liga y campeón de la Recopa Sudamericana 2021 con Defensa y Justicia.',
    biography: {
      bio: 'Entrenador rosarino obsesivo por la presión alta, la salida limpia y el juego asociado. Tras brillar junto a Jorge Sampaoli en Chile y la Selección, condujo las etapas más gloriosas de Defensa y Justicia y dirigió a Independiente, Racing, Elche y Ecuador.',
      trayectoria:
        'Universidad de Chile · Defensa y Justicia · Independiente · Racing Club · Elche · Selección de Ecuador.',
      palmares:
        'Recopa Sudamericana 2021 y subcampeón Superliga 2018/19 (Defensa y Justicia) · Como asistente: Copa América 2015 y Copa Sudamericana 2011.',
      potreroFact:
        'No para de dar indicaciones los 90 minutos: potencia al máximo cada punto de Aura.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-gorosito',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 8,
    name: 'Néstor "Pipo" Gorosito',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'Puro lirismo de potrero: campeón con Tigre en 2019, Olimpia en Paraguay y el técnico que sorprendió a América eliminando a Boca con Alianza Lima.',
    biography: {
      bio: 'Exenganche exquisito de San Lorenzo y la Selección que llevó la simpleza y el buen gusto del fútbol argentino a los bancos de suplentes. Campeón histórico con Tigre en Córdoba, campeón en Paraguay y protagonista de gestas coperas.',
      trayectoria:
        'Nueva Chicago · San Lorenzo · Lanús · Rosario Central · Argentinos Juniors · River Plate · Xerez · Tigre · Almería · San Martín (SJ) · Olimpia · Gimnasia LP · Colón · Alianza Lima.',
      palmares:
        'Copa de la Superliga 2019 (Tigre) · Torneo Clausura 2020 (Olimpia) · Ascenso 2014 con Argentinos Juniors.',
      potreroFact:
        'Confía en el talento de los que saben con la pelota y ordena la cancha sin vueltas.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-troglio',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 9,
    name: 'Pedro Troglio',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'Subcampeón mundialista 1990, ídolo eterno de Gimnasia LP y técnico multicampeón en Honduras y el fútbol argentino.',
    biography: {
      bio: 'Volante de despliegue incansable en la Italia 90 inolvidable de Bilardo y entrenador pasional que marcó épocas en Gimnasia y Esgrima La Plata, Independiente, Tigre, Universitario y un ciclo arrasador en Olimpia de Honduras.',
      trayectoria:
        'Villa Dálmine · Godoy Cruz · Gimnasia LP · Independiente · Cerro Porteño · Argentinos Juniors · Tigre · Universitario (Perú) · Olimpia (Honduras) · San Lorenzo · Instituto · Banfield.',
      palmares:
        '9 Ligas de Honduras y Liga Concacaf 2022 (Olimpia) · Torneo Apertura 2009 (Cerro Porteño) · Ascenso 2012/13 y finalista Copa Argentina 2018 (Gimnasia LP).',
      potreroFact:
        'Corazón y temple mundialista para levantar al equipo en los momentos más bravos.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 350,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-alfaro',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 10,
    name: 'Gustavo Alfaro',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'epica',
    historicalNote:
      'Lechuga: campeón histórico de Sudamericana y Liga con Arsenal, ganador en Boca y constructor de selecciones mundialistas como Ecuador, Costa Rica y Paraguay.',
    biography: {
      bio: 'Estratega rafaelino de vestuario unido, discurso motivador y bloques tácticos casi impenetrables. Dejó huella imborrable en Arsenal de Sarandí, Boca Juniors, Huracán y revolucionó Eliminatorias sudamericanas con Ecuador y Paraguay.',
      trayectoria:
        'Atlético de Rafaela · Patronato · Quilmes · Belgrano · Olimpo · San Lorenzo · Arsenal · Rosario Central · Al-Ahli · Tigre · Gimnasia LP · Huracán · Boca Juniors · Selecciones de Ecuador, Costa Rica y Paraguay.',
      palmares:
        'Copa Sudamericana 2007, Clausura 2012, Copa Argentina 2013 y Supercopa 2012 (Arsenal) · Supercopa 2018 y Superliga 2019/20 (Boca Juniors) · Ascensos con Olimpo y Quilmes.',
      potreroFact:
        'Maestro de la pelota parada y el cerrojo defensivo: la Armadura rinde al doble con Lechuga.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 400,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-pekerman',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 11,
    name: 'José Néstor Pékerman',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'legendaria',
    historicalNote:
      'El Maestro de los juveniles y padre futbolístico de generaciones enteras: tricampeón mundial Sub-20 y guía de Argentina 2006 y Colombia 2014/2018.',
    biography: {
      bio: 'Arquitecto del proyecto juvenil más exitoso de la historia argentina, formando y haciendo debutar a leyendas como Riquelme, Aimar, Cambiasso, Scaloni, Mascherano y Messi. En Colombia devolvió a los cafeteros a cuartos de final de un Mundial.',
      trayectoria:
        'Selección Argentina Sub-20 (1994–2001) · Selección Argentina Mayor (2004–2006) · Toluca · Tigres UANL · Selección de Colombia (2012–2018) · Selección de Venezuela.',
      palmares:
        '3 Copas Mundiales Sub-20 (Qatar 1995, Malasia 1997, Argentina 2001) · 2 Sudamericanos Sub-20 · Histórico quinto puesto y cuartos de final con Colombia en Brasil 2014.',
      potreroFact:
        'Docencia, respeto y juego asociado: el banco más sabio de todo el fútbol argentino.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 500,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-scaloni',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 12,
    name: 'Lionel Scaloni',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'legendaria',
    historicalNote:
      'El hombre de Pujato que devolvió la gloria eterna a la Selección Argentina: Maracaná 2021, Wembley 2022, Lusail 2022 y Miami 2024.',
    biography: {
      bio: 'Formado en Newell’s Old Boys y campeón mundial juvenil en 1997, tomó las riendas de la Selección Argentina en 2018 para forjar la era más gloriosa de la era moderna. Con humildad, versatilidad táctica y unión de grupo, bordó la tercera estrella en Qatar.',
      trayectoria:
        'Sevilla (asistente) · Selección Argentina Sub-20 · Selección Argentina Mayor (2018–actualidad).',
      palmares:
        'Copa Mundial de la FIFA Qatar 2022 · Copas América 2021 y 2024 · Finalissima 2022 · Premio FIFA The Best al Mejor Entrenador 2022 y 2023.',
      potreroFact:
        'La Scaloneta en el banco: cada indicación de 1 Aura ajusta el partido como en Lusail.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 550,
    kioscoUnlockRule: FREE_RULE,
  },
  {
    id: 'kiosco-dt-berizzo',
    clubId: 'dt',
    seasonId: 'kiosco-dt',
    numberInSeason: 13,
    name: 'Eduardo "Toto" Berizzo',
    position: 'Director Técnico',
    aura: 1,
    attack: 0,
    defense: 0,
    effect: 'E0',
    effectDescription: CLASSIC_DT_DESCRIPTION,
    rarity: 'rara',
    historicalNote:
      'El Toto: gloria de Newell’s y River como zaguero, heredero del bielsismo y campeón histórico en Chile con O’Higgins antes de dirigir en La Liga y selecciones.',
    biography: {
      bio: 'Exdefensor campeón de América con Newell’s y multicampeón en River Plate que inició su carrera de técnico como ayudante de Marcelo Bielsa. Como cabeza de grupo ganó el primer título de la historia de O’Higgins, llevó al Celta a semifinales de Europa League y dirigió a Paraguay, Chile y León.',
      trayectoria:
        'Estudiantes LP · O’Higgins · Celta de Vigo · Sevilla · Athletic Club · Selección de Paraguay · Selección de Chile · Club León.',
      palmares:
        'Torneo Apertura 2013 y Supercopa de Chile 2014 (O’Higgins) · Semifinalista de UEFA Europa League y Copa del Rey (Celta de Vigo).',
      potreroFact:
        'Escuela de presión alta y valentía en cada cruce, bien al estilo del Parque.',
    },
    cardKind: 'dt',
    isKioscoCard: true,
    maxCopiesInDeck: 1,
    kioscoPrice: 350,
    kioscoUnlockRule: FREE_RULE,
  },
];
