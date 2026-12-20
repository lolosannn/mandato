import { NextResponse } from "next/server";
import { processCheckout, type Body } from "@/lib/checkout";
import { rateLimited, readJson } from "@/lib/security";
import { getSite } from "@/lib/store";
import { saveOrder } from "@/lib/orders";

export async function POST(req: Request) {
  if (rateLimited(req, "checkout", 20)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá unos minutos y probá de nuevo." }, { status: 429 });
  }
  const body = await readJson<Body>(req);
  if (!body) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const { status, data } = await processCheckout(body, await getSite(), new URL(req.url).origin, saveOrder);
  return NextResponse.json(data, { status });
}
