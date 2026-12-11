export type PromoCategory = 'bonos' | 'cashback' | 'especiales';

export interface PromoItem {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  category: PromoCategory;
  badge: string;
  featured?: boolean;
  ctaLabel: string;
}

export const PROMO_CATEGORIES: ReadonlyArray<{
  id: 'all' | PromoCategory;
  label: string;
}> = [
  { id: 'all', label: 'Todas' },
  { id: 'bonos', label: 'Bonos' },
  { id: 'cashback', label: 'Cashback' },
  { id: 'especiales', label: 'Especiales' },
];

export const OFFICIAL_PROMOS: ReadonlyArray<PromoItem> = [
  {
    id: 'la-gran-navidad-de-animalitos',
    title: 'La Gran Navidad de Animalitos: 100 REF diarios',
    description:
      'Del 14 al 31 de diciembre de 2026 (excepto el 25), cada ticket válido de Animalitos jugado con saldo real genera 1 participación automática por 10 premios diarios de 10 REF en saldo de bono.',
    url: 'https://m.parley.la/animalitos.php',
    imageUrl: '/assets/brand/banner-gran-navidad-animalitos.webp',
    category: 'bonos',
    badge: '14–31 Dic · 100 REF/día',
    featured: true,
    ctaLabel: 'Jugar en Taquilla',
  },
  {
    id: 'aguinaldo-parley-2026',
    title: 'Aguinaldo Parley: más de 200 premios',
    description:
      'Participa en el sorteo navideño de Parley con más de 200 premios activos durante la temporada decembrina.',
    url: 'https://promo.parley.la/aguinaldo-parley-2026.html',
    imageUrl:
      'https://imagedelivery.net/JbZV-s9lWe345kCaod3GZg/banner-navideo-dorado-de-aguinaldo-parley-1_20261202105059.png/public',
    category: 'bonos',
    badge: 'Navidad · Activa',
    featured: true,
    ctaLabel: 'Ver promoción',
  },
  {
    id: 'bono-bienvenida',
    title: 'Bono 100% de bienvenida',
    description:
      'Duplica tu primer depósito al registrarte en Parley y aprovecha tu saldo promocional hasta Bs. 20.000.',
    url: 'https://promo.parley.la/#terminos/bono-bienvenida',
    imageUrl: 'https://iili.io/oFqtmdv.jpg',
    category: 'bonos',
    badge: 'Hasta Bs. 20.000',
    featured: true,
    ctaLabel: 'Ver términos',
  },
  {
    id: 'lunes-de-abonos',
    title: 'Bono Lunes de Abonos',
    description:
      'Arranca la semana con un 20% extra en tus recargas de los lunes para seguir jugando en tus sorteos favoritos.',
    url: 'https://promo.parley.la/#terminos/lunes-de-abonos',
    imageUrl: 'https://iili.io/o3ekvGs.jpg',
    category: 'bonos',
    badge: '20% Extra · Lunes',
    ctaLabel: 'Ver términos',
  },
  {
    id: 'bono-referidos',
    title: 'Bono 30% por referir a un amigo',
    description:
      'Invita a tus amigos a Parley y recibe un 30% en bono sobre su primer depósito elegible.',
    url: 'https://promo.parley.la/#terminos/bono-referidos',
    imageUrl: 'https://iili.io/oFqTZFa.jpg',
    category: 'bonos',
    badge: '30% por Referido',
    ctaLabel: 'Ver términos',
  },
  {
    id: 'holiday-prize-express',
    title: 'Holiday Prize Express: llegó la Navidad',
    description:
      'Celebra la Navidad con premios diarios y caídas especiales junto a Pragmatic Play en Parley.',
    url: 'https://promo.parley.la/holiday-prize-express.html',
    imageUrl: 'https://iili.io/oqZLhej.png',
    category: 'especiales',
    badge: 'Navidad · Pragmatic',
    featured: true,
    ctaLabel: 'Ver promoción',
  },
  {
    id: 'cashback-taquilla-vip',
    title: '10% de Cashback en la Taquilla VIP',
    description:
      'Recupera cada viernes el 10% de tus jugadas elegibles dentro de la Taquilla VIP de Parley.',
    url: 'https://promo.parley.la/#terminos/cashback-taquilla-vip',
    imageUrl: 'https://iili.io/o3gfe7S.jpg',
    category: 'cashback',
    badge: '10% Viernes',
    ctaLabel: 'Ver términos',
  },
  {
    id: 'cashback-hipismo',
    title: '5% de Cashback en Hipismo Nacional',
    description:
      'Los domingos disfruta de un 5% de devolución en tus jugadas de Hipismo Nacional.',
    url: 'https://promo.parley.la/#terminos/cashback-hipismo',
    imageUrl: 'https://iili.io/oFf6yhJ.jpg',
    category: 'cashback',
    badge: '5% Domingos',
    ctaLabel: 'Ver términos',
  },
  {
    id: 'drops-and-wins-2026',
    title: 'Gana con el Drops & Wins 2026',
    description:
      'Participa en torneos y multiplicadores aleatorios con premios de hasta 100.000x durante todo el año.',
    url: 'https://promo.parley.la/#terminos/drops-and-wins',
    imageUrl: 'https://iili.io/o3eoqMl.png',
    category: 'especiales',
    badge: 'Hasta 100.000x',
    ctaLabel: 'Ver términos',
  },
  {
    id: 'bdv-paga-y-pegala',
    title: 'BDV Paga y Pégala',
    description:
      'Recarga de forma rápida con Banco de Venezuela y participa por beneficios exclusivos en tu cuenta.',
    url: 'https://promo.parley.la/#terminos/bdv-paga-y-pegala',
    imageUrl: 'https://iili.io/o3UztrG.jpg',
    category: 'especiales',
    badge: 'Pago Gratis BDV',
    ctaLabel: 'Ver términos',
  },
];
