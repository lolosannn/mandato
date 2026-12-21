// Dónde se guarda lo que se edita en el panel. En Cloudflare: un bucket de R2
// (gratis hasta 10 GB) conectado al sitio con el nombre MANDATO_DATA.
// En la compu (npm run dev): la carpeta .data/.
// Solo servidor.
import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { cache } from "react";
import { IS_STATIC } from "./asset";
import { DEFAULT_SITE, type SiteData } from "./site";

const LOCAL_DIR = path.join(process.cwd(), ".data");

type R2Object = {
  json(): Promise<unknown>;
  arrayBuffer(): Promise<ArrayBuffer>;
  httpMetadata?: { contentType?: string };
};
type Bucket = {
  get(key: string): Promise<R2Object | null>;
  put(key: string, value: ArrayBuffer | string, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  list(opts: { prefix: string; cursor?: string }): Promise<{ objects: { key: string }[]; truncated: boolean; cursor?: string }>;
};

// Devuelve el bucket de R2, o null si no estamos en Cloudflare (npm run dev).
async function bucket(): Promise<Bucket | null> {
  let env: Record<string, unknown>;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    env = (await getCloudflareContext({ async: true })).env as unknown as Record<string, unknown>;
  } catch {
    return null; // fuera de Cloudflare: carpeta local
  }
  const b = env.MANDATO_DATA as Bucket | undefined;
  if (!b) throw new Error("Falta conectar el bucket R2 MANDATO_DATA (ver CLOUDFLARE.md)");
  return b;
}

// Cada "almacén" (site, media, orders, visits…) es una carpeta dentro del bucket.
const k = (name: string, key: string) => `${name}/${key}`;

// Si R2 tarda o falla, no se cae la web: se corta a los pocos segundos.
function withTimeout<T>(p: Promise<T>, ms = 4000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error("El almacenamiento no respondió a tiempo")), ms))]);
}

export let lastStoreError = "";

function merge(saved: Partial<SiteData> | null): SiteData {
  if (!saved || typeof saved !== "object") return DEFAULT_SITE;
  return {
    ...DEFAULT_SITE,
    ...saved,
    hero: { ...DEFAULT_SITE.hero, ...(saved.hero ?? {}) },
    shipping: { ...DEFAULT_SITE.shipping, ...(saved.shipping ?? {}) },
  };
}

async function readSite(): Promise<SiteData> {
  if (IS_STATIC) return DEFAULT_SITE;
  await connection(); // siempre lo último guardado, nunca una copia vieja
  try {
    const store = await bucket();
    if (store) {
      const obj = await withTimeout(store.get(k("site", "site")));
      return merge(obj ? ((await obj.json()) as Partial<SiteData>) : null);
    }
    const raw = await fs.readFile(path.join(LOCAL_DIR, "site.json"), "utf8");
    return merge(JSON.parse(raw));
  } catch (e) {
    lastStoreError = e instanceof Error ? e.message : String(e);
    if (!(e && typeof e === "object" && "code" in e && e.code === "ENOENT")) console.error("[store] no se pudo leer:", lastStoreError);
    return DEFAULT_SITE;
  }
}

// Una sola lectura por pedido aunque varias partes de la página la usen.
export const getSite = cache(readSite);

const JSON_TYPE = { httpMetadata: { contentType: "application/json" } };

export async function saveSite(data: SiteData) {
  const value = { ...data, updatedAt: new Date().toISOString() };
  const store = await bucket();
  if (store) {
    const body = JSON.stringify(value);
    await withTimeout(store.put(k("site", "site"), body, JSON_TYPE), 10000);
    // Copia de seguridad por si algo sale mal.
    await withTimeout(store.put(k("site", `backup/${value.updatedAt}`), body, JSON_TYPE), 10000);
    return value;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "site.json"), JSON.stringify(value, null, 2));
  return value;
}

// ---------- Fotos subidas desde el panel ----------

export async function saveMedia(key: string, data: ArrayBuffer, type: string) {
  const store = await bucket();
  if (store) {
    await withTimeout(store.put(k("media", key), data, { httpMetadata: { contentType: type } }), 15000);
    return;
  }
  await fs.mkdir(path.join(LOCAL_DIR, "media"), { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "media", key), Buffer.from(data));
  await fs.writeFile(path.join(LOCAL_DIR, "media", `${key}.type`), type);
}

export async function readMedia(key: string): Promise<{ data: ArrayBuffer; type: string } | null> {
  const store = await bucket();
  if (store) {
    const obj = await withTimeout(store.get(k("media", key)));
    return obj ? { data: await obj.arrayBuffer(), type: obj.httpMetadata?.contentType ?? "image/webp" } : null;
  }
  try {
    const buf = await fs.readFile(path.join(LOCAL_DIR, "media", key));
    const type = await fs.readFile(path.join(LOCAL_DIR, "media", `${key}.type`), "utf8").catch(() => "image/webp");
    return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, type };
  } catch {
    return null;
  }
}

// ---------- Datos sueltos (pedidos, visitas) ----------

const localFile = (name: string, key: string) => path.join(LOCAL_DIR, name, `${encodeURIComponent(key)}.json`);

export async function blobList(name: string, prefix = ""): Promise<string[]> {
  const store = await bucket();
  if (store) {
    const keys: string[] = [];
    let cursor: string | undefined;
    do {
      const r = await withTimeout(store.list({ prefix: k(name, prefix), cursor }), 8000);
      keys.push(...r.objects.map((o) => o.key.slice(name.length + 1)));
      cursor = r.truncated ? r.cursor : undefined;
    } while (cursor);
    return keys;
  }
  try {
    const files = await fs.readdir(path.join(LOCAL_DIR, name));
    return files.map((f) => decodeURIComponent(f.replace(/\.json$/, ""))).filter((x) => x.startsWith(prefix));
  } catch {
    return [];
  }
}

// `known` queda por compatibilidad: en R2 pedir una clave que no existe devuelve null al toque.
export async function blobGet<T>(name: string, key: string, _known = false): Promise<T | null> {
  const store = await bucket();
  if (store) {
    const obj = await withTimeout(store.get(k(name, key)));
    return obj ? ((await obj.json()) as T) : null;
  }
  try {
    return JSON.parse(await fs.readFile(localFile(name, key), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function blobSet(name: string, key: string, value: unknown) {
  const store = await bucket();
  if (store) {
    await withTimeout(store.put(k(name, key), JSON.stringify(value), JSON_TYPE), 10000);
    return;
  }
  await fs.mkdir(path.join(LOCAL_DIR, name), { recursive: true });
  await fs.writeFile(localFile(name, key), JSON.stringify(value));
}
