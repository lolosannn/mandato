import { NextResponse } from "next/server";
import { adminRequest } from "@/lib/admin-auth";
import { readJson } from "@/lib/security";
import { getSite, saveSite } from "@/lib/store";
import { validateSite } from "@/lib/site-validate";
import type { SiteData } from "@/lib/site";

export async function GET(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  return NextResponse.json(await getSite());
}

export async function PUT(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "Tu sesión venció. Volvé a entrar." }, { status: 401 });
  const body = await readJson<Partial<SiteData>>(req, 1_000_000);
  const r = validateSite(body);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  const saved = await saveSite(r.site);
  return NextResponse.json(saved);
}
