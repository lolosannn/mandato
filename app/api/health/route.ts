import { NextResponse } from "next/server";

const race = <T,>(p: Promise<T>, ms = 4000) =>
  Promise.race([p, new Promise<T>((_, r) => setTimeout(() => r(new Error(`timeout ${ms}ms`)), ms))]);

async function step(name: string, fn: () => Promise<unknown>) {
  const t = Date.now();
  try {
    const v = await race(fn());
    return `${name}: ok ${Date.now() - t}ms ${JSON.stringify(v ?? null).slice(0, 60)}`;
  } catch (e) {
    return `${name}: ${e instanceof Error ? e.message : e} (${Date.now() - t}ms)`.slice(0, 200);
  }
}

// Diagnóstico del almacenamiento del panel (sin datos privados).
export async function GET() {
  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: "diag" });
  const out = [
    await step("list", () => store.list()),
    await step("get-missing-text", () => store.get("nada")),
    await step("get-missing-json", () => store.get("nada", { type: "json" })),
    await step("set", () => store.setJSON("ping", { t: 1 })),
    await step("get-json", () => store.get("ping", { type: "json" })),
    await step("meta", () => store.getMetadata("ping")),
  ];
  return NextResponse.json(out);
}
