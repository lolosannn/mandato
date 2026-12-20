// Pedido guardado (lo ve Eze en el panel, pestaña Pedidos).

export const ORDER_STATUSES = [
  { id: "pendiente", label: "Esperando pago" },
  { id: "pagado", label: "Pagado · para armar" },
  { id: "preparado", label: "Armado" },
  { id: "enviado", label: "Enviado / retirado" },
  { id: "entregado", label: "Entregado" },
  { id: "cancelado", label: "Cancelado" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export type OrderRecord = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  payment: "mercadopago" | "transferencia";
  items: { slug: string; name: string; size: string; color: string; quantity: number; unit: number; total: number }[];
  subtotal: number;
  discount: number; // cupón + transferencia
  coupon: string;
  shippingCost: number;
  total: number;
  delivery: {
    method: "retiro" | "envio";
    street: string;
    city: string;
    province: string;
    zip: string;
    notes: string;
  };
  customer: { name: string; email: string; phone: string; dni: string };
  mp?: { paymentId: string; status: string; amount?: number; installments?: number };
  tracking?: string; // número de seguimiento del correo
  note?: string; // nota interna de Mandato
  history: { at: string; status: OrderStatus }[];
};
