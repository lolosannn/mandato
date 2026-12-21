"use client";

import { useState } from "react";

export function AdminLogin({ enabled }: { enabled: boolean }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const password = String(new FormData(e.currentTarget).get("password") || "");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) return window.location.reload();
      setError((await res.json()).error || "No se pudo entrar.");
    } catch {
      setError("No se pudo conectar. Probá de nuevo.");
    }
    setSending(false);
  }

  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-card">
        <h1 className="display" style={{ fontSize: 36, margin: 0 }}>Panel de MANDATO</h1>
        {enabled ? (
          <>
            <label className="field">
              Contraseña
              <input className="input" name="password" type="password" autoComplete="current-password" required autoFocus />
            </label>
            {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
            <button className="btn btn-gold btn-block" disabled={sending}>{sending ? "Entrando…" : "Entrar"}</button>
          </>
        ) : (
          <p style={{ margin: 0, color: "var(--muted-2)" }}>
            El panel todavía no está activado. Hay que cargar la variable <b>ADMIN_PASSWORD</b> en Cloudflare (mínimo 8 caracteres).
          </p>
        )}
      </form>
    </div>
  );
}
