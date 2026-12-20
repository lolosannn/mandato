"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { IS_STATIC } from "@/lib/asset";

// Avisa al servidor qué página se abrió, para las estadísticas del panel.
export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (IS_STATIC || pathname.startsWith("/admin")) return;
    const body = JSON.stringify({ path: pathname });
    if (navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "application/json" }))) return;
    fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
