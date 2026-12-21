import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminEnabled, checkPassword, newSession } from "@/lib/admin-auth";
import { rateLimited, readJson } from "@/lib/security";

// Entrar al panel.
export async function POST(req: Request) {
  if (rateLimited(req, "admin-login", 8, 15 * 60_000)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá 15 minutos." }, { status: 429 });
  }
  if (!adminEnabled()) {
    return NextResponse.json({ error: "El panel todavía no está activado (falta ADMIN_PASSWORD en Cloudflare)." }, { status: 503 });
  }
  const body = await readJson<{ password?: string }>(req, 1000);
  if (!checkPassword(body?.password)) {
    return NextResponse.json({ error: "Contraseña incorrecta." }, { status: 401 });
  }
  const s = newSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, s.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: s.maxAge,
  });
  return res;
}

// Salir.
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
