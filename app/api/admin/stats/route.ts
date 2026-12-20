import { NextResponse } from "next/server";
import { adminRequest } from "@/lib/admin-auth";
import { listOrders } from "@/lib/orders";
import { blobList } from "@/lib/store";
import type { Stats } from "@/lib/stats-types";

const PAID = new Set(["pagado", "preparado", "enviado", "entregado"]);
const arDay = (iso: string | number) => new Date(new Date(iso).getTime() - 3 * 3600_000).toISOString().slice(0, 10);

function top<T extends { name: string }>(map: Map<string, T>, by: keyof T, n = 8) {
  return [...map.values()].sort((a, b) => Number(b[by]) - Number(a[by])).slice(0, n);
}

export async function GET(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const days = [7, 30, 90].includes(Number(new URL(req.url).searchParams.get("days"))) ? Number(new URL(req.url).searchParams.get("days")) : 30;

  const dayList: string[] = [];
  for (let i = days - 1; i >= 0; i--) dayList.push(arDay(Date.now() - i * 86_400_000));
  const daily = new Map(dayList.map((d) => [d, { day: d, sales: 0, orders: 0, visits: 0 }]));

  // Visitas: una clave por visita, agrupadas por día.
  const pages = new Map<string, { name: string; visits: number }>();
  for (let i = 0; i < dayList.length; i += 15) {
    const lists = await Promise.all(dayList.slice(i, i + 15).map((d) => blobList("visits", `${d}/`).catch(() => [] as string[])));
    lists.forEach((keys, j) => {
      const d = daily.get(dayList[i + j])!;
      d.visits = keys.length;
      for (const k of keys) {
        const page = k.split("/")[1] ?? "";
        const name = page === "inicio" ? "Inicio" : "/" + page.replace(/~/g, "/");
        const p = pages.get(name) ?? { name, visits: 0 };
        p.visits++;
        pages.set(name, p);
      }
    });
  }

  const all = await listOrders();
  const orders = all.filter((o) => daily.has(arDay(o.createdAt)));
  const products = new Map<string, { name: string; units: number; sales: number }>();
  const provinces = new Map<string, { name: string; orders: number; sales: number }>();
  const payments = new Map<string, { name: string; orders: number; sales: number }>();
  const coupons = new Map<string, { name: string; orders: number }>();
  let sales = 0;
  let paidOrders = 0;

  for (const o of orders) {
    if (!PAID.has(o.status)) continue;
    paidOrders++;
    sales += o.total;
    const d = daily.get(arDay(o.createdAt))!;
    d.sales += o.total;
    d.orders++;
    for (const it of o.items) {
      const p = products.get(it.name) ?? { name: it.name, units: 0, sales: 0 };
      p.units += it.quantity;
      p.sales += it.total;
      products.set(it.name, p);
    }
    const prov = o.delivery.method === "retiro" ? "Retiro en el local" : o.delivery.province || "Sin dato";
    const pv = provinces.get(prov) ?? { name: prov, orders: 0, sales: 0 };
    pv.orders++;
    pv.sales += o.total;
    provinces.set(prov, pv);
    const pay = o.payment === "mercadopago" ? "Mercado Pago" : "Transferencia";
    const py = payments.get(pay) ?? { name: pay, orders: 0, sales: 0 };
    py.orders++;
    py.sales += o.total;
    payments.set(pay, py);
    if (o.coupon) coupons.set(o.coupon, { name: o.coupon, orders: (coupons.get(o.coupon)?.orders ?? 0) + 1 });
  }

  const visits = [...daily.values()].reduce((s, d) => s + d.visits, 0);
  const stats: Stats = {
    days,
    sales,
    paidOrders,
    avgTicket: paidOrders ? Math.round(sales / paidOrders) : 0,
    pendingOrders: all.filter((o) => o.status === "pendiente").length,
    toPrepare: all.filter((o) => o.status === "pagado").length,
    visits,
    conversion: visits ? Math.round((paidOrders / visits) * 1000) / 10 : 0,
    daily: [...daily.values()],
    topProducts: top(products, "sales"),
    provinces: top(provinces, "orders"),
    payments: top(payments, "orders"),
    coupons: top(coupons, "orders"),
    topPages: top(pages, "visits", 10),
  };
  return NextResponse.json(stats);
}
