// Dónde se guarda lo que se edita en el panel. En Netlify: Netlify Blobs (gratis,
// viene con el sitio). En la compu (npm run dev): la carpeta .data/.
// Solo servidor (usa el disco y Netlify Blobs).
import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { cache } from "react";
import { IS_STATIC } from "./asset";
import { DEFAULT_SITE, type SiteData } from "./site";

const LOCAL_DIR = path.join(process.cwd(), ".data");

type Blobs = {
  get(key: string, opts: { type: "json" }): Promise<unknown>;
  get(key: string, opts: { type: "arrayBuffer" }): Promise<ArrayBuffer | null>;
  getWithMetadata(key: string, opts: { type: "arrayBuffer" }): Promise<{ data: ArrayBuffer; metadata: Record<string, unknown> } | null>;
  setJSON(key: string, value: unknown): Promise<unknown>;
  list(opts: { prefix: string }): Promise<{ blobs: { key: string }[] }>;
  set(key: string, value: ArrayBuffer, opts?: { metadata?: Record<string, unknown> }): Promise<unknown>;
};

// Devuelve el almacén de Netlify, o null si no estamos en Netlify.
async function netlifyStore(name: string): Promise<Blobs | null> {
  try {
    // Fuera de Netlify, getStore falla y se usa la carpeta local.
    const { getStore } = await import("@netlify/blobs");
    return getStore({ name }) as unknown as Blobs;
  } catch {
    return null;
  }
}

// Si Netlify tarda o falla, no se cae la web: se corta a los pocos segundos.
function withTimeout<T>(p: Promise<T>, ms = 4000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error("Netlify Blobs no respondió a tiempo")), ms))]);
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
  const store = await netlifyStore("site");
  try {
    if (store) {
      // En Netlify, pedir una clave que no existe se queda colgado: primero se fija si está.
      const { blobs } = await withTimeout(store.list({ prefix: "site" }));
      if (!blobs.some((x) => x.key === "site")) return DEFAULT_SITE;
      return merge((await withTimeout(store.get("site", { type: "json" }))) as Partial<SiteData> | null);
    }
    const raw = await fs.readFile(path.join(LOCAL_DIR, "site.json"), "utf8");
    return merge(JSON.parse(raw));
  } catch (e) {
    lastStoreError = e instanceof Error ? e.message : String(e);
    if (store) console.error("[store] no se pudo leer:", lastStoreError);
    return DEFAULT_SITE;
  }
}

// Una sola lectura por pedido aunque varias partes de la página la usen.
export const getSite = cache(readSite);

export async function saveSite(data: SiteData) {
  const value = { ...data, updatedAt: new Date().toISOString() };
  const store = await netlifyStore("site");
  if (store) {
    await withTimeout(store.setJSON("site", value), 10000);
    // Copia de seguridad por si algo sale mal.
    await withTimeout(store.setJSON(`backup/${value.updatedAt}`, value), 10000);
    return value;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "site.json"), JSON.stringify(value, null, 2));
  return value;
}

// ---------- Fotos subidas desde el panel ----------

export async function saveMedia(key: string, data: ArrayBuffer, type: string) {
  const store = await netlifyStore("media");
  if (store) {
    await withTimeout(store.set(key, data, { metadata: { type } }), 15000);
    return;
  }
  await fs.mkdir(path.join(LOCAL_DIR, "media"), { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "media", key), Buffer.from(data));
  await fs.writeFile(path.join(LOCAL_DIR, "media", `${key}.type`), type);
}

export async function readMedia(key: string): Promise<{ data: ArrayBuffer; type: string } | null> {
  const store = await netlifyStore("media");
  if (store) {
    const r = await withTimeout(store.getWithMetadata(key, { type: "arrayBuffer" }));
    return r ? { data: r.data, type: String(r.metadata.type ?? "image/webp") } : null;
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
// En Netlify, pedir una clave que no existe se cuelga: por eso blobGet lista antes.

const localFile = (name: string, key: string) => path.join(LOCAL_DIR, name, `${encodeURIComponent(key)}.json`);

export async function blobList(name: string, prefix = ""): Promise<string[]> {
  const store = await netlifyStore(name);
  if (store) return (await withTimeout(store.list({ prefix }), 8000)).blobs.map((b) => b.key);
  try {
    const files = await fs.readdir(path.join(LOCAL_DIR, name));
    return files.map((f) => decodeURIComponent(f.replace(/\.json$/, ""))).filter((k) => k.startsWith(prefix));
  } catch {
    return [];
  }
}

export async function blobGet<T>(name: string, key: string, known = false): Promise<T | null> {
  const store = await netlifyStore(name);
  if (store) {
    if (!known && !(await blobList(name, key)).includes(key)) return null;
    return (await withTimeout(store.get(key, { type: "json" }))) as T | null;
  }
  try {
    return JSON.parse(await fs.readFile(localFile(name, key), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function blobSet(name: string, key: string, value: unknown) {
  const store = await netlifyStore(name);
  if (store) {
    await withTimeout(store.setJSON(key, value), 10000);
    return;
  }
  await fs.mkdir(path.join(LOCAL_DIR, name), { recursive: true });
  await fs.writeFile(localFile(name, key), JSON.stringify(value));
}
