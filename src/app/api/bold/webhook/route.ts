import { verificarFirmaBold } from "../../../../lib/tienda/bold.ts";
import { referenciaPedido } from "../../../../lib/tienda/pago.ts";
import { actualizarPedido } from "../../../../lib/tienda/pedido.ts";

export async function POST(request: Request) {
  // https://developers.bold.co/webhook
  const secreto = process.env.BOLD_SECRET_KEY?.trim();
  const firma = request.headers.get("x-bold-signature");
  if (!secreto || !firma) return new Response(null, { status: 401 });

  const cuerpo = Buffer.from(await request.arrayBuffer());
  if (!verificarFirmaBold(cuerpo, firma, secreto)) return new Response(null, { status: 401 });

  let evento;
  try {
    evento = JSON.parse(cuerpo.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }

  if (evento?.type === "SALE_APPROVED") {
    const referencia = evento.data?.metadata?.reference;
    const paymentId = evento.data?.payment_id;
    if (typeof referencia === "string" && referenciaPedido.test(referencia) &&
        typeof paymentId === "string" && paymentId) {
      try {
        await actualizarPedido(referencia, { estado: "pagado", paymentId });
      } catch {
        return new Response(null, { status: 503 });
      }
    }
  }
  return new Response(null, { status: 200 });
}
