import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { rateLimited, readJson } from "@/lib/security";
import { blobSet } from "@/lib/store";

// Cuenta una visita (sin cookies ni datos de la persona): solo el día y la página.
export async function POST(req: Request) {
  if (rateLimited(req, "visit", 120)) return new NextResponse(null, { status: 204 });
  const body = await readJson<{ path?: string }>(req, 500);
  const path = String(body?.path ?? "");
  if (!/^\/[\w\-/]{0,80}$/.test(path) || path.startsWith("/admin") || path.startsWith("/api")) return new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview|headless/i.test(ua)) return new NextResponse(null, { status: 204 });
  const day = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10); // día en hora argentina
  const page = path === "/" ? "inicio" : path.slice(1).replace(/\//g, "~");
  try {
    await blobSet("visits", `${day}/${page}/${Date.now().toString(36)}${randomBytes(3).toString("hex")}`, 1);
  } catch {}
  return new NextResponse(null, { status: 204 });
}
