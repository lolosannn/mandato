// Mercado Pago (Checkout Pro). Solo corre en el servidor: usa MP_ACCESS_TOKEN.
// El cliente paga en la pantalla de Mercado Pago y vuelve a /checkout/resultado.
import { STORE, SITE_URL } from "./config";
import { money } from "./format";
import { INSTALLMENTS, type Quote } from "./shop";

const API = "https://api.mercadopago.com";

type Order = {
  orderId: string;
  total: number;
  shippingCost: number;
  shipping: string;
  summary: string[];
  coupon: string;
  customer: { name: string; email: string; phone: string; dni: string };
};

function token() {
  return process.env.MP_ACCESS_TOKEN?.trim() || "";
}

export async function createPreference(q: Quote, order: Order, origin?: string): Promise<{ url: string } | { error: string }> {
  if (!token()) return { error: "El pago con tarjeta todavía no está activo. Elegí transferencia o escribinos por WhatsApp." };

  const base = (origin || process.env.NEXT_PUBLIC_SITE_URL || SITE_URL).replace(/\/$/, "");
  const isPublic = base.startsWith("https://");
  const back = (estado: string) => `${base}/checkout/resultado?estado=${estado}&pedido=${order.orderId}`;
  const [first, ...rest] = order.customer.name.split(" ");

  const preference = {
    items: q.lines.map((l) => ({
      id: l.slug,
      title: `${l.product.name} · Talle ${l.size} · ${l.color}`,
      quantity: l.quantity,
      unit_price: l.finalUnit,
      currency_id: "ARS",
      category_id: "fashion",
    })),
    ...(q.shipping > 0 ? { shipments: { mode: "not_specified", cost: q.shipping } } : {}),
    payer: {
      name: first,
      surname: rest.join(" "),
      email: order.customer.email,
      ...(order.customer.dni ? { identification: { type: "DNI", number: order.customer.dni } } : {}),
    },
    payment_methods: { installments: Math.max(...INSTALLMENTS) },
    back_urls: { success: back("mp"), pending: back("mp"), failure: back("mp") },
    ...(isPublic ? { auto_return: "approved", notification_url: `${base}/api/mercadopago/webhook` } : {}),
    external_reference: order.orderId,
    statement_descriptor: STORE.name,
    metadata: {
      pedido: order.orderId,
      cliente: order.customer.name,
      email: order.customer.email,
      telefono: order.customer.phone,
      dni: order.customer.dni,
      entrega: order.shipping,
      productos: order.summary.join("\n"),
      envio: order.shippingCost,
      cupon: order.coupon,
    },
  };

  try {
    const res = await fetch(`${API}/checkout/preferences`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", "X-Idempotency-Key": order.orderId },
      body: JSON.stringify(preference),
    });
    const data = await res.json();
    if (!res.ok || !data.init_point) {
      console.error("Mercado Pago rechazó el pedido", res.status, data);
      return { error: "No pudimos iniciar el pago con Mercado Pago. Probá de nuevo en un rato." };
    }
    return { url: data.init_point };
  } catch (err) {
    console.error("Mercado Pago no respondió", err);
    return { error: "No pudimos conectar con Mercado Pago. Probá de nuevo en un rato." };
  }
}

export type Payment = {
  id: number;
  status: string;
  external_reference?: string;
  transaction_amount?: number;
  installments?: number;
  payment_type_id?: string;
  metadata?: Record<string, unknown>;
};

export async function getPayment(id: string): Promise<Payment | null> {
  if (!token() || !/^\d+$/.test(id)) return null;
  const res = await fetch(`${API}/v1/payments/${id}`, { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" });
  return res.ok ? res.json() : null;
}

// Avisa a Mandato por mail de una venta aprobada, con todo lo necesario para armar el envío.
// Opcional: necesita RESEND_API_KEY y ORDER_EMAIL. Si faltan, la venta igual figura en Mercado Pago.
export async function notifySale(p: Payment) {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_EMAIL?.trim();
  if (!key || !to) return;
  const m = (p.metadata ?? {}) as Record<string, string>;
  const text = [
    `Nueva venta pagada en la web · Pedido ${m.pedido ?? p.external_reference ?? ""}`,
    "",
    m.productos ?? "",
    "",
    `Total cobrado: ${money(p.transaction_amount ?? 0)}${p.installments && p.installments > 1 ? ` en ${p.installments} cuotas` : ""}`,
    `Entrega: ${m.entrega ?? ""}`,
    m.cupon ? `Código de descuento: ${m.cupon}` : "",
    "",
    `Cliente: ${m.cliente ?? ""}`,
    `Teléfono: ${m.telefono ?? ""}`,
    `Email: ${m.email ?? ""}`,
    m.dni ? `DNI: ${m.dni}` : "",
    "",
    `Pago de Mercado Pago N° ${p.id}`,
  ]
    .filter((l, i, all) => l !== "" || all[i - 1] !== "")
    .join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `venta-${p.id}` },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Web Mandato <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      reply_to: m.email || undefined,
      subject: `Nueva venta ${m.pedido ?? ""} · ${money(p.transaction_amount ?? 0)}`,
      text,
    }),
  });
  if (!res.ok) console.error("No se pudo mandar el mail de la venta", res.status, await res.text());
}
