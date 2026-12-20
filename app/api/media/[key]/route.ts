import { readMedia } from "@/lib/store";

// Sirve las fotos subidas desde el panel.
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-z0-9]+-[a-f0-9]{12}\.(webp|jpg|png)$/.test(key)) return new Response("No encontrado", { status: 404 });
  const file = await readMedia(key);
  if (!file) return new Response("No encontrado", { status: 404 });
  return new Response(file.data, {
    headers: {
      "Content-Type": file.type,
      // El nombre es único: cada foto nueva tiene otro, así que se puede guardar en caché para siempre.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
