"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { ProductImage } from "@/components/ProductImage";
import { ChatIcon, LockIcon, SwapIcon, TruckIcon } from "@/components/Icons";
import { getProduct } from "@/lib/products";
import { money } from "@/lib/format";
import { STORE } from "@/lib/config";
import type { PaymentMethod, ShippingMethod } from "@/lib/checkout";
import { postCheckout } from "@/lib/api";

export default function Checkout() {
  const { items, ready, subtotal } = useCart();
  const router = useRouter();

  const [method, setMethod] = useState<ShippingMethod>("retiro");
  const [payment, setPayment] = useState<PaymentMethod>("transferencia");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setSending(true);
    try {
      const { status, data } = await postCheckout({
        items,
        customer: { email: get("email"), name: get("name"), phone: get("phone") },
        shipping: { method, street: get("street"), city: get("city"), province: get("province"), notes: get("notes") },
        payment,
      });
      if (status !== 200) throw new Error(String(data.error || "No pudimos procesar tu pedido."));
      sessionStorage.setItem("mandato-last-order", JSON.stringify({ ...data, customer: get("name") }));
      router.push(`/checkout/resultado?estado=${data.kind}&pedido=${data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos procesar tu pedido.");
      setSending(false);
    }
  }

  if (ready && items.length === 0) {
    return (
      <div className="light">
        <div className="wrap" style={{ paddingTop: 64, paddingBottom: 112, display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
          <h1 className="display h2">Finalizar compra</h1>
          <p style={{ margin: 0, fontSize: 18 }}>Tu carrito está vacío.</p>
          <Link className="btn btn-dark" href="/tienda">Ver la colección</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="light">
      <div className="wrap" style={{ paddingTop: 40, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
        <h1 className="display h2">Finalizar compra</h1>
        <span className="caps" style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 8, color: "var(--muted-dark)" }}>
          <LockIcon /> Compra segura
        </span>
      </div>

      <div className="wrap checkout">
        <form id="checkout" onSubmit={submit} noValidate={false}>
          <fieldset>
            <legend>1 · Tus datos</legend>
            <div className="form-grid">
              <label className="field full">Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
              <label className="field">Nombre y apellido<input className="input" name="name" autoComplete="name" required /></label>
              <label className="field">Teléfono / WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" required /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>2 · Entrega</legend>
            <label className="option">
              <input type="radio" name="ship" checked={method === "retiro"} onChange={() => setMethod("retiro")} />
              <span className="grow"><span className="title">Retiro en el local</span><span className="sub">{STORE.address} · {STORE.hours}</span></span>
              <span className="title">Gratis</span>
            </label>
            <label className="option">
              <input type="radio" name="ship" checked={method === "envio"} onChange={() => setMethod("envio")} />
              <span className="grow"><span className="title">Envío a domicilio</span><span className="sub">El costo y la fecha los coordinamos por WhatsApp</span></span>
              <span className="title">A coordinar</span>
            </label>
            {method === "envio" && (
              <div className="form-grid" style={{ paddingTop: 8 }}>
                <label className="field full">Calle, número, piso y depto.<input className="input" name="street" autoComplete="street-address" required /></label>
                <label className="field">Localidad<input className="input" name="city" autoComplete="address-level2" required /></label>
                <label className="field">Provincia<input className="input" name="province" autoComplete="address-level1" defaultValue="Buenos Aires" /></label>
                <label className="field full">Notas para la entrega (opcional)<input className="input" name="notes" /></label>
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>3 · Pago</legend>
            <label className="option">
              <input type="radio" name="pay" checked={payment === "transferencia"} onChange={() => setPayment("transferencia")} />
              <span className="grow">
                <span className="title">Transferencia bancaria</span>
                <span className="sub">Te mostramos los datos al confirmar y nos mandás el comprobante por WhatsApp.</span>
              </span>
            </label>
            <label className="option">
              <input type="radio" name="pay" checked={payment === "whatsapp"} onChange={() => setPayment("whatsapp")} />
              <span className="grow">
                <span className="title">Otro medio de pago</span>
                <span className="sub">Tarjeta, efectivo u otro: lo coordinamos por WhatsApp.</span>
              </span>
            </label>
          </fieldset>
        </form>

        <aside className="summary">
          <h2 className="display" style={{ fontSize: 32 }}>Tu pedido</h2>
          {items.map((it) => {
            const p = getProduct(it.slug)!;
            return (
              <div className="summary-line" key={`${it.slug}-${it.size}-${it.color}`}>
                <ProductImage product={p} colorHex={p.colors.find((c) => c.name === it.color)?.hex} showName={false} />
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4, fontSize: 15 }}>
                  <span>{p.name}</span>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>Talle {it.size} · {it.color} · ×{it.quantity}</span>
                  <span style={{ marginTop: "auto" }}>{money(p.price * it.quantity)}</span>
                </div>
              </div>
            );
          })}
          <Link href="/carrito" style={{ fontSize: 14 }}>Editar carrito</Link>
          <dl className="totals">
            <dt>Subtotal</dt>
            <dd>{money(subtotal)}</dd>
            <dt>Envío</dt>
            <dd>{method === "retiro" ? "Gratis" : "A coordinar"}</dd>
            <dt className="total">Total</dt>
            <dd className="total">{money(subtotal)}{method === "envio" ? " + envío" : ""}</dd>
          </dl>
          {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
          <button className="btn btn-gold btn-block" form="checkout" disabled={sending || !ready} style={{ minHeight: 58 }}>
            {sending ? "Procesando…" : payment === "whatsapp" ? <><ChatIcon /> Seguir por WhatsApp</> : "Confirmar pedido"}
          </button>
          <ul className="trust">
            <li><ChatIcon size={18} />Te confirmamos stock y talle por WhatsApp</li>
            <li><TruckIcon size={18} />Retiro en el local o envío a coordinar</li>
            <li><SwapIcon />Cambios en el local</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
