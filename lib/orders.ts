// Pedidos: se guardan al confirmar la compra y se actualizan con el pago. Solo servidor.
import { blobGet, blobList, blobSet } from "./store";
import type { OrderRecord, OrderStatus } from "./order-types";

const STORE = "orders";

export async function saveOrder(o: OrderRecord) {
  await blobSet(STORE, o.id, o);
}

export async function getOrder(id: string) {
  return blobGet<OrderRecord>(STORE, id);
}

// Todos los pedidos, del más nuevo al más viejo (hasta `max`).
export async function listOrders(max = 1000): Promise<OrderRecord[]> {
  const keys = (await blobList(STORE)).sort().reverse().slice(0, max);
  const out: OrderRecord[] = [];
  for (let i = 0; i < keys.length; i += 25) {
    const batch = await Promise.all(keys.slice(i, i + 25).map((k) => blobGet<OrderRecord>(STORE, k, true).catch(() => null)));
    for (const o of batch) if (o) out.push(o);
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setStatus(o: OrderRecord, status: OrderStatus) {
  if (o.status === status) return o;
  const next = { ...o, status, history: [...o.history, { at: new Date().toISOString(), status }] };
  await saveOrder(next);
  return next;
}
