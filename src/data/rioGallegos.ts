export type PhotoCategory = 'paisajes' | 'ciudad' | 'fauna';

export interface RioPhoto {
  id: string;
  title: string;
  location: string;
  category: PhotoCategory;
  categoryLabel: string;
  description: string;
  src: string;
  alt: string;
  credit: string;
  featured?: boolean;
  isBackdrop?: boolean;
  aspectClass: string;
}

// Fotos reales de Río Gallegos y Santa Cruz obtenidas de Wikimedia Commons
export const RIO_PHOTOS: RioPhoto[] = [
  {
    id: 'atardecer-rg',
    title: 'Atardecer en Río Gallegos',
    location: 'Río Gallegos · Santa Cruz',
    category: 'paisajes',
    categoryLabel: 'Paisajes',
    description: 'El cielo austral prendido fuego en la hora dorada patagónica.',
    src: '/src/assets/real/atardecer_rg.jpg',
    alt: 'Fotografía real de un atardecer sobre Río Gallegos, Santa Cruz',
    credit: 'Wikimedia Commons',
    featured: true,
    isBackdrop: true,
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'ria-marea-baja',
    title: 'La Ría en marea baja',
    location: 'Costanera de Río Gallegos',
    category: 'paisajes',
    categoryLabel: 'Paisajes',
    description: 'La famosa ría donde el paisaje cambia entero cada seis horas.',
    src: '/src/assets/real/ria_marea_baja.jpg',
    alt: 'Fotografía real de la ría de Río Gallegos en marea baja',
    credit: 'Wikimedia Commons / Panoramio',
    featured: true,
    isBackdrop: true,
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'costanera-cartel',
    title: 'Costanera Río Gallegos',
    location: 'Paseo costero',
    category: 'ciudad',
    categoryLabel: 'Ciudad',
    description: 'Clásica foto del cartel en la costanera frente al viento del sur.',
    src: '/src/assets/real/costanera_cartel.jpg',
    alt: 'Cartel real de la costanera de Río Gallegos',
    credit: 'Wikimedia Commons',
    isBackdrop: true,
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'viejo-muelle',
    title: 'Viejo Muelle de la Ría',
    location: 'Costanera histórica',
    category: 'paisajes',
    categoryLabel: 'Paisajes',
    description: 'Postal clásica de la historia portuaria junto a la ría.',
    src: '/src/assets/real/viejo_muelle.jpg',
    alt: 'Viejo muelle en la costanera de Río Gallegos',
    credit: 'Wikimedia Commons / Panoramio',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'faro-cabo-virgenes',
    title: 'Faro Cabo Vírgenes',
    location: 'Inicio de la Ruta 40',
    category: 'paisajes',
    categoryLabel: 'Paisajes',
    description: 'El faro histórico frente al Estrecho de Magallanes y el Atlántico.',
    src: '/src/assets/real/faro_cabo_virgenes.jpg',
    alt: 'Fotografía real del Faro Cabo Vírgenes en Santa Cruz',
    credit: 'Wikimedia Commons',
    isBackdrop: true,
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'laguna-azul',
    title: 'Laguna Azul',
    location: 'Cráter volcánico · Pali Aike',
    category: 'paisajes',
    categoryLabel: 'Paisajes',
    description: 'Agua azul intensa dentro de un antiguo cráter cerca de la ciudad.',
    src: '/src/assets/real/laguna_azul.jpg',
    alt: 'Fotografía real de Laguna Azul, Santa Cruz',
    credit: 'Wikimedia Commons',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'pinguinos-cabo',
    title: 'Pingüinos de Magallanes',
    location: 'Cabo Vírgenes',
    category: 'fauna',
    categoryLabel: 'Fauna',
    description: 'Vecinos simpáticos que vuelven cada primavera a las costas santacruceñas.',
    src: '/src/assets/real/pinguinos_cabo.jpg',
    alt: 'Pingüinos de Magallanes reales en Cabo Vírgenes',
    credit: 'Wikimedia Commons',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'centro-av-roca',
    title: 'Avenida Kirchner / Roca',
    location: 'Centro · Río Gallegos',
    category: 'ciudad',
    categoryLabel: 'Ciudad',
    description: 'El movimiento cotidiano del centro comercial galleguense.',
    src: '/src/assets/real/centro_av_roca.jpg',
    alt: 'Avenida Roca en el centro de Río Gallegos',
    credit: 'Wikimedia Commons',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'gallegos-centro',
    title: 'Calles del Centro',
    location: 'Río Gallegos',
    category: 'ciudad',
    categoryLabel: 'Ciudad',
    description: 'Esquinas amplias, cielo limpio y vida tranquila de capital austral.',
    src: '/src/assets/real/gallegos_centro.jpg',
    alt: 'Vista real del centro de Río Gallegos',
    credit: 'Wikimedia Commons',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'catedral-rg',
    title: 'Catedral Nuestra Señora de Luján',
    location: 'Frente a Plaza San Martín',
    category: 'ciudad',
    categoryLabel: 'Ciudad',
    description: 'Ícono histórico frente a la plaza principal de la ciudad.',
    src: '/src/assets/real/catedral_rg.jpg',
    alt: 'Catedral de Río Gallegos frente a Plaza San Martín',
    credit: 'Wikimedia Commons',
    aspectClass: 'aspect-[16/10]',
  },
];

export const BACKDROP_PHOTOS = RIO_PHOTOS.filter((p) => p.isBackdrop);

export type PhraseTheme = 'todas' | 'viento' | 'paisaje' | 'mate' | 'bienvenida';

export interface RioPhrase {
  id: string;
  text: string;
  author: string;
  theme: Exclude<PhraseTheme, 'todas'>;
  themeLabel: string;
}

