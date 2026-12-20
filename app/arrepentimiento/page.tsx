"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsappLink } from "@/lib/config";
import { IS_STATIC } from "@/lib/asset";
import { RETURNS } from "@/lib/legal";
import { newWithdrawalCode, validateWithdrawal, withdrawalText, type WithdrawalBody } from "@/lib/withdrawal";

export default function Arrepentimiento() {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ code: string; text: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(["name", "email", "phone", "order", "purchaseDate", "reason", "website"].map((k) => [k, String(f.get(k) ?? "")])) as WithdrawalBody;
    const v = validateWithdrawal(body);
    if ("error" in v) return setError(v.error);
    setSending(true);
    try {
      let code: string;
      if (IS_STATIC) {
        code = newWithdrawalCode();
      } else {
        const res = await fetch("/api/arrepentimiento", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "No pudimos registrar tu solicitud.");
        code = data.code;
      }
      setDone({ code, text: withdrawalText(code, v.data) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos registrar tu solicitud.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="light">
      <div className="wrap" style={{ paddingTop: 56, paddingBottom: 112, maxWidth: 820, display: "flex", flexDirection: "column", gap: 24 }}>
        <p className="eyebrow dark">Legales</p>
        <h1 className="display h2">Botón de arrepentimiento</h1>

        {done ? (
          <>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6 }}>
              Registramos tu solicitud. Este es tu código de constancia:
            </p>
            <p className="display" style={{ margin: 0, fontSize: 32 }}>{done.code}</p>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>
              Guardalo. Te contactamos para coordinar la devolución: los gastos de envío corren por nuestra cuenta y te
              reintegramos el total por el mismo medio de pago. Para asegurarte de que nos llegue, mandanos también la
              solicitud por WhatsApp.
            </p>
            <div className="actions">
              <a className="btn btn-dark" href={whatsappLink(done.text)} target="_blank" rel="noopener">Enviar por WhatsApp</a>
              <Link className="btn" style={{ border: "1px solid var(--text-dark)", color: "var(--text-dark)" }} href="/">Volver al inicio</Link>
            </div>
          </>
        ) : (
          <>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>
              Si compraste en la web, tenés {RETURNS.withdrawalDays} días corridos desde que recibiste el producto para arrepentirte
              de la compra, sin dar motivos y sin costo (art. 34, Ley 24.240). Completá el formulario y te damos un código de
              constancia. El producto tiene que estar en el mismo estado en que lo recibiste.
            </p>
            <form onSubmit={submit} className="form-grid" style={{ marginTop: 8 }}>
              <label className="field">Nombre y apellido<input className="input" name="name" autoComplete="name" required /></label>
              <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
              <label className="field">Teléfono / WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" required /></label>
              <label className="field">Número de pedido<input className="input" name="order" placeholder="MDT-…" required /></label>
              <label className="field">Fecha de compra (opcional)<input className="input" name="purchaseDate" type="date" /></label>
              <label className="field full">Comentario (opcional)<input className="input" name="reason" /></label>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
              {error && <p className="error full" role="alert" style={{ margin: 0 }}>{error}</p>}
              <div className="full">
                <button className="btn btn-dark" disabled={sending}>{sending ? "Enviando…" : "Solicitar la cancelación"}</button>
              </div>
            </form>
            <p style={{ margin: 0, fontSize: 14, color: "var(--muted-dark)" }}>
              Más información en los <Link href="/terminos">Términos y condiciones</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
