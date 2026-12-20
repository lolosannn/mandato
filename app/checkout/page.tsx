"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { ProductImage } from "@/components/ProductImage";
import { ChatIcon, LockIcon, SwapIcon, TruckIcon } from "@/components/Icons";
import { money } from "@/lib/format";
import { STORE } from "@/lib/config";
import { IS_STATIC } from "@/lib/asset";
import {
  CARRIERS,
  INSTALLMENTS,
  missingForFreeShipping,
  quote,
  type AppliedCoupon,
  type PaymentMethod,
  type ShippingMethod,
} from "@/lib/shop";
import { checkCoupon, postCheckout } from "@/lib/api";
import { useSite } from "@/components/SiteProvider";

const PROVINCES = [
  "Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy",
  "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz",
  "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán",
];

const cuotas = INSTALLMENTS.join(" y ");

export default function Checkout() {
  const { items, ready } = useCart();
  const site = useSite();
  const { shipping: SHIPPING, transferPct } = site;
  const router = useRouter();

  const [method, setMethod] = useState<ShippingMethod>("envio");
  const [payment, setPayment] = useState<PaymentMethod>(IS_STATIC ? "transferencia" : "mercadopago");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const q = useMemo(() => quote(items, { shipping: method, payment, coupon }, site), [items, method, payment, coupon, site]);
  const goods = q.total - q.shipping;
  const missing = missingForFreeShipping(goods, SHIPPING.freeFrom);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    const c = await checkCoupon(couponInput.trim());
    if (c && !("error" in c)) {
      setCoupon(c);
      setCouponMsg(`${c.pct}% OFF aplicado (${c.label})`);
    } else {
      setCoupon(null);
      setCouponMsg(c && "error" in c ? c.error : "Ese código no es válido.");
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setSending(true);
    try {
      const { status, data } = await postCheckout({
        items,
        customer: { email: get("email"), name: get("name"), phone: get("phone"), dni: get("dni") },
        shipping: { method, street: get("street"), city: get("city"), province: get("province"), zip: get("zip"), notes: get("notes") },
        payment,
        coupon: coupon?.code,
        acceptedTerms: f.get("terms") === "on",
        website: get("website"),
      });
      if (status !== 200) throw new Error(String(data.error || "No pudimos procesar tu pedido."));
      if (data.kind === "mercadopago" && typeof data.redirect === "string") {
        window.location.href = data.redirect;
        return;
      }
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
        <form id="checkout" onSubmit={submit}>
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
              <input type="radio" name="ship" checked={method === "envio"} onChange={() => setMethod("envio")} />
              <span className="grow">
                <span className="title">Envío a domicilio</span>
                <span className="sub">A todo el país por {CARRIERS}. Gratis en compras de más de {money(SHIPPING.freeFrom)}.</span>
              </span>
              <span className="title">{missing === 0 ? "Gratis" : money(SHIPPING.cost)}</span>
            </label>
            <label className="option">
              <input type="radio" name="ship" checked={method === "retiro"} onChange={() => setMethod("retiro")} />
              <span className="grow"><span className="title">Retiro en el local</span><span className="sub">{STORE.address} · {STORE.hours}</span></span>
              <span className="title">Gratis</span>
            </label>
            {method === "envio" && (
              <div className="form-grid" style={{ paddingTop: 8 }}>
                <label className="field full">Calle, número, piso y depto.<input className="input" name="street" autoComplete="street-address" required /></label>
                <label className="field">Localidad<input className="input" name="city" autoComplete="address-level2" required /></label>
                <label className="field">Provincia
                  <select className="input" name="province" autoComplete="address-level1" defaultValue="Buenos Aires" required>
                    {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </label>
                <label className="field">Código postal<input className="input" name="zip" autoComplete="postal-code" inputMode="numeric" required /></label>
                <label className="field">DNI de quien recibe<input className="input" name="dni" inputMode="numeric" required /></label>
                <label className="field full">Notas para la entrega (opcional)<input className="input" name="notes" /></label>
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>3 · Pago</legend>
            {!IS_STATIC && (
              <label className="option">
                <input type="radio" name="pay" checked={payment === "mercadopago"} onChange={() => setPayment("mercadopago")} />
                <span className="grow">
                  <span className="title">Tarjeta o Mercado Pago</span>
                  <span className="sub">Crédito, débito o dinero en cuenta. Hasta {cuotas} cuotas sin interés. Pagás en Mercado Pago y volvés a la web.</span>
                </span>
              </label>
            )}
            <label className="option">
              <input type="radio" name="pay" checked={payment === "transferencia"} onChange={() => setPayment("transferencia")} />
              <span className="grow">
                <span className="title">Transferencia bancaria{transferPct > 0 ? ` · ${transferPct}% OFF` : ""}</span>
                <span className="sub">Te mostramos los datos al confirmar y nos mandás el comprobante por WhatsApp.</span>
              </span>
            </label>
          </fieldset>

          <label className="terms">
            <input type="checkbox" name="terms" required />
            <span>
              Leí y acepto los <Link href="/terminos" target="_blank">Términos y condiciones</Link> y la{" "}
              <Link href="/privacidad" target="_blank">Política de privacidad</Link>.
            </span>
          </label>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        </form>

        <aside className="summary">
          <h2 className="display" style={{ fontSize: 32 }}>Tu pedido</h2>
          {q.lines.map((l) => (
            <div className="summary-line" key={`${l.slug}-${l.size}-${l.color}`}>
              <ProductImage product={l.product} colorHex={l.product.colors.find((c) => c.name === l.color)?.hex} showName={false} />
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4, fontSize: 15 }}>
                <span>{l.product.name}</span>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>Talle {l.size} · {l.color} · ×{l.quantity}</span>
                <span style={{ marginTop: "auto" }}>{money(l.lineTotal)}</span>
              </div>
            </div>
          ))}
          <Link href="/carrito" style={{ fontSize: 14 }}>Editar carrito</Link>

          <div className="coupon">
            <input
              className="input"
              placeholder="Código de descuento"
              aria-label="Código de descuento"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyCoupon())}
            />
            <button type="button" className="btn btn-dark" onClick={applyCoupon}>Aplicar</button>
          </div>
          {couponMsg && (coupon
            ? <span style={{ fontSize: 13, color: "var(--brass-text)" }}>{couponMsg}</span>
            : <p className="error" role="alert" style={{ margin: 0, fontSize: 13 }}>{couponMsg}</p>)}

          <dl className="totals">
            <dt>Subtotal</dt>
            <dd>{money(q.subtotal)}</dd>
            {q.couponOff > 0 && (<><dt>Descuento {q.coupon?.code}</dt><dd>−{money(q.couponOff)}</dd></>)}
            {q.transferOff > 0 && (<><dt>Descuento transferencia</dt><dd>−{money(q.transferOff)}</dd></>)}
            <dt>Envío</dt>
            <dd>{q.shipping > 0 ? money(q.shipping) : "Gratis"}</dd>
            <dt className="total">Total</dt>
            <dd className="total">{money(q.total)}</dd>
          </dl>
          {method === "envio" && missing > 0 && (
            <span style={{ fontSize: 13, color: "var(--muted)" }}>Te faltan {money(missing)} para el envío gratis.</span>
          )}
          {payment === "mercadopago" && (
            <span style={{ fontSize: 13, color: "var(--muted)" }}>{INSTALLMENTS.map((n) => `${n} cuotas sin interés de ${money(q.total / n)}`).join(" · ")}</span>
          )}
          {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
          <button className="btn btn-gold btn-block" form="checkout" disabled={sending || !ready} style={{ minHeight: 58 }}>
            {sending ? "Procesando…" : payment === "mercadopago" ? "Pagar con Mercado Pago" : "Confirmar pedido"}
          </button>
          <ul className="trust">
            <li><TruckIcon size={18} />Envíos a todo el país por {CARRIERS}</li>
            <li><SwapIcon />Tenés 30 días para cambiar tu prenda</li>
            <li><ChatIcon size={18} />¿Dudas? Te ayudamos por WhatsApp</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
