import { STORE } from "@/lib/config";
import { newOrderId, priceCart, subtotal as sumLines, type CartItem } from "@/lib/order";

// Entrega: retiro en el local o envío a domicilio (el costo se coordina por WhatsApp).
export type ShippingMethod = "retiro" | "envio";

// Pago: transferencia, o cualquier otro medio que se arregla por WhatsApp.
export type PaymentMethod = "transferencia" | "whatsapp";

export type Body = {
  items: CartItem[];
  customer: { email: string; name: string; phone: string };
  shipping: { method: ShippingMethod; street?: string; city?: string; province?: string; notes?: string };
  payment: PaymentMethod;
};

export type CheckoutResult = { status: number; data: Record<string, unknown> };

function bad(msg: string, status = 400): CheckoutResult {
  return { status, data: { error: msg } };
}

export const SHIPPING_TITLES: Record<ShippingMethod, string> = {
  retiro: `Retiro en el local (${STORE.address})`,
  envio: "Envío a domicilio (costo a coordinar)",
};

// Arma el pedido. No hay cobro online: se paga por transferencia o se coordina por WhatsApp.
export async function processCheckout(body: Body): Promise<CheckoutResult> {
  if (!body || typeof body !== "object") return bad("Pedido inválido.");

  const lines = priceCart(Array.isArray(body.items) ? body.items : []);
  if (!lines.length) return bad("Tu carrito está vacío.");

  const c = body.customer ?? ({} as Body["customer"]);
  if (!/^\S+@\S+\.\S+$/.test(c.email ?? "")) return bad("Revisá tu email.");
  if (!c.name?.trim()) return bad("Completá tu nombre y apellido.");
  if (!c.phone?.trim()) return bad("Completá tu teléfono.");

  const s = body.shipping ?? ({ method: "retiro" } as Body["shipping"]);
  if (!(s.method in SHIPPING_TITLES)) return bad("Elegí una forma de entrega.");
  if (s.method === "envio" && (!s.street?.trim() || !s.city?.trim())) return bad("Completá tu dirección.");

  const address = s.method === "envio" ? [s.street, s.city, s.province].filter((x) => x?.trim()).join(", ") : "";

  return {
    status: 200,
    data: {
      kind: body.payment === "whatsapp" ? "whatsapp" : "transferencia",
      orderId: newOrderId(),
      total: sumLines(lines),
      shipping: SHIPPING_TITLES[s.method] + (address ? ` · ${address}` : "") + (s.notes?.trim() ? ` · ${s.notes.trim()}` : ""),
      summary: lines.map((l) => `${l.quantity}× ${l.product.name} (talle ${l.size}, ${l.color})`),
      bank: {
        alias: process.env.TRANSFER_ALIAS || "mandatomg",
        cbu: process.env.TRANSFER_CBU || "",
        holder: process.env.TRANSFER_TITULAR || "",
      },
    },
  };
}
