import { NextResponse } from "next/server";
import { rateLimited, readJson } from "@/lib/security";
import { newWithdrawalCode, validateWithdrawal, withdrawalText, type WithdrawalBody } from "@/lib/withdrawal";

// Registra la solicitud y avisa a Mandato por mail (si RESEND_API_KEY y ORDER_EMAIL están configurados).
export async function POST(req: Request) {
  if (rateLimited(req, "arrepentimiento", 5)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá unos minutos o escribinos por WhatsApp." }, { status: 429 });
  }
  const v = validateWithdrawal(await readJson<WithdrawalBody>(req));
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });

  const code = newWithdrawalCode();
  const text = withdrawalText(code, v.data);
  console.log(text.replace(/\n/g, " | "));

  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_EMAIL?.trim();
  let emailed = false;
  if (key && to) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Web Mandato <onboarding@resend.dev>",
        to: to.split(",").map((s) => s.trim()),
        reply_to: v.data.email,
        subject: `Botón de arrepentimiento · ${code} · Pedido ${v.data.order}`,
        text: `${text}\n\nHay que responderle al cliente y coordinar la devolución (los gastos de envío corren por cuenta de Mandato).`,
      }),
    }).catch(() => null);
    emailed = !!res?.ok;
  }
  return NextResponse.json({ code, emailed });
}
