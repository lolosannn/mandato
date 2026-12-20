import { NextResponse } from "next/server";
import { rateLimited, readJson, clean } from "@/lib/security";
import { getSite } from "@/lib/store";
import { findCoupon } from "@/lib/site";

// Revisa un código de descuento (los códigos no se mandan a la página).
export async function POST(req: Request) {
  if (rateLimited(req, "coupon", 30)) return NextResponse.json({ error: "Demasiados intentos. Probá más tarde." }, { status: 429 });
  const body = await readJson<{ code?: string }>(req, 500);
  const coupon = findCoupon((await getSite()).coupons, clean(body?.code, 30));
  if (!coupon) return NextResponse.json({ error: "Ese código no es válido." }, { status: 404 });
  return NextResponse.json(coupon);
}
