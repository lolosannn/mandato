// Reglas de la tienda: envíos, cuotas y descuentos.
// Se usan igual en el navegador (para mostrar) y en el servidor (para cobrar).
import { priceCart, type CartItem, type PricedLine } from "./order";

export const SHIPPING = {
  cost: 7000, // envío a todo el país por Andreani o Correo Argentino
  freeFrom: 200000, // envío gratis en compras que superen este monto
  carriers: "Andreani o Correo Argentino",
};

// Cuotas sin interés: se activan en la cuenta de Mercado Pago ("Costos y cuotas").
export const INSTALLMENTS = [3, 6];

// Descuento por pagar con transferencia (0 = sin descuento). Ej: 10 para 10% OFF.
export const TRANSFER_DISCOUNT_PCT = 0;

// Códigos de descuento. CANAL20: 20% para quienes siguen el canal de WhatsApp.
export const COUPONS: Record<string, { pct: number; label: string }> = {
  CANAL20: { pct: 20, label: "Canal de WhatsApp" },
};

export type ShippingMethod = "retiro" | "envio";
export type PaymentMethod = "mercadopago" | "transferencia";

export function findCoupon(code?: string) {
  const key = (code ?? "").trim().toUpperCase();
  const c = COUPONS[key];
  return c ? { code: key, ...c } : null;
}

export type Quote = {
  lines: (PricedLine & { finalUnit: number; finalTotal: number })[];
  subtotal: number;
  coupon: ReturnType<typeof findCoupon>;
  couponOff: number;
  transferOff: number;
  shipping: number;
  total: number;
};

// Calcula el total del pedido. Los descuentos se aplican por prenda para que
// el detalle que ve Mercado Pago sume exactamente el total.
export function quote(items: CartItem[], opts: { shipping: ShippingMethod; payment: PaymentMethod; coupon?: string }): Quote {
  const coupon = findCoupon(opts.coupon);
  const transferPct = opts.payment === "transferencia" ? TRANSFER_DISCOUNT_PCT : 0;
  const keep = (1 - (coupon?.pct ?? 0) / 100) * (1 - transferPct / 100);

  const lines = priceCart(items).map((l) => {
    const finalUnit = Math.round(l.unitPrice * keep);
    return { ...l, finalUnit, finalTotal: finalUnit * l.quantity };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const afterCoupon = lines.reduce((s, l) => s + Math.round(l.unitPrice * (1 - (coupon?.pct ?? 0) / 100)) * l.quantity, 0);
  const goods = lines.reduce((s, l) => s + l.finalTotal, 0);
  const shipping = opts.shipping === "envio" && goods <= SHIPPING.freeFrom ? SHIPPING.cost : 0;

  return {
    lines,
    subtotal,
    coupon,
    couponOff: subtotal - afterCoupon,
    transferOff: afterCoupon - goods,
    shipping,
    total: goods + shipping,
  };
}

// Cuánto falta para el envío gratis (0 si ya lo tiene).
export function missingForFreeShipping(amount: number) {
  return amount > SHIPPING.freeFrom ? 0 : SHIPPING.freeFrom - amount + 1;
}
