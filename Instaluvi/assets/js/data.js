export const DEFAULT_SETTINGS = {
  whatsapp: '50360707582',
  facebook: 'https://www.facebook.com/share/1CLdnaFaV9/?mibextid=wwXIfr',
  instagram: 'https://www.instagram.com/instaluvi_elsalvador',
  heroTitle: 'Ventanas y puertas que transforman tu hogar.',
  heroSubtitle:
    'Diseño, calidad y durabilidad en cada proyecto. Más de 20 años brindando soluciones que combinan estética, confort y seguridad.',
  heroImageUrl: 'assets/images/hero.png',
};

export const STATIC_PRODUCTS = [
  {
    id: 'static-1',
    title: 'Ventanas Corredizas',
    description: 'Sistema ideal para maximizar espacios con deslizamiento suave y hermético.',
    category: 'Ventanas',
    imageUrl: 'assets/images/ventanas-corredizas.png',
    gallery: [],
    featured: true,
    active: true,
    createdAt: 1,
  },
  {
    id: 'static-2',
    title: 'Ventanas Abatibles',
    description: 'Apertura tradicional que ofrece excelente ventilación y aislamiento acústico.',
    category: 'Ventanas',
    imageUrl: 'assets/images/ventanas-abatibles.png',
    gallery: [],
    featured: true,
    active: true,
    createdAt: 2,
  },
  {
    id: 'static-3',
    title: 'Puertas Corredizas',
    description: 'Conecta tus espacios interiores y exteriores con elegancia y seguridad.',
    category: 'Puertas',
    imageUrl: 'assets/images/puertas-corredizas.png',
    gallery: [],
    featured: true,
    active: true,
    createdAt: 3,
  },
  {
    id: 'static-4',
    title: 'Puertas de Entrada PVC',
    description: 'La primera impresión de tu hogar con diseños modernos y alta resistencia.',
    category: 'Puertas',
    imageUrl: 'assets/images/puertas-pvc.png',
    gallery: [],
    featured: true,
    active: true,
    createdAt: 4,
  },
];

export const STATIC_GALLERY = [
  { id: 'g1', imageUrl: 'assets/images/ventanas-corredizas.png', category: 'Ventanas', title: 'Ventanas corredizas', createdAt: 1 },
  { id: 'g2', imageUrl: 'assets/images/puertas-corredizas.png', category: 'Puertas', title: 'Puertas corredizas', createdAt: 2 },
  { id: 'g3', imageUrl: 'assets/images/ventanas-abatibles.png', category: 'Proyectos', title: 'Proyecto residencial', createdAt: 3 },
  { id: 'g4', imageUrl: 'assets/images/puertas-pvc.png', category: 'Instalaciones', title: 'Instalación comercial', createdAt: 4 },
];

export const STATIC_BRANCHES = [
  { id: '1', name: 'San Salvador', address: 'Colonia Escalón, San Salvador', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm, Sábado: 8am–12pm', mapUrl: '', createdAt: 1 },
  { id: '2', name: 'San Miguel', address: 'Avenida Roosevelt, San Miguel', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm', mapUrl: '', createdAt: 2 },
  { id: '3', name: 'El Congo (Santa Ana)', address: 'El Congo, Santa Ana', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm', mapUrl: '', createdAt: 3 },
  { id: '4', name: 'Sonsonate', address: 'Centro de Sonsonate', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm', mapUrl: '', createdAt: 4 },
  { id: '5', name: 'Ahuachapán', address: 'Centro de Ahuachapán', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm', mapUrl: '', createdAt: 5 },
  { id: '6', name: 'San Juan Opico', address: 'San Juan Opico, La Libertad', phone: '+503 6070-7582', hours: 'Lunes a Viernes: 8am–5pm', mapUrl: '', createdAt: 6 },
];

export const STATIC_NEWS = [
  {
    id: 'n1',
    title: 'Nueva línea de ventanas europeas',
    description: 'Descubre nuestra nueva línea con perfiles de alta eficiencia energética diseñados para el clima centroamericano.',
    imageUrl: '',
    date: Date.now(),
    featured: true,
    active: true,
    createdAt: 1,
  },
  {
    id: 'n2',
    title: 'Apertura nueva sucursal en Sonsonate',
    description: 'Estaremos más cerca de ti con nuestra nueva sucursal en el corazón de Sonsonate.',
    imageUrl: '',
    date: Date.now(),
    featured: false,
    active: true,
    createdAt: 2,
  },
];

export const GALLERY_TABS = ['Todos', 'Ventanas', 'Puertas', 'Proyectos', 'Instalaciones'];
