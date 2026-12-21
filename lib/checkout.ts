import { STORE } from "@/lib/config";
import { newOrderId, type CartItem } from "@/lib/order";
import { money } from "@/lib/format";
import { CARRIERS, quote, type PaymentMethod, type ShippingMethod } from "@/lib/shop";
import { findCoupon, type SiteData } from "@/lib/site";
import type { OrderRecord } from "@/lib/order-types";
import { clean } from "@/lib/security";
import { LEGAL } from "@/lib/legal";

export type { PaymentMethod, ShippingMethod };

export type Body = {
  items: CartItem[];
  customer: { email: string; name: string; phone: string; dni?: string };
  shipping: { method: ShippingMethod; street?: string; city?: string; province?: string; zip?: string; notes?: string };
  payment: PaymentMethod;
  coupon?: string;
  acceptedTerms?: boolean;
  website?: string; // campo trampa: los humanos no lo ven, los bots lo completan
};

export type CheckoutResult = { status: number; data: Record<string, unknown> };

function bad(msg: string, status = 400): CheckoutResult {
  return { status, data: { error: msg } };
}

export const SHIPPING_TITLES: Record<ShippingMethod, string> = {
  retiro: `Retiro en el local (${STORE.address})`,
  envio: `Envío a domicilio por ${CARRIERS}`,
};

// Valida el pedido y arma lo que necesita cada medio de pago.
// Con Mercado Pago, el servidor crea el cobro (ver lib/mercadopago.ts).
// onOrder: lo usa el servidor para guardar el pedido (en la versión estática no hay dónde).
export async function processCheckout(
  body: Body,
  site: SiteData,
  origin?: string,
  onOrder?: (o: OrderRecord) => Promise<void>,
): Promise<CheckoutResult> {
  if (!body || typeof body !== "object") return bad("Pedido inválido.");
  if (body.website) return bad("Pedido inválido.");
  if (!body.acceptedTerms) return bad("Tenés que aceptar los Términos y condiciones.");
  if (Array.isArray(body.items) && body.items.length > 30) return bad("El pedido tiene demasiados productos.");

  const raw = body.shipping ?? ({ method: "retiro" } as Body["shipping"]);
  const s = {
    method: raw.method,
    street: clean(raw.street),
    city: clean(raw.city, 80),
    province: clean(raw.province, 40),
    zip: clean(raw.zip, 10),
    notes: clean(raw.notes, 200),
  };
  if (!(s.method in SHIPPING_TITLES)) return bad("Elegí una forma de entrega.");
  const payment: PaymentMethod = body.payment === "mercadopago" ? "mercadopago" : "transferencia";

  const couponCode = clean(body.coupon, 30);
  const coupon = findCoupon(site.coupons, couponCode);
  if (couponCode && !coupon) return bad("El código de descuento no es válido.");
  const q = quote(Array.isArray(body.items) ? body.items : [], { shipping: s.method, payment, coupon }, site);
  if (!q.lines.length) return bad("Tu carrito está vacío.");

  const rc = body.customer ?? ({} as Body["customer"]);
  const c = { email: clean(rc.email, 120), name: clean(rc.name, 80), phone: clean(rc.phone, 30), dni: clean(rc.dni, 12) };
  if (!/^\S+@\S+\.\S+$/.test(c.email ?? "")) return bad("Revisá tu email.");
  if (!c.name?.trim()) return bad("Completá tu nombre y apellido.");
  if (!c.phone?.trim()) return bad("Completá tu teléfono.");
  if (s.method === "envio" && (!s.street?.trim() || !s.city?.trim() || !s.province?.trim() || !s.zip?.trim()))
    return bad("Completá tu dirección, localidad, provincia y código postal.");
  if (s.method === "envio" && !/^\d{7,9}$/.test(c.dni.replace(/\./g, ""))) return bad("Revisá tu DNI (lo pide el correo).");

  const address =
    s.method === "envio" ? [s.street, s.city, s.province, s.zip && `CP ${s.zip}`].filter((x) => x?.trim()).join(", ") : "";

  const order = {
    orderId: newOrderId(),
    total: q.total,
    shippingCost: q.shipping,
    shipping: SHIPPING_TITLES[s.method] + (address ? ` · ${address}` : "") + (s.notes?.trim() ? ` · ${s.notes.trim()}` : ""),
    summary: q.lines.map((l) => `${l.quantity}× ${l.product.name} (talle ${l.size}, ${l.color}) · ${money(l.finalTotal)}`),
    coupon: q.coupon?.code ?? "",
    customer: { name: c.name, email: c.email, phone: c.phone, dni: c.dni.replace(/\./g, "") },
  };

  if (onOrder) {
    const now = new Date().toISOString();
    await onOrder({
      id: order.orderId,
      createdAt: now,
      status: "pendiente",
      payment,
      items: q.lines.map((l) => ({
        slug: l.slug,
        name: l.product.name,
        size: l.size,
        color: l.color,
        quantity: l.quantity,
        unit: l.finalUnit,
        total: l.finalTotal,
      })),
      subtotal: q.subtotal,
      discount: q.couponOff + q.transferOff,
      coupon: order.coupon,
      shippingCost: q.shipping,
      total: q.total,
      delivery: { method: s.method, street: s.street, city: s.city, province: s.province, zip: s.zip, notes: s.notes },
      customer: order.customer,
      history: [{ at: now, status: "pendiente" }],
    });
  }

  if (payment === "mercadopago") {
    const { createPreference } = await import("@/lib/mercadopago");
    const res = await createPreference(q, order, origin);
    if ("error" in res) return bad(res.error, 502);
    return { status: 200, data: { kind: "mercadopago", orderId: order.orderId, redirect: res.url } };
  }

  return {
    status: 200,
    data: {
      kind: "transferencia",
      ...order,
      // Datos que ve el comprador (no son secretos). Se pueden cambiar con variables en Cloudflare.
      bank: {
        alias: process.env.TRANSFER_ALIAS || "mandatomg",
        cbu: process.env.TRANSFER_CBU || "",
        holder: process.env.TRANSFER_TITULAR || LEGAL.holder,
        cuit: LEGAL.cuit,
        entity: process.env.TRANSFER_ENTIDAD || "Mercado Pago",
      },
    },
  };
}
