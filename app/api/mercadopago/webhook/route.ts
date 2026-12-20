import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getPayment, notifySale } from "@/lib/mercadopago";
import { getOrder, saveOrder } from "@/lib/orders";
import { rateLimited, readJson } from "@/lib/security";

// Mercado Pago avisa acá cada vez que cambia un pago.
// 1) Si está configurada MP_WEBHOOK_SECRET, se verifica la firma (x-signature).
// 2) Siempre se consulta el pago a Mercado Pago: nadie puede inventar una venta.
function validSignature(req: Request, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim();
  if (!secret) return true;
  const sig = req.headers.get("x-signature") ?? "";
  const requestId = req.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(sig.split(",").map((p) => p.trim().split("=", 2) as [string, string]));
  if (!parts.ts || !parts.v1) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  const manifest = `id:${id};request-id:${requestId};ts:${parts.ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (rateLimited(req, "webhook", 300)) return NextResponse.json({ ok: false }, { status: 429 });
  const url = new URL(req.url);
  const body = (await readJson<{ type?: string; data?: { id?: string | number } }>(req)) ?? {};

  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(url.searchParams.get("data.id") ?? body.data?.id ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !/^\d+$/.test(id)) return NextResponse.json({ ok: true });
  if (!validSignature(req, id)) return NextResponse.json({ ok: false }, { status: 401 });

  const payment = await getPayment(id);
  if (!payment) return NextResponse.json({ ok: true });

  // Actualiza el pedido guardado con el estado del pago.
  const ref = payment.external_reference ?? "";
  const order = /^MDT-\d{6}-[A-Z0-9]{4}$/.test(ref) ? await getOrder(ref) : null;
  if (order) {
    const paid = payment.status === "approved";
    const amountOk = !paid || Math.abs((payment.transaction_amount ?? 0) - order.total) < 1;
    const next = {
      ...order,
      mp: { paymentId: String(payment.id), status: payment.status, amount: payment.transaction_amount, installments: payment.installments },
      ...(!amountOk ? { note: `${order.note ? order.note + " · " : ""}Ojo: Mercado Pago cobró ${payment.transaction_amount} y el pedido era de ${order.total}.` } : {}),
    };
    if (paid && order.status === "pendiente") {
      next.status = "pagado";
      next.history = [...order.history, { at: new Date().toISOString(), status: "pagado" }];
    }
    await saveOrder(next);
  }

  // Mail de aviso una sola vez (Mercado Pago puede avisar varias veces el mismo pago).
  if (payment.status === "approved" && (!order || order.status === "pendiente")) await notifySale(payment);
  return NextResponse.json({ ok: true });
}
