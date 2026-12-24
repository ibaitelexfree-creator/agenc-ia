export type MaterialDemoVariant = 'home-1' | 'home-2' | 'home-3';
export type MaterialSectionId = 'section-2' | 'section-3';

export interface MaterialVariantMeta {
  id: MaterialDemoVariant;
  shortLabel: string;
  label: string;
  badgeText: string;
  description: string;
  hrefSegment: string;
}

export interface Section1CategoryItem {
  id: string;
  label: string;
  iconSrc: string;
  iconAlt: string;
}

export interface MaterialProductItem {
  id: string;
  section: MaterialSectionId;
  row: 1 | 2 | 3;
  brand: 'musto' | 'day-camping' | null;
  title: string;
  subtitle: string | null;
  badgeNote?: string | null;
  imageSrc: string;
  imageAlt: string;
  price: string;
  officialPriceLabel?: string;
  memberPrice?: string;
  memberPriceLabel?: string;
}

export const MATERIAL_DEMO_VARIANTS: readonly MaterialDemoVariant[] = [
  'home-1',
  'home-2',
  'home-3',
] as const;

export const VARIANT_META: Record<MaterialDemoVariant, MaterialVariantMeta> = {
  'home-1': {
    id: 'home-1',
    shortLabel: 'Home 1',
    label: 'Home 1 (Zoom)',
    badgeText: 'Zoom directo',
    description:
      'Acercamiento limpio en plano 2D al pasar el ratón o tocar cada producto, sin inclinación tridimensional.',
    hrefSegment: 'home-1',
  },
  'home-2': {
    id: 'home-2',
    shortLabel: 'Home 2',
    label: 'Home 2 (3D Tilt)',
    badgeText: 'Perspectiva 3D interactiva',
    description:
      'Inclinación 3D reactiva al puntero con separación de profundidad y brillo especular direccional.',
    hrefSegment: 'home-2',
  },
  'home-3': {
    id: 'home-3',
    shortLabel: 'Home 3',
    label: 'Home 3 (3D Diorama)',
    badgeText: 'Diorama 3D profundo',
    description:
      'Escenario abisagrado en la base con extrusión frontal profunda del producto y contraparalaje inverso.',
    hrefSegment: 'home-3',
  },
};

export const SECTION1_ASSETS = {
  bridgeWater: '/images/material-demo/p1/bridge-water.jpg',
  mustoOfficialBadge: '/images/material-demo/p1/musto-official-badge.png',
  catalogBook: '/images/material-demo/p1/catalog-book.png',
} as const;

export const SECTION3_ASSETS = {
  bridgeWater: '/images/material-demo/p1/bridge-water.jpg',
  discountBanner: '/images/material-demo/p3/discount-banner.png',
} as const;

export const SECTION1_CATEGORIES: readonly Section1CategoryItem[] = [
  {
    id: 'cat-ropa',
    label: 'Ropa técnica y de navegación',
    iconSrc: '/images/material-demo/p1/icon-jacket.png',
    iconAlt: 'Icono de chaqueta técnica náutica',
  },
  {
    id: 'cat-calzado',
    label: 'Calzado náutico',
    iconSrc: '/images/material-demo/p1/icon-boot.png',
    iconAlt: 'Icono de bota y calzado náutico',
  },
  {
    id: 'cat-accesorios',
    label: 'Accesorios',
    iconSrc: '/images/material-demo/p1/icon-gloves.png',
    iconAlt: 'Icono de guantes y accesorios náuticos',
  },
  {
    id: 'cat-equipamiento',
    label: 'Equipamiento para vela y actividades en el mar',
    iconSrc: '/images/material-demo/p1/icon-backpack.png',
    iconAlt: 'Icono de mochila de equipamiento náutico',
  },
] as const;

