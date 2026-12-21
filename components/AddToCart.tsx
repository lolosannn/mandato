"use client";

import Link from "next/link";
import { useState } from "react";
import { discountPct, shownColors, VARIOS_NAME, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";
import { ProductGallery } from "./ProductGallery";
import { RentalVisit } from "./RentalVisit";
import { ChatIcon } from "./Icons";
import { whatsappLink } from "@/lib/config";

// Galería + selector de color/talle/cantidad + carrito, sincronizados por el color elegido.
export function ProductBuy({ product, children }: { product: Product; children: React.ReactNode }) {
  const { add } = useCart();
  const colors = shownColors(product);
  const [color, setColor] = useState(colors[0]);
  const firstAvailable = product.sizes.length === 1 ? product.sizes[0] : "";
  const [size, setSize] = useState(firstAvailable);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  function onAdd() {
    if (!size) {
      setError("Elegí tu talle para continuar.");
      return;
    }
    setError("");
    add({ slug: product.slug, size, color: color.name, quantity: qty });
  }

  // Corbatas y moños: los diseños y colores cambian, así que se consulta por WhatsApp.
  const variedDesigns = product.colors.some((c) => c.name === VARIOS_NAME);
  const off = discountPct(product);
  const ask = (msg: string) =>
    whatsappLink(`Hola Mandato! ${msg}: ${product.name}${size ? ` (talle ${size})` : ""}`);

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <ProductGallery key={color?.name ?? "base"} product={product} color={color}>
          {off > 0 ? <span className="tag red">-{off}%</span> : product.tag && <span className="tag">{product.tag}</span>}
        </ProductGallery>
      </div>

      <div className="pdp-info">
        {children}

        {colors.length > 0 && !product.rentalOnly && (
          <fieldset>
            <legend style={{ fontSize: 13 }}>
              Color: <span style={{ color: "var(--brass-text)" }}>{color.name}</span>
            </legend>
            <div className="swatches">
              {colors.map((c) => (
                <button key={c.name} type="button" className="swatch" aria-label={c.name} aria-pressed={c.name === color.name} onClick={() => setColor(c)}>
                  <span style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {!product.rentalOnly && (
        <fieldset>
          <legend style={{ fontSize: 13, display: "flex", gap: 16 }}>
            Talle {product.sizes.length > 1 && <Link href="/ayuda#talles" style={{ textTransform: "none", letterSpacing: 0 }}>Guía de talles</Link>}
          </legend>
          <div className="sizes">
            {product.sizes.map((s) => {
              const off = product.soldOut?.includes(s);
              return (
                <button key={s} type="button" className="size" disabled={off} aria-pressed={s === size} onClick={() => { setSize(s); setError(""); }} aria-label={off ? `Talle ${s}, sin stock` : `Talle ${s}`}>
                  {s}
                </button>
              );
            })}
          </div>
          {error && <p className="error" role="alert" style={{ margin: "10px 0 0" }}>{error}</p>}
        </fieldset>
        )}

        {product.rentalOnly ? (
          <RentalVisit product={product.name} />
        ) : (
          <>
        {variedDesigns && (
          <a
            className="btn btn-gold btn-block"
            style={{ padding: "18px 20px", fontSize: 15 }}
            href={whatsappLink(`Hola Mandato! Quería consultar qué diseños y colores tienen disponibles de ${product.name.toLowerCase()}.`)}
            target="_blank"
            rel="noopener"
          >
            <ChatIcon /> Consultar diseños y colores disponibles
          </a>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <div className="qty">
            <button type="button" aria-label="Restar uno" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <output aria-live="polite" aria-label="Cantidad">{qty}</output>
            <button type="button" aria-label="Sumar uno" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
          </div>
          <button type="button" className={`btn ${variedDesigns ? "btn-line" : "btn-gold"}`} style={{ flex: "1 1 220px" }} onClick={onAdd}>
            Agregar al carrito
          </button>
        </div>
        {!variedDesigns && (
          <a className="btn btn-line" href={ask("Tengo una consulta sobre")} target="_blank" rel="noopener">
            <ChatIcon /> Consultar por WhatsApp
          </a>
        )}

        <p style={{ margin: 0, fontSize: 14, color: "var(--muted)" }}>
          Stock y talles sujetos a disponibilidad: te lo confirmamos antes de preparar tu pedido. Si tenés dudas, probátelo en el local.
        </p>
          </>
        )}

        <div style={{ borderTop: "1px solid var(--line)" }}>
          <details className="acc" open>
            <summary>Descripción</summary>
            <p>{product.description}</p>
          </details>
          <details className="acc">
            <summary>Detalles y cuidados</summary>
            <ul>{product.details.map((d) => <li key={d}>{d}</li>)}</ul>
          </details>
          <details className="acc">
            <summary>Cambios y devoluciones</summary>
            <p>
              Tenés 30 días para cambiar talle o color, en el local o por WhatsApp. <Link href="/ayuda#cambios">Ver más</Link>.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
