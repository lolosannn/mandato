"use client";

import { useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { asset } from "@/lib/asset";
import { ProductImage } from "./ProductImage";

// Galería de la ficha: en celular se desliza con el dedo (con puntos abajo);
// en compu, miniaturas a la izquierda. Sin fotos, muestra el placeholder de marca.
export function ProductGallery({ product, colorHex, colorImage, children }: { product: Product; colorHex?: string; colorImage?: string; children?: React.ReactNode }) {
  // Si el color elegido tiene foto propia, va primera.
  const imgs = colorImage ? [colorImage, ...product.images.filter((s) => s !== colorImage)] : product.images;
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  if (imgs.length < 2) {
    return (
      <div className="gallery-main">
        {children}
        <ProductImage product={{ ...product, images: imgs }} colorHex={colorHex} priority />
      </div>
    );
  }

  const src = (s: string) => (s.startsWith("/") ? asset(s) : s);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== current) setCurrent(i);
  }

  return (
    <div className="gallery">
      <div className="gallery-thumbs">
        {imgs.map((s, i) => (
          <button key={s} type="button" onClick={() => go(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === current}>
            <img src={src(s)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <div className="gallery-main">
        {children}
        <div className="gallery-track" ref={track} onScroll={onScroll}>
          {imgs.map((s, i) => (
            <div className="ph gallery-slide" key={s}>
              <img className="photo" src={src(s)} alt={i === 0 ? product.name : `${product.name}, detalle ${i}`} loading={i === 0 ? "eager" : "lazy"} />
            </div>
          ))}
        </div>
        <div className="gallery-dots" aria-hidden="true">
          {imgs.map((s, i) => (
            <span key={s} className={i === current ? "on" : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}
