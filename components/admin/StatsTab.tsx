"use client";

import { useEffect, useState } from "react";
import type { Stats } from "@/lib/stats-types";
import { money } from "@/lib/format";

const shortDay = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

// Barras por día (una sola serie), con el valor al pasar el mouse.
function DailyBars({ data, value, format, label }: { data: Stats["daily"]; value: (d: Stats["daily"][number]) => number; format: (n: number) => string; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map(value));
  const W = 100 / data.length;
  const ticks = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  const h = hover !== null ? data[hover] : null;

  return (
    <figure className="adm-chart" aria-label={label}>
      <figcaption>
        <span>{label}</span>
        <span className="adm-chart-read">{h ? `${shortDay(h.day)} · ${format(value(h))}` : `Máximo ${format(max === 1 && !data.some((d) => value(d)) ? 0 : max)}`}</span>
      </figcaption>
      <div className="adm-chart-plot" onMouseLeave={() => setHover(null)}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img">
          <line x1="0" y1="40" x2="100" y2="40" className="base" />
          <line x1="0" y1="0.2" x2="100" y2="0.2" className="grid" />
          {data.map((d, i) => {
            const v = value(d);
            const hgt = (v / max) * 38;
            return (
              <g key={d.day} onMouseEnter={() => setHover(i)}>
                <rect x={i * W} y="0" width={W} height="40" fill="transparent" />
                {v > 0 && <rect className={`bar${hover === i ? " on" : ""}`} x={i * W + W * 0.15} y={40 - hgt} width={W * 0.7} height={hgt} rx="0.4" />}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="adm-chart-x">
        {ticks.map((t) => <span key={t}>{shortDay(data[t].day)}</span>)}
      </div>
    </figure>
  );
}

function Ranking({ title, rows, value, format, empty }: { title: string; rows: { name: string }[]; value: (r: never) => number; format: (n: number) => string; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => value(r as never)));
  return (
    <div className="adm-rank">
      <h4>{title}</h4>
      {rows.length === 0 ? (
        <p className="adm-hint">{empty}</p>
      ) : (
        <ol>
          {rows.map((r) => (
            <li key={r.name}>
              <span className="adm-rank-name">{r.name}</span>
              <span className="adm-rank-bar"><i style={{ width: `${(value(r as never) / max) * 100}%` }} /></span>
              <span className="adm-rank-val">{format(value(r as never))}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function StatsTab() {
  const [days, setDays] = useState(30);
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [table, setTable] = useState(false);

  useEffect(() => {
    setS(null);
    setError("");
    fetch(`/api/admin/stats?days=${days}`)
      .then((r) => (r.status === 401 ? (window.location.reload(), Promise.reject()) : r.ok ? r.json() : Promise.reject()))
      .then(setS)
      .catch(() => setError("No se pudieron cargar las estadísticas."));
  }, [days]);

  const n = (x: number) => x.toLocaleString("es-AR");

  return (
    <section className="adm-section">
      <div className="adm-head">
        <h2 className="display">Estadísticas</h2>
        <div className="adm-chips">
          {[7, 30, 90].map((d) => (
            <button key={d} className={days === d ? "on" : ""} onClick={() => setDays(d)}>Últimos {d} días</button>
          ))}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {!s ? (
        !error && <p className="adm-hint">Calculando…</p>
      ) : (
        <>
          <div className="adm-tiles">
            <div><small>Ventas</small><strong>{money(s.sales)}</strong></div>
            <div><small>Pedidos pagados</small><strong>{n(s.paidOrders)}</strong></div>
            <div><small>Ticket promedio</small><strong>{money(s.avgTicket)}</strong></div>
            <div><small>Visitas</small><strong>{n(s.visits)}</strong></div>
            <div><small>Conversión</small><strong>{s.conversion.toLocaleString("es-AR")}%</strong><em>de visitas a compras</em></div>
            <div className={s.toPrepare ? "warn" : ""}><small>Para armar ahora</small><strong>{n(s.toPrepare)}</strong><em>{n(s.pendingOrders)} esperando pago</em></div>
          </div>

          <div className="adm-charts">
            <DailyBars data={s.daily} value={(d) => d.sales} format={money} label="Ventas por día" />
            <DailyBars data={s.daily} value={(d) => d.visits} format={n} label="Visitas por día" />
          </div>
          <button className="adm-link" style={{ alignSelf: "flex-start" }} onClick={() => setTable(!table)}>
            {table ? "Ocultar tabla" : "Ver como tabla"}
          </button>
          {table && (
            <div className="adm-table-wrap">
              <table className="adm-items">
                <thead><tr><th>Día</th><th>Visitas</th><th>Pedidos</th><th>Ventas</th></tr></thead>
                <tbody>
                  {[...s.daily].reverse().map((d) => (
                    <tr key={d.day}><td>{shortDay(d.day)}</td><td>{n(d.visits)}</td><td>{n(d.orders)}</td><td>{money(d.sales)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="adm-ranks">
            <Ranking title="Productos más vendidos" rows={s.topProducts} value={(r: Stats["topProducts"][number]) => r.sales} format={money} empty="Todavía no hay ventas." />
            <Ranking title="Pedidos por provincia" rows={s.provinces} value={(r: Stats["provinces"][number]) => r.orders} format={n} empty="Todavía no hay ventas." />
            <Ranking title="Medio de pago" rows={s.payments} value={(r: Stats["payments"][number]) => r.orders} format={n} empty="Todavía no hay ventas." />
            <Ranking title="Códigos de descuento usados" rows={s.coupons} value={(r: Stats["coupons"][number]) => r.orders} format={n} empty="Nadie usó códigos todavía." />
            <Ranking title="Páginas más vistas" rows={s.topPages} value={(r: Stats["topPages"][number]) => r.visits} format={n} empty="Todavía no hay visitas." />
          </div>
          <p className="adm-hint">Las ventas cuentan los pedidos pagados (no los que esperan pago ni los cancelados). Las visitas se cuentan sin cookies ni datos personales.</p>
        </>
      )}
    </section>
  );
}
