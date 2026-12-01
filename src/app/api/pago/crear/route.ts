import { randomInt } from "node:crypto";
import { firmarPago, leerLlavesBold } from "@/lib/tienda/bold";
import { armarPaquetes } from "@/lib/tienda/cajas";
import { texto, validarDatos } from "@/lib/tienda/datos-envio";
import { cotizarEnvio } from "@/lib/tienda/envia";
import { errorPago, errorRegistroPedido, type PagoBold } from "@/lib/tienda/pago";
import { pedidosDisponibles, registrarPedido } from "@/lib/tienda/pedido";
import { cotizarCarrito } from "@/lib/tienda/precios";

export async function POST(request: Request) {
  if (!pedidosDisponibles()) return Response.json({ error: errorRegistroPedido }, { status: 503 });

  const llaves = leerLlavesBold();
  if (!llaves) return Response.json({ error: errorPago }, { status: 503 });

  const cuerpo = await request.json().catch(() => null);
  const carrito = Array.isArray(cuerpo?.carrito) ? cuerpo.carrito.filter((entrada: unknown) => entrada != null) : [];
  if (!carrito.length) {
    return Response.json({ error: "Envía un carrito con al menos un aviso." }, { status: 400 });
  }

  const cliente = {
    nombre: texto(cuerpo.cliente?.nombre),
    documento: texto(cuerpo.cliente?.documento),
    correo: texto(cuerpo.cliente?.correo),
    celular: texto(cuerpo.cliente?.celular).replace(/[\s()-]/g, "").replace(/^\+57/, ""),
  };
  const destino = {
    departamento: texto(cuerpo.destino?.departamento),
    ciudad: texto(cuerpo.destino?.ciudad),
    direccion: texto(cuerpo.destino?.direccion),
    barrio: texto(cuerpo.destino?.barrio),
    codigoPostal: texto(cuerpo.destino?.codigoPostal),
    indicaciones: texto(cuerpo.destino?.indicaciones),
  };
  const errores = Object.values(validarDatos({ ...cliente, ...destino }));
  if (errores.length) return Response.json({ error: errores[0] }, { status: 422 });

  const opcionEnvioId = texto(cuerpo.opcionEnvioId);
  if (!opcionEnvioId) {
    return Response.json({ error: "Selecciona una opción de envío." }, { status: 422 });
  }

  const cotizacion = cotizarCarrito(carrito);
  if (cotizacion.total === null) return Response.json({ error: cotizacion.error }, { status: 422 });

  const llaveEnvio = process.env.ENVIA_API_KEY?.trim();
  if (!llaveEnvio) return Response.json({ error: errorPago }, { status: 503 });

  try {
    const { opciones, tarifas, huboRespuesta } = await cotizarEnvio(
      { ...destino, nombre: cliente.nombre.slice(0, 100), celular: cliente.celular },
      armarPaquetes(cotizacion.lineas),
      llaveEnvio,
    );
    if (!huboRespuesta) {
      return Response.json({ error: "No pudimos volver a cotizar el envío. Intenta de nuevo." }, { status: 502 });
    }
    const envio = opciones.find(({ id }) => id === opcionEnvioId);
    if (!envio) {
      return Response.json({ error: "La opción de envío ya no está disponible. Vuelve a elegir.", volverAElegirEnvio: true }, { status: 409 });
    }

    const valorEnvio = Math.round(envio.precio);
    const amount = cotizacion.total + valorEnvio;
    if (!Number.isSafeInteger(amount) || amount < 1000 || amount > 2_147_483_647) {
      return Response.json({ error: "El total del pedido está fuera del rango válido." }, { status: 422 });
    }

    const cantidad = cotizacion.lineas.length;
    const currency = "COP";
    const fecha = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    for (let intento = 0; intento < 5; intento++) {
      const sufijo = randomInt(36 ** 6).toString(36).toUpperCase().padStart(6, "0");
      const orderId = `MW-${fecha}-${sufijo}`;
      const registrado = await registrarPedido({
        referencia: orderId, cliente, envio: destino, items: cotizacion.lineas,
        subtotal: cotizacion.total, valor_envio: valorEnvio, total: amount, moneda: currency,
        cotizacion_envio: { ...envio, respuesta: tarifas.get(envio.id) },
      }).catch(() => null);
      if (registrado === null) return Response.json({ error: errorRegistroPedido }, { status: 502 });
      if (!registrado) continue;

      const pago: PagoBold = {
        orderId, amount, currency,
        apiKey: llaves.apiKey,
        integritySignature: firmarPago(orderId, amount, currency, llaves.secret),
        description: `MUFFMENT · ${cantidad} ${cantidad === 1 ? "aviso" : "avisos"}`,
        redirectionUrl: new URL("/gracias", request.url).href,
        customerData: JSON.stringify({
          fullName: cliente.nombre, email: cliente.correo,
          phone: cliente.celular, dialCode: "+57",
          documentNumber: cliente.documento.replace(/[.\s]/g, ""),
        }),
      };
      return Response.json(pago);
    }
  } catch {
    return Response.json({ error: errorPago }, { status: 502 });
  }
  return Response.json({ error: errorRegistroPedido }, { status: 503 });
}
