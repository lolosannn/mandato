// Todo lo que se edita desde el panel de admin (/admin): productos, promociones,
// portada y envíos. Los valores de abajo son los de arranque; lo que se guarde
// en el panel los reemplaza.
import { PRODUCTS, type Product } from "./products";

export type Coupon = { code: string; pct: number; label: string; active: boolean };

export type Hero = {
  eyebrow: string;
  title: string;
  titleEm: string; // parte del título en dorado e itálica
  lead: string;
  image: string;
  imageAlt: string;
  imageFocus: string; // encuadre de la foto, ej. "center 20%"
};

export type SiteData = {
  products: Product[];
  coupons: Coupon[];
  announce: string[]; // textos de la franja dorada de arriba
  hero: Hero;
  shipping: { cost: number; freeFrom: number };
  transferPct: number; // descuento por transferencia (0 = sin descuento)
  updatedAt?: string;
};

// Lo que se manda al navegador: sin cupones (se validan en el servidor) ni productos ocultos.
export type PublicSite = Omit<SiteData, "coupons">;

export const DEFAULT_SITE: SiteData = {
  products: PRODUCTS,
  coupons: [{ code: "CANAL20", pct: 20, label: "Canal de WhatsApp", active: true }],
  announce: ["Envío gratis desde $200.000", "3 y 6 cuotas sin interés", "Alem 131, Monte Grande"],
  hero: {
    eyebrow: "Sastrería y moda masculina · Desde 2008",
    title: "Tu mejor versión empieza por",
    titleEm: "cómo te presentás.",
    lead: "18 años vistiendo a hombres que marcan la diferencia. Ambos, smokings, camisas y calzado, en venta y alquiler, con el asesoramiento de quienes conocen el oficio.",
    image: "/img/hero-saco-celeste.webp",
    imageAlt: "Hombre con saco celeste y camisa a rayas caminando por una avenida arbolada",
    imageFocus: "center 20%",
  },
  shipping: { cost: 7000, freeFrom: 200000 },
  transferPct: 0,
};

export function toPublic(site: SiteData): PublicSite {
  const { coupons: _c, ...rest } = site;
  return { ...rest, products: site.products.filter((p) => !p.hidden) };
}

export function findProduct(products: Product[], slug: string) {
  return products.find((p) => p.slug === slug && !p.hidden);
}

export function findCoupon(coupons: Coupon[], code?: string) {
  const key = (code ?? "").trim().toUpperCase();
  if (!key) return null;
  const c = coupons.find((x) => x.active && x.code === key);
  return c ? { code: c.code, pct: c.pct, label: c.label } : null;
}
