export const errorRegistroPedido = "No pudimos registrar tu pedido, escríbenos por WhatsApp";
export const errorPago = "No pudimos iniciar el pago, escríbenos por WhatsApp";
export const referenciaPedido = /^MW-\d{8}-[A-Z0-9]{6}$/;

export type EstadoPago =
  | "pagado" | "rechazado" | "fallido" | "anulado"
  | "pendiente" | "procesando" | "sin_transaccion";

export type PagoBold = {
  orderId: string;
  amount: number;
  currency: "COP";
  apiKey: string;
  integritySignature: string;
  description: string;
  redirectionUrl: string;
  customerData: string;
};

export type ResumenPedido = {
  referencia: string;
  items: string[];
  subtotal: number;
  envio: { transportadora: string; valor: number };
  total: number;
};
