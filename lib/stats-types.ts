export type Stats = {
  days: number;
  sales: number; // $ de pedidos pagados (pagado, armado, enviado, entregado)
  paidOrders: number;
  avgTicket: number;
  pendingOrders: number; // esperando pago
  toPrepare: number; // pagados sin armar
  visits: number;
  conversion: number; // pedidos pagados / visitas, en %
  daily: { day: string; sales: number; orders: number; visits: number }[];
  topProducts: { name: string; units: number; sales: number }[];
  provinces: { name: string; orders: number; sales: number }[];
  payments: { name: string; orders: number; sales: number }[];
  coupons: { name: string; orders: number }[];
  topPages: { name: string; visits: number }[];
};
