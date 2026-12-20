// Revisa y limpia lo que manda el panel antes de guardarlo. Si algo no cierra,
// devuelve el error en castellano para mostrarlo en el panel.
import { CATEGORIES, type Product } from "./products";
import type { Coupon, SiteData } from "./site";
import { clean } from "./security";

type Result = { ok: true; site: SiteData } | { ok: false; error: string };

const num = (v: unknown, min: number, max: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : NaN;
};

// Solo fotos propias: las del sitio (/productos, /img) o las subidas (/api/media).
const imgPath = (v: unknown) => {
  const s = clean(v, 200);
  return /^\/(productos|img|api\/media)\/[\w./-]+$/.test(s) && !s.includes("..") ? s : "";
};

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-fA-F]{6}$|^conic-gradient\([#0-9a-fA-F, ]+\)$/;

function product(raw: Partial<Product>, i: number): Product | string {
  const name = clean(raw.name, 80);
  const where = `Producto ${i + 1}${name ? ` (${name})` : ""}`;
  if (!name) return `${where}: falta el nombre.`;
  const slug = clean(raw.slug, 80);
  if (!SLUG.test(slug)) return `${where}: el enlace solo puede tener minúsculas, números y guiones.`;
  if (!CATEGORIES.some((c) => c.id === raw.category)) return `${where}: elegí una categoría.`;
  const price = num(raw.price, 0, 100_000_000);
  if (!(price > 0)) return `${where}: el precio tiene que ser mayor a 0.`;
  const listPrice = raw.listPrice ? num(raw.listPrice, 0, 100_000_000) : undefined;
  if (listPrice !== undefined && !(listPrice > price)) return `${where}: el precio anterior tiene que ser mayor al precio actual.`;

  const colors = (Array.isArray(raw.colors) ? raw.colors : []).slice(0, 30).map((c) => ({
    name: clean(c?.name, 40),
    hex: HEX.test(String(c?.hex ?? "")) ? String(c.hex) : "#777777",
    ...(imgPath(c?.image) ? { image: imgPath(c?.image) } : {}),
  }));
  if (colors.some((c) => !c.name)) return `${where}: hay un color sin nombre.`;
  if (new Set(colors.map((c) => c.name)).size !== colors.length) return `${where}: hay dos colores con el mismo nombre.`;
  if (!colors.length) return `${where}: agregá al menos un color.`;

  const sizes = [...new Set((Array.isArray(raw.sizes) ? raw.sizes : []).map((s) => clean(s, 12)).filter(Boolean))].slice(0, 30);
  if (!sizes.length) return `${where}: agregá al menos un talle (para un solo talle, poné "Único").`;

  const tag = raw.tag === "Nuevo" || raw.tag === "Más vendido" ? raw.tag : undefined;
  return {
    slug,
    name,
    category: raw.category as Product["category"],
    price,
    ...(listPrice ? { listPrice } : {}),
    ...(raw.rentalOnly ? { rentalOnly: true } : {}),
    colors,
    sizes,
    soldOut: (Array.isArray(raw.soldOut) ? raw.soldOut : []).map((s) => clean(s, 12)).filter((s) => sizes.includes(s)),
    ...(tag ? { tag } : {}),
    description: clean(raw.description, 600),
    details: (Array.isArray(raw.details) ? raw.details : []).map((d) => clean(d, 120)).filter(Boolean).slice(0, 12),
    weightKg: Number.isFinite(Number(raw.weightKg)) ? Math.min(30, Math.max(0, Number(raw.weightKg))) : 1,
    images: (Array.isArray(raw.images) ? raw.images : []).map(imgPath).filter(Boolean).slice(0, 12),
    ...(raw.featured ? { featured: true } : {}),
    ...(raw.hidden ? { hidden: true } : {}),
    ...(Array.isArray(raw.pairsWith) ? { pairsWith: raw.pairsWith.map((s) => clean(s, 80)).filter((s) => SLUG.test(s)).slice(0, 8) } : {}),
  };
}

export function validateSite(raw: Partial<SiteData> | null): Result {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Datos inválidos." };

  const products: Product[] = [];
  for (const [i, p] of (Array.isArray(raw.products) ? raw.products : []).slice(0, 500).entries()) {
    const r = product(p ?? {}, i);
    if (typeof r === "string") return { ok: false, error: r };
    if (products.some((x) => x.slug === r.slug)) return { ok: false, error: `Hay dos productos con el enlace "${r.slug}".` };
    products.push(r);
  }

  const coupons: Coupon[] = [];
  for (const c of (Array.isArray(raw.coupons) ? raw.coupons : []).slice(0, 50)) {
    const code = clean(c?.code, 30).toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { ok: false, error: `El código "${code || "(vacío)"}" tiene que tener entre 3 y 30 letras o números, sin espacios.` };
    const pct = num(c?.pct, 0, 100);
    if (!(pct > 0 && pct < 100)) return { ok: false, error: `El código ${code}: el descuento tiene que estar entre 1% y 99%.` };
    if (coupons.some((x) => x.code === code)) return { ok: false, error: `El código ${code} está repetido.` };
    coupons.push({ code, pct, label: clean(c?.label, 60) || code, active: Boolean(c?.active) });
  }

  const h = raw.hero ?? ({} as SiteData["hero"]);
  const hero = {
    eyebrow: clean(h.eyebrow, 80),
    title: clean(h.title, 120),
    titleEm: clean(h.titleEm, 80),
    lead: clean(h.lead, 400),
    image: imgPath(h.image),
    imageAlt: clean(h.imageAlt, 160),
    imageFocus: /^(left|center|right|\d{1,3}%) (top|center|bottom|\d{1,3}%)$/.test(String(h.imageFocus)) ? String(h.imageFocus) : "center center",
  };
  if (!hero.title) return { ok: false, error: "Portada: falta el título." };
  if (!hero.image) return { ok: false, error: "Portada: falta la foto." };

  const cost = num(raw.shipping?.cost, 0, 10_000_000);
  const freeFrom = num(raw.shipping?.freeFrom, 0, 1_000_000_000);
  if (Number.isNaN(cost) || Number.isNaN(freeFrom)) return { ok: false, error: "Envíos: revisá los montos." };
  const transferPct = num(raw.transferPct, 0, 50);

  return {
    ok: true,
    site: {
      products,
      coupons,
      announce: (Array.isArray(raw.announce) ? raw.announce : []).map((a) => clean(a, 60)).filter(Boolean).slice(0, 4),
      hero,
      shipping: { cost, freeFrom },
      transferPct: Number.isNaN(transferPct) ? 0 : transferPct,
    },
  };
}
