import { STORE } from "@/lib/config";
import { newOrderId, type CartItem } from "@/lib/order";
import { money } from "@/lib/format";
import { quote, SHIPPING, type PaymentMethod, type ShippingMethod } from "@/lib/shop";

export type { PaymentMethod, ShippingMethod };

export type Body = {
  items: CartItem[];
  customer: { email: string; name: string; phone: string; dni?: string };
  shipping: { method: ShippingMethod; street?: string; city?: string; province?: string; zip?: string; notes?: string };
  payment: PaymentMethod;
  coupon?: string;
};

export type CheckoutResult = { status: number; data: Record<string, unknown> };

function bad(msg: string, status = 400): CheckoutResult {
  return { status, data: { error: msg } };
}

export const SHIPPING_TITLES: Record<ShippingMethod, string> = {
  retiro: `Retiro en el local (${STORE.address})`,
  envio: `Envío a domicilio por ${SHIPPING.carriers}`,
};

// Valida el pedido y arma lo que necesita cada medio de pago.
// Con Mercado Pago, el servidor crea el cobro (ver lib/mercadopago.ts).
export async function processCheckout(body: Body, origin?: string): Promise<CheckoutResult> {
  if (!body || typeof body !== "object") return bad("Pedido inválido.");

  const s = body.shipping ?? ({ method: "retiro" } as Body["shipping"]);
  if (!(s.method in SHIPPING_TITLES)) return bad("Elegí una forma de entrega.");
  const payment: PaymentMethod = body.payment === "mercadopago" ? "mercadopago" : "transferencia";

  const q = quote(Array.isArray(body.items) ? body.items : [], { shipping: s.method, payment, coupon: body.coupon });
  if (!q.lines.length) return bad("Tu carrito está vacío.");
  if (body.coupon?.trim() && !q.coupon) return bad("El código de descuento no es válido.");

  const c = body.customer ?? ({} as Body["customer"]);
  if (!/^\S+@\S+\.\S+$/.test(c.email ?? "")) return bad("Revisá tu email.");
  if (!c.name?.trim()) return bad("Completá tu nombre y apellido.");
  if (!c.phone?.trim()) return bad("Completá tu teléfono.");
  if (s.method === "envio" && (!s.street?.trim() || !s.city?.trim() || !s.province?.trim() || !s.zip?.trim()))
    return bad("Completá tu dirección, localidad, provincia y código postal.");
  if (s.method === "envio" && !c.dni?.trim()) return bad("Completá tu DNI (lo pide el correo).");

  const address =
    s.method === "envio" ? [s.street, s.city, s.province, s.zip && `CP ${s.zip}`].filter((x) => x?.trim()).join(", ") : "";

  const order = {
    orderId: newOrderId(),
    total: q.total,
    shippingCost: q.shipping,
    shipping: SHIPPING_TITLES[s.method] + (address ? ` · ${address}` : "") + (s.notes?.trim() ? ` · ${s.notes.trim()}` : ""),
    summary: q.lines.map((l) => `${l.quantity}× ${l.product.name} (talle ${l.size}, ${l.color}) · ${money(l.finalTotal)}`),
    coupon: q.coupon?.code ?? "",
    customer: { name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim(), dni: c.dni?.trim() ?? "" },
  };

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
      bank: {
        alias: process.env.TRANSFER_ALIAS || "mandatomg",
        cbu: process.env.TRANSFER_CBU || "",
        holder: process.env.TRANSFER_TITULAR || "",
      },
    },
  };
}
