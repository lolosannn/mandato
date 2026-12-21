// Catálogo de la tienda, tomado del catálogo de WhatsApp de Mandato (diciembre 2026).
// Precios y descripciones salen de ahí. Talles y colores son orientativos: lo que no
// está confirmado se deriva al local. Sin promociones por ahora: para poner una, agregar
// `listPrice` con el precio anterior y se muestra tachado con el % OFF.
// Catálogo de arranque. Después se edita desde el panel de admin (/admin).

export type CategoryId = "trajes" | "alquiler" | "camisas" | "pantalones" | "calzado" | "sweaters" | "accesorios";

export type CategoryGroup = "Sastrería" | "Alquiler" | "Camisería" | "Calzado" | "Básicos" | "Accesorios";

export const CATEGORIES: { id: CategoryId; name: string; description: string; group: CategoryGroup }[] = [
  { id: "trajes", name: "Ambos y smokings", description: "Ambos en distintas telas y smokings para eventos.", group: "Sastrería" },
  { id: "alquiler", name: "Alquiler", description: "Ambos y smokings para tu evento, sin comprarlos.", group: "Alquiler" },
  { id: "camisas", name: "Camisas", description: "Camisas de poplin, clásicas y elastizadas.", group: "Camisería" },
  { id: "pantalones", name: "Pantalones", description: "Chinos de corte regular para todos los días.", group: "Sastrería" },
  { id: "calzado", name: "Zapatos y zapatillas", description: "Zapatos y zapatillas de cuero.", group: "Calzado" },
  { id: "sweaters", name: "Sweaters y remeras", description: "Sweaters, cárdigans y remeras básicas.", group: "Básicos" },
  { id: "accesorios", name: "Corbatas y moños", description: "Gran variedad de colores y diseños.", group: "Accesorios" },
];


export type Color = { name: string; hex: string; image?: string }; // image: foto de ese color (se muestra primero al elegirlo)

export type Product = {
  slug: string;
  name: string;
  category: CategoryId;
  price: number;
  listPrice?: number; // precio anterior (se muestra tachado)
  rentalOnly?: boolean; // alquiler: no se compra online, se consulta por WhatsApp
  colors: Color[];
  sizes: string[];
  soldOut?: string[];
  tag?: "Nuevo" | "Más vendido";
  description: string;
  details: string[];
  weightKg: number; // para cotizar el envío
  images: string[];
  featured?: boolean;
  hidden?: boolean; // oculto desde el panel: no se muestra ni se vende
  pairsWith?: string[];
};

// Porcentaje de descuento sobre el precio anterior (0 si no hay oferta).
export function discountPct(p: Product) {
  return p.listPrice && p.listPrice > p.price ? Math.round((1 - p.price / p.listPrice) * 100) : 0;
}

const SUIT_SIZES = ["44", "46", "48", "50", "52", "54", "56"];
const SHIRT_SIZES = ["38", "39", "40", "41", "42", "43", "44"];
const PANT_SIZES = ["38", "40", "42", "44", "46", "48", "50"];
const SHOE_SIZES = ["39", "40", "41", "42", "43", "44", "45"];
const KNIT_SIZES = ["S", "M", "L", "XL", "XXL"];

export const VARIOS_NAME = "Varios colores";

const VARIOS: Color = {
  name: VARIOS_NAME,
  hex: "conic-gradient(#1F2A44, #5E1A22, #B08A5B, #4A4A4C, #1F2A44)",
};

const LOOK_AMBO = ["camisa-poplin", "corbatas", "zapatos-mandato"];

