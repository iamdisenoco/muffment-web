import { leerLlavesBold } from "@/lib/tienda/bold";
import { errorPago, referenciaPedido, type EstadoPago } from "@/lib/tienda/pago";
import { actualizarPedido, leerPedido, resumirPedido } from "@/lib/tienda/pedido";

const estados = new Map<string, EstadoPago>([
  ["APPROVED", "pagado"], ["REJECTED", "rechazado"], ["FAILED", "fallido"],
  ["PENDING", "pendiente"], ["PROCESSING", "procesando"], ["VOIDED", "anulado"],
  ["NO_TRANSACTION_FOUND", "sin_transaccion"],
]);

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId");
  if (!orderId || !referenciaPedido.test(orderId)) {
    return Response.json({ error: "La referencia del pedido no es válida." }, { status: 400 });
  }

  const cabeceras = { headers: { "Cache-Control": "no-store" } };
  try {
    const pedido = await leerPedido(orderId);
    if (pedido?.estado === "pagado" || pedido?.estado === "despachado") {
      return Response.json({ estado: "pagado", resumen: resumirPedido(pedido) }, cabeceras);
    }

    const llaves = leerLlavesBold();
    if (!llaves) return Response.json({ error: errorPago }, { status: 503 });

    // https://developers.bold.co/pagos-en-linea/boton-de-pagos/consulta-de-transacciones
    const respuesta = await fetch(`https://payments.api.bold.co/v2/payment-voucher/${orderId}`, {
      headers: { Authorization: `x-api-key ${llaves.apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    const datos = await respuesta.json();
    const estado = estados.get(datos?.payment_status);
    if (estado && (respuesta.ok || (respuesta.status === 404 && estado === "sin_transaccion"))) {
      const paymentId = typeof datos.payment_id === "string" ? datos.payment_id : undefined;
      if (estado === "pagado") {
        const confirmado = await actualizarPedido(orderId, { estado, paymentId });
        if (confirmado?.estado === "pagado" || confirmado?.estado === "despachado") {
          return Response.json({ estado, resumen: resumirPedido(confirmado) }, cabeceras);
        }
        return Response.json({ error: "No pudimos confirmar el pedido." }, { status: 502 });
      }
      if ((estado === "rechazado" || estado === "fallido") && pedido?.estado === "pendiente_pago") {
        const actualizado = await actualizarPedido(orderId, { estado: "rechazado", paymentId });
        if (actualizado?.estado === "pagado" || actualizado?.estado === "despachado") {
          return Response.json({ estado: "pagado", resumen: resumirPedido(actualizado) }, cabeceras);
        }
      }
      return Response.json({ estado }, cabeceras);
    }
  } catch {
    // La confirmación puede reintentarse si Bold no está disponible.
  }
  return Response.json({ error: "No pudimos consultar el pago. Intenta de nuevo." }, { status: 502 });
}