export const PHRASE_THEMES: { id: PhraseTheme; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'bienvenida', label: 'Bienvenida' },
  { id: 'viento', label: 'Viento' },
  { id: 'paisaje', label: 'Ría y parque' },
  { id: 'mate', label: 'Mate' },
];

export const RIO_PHRASES: RioPhrase[] = [
  {
    id: 'p1',
    text: 'Acá el frío nunca asusta cuando te reciben con un mate caliente.',
    author: 'Dicho galleguense',
    theme: 'bienvenida',
    themeLabel: 'Bienvenida',
  },
  {
    id: 'p2',
    text: 'En Río Gallegos el cielo es tan gigante que las nubes tienen cancha propia.',
    author: 'Postal austral',
    theme: 'viento',
    themeLabel: 'Viento',
  },
  {
    id: 'p3',
    text: 'Caminar por la ría al atardecer te resetea la cabeza.',
    author: 'Costanera',
    theme: 'paisaje',
    themeLabel: 'Ría y parque',
  },
  {
    id: 'p4',
    text: 'El viento patagónico no molesta: te despeina el estrés.',
    author: 'Humor del sur',
    theme: 'viento',
    themeLabel: 'Viento',
  },
  {
    id: 'p5',
    text: 'Parque Urbano + termo listo = tarde perfecta.',
    author: 'Plan clásico',
    theme: 'paisaje',
    themeLabel: 'Ría y parque',
  },
  {
    id: 'p6',
    text: 'Traé campera, gorro y ganas de sacar mil fotos.',
    author: 'Consejo local',
    theme: 'bienvenida',
    themeLabel: 'Bienvenida',
  },
  {
    id: 'p7',
    text: 'Dulce o amargo, en Santa Cruz el mate siempre se comparte.',
    author: 'Mesa patagónica',
    theme: 'mate',
    themeLabel: 'Mate',
  },
  {
    id: 'p8',
    text: 'La marea sube, la marea baja, y la foto siempre sale distinta.',
    author: 'La Ría',
    theme: 'paisaje',
    themeLabel: 'Ría y parque',
  },
  {
    id: 'p9',
    text: 'Ráfaga de 90 km/h y la gente igual sale a tomar un café al centro.',
    author: '100% real',
    theme: 'viento',
    themeLabel: 'Viento',
  },
  {
    id: 'p10',
    text: 'Foto obligada frente al Arbolito en cada vuelta por el centro.',
    author: 'Clásico local',
    theme: 'bienvenida',
    themeLabel: 'Bienvenida',
  },
  {
    id: 'p11',
    text: 'Tarde de sol en la vereda de casa: tesoro nacional del invierno.',
    author: 'Vida de barrio',
    theme: 'mate',
    themeLabel: 'Mate',
  },
  {
    id: 'p12',
    text: 'Donde la estepa saluda al mar: bienvenido a Río Gallegos.',
    author: 'Santa Cruz',
    theme: 'bienvenida',
    themeLabel: 'Bienvenida',
  },
];

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  fact: string;
}

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 't1',
    question: '¿De qué provincia argentina es capital Río Gallegos?',
    options: ['Chubut', 'Santa Cruz', 'Tierra del Fuego', 'Río Negro'],
    correctIndex: 1,
    fact: 'Capital de Santa Cruz.',
  },
  {
    id: 't2',
    question: '¿Qué faro famoso está a 134 km al sur de la ciudad?',
    options: ['Faro San Jorge', 'Faro Cabo Vírgenes', 'Faro Recalada', 'Faro Querandí'],
    correctIndex: 1,
    fact: '¡Km 0 de la Ruta 40!',
  },
  {
    id: 't3',
    question: '¿Qué cambia el paisaje de la Ría cada pocas horas?',
    options: ['Volcanes', 'Las mareas del mar', 'Cascadas', 'Dunas'],
    correctIndex: 1,
    fact: 'Amplitud de marea gigante.',
  },
  {
    id: 't4',
    question: '¿Cómo se formó Laguna Azul?',
    options: ['Cráter volcánico', 'Una represa', 'Un glaciar', 'Una salina'],
    correctIndex: 0,
    fact: 'Antiguo volcán de Pali Aike.',
  },
  {
    id: 't5',
    question: '¿Dónde suele juntarse la gente a jugar y caminar?',
    options: ['Parque Urbano', 'Iguazú', 'Arrayanes', 'Humahuaca'],
    correctIndex: 0,
    fact: '¡Clásico de la ciudad!',
  },
];

export type PrizeId = 'coins' | 'medal' | 'postcard' | 'mate-voucher';

export interface PrizeOption {
  id: PrizeId;
  title: string;
  subtitle: string;
  description: string;
  coinAmount?: number;
  highlight: string;
}

export const PRIZE_OPTIONS: PrizeOption[] = [
  {
    id: 'coins',
    title: '1.000 Monedas del Juego',
    subtitle: 'Tesoro Patagónico',
    description: 'Se acreditan ya mismo en tu perfil de ganador.',
    coinAmount: 1000,
    highlight: '+1.000 monedas',
  },
  {
    id: 'medal',
    title: 'Medalla del Viento',
    subtitle: 'Insignia Dorada',
    description: 'Insignia exclusiva de Explorador del Sur.',
    highlight: 'Edición especial',
  },
  {
    id: 'postcard',
    title: 'Postal VIP',
    subtitle: 'Recuerdo con tu nombre',
    description: 'Lista para guardar o imprimir.',
    highlight: 'Con tu nombre',
  },
  {
    id: 'mate-voucher',
    title: 'Vale de Mate y Medialunas',
    subtitle: 'Premio simbólico',
    description: 'Válido frente a la ría con quien elijas.',
    highlight: 'Cupón único',
  },
];
