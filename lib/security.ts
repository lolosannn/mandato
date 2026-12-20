// Protecciones de las rutas de API: tamaño del pedido, límite de intentos y textos acotados.

const MAX_BODY = 20_000; // bytes: un pedido normal pesa ~1-2 KB

// Lee el JSON rechazando cuerpos demasiado grandes.
export async function readJson<T>(req: Request, max = MAX_BODY): Promise<T | null> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > max) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

// Límite simple de intentos por IP (en memoria, por instancia del servidor).
// Frena bots y abusos básicos; no reemplaza un firewall.
const hits = new Map<string, { n: number; reset: number }>();

export function rateLimited(req: Request, key: string, max: number, windowMs = 10 * 60_000) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const h = hits.get(id);
  if (!h || h.reset < now) {
    hits.set(id, { n: 1, reset: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    return false;
  }
  h.n++;
  return h.n > max;
}

// Recorta y limpia textos que escribe el cliente (sin caracteres de control).
export function clean(v: unknown, max = 120): string {
  return String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);
}