export const SECTION2_PRODUCTS: readonly MaterialProductItem[] = [
  {
    id: 'p2-guantes-cortos',
    section: 'section-2',
    row: 1,
    brand: 'musto',
    title: 'Guantes cortos',
    subtitle: 'Vela / Maniobra',
    imageSrc: '/images/material-demo/p2/guantes-cortos.png',
    imageAlt: 'Guantes cortos Musto para vela y maniobra',
    price: '45 €',
  },
  {
    id: 'p2-guantes-largos',
    section: 'section-2',
    row: 1,
    brand: 'musto',
    title: 'Guantes largos',
    subtitle: 'Protección y agarre',
    imageSrc: '/images/material-demo/p2/guantes-largos.png',
    imageAlt: 'Guantes largos Musto de protección y agarre',
    price: '50 €',
  },
  {
    id: 'p2-rodilleras',
    section: 'section-2',
    row: 1,
    brand: 'musto',
    title: 'Rodilleras',
    subtitle: 'Protección y confort',
    imageSrc: '/images/material-demo/p2/rodilleras.png',
    imageAlt: 'Rodilleras Musto de protección y confort',
    price: '80 €',
  },
  {
    id: 'p2-visera',
    section: 'section-2',
    row: 2,
    brand: 'musto',
    title: 'Visera',
    subtitle: 'Ligera y transpirable',
    imageSrc: '/images/material-demo/p2/visera.png',
    imageAlt: 'Visera Musto ligera y transpirable',
    price: '25 €',
  },
  {
    id: 'p2-tapaorejas',
    section: 'section-2',
    row: 2,
    brand: 'musto',
    title: 'Tapaorejas',
    subtitle: 'Abrigo y protección del viento',
    imageSrc: '/images/material-demo/p2/tapaorejas.png',
    imageAlt: 'Tapaorejas Musto para abrigo y protección del viento',
    price: '20 €',
  },
  {
    id: 'p2-funda-movil',
    section: 'section-2',
    row: 2,
    brand: null,
    title: 'Funda estanca para móvil',
    subtitle: 'Impermeable y táctil',
    imageSrc: '/images/material-demo/p2/funda-movil.png',
    imageAlt: 'Funda estanca impermeable y táctil para móvil',
    price: '25 €',
  },
  {
    id: 'p2-flotagafas',
    section: 'section-2',
    row: 3,
    brand: null,
    title: 'Flotagafas',
    subtitle: 'Cordón flotante para gafas',
    imageSrc: '/images/material-demo/p2/flotagafas.png',
    imageAlt: 'Flotagafas cordón flotante naranja para gafas',
    price: '5 €',
  },
  {
    id: 'p2-amarra-navajas',
    section: 'section-2',
    row: 3,
    brand: null,
    title: 'Amarra navajas',
    subtitle: 'Retráctil (extensible) HART',
    imageSrc: '/images/material-demo/p2/amarra-navajas.png',
    imageAlt: 'Amarra navajas retráctil extensible HART',
    price: '3 €',
  },
  {
    id: 'p2-navaja-multiusos',
    section: 'section-2',
    row: 3,
    brand: 'day-camping',
    title: 'Navaja multiusos',
    subtitle: null,
    imageSrc: '/images/material-demo/p2/navaja-multiusos.png',
    imageAlt: 'Navaja multiusos DAY CAMPING con funda',
    price: '60 €',
  },
] as const;

