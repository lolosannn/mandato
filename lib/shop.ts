// Reglas de la tienda: envíos, cuotas y descuentos.
// Se usan igual en el navegador (para mostrar) y en el servidor (para cobrar).
import { priceCart, type CartItem, type PricedLine } from "./order";
import type { Product } from "./products";

export type AppliedCoupon = { code: string; pct: number; label: string } | null;

// Lo que hace falta para cotizar: sale de los datos del panel (SiteData).
export type ShopRules = { products: Product[]; shipping: { cost: number; freeFrom: number }; transferPct: number };

export const CARRIERS = "Andreani o Correo Argentino";

// Cuotas sin interés: se activan en la cuenta de Mercado Pago ("Costos y cuotas").
export const INSTALLMENTS = [3, 6];

export type ShippingMethod = "retiro" | "envio";
export type PaymentMethod = "mercadopago" | "transferencia";

export type Quote = {
  lines: (PricedLine & { finalUnit: number; finalTotal: number })[];
  subtotal: number;
  coupon: AppliedCoupon;
  couponOff: number;
  transferOff: number;
  shipping: number;
  total: number;
};

// Calcula el total del pedido. Los descuentos se aplican por prenda para que
// el detalle que ve Mercado Pago sume exactamente el total.
export function quote(
  items: CartItem[],
  opts: { shipping: ShippingMethod; payment: PaymentMethod; coupon?: AppliedCoupon },
  rules: ShopRules,
): Quote {
  const coupon = opts.coupon ?? null;
  const transferPct = opts.payment === "transferencia" ? rules.transferPct : 0;
  const keep = (1 - (coupon?.pct ?? 0) / 100) * (1 - transferPct / 100);

  const lines = priceCart(items, rules.products).map((l) => {
    const finalUnit = Math.round(l.unitPrice * keep);
    return { ...l, finalUnit, finalTotal: finalUnit * l.quantity };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const afterCoupon = lines.reduce((s, l) => s + Math.round(l.unitPrice * (1 - (coupon?.pct ?? 0) / 100)) * l.quantity, 0);
  const goods = lines.reduce((s, l) => s + l.finalTotal, 0);
  const shipping = opts.shipping === "envio" && goods <= rules.shipping.freeFrom ? rules.shipping.cost : 0;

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
export function missingForFreeShipping(amount: number, freeFrom: number) {
  return amount > freeFrom ? 0 : freeFrom - amount + 1;
}
