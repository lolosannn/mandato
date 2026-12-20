// Llamadas del navegador. En la versión estática (GitHub Pages) no hay API:
// se usa la misma lógica en el navegador y solo está la transferencia.
import { IS_STATIC } from "./asset";
import type { Body, CheckoutResult } from "./checkout";

export async function postCheckout(body: Body): Promise<CheckoutResult> {
  if (IS_STATIC) {
    const { processCheckout } = await import("./checkout");
    return processCheckout(body);
  }
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}
