"use client";

import { usePathname } from "next/navigation";

// Oculta partes de la web (como el pie) dentro del panel de admin.
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : <>{children}</>;
}
