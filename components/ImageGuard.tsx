"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Dificulta guardar las fotos: sin clic derecho ni arrastrar sobre las imágenes.
// (No se puede impedir del todo: una captura de pantalla siempre se puede sacar.)
export function ImageGuard() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const isImage = (t: EventTarget | null) => t instanceof HTMLImageElement || (t instanceof Element && !!t.closest(".ph, .gallery, .split-media"));
    const block = (e: Event) => {
      if (isImage(e.target)) e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, [pathname]);
  return null;
}