export const PRODUCTS: Product[] = [
  // Ambos y smokings
  {
    slug: "ambo-s100",
    name: "Ambo S100",
    category: "trajes",
    price: 299999,
    colors: [
      { name: "Negro", hex: "#141414", image: "/productos/ambo-negro.webp" },
    ],
    sizes: ["38", "40", "42", "44", "46", "48", "50", "52", "54", "56"],
    description: "Ambo en tela Super 100: liviana, suave y con una caída impecable.",
    details: ["Tela Super 100", "Saco y pantalón", "Tintorería recomendada"],
    weightKg: 1.8,
    images: ["/productos/ambo-negro.webp", "/productos/ambo-negro-corbata.webp", "/productos/ambo-negro-detalle.webp"],
    featured: true,
    pairsWith: LOOK_AMBO,
  },
  {
    slug: "smoking-premium",
    name: "Smoking Premium",
    category: "trajes",
    price: 589000,
    colors: [
      { name: "Negro", hex: "#141414", image: "/productos/smoking-negro.webp" },
      { name: "Azul marino", hex: "#1F2A44", image: "/productos/smoking-azul-marino.webp" },
    ],
    sizes: ["48", "50", "52", "54", "56", "58"],
    description: "Smoking de alpaca para casamientos, fiestas de gala y eventos de noche.",
    details: ["Alpaca", "Saco y pantalón", "Tintorería recomendada"],
    weightKg: 2,
    images: ["/productos/smoking-negro.webp", "/productos/smoking-azul-marino.webp"],
    featured: true,
    pairsWith: ["camisa-poplin", "monos", "zapatos-mandato"],
  },
  {
    slug: "ambo-celeste-melange",
    name: "Ambo Celeste Melange",
    category: "trajes",
    price: 289000,
    colors: [{ name: "Celeste melange", hex: "#9FB8D4" }],
    sizes: SUIT_SIZES,
    description: "Ambo celeste en tela melange, ideal para eventos de día. Se puede sumar chaleco: consultalo en el local.",
    details: ["Tela melange", "Saco y pantalón", "Chaleco opcional: consultalo en el local", "Tintorería recomendada"],
    weightKg: 1.8,
    images: ["/productos/ambo-celeste.webp", "/productos/ambo-celeste-detalle.webp"],
    featured: true,
    pairsWith: LOOK_AMBO,
  },
  {
    slug: "ambo-beige-melange",
    name: "Ambo Beige Melange",
    category: "trajes",
    price: 289000,
    colors: [{ name: "Beige melange", hex: "#CDB89A" }],
    sizes: SUIT_SIZES,
    description: "Ambo beige en tela melange, ideal para eventos de día. Se puede sumar chaleco: consultalo en el local.",
    details: ["Tela melange", "Saco y pantalón", "Chaleco opcional: consultalo en el local", "Tintorería recomendada"],
    weightKg: 1.8,
    images: ["/productos/ambo-beige.webp"],
    featured: true,
    pairsWith: ["camisa-poplin", "monos", "zapatillas-mandato"],
  },
  {
    slug: "ambo-gris-topo",
    name: "Ambo Gris Topo",
    category: "trajes",
    price: 289000,
    colors: [{ name: "Gris topo", hex: "#5B5650" }],
    sizes: SUIT_SIZES,
    description: "Ambo gris topo, disponible desde el talle 44.",
    details: ["Saco y pantalón", "Tintorería recomendada"],
    weightKg: 1.8,
    images: ["/productos/ambo-gris-topo.webp"],
    pairsWith: LOOK_AMBO,
  },
  {
    slug: "ambo-tropical",
    name: "Ambo Tropical",
    category: "trajes",
    price: 179000,
    colors: [{ name: "Negro", hex: "#141414" }],
    sizes: SUIT_SIZES,
    description: "Ambo hecho en tela de tropical, fresca y resistente para el uso diario.",
    details: ["Tela tropical", "Saco y pantalón", "Tintorería recomendada"],
    weightKg: 1.7,
    images: ["/productos/ambo-negro-tropical.webp", "/productos/ambo-negro-detalle.webp"],
    pairsWith: LOOK_AMBO,
  },

  // Alquiler
  {
    slug: "alquiler-smoking",
    name: "Alquiler de Smoking",
    category: "alquiler",
    price: 279000,
    rentalOnly: true,
    colors: [{ name: "Azul", hex: "#1F2A44" }],
    sizes: SUIT_SIZES,
    description: "Alquiler de smoking para tu evento. Vení al local, te lo probás y te contamos todas las condiciones.",
    details: ["Saco y pantalón", "Prueba en el local"],
    weightKg: 2,
    images: ["/productos/smoking-azul-marino.webp"],
  },
  {
    slug: "alquiler-ambo-mecanico",
    name: "Alquiler de Ambo Mecánico",
    category: "alquiler",
    price: 89000,
    rentalOnly: true,
    colors: [{ name: "Negro", hex: "#141414" }],
    sizes: SUIT_SIZES,
    description: "Alquiler de ambo: saco y pantalón. Vení al local, te lo probás y te contamos todas las condiciones.",
    details: ["Saco y pantalón", "Prueba en el local"],
    weightKg: 1.8,
    images: ["/productos/ambo-negro-noche.webp", "/productos/ambo-negro.webp"],
  },

  // Camisas
  {
    slug: "camisa-poplin",
    name: "Camisa Poplin",
    category: "camisas",
    price: 59000,
    colors: [
      { name: "Celeste", hex: "#BFD3E6", image: "/productos/camisa-celeste.webp" },
      { name: "Negra", hex: "#141414", image: "/productos/camisa-negra.webp" },
      { name: "Blanca", hex: "#F5F5F2", image: "/productos/camisa-blanca.webp" },
      { name: "Rosa", hex: "#E8C4C8", image: "/productos/camisa-rosa.webp" },
      { name: "Azul marino", hex: "#1F2A44", image: "/productos/camisa-azul-marino.webp" },
    ],
    sizes: SHIRT_SIZES,
    description: "Camisa de poplin de corte regular con cuello italiano.",
    details: ["Poplin", "Corte regular", "Cuello italiano"],
    weightKg: 0.3,
    images: ["/productos/camisa-celeste.webp", "/productos/camisa-celeste-puesta.webp"],
    featured: true,
    pairsWith: ["corbatas", "pantalon-chino"],
  },
  {
    slug: "camisa-poplin-elastizada",
    name: "Camisa Poplin Elastizada",
    category: "camisas",
    price: 59000,
    colors: [{ name: "Celeste", hex: "#BFD3E6" }],
    sizes: SHIRT_SIZES,
    description: "Camisa de poplin elastizada, cómoda para usar todo el día.",
    details: ["Poplin elastizado"],
    weightKg: 0.3,
    images: ["/productos/camisa-celeste-puesta.webp", "/productos/camisa-celeste.webp"],
    pairsWith: ["corbatas", "pantalon-chino"],
  },

  // Pantalones
  {
    slug: "pantalon-chino",
    name: "Pantalón Chino",
    category: "pantalones",
    price: 59000,
    colors: [
      { name: "Azul", hex: "#1F2A44", image: "/productos/pantalon-chino.webp" },
      { name: "Negro", hex: "#141414", image: "/productos/chino-negro.webp" },
      { name: "Verde oliva", hex: "#5B5E3A", image: "/productos/chino-verde-oliva.webp" },
      { name: "Beige", hex: "#C8B08C", image: "/productos/chino-beige.webp" },
      { name: "Marrón", hex: "#5A3E2B", image: "/productos/chino-marron.webp" },
    ],
    sizes: [...PANT_SIZES, "52"],
    description: "Pantalón chino de corte regular, para la oficina o el fin de semana.",
    details: ["Corte regular"],
    weightKg: 0.55,
    images: ["/productos/pantalon-chino.webp"],
    pairsWith: ["camisa-poplin", "zapatillas-mandato"],
  },

  // Calzado
  {
    slug: "zapatos-mandato",
    name: "Zapatos Mandato",
    category: "calzado",
    price: 159000,
    colors: [{ name: "Negro", hex: "#141414" }],
    sizes: SHOE_SIZES,
    description: "Zapatos de cuero para combinar con ambo o smoking.",
    details: ["Cuero"],
    weightKg: 1.3,
    images: ["/productos/zapatos-negros.webp"],
    featured: true,
  },
  {
    slug: "zapatillas-mandato",
    name: "Zapatillas Mandato",
    category: "calzado",
    price: 119000,
    colors: [{ name: "Blanco", hex: "#F2F0EB" }],
    sizes: SHOE_SIZES,
    description: "Zapatillas hechas 100% en cuero. Se ven increíbles con ambo.",
    details: ["100% cuero"],
    weightKg: 1.2,
    images: ["/productos/zapatillas-blancas.webp"],
    featured: true,
  },
  {
    slug: "calzado-vito",
    name: "Calzado Vito",
    category: "calzado",
    price: 119000,
    colors: [{ name: "Azul", hex: "#1F2A44" }],
    sizes: SHOE_SIZES,
    description: "Calzado hecho en cuero, con suela blanca.",
    details: ["Cuero"],
    weightKg: 1.2,
    images: ["/productos/calzado-vito.webp"],
  },

  // Sweaters y remeras
  {
    slug: "sweater-basic",
    name: "Sweater Basic",
    category: "sweaters",
    price: 39999,
    colors: [
      { name: "Negro", hex: "#141414", image: "/productos/sweater-negro.webp" },
      { name: "Azul marino", hex: "#1F2A44", image: "/productos/sweater-azul-marino.webp" },
      { name: "Bordeaux", hex: "#5E1A22", image: "/productos/sweater-bordeaux.webp" },
      { name: "Gris medio melange", hex: "#8A8A8C", image: "/productos/sweater-gris-medio-melange.webp" },
      { name: "Gris topo melange", hex: "#7D7266", image: "/productos/sweater-gris-topo-melange.webp" },
    ],
    sizes: KNIT_SIZES,
    description: "Sweater de hilo, disponible en distintos colores.",
    details: ["Hilo"],
    weightKg: 0.5,
    images: ["/productos/sweater-negro.webp"],
    featured: true,
  },
  {
    slug: "cardigan",
    name: "Cárdigan",
    category: "sweaters",
    price: 89000,
    colors: [
      { name: "Gris", hex: "#8A8A8C", image: "/productos/cardigan-gris.webp" },
      { name: "Negro", hex: "#141414", image: "/productos/cardigan-negro.webp" },
      { name: "Beige", hex: "#C8B08C", image: "/productos/cardigan-beige.webp" },
      { name: "Verde inglés", hex: "#1F3D2B", image: "/productos/cardigan-verde-ingles.webp" },
    ],
    sizes: KNIT_SIZES,
    description: "Cárdigan con botones, del talle S al XXL.",
    details: ["Tejido"],
    weightKg: 0.6,
    images: ["/productos/cardigan-gris.webp"],
  },
  {
    slug: "remera-basic",
    name: "Remera Basic",
    category: "sweaters",
    price: 39000,
    colors: [
      { name: "Blanca", hex: "#F5F5F2", image: "/productos/remera-blanca.webp" },
      { name: "Negra", hex: "#141414", image: "/productos/remera-negra.webp" },
      { name: "Gris", hex: "#8A8A8C", image: "/productos/remera-gris.webp" },
    ],
    sizes: KNIT_SIZES,
    description: "Remera de algodón, un básico para todos los días.",
    details: ["Algodón"],
    weightKg: 0.25,
    images: ["/productos/remera-blanca.webp"],
  },

  // Corbatas y moños
  {
    slug: "corbatas",
    name: "Corbatas",
    category: "accesorios",
    price: 19000,
    colors: [VARIOS],
    sizes: ["Único"],
    description: "Corbatas en gran variedad de colores y diseños. Los ves todos en el local.",
    details: ["Los colores disponibles los ves en el local"],
    weightKg: 0.1,
    images: ["/productos/corbatas.webp"],
  },
  {
    slug: "monos",
    name: "Moños",
    category: "accesorios",
    price: 15000,
    colors: [VARIOS],
    sizes: ["Único"],
    description: "Moños en gran variedad de colores y diseños, ideales para smoking.",
    details: ["Ajustables", "Los colores disponibles los ves en el local"],
    weightKg: 0.05,
    images: ["/productos/mono-negro.webp", "/productos/mono-azul-marino.webp", "/productos/mono-bordo.webp", "/productos/mono-lunares.webp"],
  },
];

// Colores que se muestran: si el producto tiene varios colores, solo los que tienen
// foto propia (un color sin foto no se ofrece). Con un solo color, se muestra siempre.
export function shownColors(p: Product): Color[] {
  if (p.colors.length < 2) return p.colors;
  const withPhoto = p.colors.filter((c) => c.image);
  return withPhoto.length ? withPhoto : p.colors;
}

// Fotos de la galería para el color elegido: solo fotos de ese color.
// Las fotos generales del producto (images) se toman como del primer color, así que
// se suman solo cuando está elegido ese, y nunca las que son de otro color.
export function colorPhotos(p: Product, color?: Color): string[] {
  if (!color?.image) return p.images;
  const otherColors = new Set(p.colors.filter((c) => c.name !== color.name).map((c) => c.image));
  const extra = p.colors[0]?.name === color.name ? p.images.filter((s) => !otherColors.has(s)) : [];
  return [...new Set([color.image, ...extra])];
}

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}
