// Llamadas del navegador. En la versión estática (GitHub Pages) no hay API:
// se usa la misma lógica en el navegador y solo está la transferencia.
import { IS_STATIC } from "./asset";
import type { Body, CheckoutResult } from "./checkout";
import { DEFAULT_SITE, findCoupon } from "./site";
import type { AppliedCoupon } from "./shop";

export async function postCheckout(body: Body): Promise<CheckoutResult> {
  if (IS_STATIC) {
    const { processCheckout } = await import("./checkout");
    return processCheckout(body, DEFAULT_SITE);
  }
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

// Revisa un código de descuento. Devuelve el descuento o un mensaje de error.
export async function checkCoupon(code: string): Promise<AppliedCoupon | { error: string }> {
  if (IS_STATIC) return findCoupon(DEFAULT_SITE.coupons, code) ?? { error: "Ese código no es válido." };
  try {
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    return await res.json();
  } catch {
    return { error: "No pudimos revisar el código. Probá de nuevo." };
  }
}
