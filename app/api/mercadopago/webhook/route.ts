import { NextResponse } from "next/server";
import { getPayment, notifySale } from "@/lib/mercadopago";

// Mercado Pago avisa acá cada vez que cambia un pago. Se consulta el pago a
// Mercado Pago (así nadie puede inventar una venta) y, si está aprobado, se avisa a Mandato.
export async function POST(req: Request) {
  const url = new URL(req.url);
  let body: { type?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    body = await req.json();
  } catch {}

  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !id) return NextResponse.json({ ok: true });

  const payment = await getPayment(id);
  if (payment?.status === "approved") await notifySale(payment);
  return NextResponse.json({ ok: true });
}
