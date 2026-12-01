import "server-only";

import type { Datos } from "./datos-envio";
import type { OpcionEnvio } from "./envia";
import type { Cotizacion } from "./precios";

type PedidoNuevo = {
  orderId: string;
  estado: "pendiente_pago";
  cliente: Datos;
  destino: Datos;
  carrito: unknown[];
  avisos: Cotizacion["lineas"];
  envio: OpcionEnvio;
  monto: number;
  moneda: "COP";
};

type Pedido = Omit<PedidoNuevo, "estado"> & { estado: "pendiente_pago" | "pagado" };
type Actualizacion = { estado: "pagado"; paymentId?: string };

interface AlmacenPedidos {
  registrarPedido(pedido: PedidoNuevo): Promise<boolean>;
  actualizarPedido(orderId: string, cambio: Actualizacion): Promise<void>;
  leerPedido(orderId: string): Promise<Pedido | null>;
}

// Almacén provisional compartido por los manejadores del mismo proceso.
const memoria = globalThis as typeof globalThis & {
  muffmentPedidos?: { pedidos: Map<string, Pedido>; pagos: Set<string> };
};
const { pedidos, pagos } = memoria.muffmentPedidos ??= { pedidos: new Map(), pagos: new Set() };

export const registrarPedido: AlmacenPedidos["registrarPedido"] = async (pedido) => {
  if (pedidos.has(pedido.orderId)) return false;
  pedidos.set(pedido.orderId, pedido);
  return true;
};

export const actualizarPedido: AlmacenPedidos["actualizarPedido"] = async (orderId, cambio) => {
  const pedido = pedidos.get(orderId);
  if (!pedido || (cambio.paymentId && pagos.has(cambio.paymentId))) return;
  if (cambio.paymentId) pagos.add(cambio.paymentId);
  if (pedido.estado !== cambio.estado) pedidos.set(orderId, { ...pedido, estado: cambio.estado });
};

export const leerPedido: AlmacenPedidos["leerPedido"] = async (orderId) => pedidos.get(orderId) ?? null;
