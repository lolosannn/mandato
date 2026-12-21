// Acceso al panel de admin: una contraseña (variable ADMIN_PASSWORD en Cloudflare)
// y una cookie firmada que dura 7 días. Solo servidor.
import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "mandato_admin";
const MAX_AGE = 7 * 24 * 60 * 60; // segundos

function secret() {
  const pass = process.env.ADMIN_PASSWORD || "";
  // ADMIN_SECRET es opcional: si se cambia, se cierran todas las sesiones.
  return createHash("sha256").update(`${process.env.ADMIN_SECRET || ""}:${pass}`).digest();
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function adminEnabled() {
  return (process.env.ADMIN_PASSWORD || "").length >= 8;
}

export function checkPassword(input: unknown) {
  if (!adminEnabled() || typeof input !== "string") return false;
  const a = createHash("sha256").update(input).digest("hex");
  const b = createHash("sha256").update(process.env.ADMIN_PASSWORD || "").digest("hex");
  return same(a, b);
}

export function newSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  return { value: `${payload}.${sign(payload)}`, maxAge: MAX_AGE };
}

function validSession(token?: string) {
  if (!token || !adminEnabled()) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const exp = Number(payload.split(".")[1]);
  return same(sig, sign(payload)) && exp > Date.now() / 1000;
}

export async function isAdmin() {
  const jar = await cookies();
  return validSession(jar.get(ADMIN_COOKIE)?.value);
}

// Para las rutas de API: además de la cookie, el pedido tiene que venir de la propia web.
export async function adminRequest(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    // Se compara con la dirección del pedido y con el host que mandó el navegador
    // (según el hosting, una de las dos puede venir reescrita).
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      return false;
    }
    const hosts = [new URL(req.url).host, req.headers.get("host"), req.headers.get("x-forwarded-host")];
    if (!hosts.includes(originHost)) return false;
  }
  return isAdmin();
}
