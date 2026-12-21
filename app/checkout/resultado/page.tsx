"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { STORE, whatsappLink } from "@/lib/config";
import { money } from "@/lib/format";

type TransferOrder = {
  orderId: string;
  total: number;
  shipping: string;
  summary: string[];
  customer?: string;
  bank: { alias: string; cbu: string; holder: string; cuit?: string; entity?: string };
};

// Mercado Pago vuelve con ?status=approved|pending|rejected (o collection_status).
function mpStatus(params: URLSearchParams) {
  const s = params.get("collection_status") ?? params.get("status") ?? "";
  if (s === "approved") return "aprobado";
  if (s === "pending" || s === "in_process") return "pendiente";
  return "rechazado";
}

function Resultado() {
  const params = useSearchParams();
  const estado = params.get("estado");
  const pedido = params.get("pedido") ?? params.get("external_reference") ?? "";
  const mp = estado === "mp" ? mpStatus(params) : null;
  const { clear, ready } = useCart();
  const [order, setOrder] = useState<TransferOrder | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (estado === "transferencia" || mp === "aprobado" || mp === "pendiente") clear();
    if (estado !== "transferencia") return;
    try {
      const raw = sessionStorage.getItem("mandato-last-order");
      if (raw) setOrder(JSON.parse(raw));
    } catch {}
  }, [estado, mp, ready, clear]);

  let title = "¡Gracias por tu compra!";
  let text = "Si tenés alguna duda con tu pedido, escribinos por WhatsApp.";
  let wa = `Hola Mandato! Te escribo por el pedido ${pedido}.`;
  let cta = "Escribinos por WhatsApp";

  if (mp === "aprobado") {
    title = "¡Pago aprobado!";
    text = "Ya recibimos tu pedido. Te escribimos por WhatsApp para coordinar el retiro o te pasamos el seguimiento del envío. Te llega el comprobante por mail de Mercado Pago.";
  } else if (mp === "pendiente") {
    title = "Tu pago está en proceso";
    text = "Mercado Pago está terminando de procesar el pago. Apenas se acredite, preparamos tu pedido y te avisamos.";
  } else if (mp === "rechazado") {
    title = "El pago no se completó";
    text = "No se hizo ningún cobro. Tu carrito sigue guardado: podés intentar de nuevo con otra tarjeta o pagar por transferencia.";
    wa = `Hola Mandato! Tuve un problema al pagar el pedido ${pedido}.`;
    cta = "Pedir ayuda por WhatsApp";
  } else if (estado === "transferencia") {
    title = "¡Pedido reservado!";
    text = "Transferí el total y mandanos el comprobante por WhatsApp. Apenas lo confirmemos, te avisamos para retirarlo o te pasamos el seguimiento del envío.";
    const lines = order ? [...order.summary, `Entrega: ${order.shipping}`, `Total: ${money(order.total)}`] : [];
    wa = [`Hola Mandato! Soy ${order?.customer ?? ""}. Te envío el comprobante del pedido ${pedido}:`, ...lines].join("\n");
    cta = "Enviar comprobante por WhatsApp";
  }

  return (
    <div className="light">
      <div className="wrap" style={{ paddingTop: 72, paddingBottom: 120, display: "flex", flexDirection: "column", gap: 24, maxWidth: 820 }}>
        {pedido && <p className="eyebrow dark">Pedido {pedido}</p>}
        <h1 className="display h2">{title}</h1>
        <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6 }}>{text}</p>

        {estado === "transferencia" && order && (
          <div style={{ background: "var(--ink)", color: "var(--ivory)", padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="caps" style={{ fontSize: 13, color: "var(--brass-text)" }}>Datos para transferir</span>
            <dl className="info-list">
              <dt>Total</dt><dd style={{ fontSize: 22, color: "var(--brass-text)" }}>{money(order.total)}</dd>
              {order.bank.alias && (<><dt>Alias</dt><dd>{order.bank.alias}</dd></>)}
              {order.bank.cbu && (<><dt>CVU</dt><dd>{order.bank.cbu}</dd></>)}
              {order.bank.holder && (<><dt>Titular</dt><dd>{order.bank.holder}</dd></>)}
              {order.bank.cuit && (<><dt>CUIT</dt><dd>{order.bank.cuit}</dd></>)}
              {order.bank.entity && (<><dt>Entidad</dt><dd>{order.bank.entity}</dd></>)}
            </dl>
            {!order.bank.alias && !order.bank.cbu && (
              <p style={{ margin: 0, fontSize: 15, color: "var(--muted-2)" }}>Escribinos por WhatsApp y te pasamos los datos bancarios.</p>
            )}
          </div>
        )}

        <div className="actions">
          {mp === "rechazado" && <Link className="btn btn-gold" href="/checkout">Intentar de nuevo</Link>}
          <a className="btn btn-dark" href={whatsappLink(wa)} target="_blank" rel="noopener">{cta}</a>
          <Link className="btn" style={{ border: "1px solid var(--text-dark)", color: "var(--text-dark)" }} href="/tienda">Seguir comprando</Link>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "var(--muted-dark)" }}>
          {STORE.addressFull} · {STORE.hours}
        </p>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Resultado />
    </Suspense>
  );
}