export const SECTION3_PRODUCTS: readonly MaterialProductItem[] = [
  {
    id: 'p3-chaqueta-br2',
    section: 'section-3',
    row: 1,
    brand: null,
    title: 'Chaqueta Musto BR2 Offshore 2.0',
    subtitle: 'Impermeable, transpirable y muy resistente',
    imageSrc: '/images/material-demo/p3/chaqueta-br2.png',
    imageAlt: 'Chaqueta roja Musto BR2 Offshore 2.0',
    officialPriceLabel: 'Precio oficial',
    price: '450 €',
    memberPriceLabel: 'Socios',
    memberPrice: '360 €',
  },
  {
    id: 'p3-peto-br2',
    section: 'section-3',
    row: 1,
    brand: null,
    title: 'Peto Musto BR2 Offshore 2.0',
    subtitle: 'Máxima protección y durabilidad',
    badgeNote: 'Varios colores disponibles',
    imageSrc: '/images/material-demo/p3/peto-br2.png',
    imageAlt: 'Peto negro Musto BR2 Offshore 2.0',
    officialPriceLabel: 'Precio oficial',
    price: '340 €',
    memberPriceLabel: 'Socios',
    memberPrice: '272 €',
  },
  {
    id: 'p3-aqua-top',
    section: 'section-3',
    row: 1,
    brand: null,
    title: 'Aqua Top Musto Championship 2.0',
    subtitle: 'Ligera, cómoda y cortaviento',
    imageSrc: '/images/material-demo/p3/aqua-top.png',
    imageAlt: 'Aqua Top azul Musto Championship 2.0',
    officialPriceLabel: 'Precio oficial',
    price: '120 €',
    memberPriceLabel: 'Socios',
    memberPrice: '96 €',
  },
  {
    id: 'p3-camiseta-getxo',
    section: 'section-3',
    row: 2,
    brand: null,
    title: 'Camiseta oficial Getxo Bela Eskola',
    subtitle: 'Camiseta técnica de la escuela',
    imageSrc: '/images/material-demo/p3/camiseta-getxo.png',
    imageAlt: 'Camiseta técnica oficial burdeos de Getxo Bela Eskola',
    officialPriceLabel: 'Precio',
    price: '15 €',
    memberPriceLabel: 'Socios',
    memberPrice: '12 €',
  },
  {
    id: 'p3-neopreno',
    section: 'section-3',
    row: 2,
    brand: null,
    title: 'Neopreno corto Scubapro',
    subtitle: 'Ideal para navegación y actividades náuticas',
    imageSrc: '/images/material-demo/p3/neopreno-scubapro.png',
    imageAlt: 'Neopreno corto Scubapro gris oscuro',
    officialPriceLabel: 'Precio',
    price: '80 €',
    memberPriceLabel: 'Socios',
    memberPrice: '64 €',
  },
  {
    id: 'p3-gorra-verano',
    section: 'section-3',
    row: 2,
    brand: null,
    title: 'Gorra Musto (verano)',
    subtitle: 'Ligera y transpirable',
    imageSrc: '/images/material-demo/p3/gorra-verano.png',
    imageAlt: 'Gorra azul marino Musto de verano',
    officialPriceLabel: 'Precio oficial',
    price: '35 €',
    memberPriceLabel: 'Socios',
    memberPrice: '28 €',
  },
  {
    id: 'p3-gorra-mpx',
    section: 'section-3',
    row: 3,
    brand: null,
    title: 'Gorra Musto MPX',
    subtitle: 'Cálida, con forro polar. Protección para condiciones frías.',
    imageSrc: '/images/material-demo/p3/gorra-mpx.png',
    imageAlt: 'Gorra negra Musto MPX con orejeras de forro polar',
    officialPriceLabel: 'Precio oficial',
    price: '50 €',
    memberPriceLabel: 'Socios',
    memberPrice: '40 €',
  },
  {
    id: 'p3-visera-musto',
    section: 'section-3',
    row: 3,
    brand: null,
    title: 'Visera Musto',
    subtitle: 'Ligera, transpirable y de secado rápido',
    imageSrc: '/images/material-demo/p3/visera-musto.png',
    imageAlt: 'Visera beige Musto ligera y de secado rápido',
    officialPriceLabel: 'Precio oficial',
    price: '25 €',
    memberPriceLabel: 'Socios',
    memberPrice: '20 €',
  },
] as const;

export const ALL_MATERIAL_ASSET_PATHS: readonly string[] = [
  SECTION1_ASSETS.bridgeWater,
  SECTION1_ASSETS.mustoOfficialBadge,
  ...SECTION1_CATEGORIES.map((c) => c.iconSrc),
  SECTION1_ASSETS.catalogBook,
  ...SECTION2_PRODUCTS.map((p) => p.imageSrc),
  SECTION3_ASSETS.discountBanner,
  ...SECTION3_PRODUCTS.map((p) => p.imageSrc),
];
