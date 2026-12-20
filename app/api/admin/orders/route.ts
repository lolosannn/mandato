import { NextResponse } from "next/server";
import { adminRequest } from "@/lib/admin-auth";
import { getOrder, listOrders, saveOrder } from "@/lib/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-types";
import { clean, readJson } from "@/lib/security";

export async function GET(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  return NextResponse.json(await listOrders());
}

// Cambia el estado, el número de seguimiento o la nota interna de un pedido.
export async function PATCH(req: Request) {
  if (!(await adminRequest(req))) return NextResponse.json({ error: "Tu sesión venció. Volvé a entrar." }, { status: 401 });
  const body = await readJson<{ id?: string; status?: string; tracking?: string; note?: string }>(req, 3000);
  const id = clean(body?.id, 30);
  if (!/^MDT-\d{6}-[A-Z0-9]{4}$/.test(id)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "No encontramos ese pedido." }, { status: 404 });

  const next = { ...order };
  if (body?.status !== undefined) {
    if (!ORDER_STATUSES.some((s) => s.id === body.status)) return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    if (body.status !== order.status) {
      next.status = body.status as OrderStatus;
      next.history = [...order.history, { at: new Date().toISOString(), status: next.status }];
    }
  }
  if (body?.tracking !== undefined) next.tracking = clean(body.tracking, 60);
  if (body?.note !== undefined) next.note = clean(body.note, 500);
  await saveOrder(next);
  return NextResponse.json(next);
}
