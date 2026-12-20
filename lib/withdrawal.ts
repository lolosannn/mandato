// Botón de arrepentimiento (Res. SCI 424/2020): el pedido se registra y se le da al cliente
// un código de constancia. Se usa igual en el servidor y en la versión estática.
import { clean } from "./security";

export type WithdrawalBody = {
  name: string;
  email: string;
  phone: string;
  order: string;
  purchaseDate?: string;
  reason?: string;
  website?: string; // campo trampa para bots
};

export function newWithdrawalCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `ARR-${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export function validateWithdrawal(b: Partial<WithdrawalBody> | null): { error: string } | { data: WithdrawalBody } {
  if (!b || typeof b !== "object" || b.website) return { error: "Solicitud inválida." };
  const data = {
    name: clean(b.name, 80),
    email: clean(b.email, 120),
    phone: clean(b.phone, 30),
    order: clean(b.order, 40),
    purchaseDate: clean(b.purchaseDate, 20),
    reason: clean(b.reason, 500),
  };
  if (!data.name) return { error: "Completá tu nombre y apellido." };
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return { error: "Revisá tu email." };
  if (!data.phone) return { error: "Completá tu teléfono." };
  if (!data.order) return { error: "Completá el número de pedido (si no lo tenés, poné la fecha y qué compraste)." };
  return { data };
}

export function withdrawalText(code: string, d: WithdrawalBody) {
  return [
    `Solicitud de arrepentimiento ${code}`,
    `Pedido: ${d.order}`,
    d.purchaseDate ? `Fecha de compra: ${d.purchaseDate}` : "",
    `Nombre: ${d.name}`,
    `Email: ${d.email}`,
    `Teléfono: ${d.phone}`,
    d.reason ? `Comentario: ${d.reason}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
