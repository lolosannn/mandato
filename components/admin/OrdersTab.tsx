"use client";

import { useEffect, useMemo, useState } from "react";
import { ORDER_STATUSES, type OrderRecord, type OrderStatus } from "@/lib/order-types";
import { money } from "@/lib/format";

const statusLabel = (s: OrderStatus) => ORDER_STATUSES.find((x) => x.id === s)?.label ?? s;

const when = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" });

function wa(phone: string, text: string) {
  let n = phone.replace(/\D/g, "");
  if (n.startsWith("0")) n = n.slice(1);
  if (!n.startsWith("54")) n = `549${n}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

// Texto listo para pegar en Andreani / Correo Argentino.
function shippingLabel(o: OrderRecord) {
  const d = o.delivery;
  return [
    `Destinatario: ${o.customer.name}`,
    `DNI: ${o.customer.dni}`,
    `Teléfono: ${o.customer.phone}`,
    `Email: ${o.customer.email}`,
    `Dirección: ${d.street}`,
    `Localidad: ${d.city}`,
    `Provincia: ${d.province}`,
    `Código postal: ${d.zip}`,
    d.notes ? `Notas: ${d.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

type Filter = "activos" | OrderStatus | "todos";

export function OrdersTab() {
  const [orders, setOrders] = useState<OrderRecord[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("activos");
  const [open, setOpen] = useState<string | null>(null);

  async function load() {
    setError("");
    try {
      const res = await fetch("/api/admin/orders");
      if (res.status === 401) return window.location.reload();
      if (!res.ok) throw new Error();
      setOrders(await res.json());
    } catch {
      setError("No se pudieron cargar los pedidos.");
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000); // se actualiza solo cada minuto
    return () => clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const o of orders ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const list = (orders ?? []).filter((o) =>
    filter === "todos" ? true : filter === "activos" ? o.status === "pagado" || o.status === "preparado" : o.status === filter,
  );

  async function patch(id: string, data: Partial<Pick<OrderRecord, "status" | "tracking" | "note">>) {
    const res = await fetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...data }) });
    const body = await res.json();
    if (!res.ok) return alert(body.error || "No se pudo guardar.");
    setOrders((prev) => prev && prev.map((o) => (o.id === id ? body : o)));
  }

  return (
    <section className="adm-section">
      <div className="adm-head">
        <h2 className="display">Pedidos</h2>
        <button className="adm-link" onClick={load}>Actualizar</button>
      </div>
      <div className="adm-chips">
        <button className={filter === "activos" ? "on" : ""} onClick={() => setFilter("activos")}>
          Para armar y enviar <b>{(counts.pagado ?? 0) + (counts.preparado ?? 0)}</b>
        </button>
        {ORDER_STATUSES.map((s) => (
          <button key={s.id} className={filter === s.id ? "on" : ""} onClick={() => setFilter(s.id)}>
            {s.label} <b>{counts[s.id] ?? 0}</b>
          </button>
        ))}
        <button className={filter === "todos" ? "on" : ""} onClick={() => setFilter("todos")}>Todos <b>{orders?.length ?? 0}</b></button>
      </div>
      {filter === "pendiente" && (
        <p className="adm-hint">
          Transferencias que todavía no mandaron el comprobante, o pagos con tarjeta que no se completaron. Cuando llegue el comprobante de una transferencia, pasala a "Pagado".
        </p>
      )}

      {error && <p className="error">{error}</p>}
      {!orders ? (
        <p className="adm-hint">Cargando…</p>
      ) : list.length === 0 ? (
        <p className="adm-hint">No hay pedidos acá.</p>
      ) : (
        <ul className="adm-orders">
          {list.map((o) => (
            <li key={o.id} className={`st-${o.status}`}>
              <button className="adm-order-row" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                <span className="adm-order-id">
                  <b>{o.id}</b>
                  <small>{when(o.createdAt)}</small>
                </span>
                <span className="adm-order-who">
                  <b>{o.customer.name}</b>
                  <small>
                    {o.delivery.method === "retiro" ? "Retira en el local" : `${o.delivery.city}, ${o.delivery.province}`} · {o.items.reduce((s, i) => s + i.quantity, 0)} prendas
                  </small>
                </span>
                <span className={`adm-status s-${o.status}`}>{statusLabel(o.status)}</span>
                <span className="adm-price">{money(o.total)}</span>
              </button>
              {open === o.id && <OrderDetail o={o} onPatch={(d) => patch(o.id, d)} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderDetail({ o, onPatch }: { o: OrderRecord; onPatch: (d: Partial<Pick<OrderRecord, "status" | "tracking" | "note">>) => void }) {
  const [tracking, setTracking] = useState(o.tracking ?? "");
  const [note, setNote] = useState(o.note ?? "");
  const [copied, setCopied] = useState(false);
  const d = o.delivery;

  return (
    <div className="adm-order-detail">
      <div className="adm-order-cols">
        <div>
          <h4>Productos</h4>
          <table className="adm-items">
            <tbody>
              {o.items.map((it, i) => (
                <tr key={i}>
                  <td><b>{it.quantity}×</b></td>
                  <td>{it.name}<small>Talle {it.size} · {it.color}</small></td>
                  <td>{money(it.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="adm-dl">
            <dt>Subtotal</dt><dd>{money(o.subtotal)}</dd>
            {o.discount > 0 && (<><dt>Descuento{o.coupon ? ` (${o.coupon})` : ""}</dt><dd>−{money(o.discount)}</dd></>)}
            <dt>Envío</dt><dd>{o.shippingCost ? money(o.shippingCost) : "Gratis"}</dd>
            <dt><b>Total</b></dt><dd><b>{money(o.total)}</b></dd>
            <dt>Pago</dt>
            <dd>
              {o.payment === "mercadopago" ? "Mercado Pago" : "Transferencia"}
              {o.mp?.installments ? ` · ${o.mp.installments} cuota${o.mp.installments > 1 ? "s" : ""}` : ""}
              {o.mp ? ` · ${o.mp.status === "approved" ? "aprobado" : o.mp.status}` : ""}
            </dd>
          </dl>
        </div>

        <div>
          <h4>{d.method === "retiro" ? "Retira en el local" : "Envío a domicilio"}</h4>
          <dl className="adm-dl">
            <dt>Nombre</dt><dd>{o.customer.name}</dd>
            {o.customer.dni && (<><dt>DNI</dt><dd>{o.customer.dni}</dd></>)}
            <dt>Teléfono</dt><dd>{o.customer.phone}</dd>
            <dt>Email</dt><dd><a href={`mailto:${o.customer.email}`}>{o.customer.email}</a></dd>
            {d.method === "envio" && (
              <>
                <dt>Dirección</dt><dd>{d.street}</dd>
                <dt>Localidad</dt><dd>{d.city}</dd>
                <dt>Provincia</dt><dd>{d.province}</dd>
                <dt>CP</dt><dd>{d.zip}</dd>
              </>
            )}
            {d.notes && (<><dt>Notas</dt><dd>{d.notes}</dd></>)}
          </dl>
          <div className="adm-actions">
            <a className="btn btn-line adm-btn-sm" href={wa(o.customer.phone, `Hola ${o.customer.name.split(" ")[0]}! Te escribimos de MANDATO por tu pedido ${o.id}.`)} target="_blank" rel="noreferrer">
              WhatsApp al cliente
            </a>
            {d.method === "envio" && (
              <button
                className="btn btn-line adm-btn-sm"
                onClick={() => navigator.clipboard.writeText(shippingLabel(o)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}
              >
                {copied ? "¡Copiado!" : "Copiar datos de envío"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="adm-order-cols">
        <div>
          <h4>Estado</h4>
          <div className="adm-chips">
            {ORDER_STATUSES.map((s) => (
              <button key={s.id} className={o.status === s.id ? "on" : ""} onClick={() => o.status !== s.id && onPatch({ status: s.id })}>
                {s.label}
              </button>
            ))}
          </div>
          <p className="adm-hint">
            {o.history.map((h) => `${statusLabel(h.status)}: ${when(h.at)}`).join(" · ")}
          </p>
        </div>
        <div className="adm-grid" style={{ gridTemplateColumns: "1fr" }}>
          {d.method === "envio" && (
            <label className="field">
              N.º de seguimiento
              <span style={{ display: "flex", gap: 8 }}>
                <input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} />
                <button className="btn btn-line adm-btn-sm" disabled={tracking === (o.tracking ?? "")} onClick={() => onPatch({ tracking })}>Guardar</button>
              </span>
            </label>
          )}
          <label className="field">
            Nota interna
            <span style={{ display: "flex", gap: 8 }}>
              <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Solo la ves vos" />
              <button className="btn btn-line adm-btn-sm" disabled={note === (o.note ?? "")} onClick={() => onPatch({ note })}>Guardar</button>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
