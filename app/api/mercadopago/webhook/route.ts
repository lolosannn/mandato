import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getPayment, notifySale } from "@/lib/mercadopago";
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
  if (payment?.status === "approved") await notifySale(payment);
  return NextResponse.json({ ok: true });
}
