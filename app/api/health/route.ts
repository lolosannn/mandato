import { NextResponse } from "next/server";

// Estado del almacenamiento del panel (sin datos privados).
export async function GET() {
  const t = Date.now();
  let blobs = "ok";
  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore({ name: "site" });
    await Promise.race([store.list({ prefix: "site" }), new Promise((_, r) => setTimeout(() => r(new Error("timeout 4s")), 4000))]);
  } catch (e) {
    blobs = e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 300) : "error";
  }
  return NextResponse.json({ blobs, ms: Date.now() - t, ctx: Boolean(process.env.NETLIFY_BLOBS_CONTEXT || (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext) });
}
