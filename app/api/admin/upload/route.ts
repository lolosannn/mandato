import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { adminRequest } from "@/lib/admin-auth";
import { saveMedia } from "@/lib/store";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const MAX = 4 * 1024 * 1024; // 4 MB (el panel achica las fotos antes de subirlas)

// Sube una foto. El cuerpo es la imagen tal cual (el panel la manda ya achicada en webp).
export async function POST(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "Tu sesión venció. Volvé a entrar." }, { status: 401 });
  const type = (req.headers.get("content-type") || "").split(";")[0];
  const ext = TYPES[type];
  if (!ext) return NextResponse.json({ error: "La foto tiene que ser JPG, PNG o WEBP." }, { status: 400 });
  const data = await req.arrayBuffer();
  if (!data.byteLength || data.byteLength > MAX) return NextResponse.json({ error: "La foto pesa demasiado (máximo 4 MB)." }, { status: 400 });
  const key = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await saveMedia(key, data, type);
  return NextResponse.json({ url: `/api/media/${key}` });
}
