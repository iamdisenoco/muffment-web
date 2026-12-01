import "server-only";

import type { Datos } from "./datos-envio.ts";
import type { OpcionEnvio, TarifaEnvia } from "./envia.ts";
import municipios from "./municipios.json" with { type: "json" };
import { errorRegistroPedido, type ResumenPedido } from "./pago.ts";
import type { Cotizacion } from "./precios.ts";

type PedidoNuevo = {
  referencia: string;
  cliente: Datos;
  envio: Datos;
  items: Cotizacion["lineas"];
  subtotal: number;
  valor_envio: number;
  total: number;
  moneda: "COP";
  cotizacion_envio: OpcionEnvio & { respuesta?: TarifaEnvia };
};

type Actualizacion = { estado: "pagado" | "rechazado"; paymentId?: string };
type DatosBold = { estado: Actualizacion["estado"]; payment_id?: string; aviso_error?: string };
type Pedido = PedidoNuevo & {
  estado: "pendiente_pago" | "pagado" | "rechazado" | "anulado" | "despachado";
  bold: DatosBold | null;
};

function configuracion() {
  const url = process.env.SUPABASE_URL?.trim();
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && llave) return { url, llave };
}

export function pedidosDisponibles() {
  return Boolean(configuracion());
}

async function consultarPedidos(filtros: Record<string, string>, opciones: RequestInit = {}) {
  const config = configuracion();
  if (!config) throw new Error(errorRegistroPedido);
  const url = new URL(`${config.url.replace(/\/+$/, "")}/rest/v1/pedidos_web`);
  url.search = new URLSearchParams(filtros).toString();

  return fetch(url, {
    ...opciones,
    headers: {
      apikey: config.llave,
      Authorization: `Bearer ${config.llave}`,
      "Content-Type": "application/json",
      ...opciones.headers,
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5_000),
  });
}

export async function registrarPedido(pedido: PedidoNuevo) {
  const respuesta = await consultarPedidos({ on_conflict: "referencia", select: "referencia" }, {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify(pedido),
  });
  if (!respuesta.ok) throw new Error(errorRegistroPedido);
  const registros: { referencia: string }[] = await respuesta.json();
  return registros.length > 0;
}

export async function leerPedido(referencia: string): Promise<Pedido | null> {
  const respuesta = await consultarPedidos({ referencia: `eq.${referencia}`, limit: "1" });
  if (!respuesta.ok) throw new Error("No pudimos consultar el pedido.");
  const registros: Pedido[] = await respuesta.json();
  return registros[0] ?? null;
}

export function resumirPedido(pedido: Pedido): ResumenPedido {
  const cantidades = new Map<string, number>();
  for (const { nombre } of pedido.items) {
    cantidades.set(nombre, (cantidades.get(nombre) ?? 0) + 1);
  }
  return {
    referencia: pedido.referencia,
    items: Array.from(cantidades, ([nombre, cantidad]) => `${nombre} ×${cantidad}`),
    subtotal: pedido.subtotal,
    envio: { transportadora: pedido.cotizacion_envio.transportadora, valor: pedido.valor_envio },
    total: pedido.total,
  };
}

async function avisarPedido(url: string, pedido: Pedido) {
  const resumen = resumirPedido(pedido);
  const zona = municipios.departamentos.find(({ codigo }) => codigo === pedido.envio.departamento);
  const ciudad = zona?.municipios.find(([codigo]) => codigo === pedido.envio.ciudad)?.[1] ?? pedido.envio.ciudad;
  const { nombre, celular } = pedido.cliente;
  const { referencia, total, items, envio } = resumen;
  const formatoMonto = new Intl.NumberFormat("es-CO", { useGrouping: "always" });
  const cantidades = new Map<string, number>();
  for (const { nombre, color } of pedido.items) {
    const variante = color ? `${nombre} (${color})` : nombre;
    cantidades.set(variante, (cantidades.get(variante) ?? 0) + 1);
  }
  const avisos = Array.from(cantidades, ([variante, cantidad]) => `${variante} ×${cantidad}`);
  const telefono = celular?.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
  const texto = [
    `🛒 Nuevo pedido ${referencia} pagado`,
    `Total: $${formatoMonto.format(total)}`,
    `Cliente: ${[nombre, telefono, ciudad].filter(Boolean).join(" · ")}`,
    `Avisos: ${avisos.join(", ")}`,
    `Envío: ${envio.transportadora} ${pedido.cotizacion_envio.servicio} $${formatoMonto.format(envio.valor)}`,
  ].join("\n");
  const token = process.env.AVISO_PEDIDO_TOKEN?.trim();
  const headers = new Headers({ "Content-Type": "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const respuesta = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ referencia, total, cliente: { nombre, celular, ciudad }, items, envio, texto, voz: false }),
    redirect: "error",
    signal: AbortSignal.timeout(5_000),
  });
  return respuesta.ok ? undefined : `El servicio de aviso respondió con HTTP ${respuesta.status}.`;
}

export async function actualizarPedido(referencia: string, cambio: Actualizacion): Promise<Pedido | null> {
  const ahora = new Date().toISOString();
  const bold: DatosBold = { estado: cambio.estado, payment_id: cambio.paymentId };
  const pagado = cambio.estado === "pagado";
  // El filtro se aplica en la misma escritura. Solo quien confirma el pago envía el aviso.
  const respuesta = await consultarPedidos({ referencia: `eq.${referencia}`, estado: "eq.pendiente_pago" }, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      estado: cambio.estado, actualizado_en: ahora, bold,
      ...(pagado ? { pagado_en: ahora } : {}),
    }),
  });
  if (!respuesta.ok) throw new Error("No pudimos actualizar el estado del pedido.");
  const [pedido]: Pedido[] = await respuesta.json();
  if (!pedido) return leerPedido(referencia);
  if (!pagado) return pedido;

  const url = process.env.AVISO_PEDIDO_URL?.trim();
  if (url) {
    const error = await avisarPedido(url, pedido).catch((causa: unknown) =>
      causa instanceof Error && causa.name === "TimeoutError"
        ? "El aviso superó el tiempo límite de 5 segundos."
        : "No pudimos conectar con el servicio de aviso.",
    );
    if (error) {
      try {
        const registro = await consultarPedidos({ referencia: `eq.${referencia}` }, {
          method: "PATCH",
          body: JSON.stringify({ bold: { ...bold, aviso_error: error }, actualizado_en: new Date().toISOString() }),
        });
        if (!registro.ok) throw new Error();
      } catch {
        console.error("No pudimos guardar el error de aviso del pedido", referencia);
      }
    }
  }
  return pedido;
}
