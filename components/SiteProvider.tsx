"use client";

import { createContext, useContext } from "react";
import type { PublicSite } from "@/lib/site";

// Datos editables del sitio (productos, envíos, portada) disponibles en el navegador.
const Ctx = createContext<PublicSite | null>(null);

export function SiteProvider({ site, children }: { site: PublicSite; children: React.ReactNode }) {
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}

export function useSite() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSite fuera de SiteProvider");
  return s;
}
