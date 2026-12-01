import { leerLlavesBold } from "@/lib/tienda/bold";
import { errorPago, referenciaPedido, type EstadoPago } from "@/lib/tienda/pago";
import { actualizarPedido } from "@/lib/tienda/pedido";

const estados = new Map<string, EstadoPago>([
  ["APPROVED", "pagado"], ["REJECTED", "rechazado"], ["FAILED", "fallido"],
  ["PENDING", "pendiente"], ["PROCESSING", "procesando"], ["VOIDED", "anulado"],
  ["NO_TRANSACTION_FOUND", "sin_transaccion"],
]);

export async function GET(request: Request) {
  const llaves = leerLlavesBold();
  if (!llaves) return Response.json({ error: errorPago }, { status: 503 });

  const orderId = new URL(request.url).searchParams.get("orderId");
  if (!orderId || !referenciaPedido.test(orderId)) {
    return Response.json({ error: "La referencia del pedido no es válida." }, { status: 400 });
  }

  try {
    // https://developers.bold.co/pagos-en-linea/boton-de-pagos/consulta-de-transacciones
    const respuesta = await fetch(`https://payments.api.bold.co/v2/payment-voucher/${orderId}`, {
      headers: { Authorization: `x-api-key ${llaves.apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    const datos = await respuesta.json();
    const estado = estados.get(datos?.payment_status);
    if (estado && (respuesta.ok || (respuesta.status === 404 && estado === "sin_transaccion"))) {
      if (estado === "pagado") await actualizarPedido(orderId, { estado });
      return Response.json({ estado }, { headers: { "Cache-Control": "no-store" } });
    }
  } catch {
    // La confirmación puede reintentarse si Bold no está disponible.
  }
  return Response.json({ error: "No pudimos consultar el pago. Intenta de nuevo." }, { status: 502 });
}
