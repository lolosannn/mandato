import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { getSite } from "@/lib/store";

// Lista de páginas para Google (incluye los productos visibles cargados en el panel).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getSite();
  const pages = ["", "/tienda", "/coleccion", "/alquiler", "/ayuda", "/terminos", "/privacidad", "/arrepentimiento"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...products.filter((p) => !p.hidden && p.slug).map((p) => ({ url: `${SITE_URL}/producto/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
