"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { guardarCarritoShowroom } from "@/lib/tienda/carrito-showroom";
import { errorPago, type EstadoPago, type ResumenPedido } from "@/lib/tienda/pago";

import { formatCOP } from "@/lib/utils";

const finales = new Map<EstadoPago, string>([
  ["pagado", "¡Gracias por tu compra!"],
  ["rechazado", "El pago fue rechazado"],
  ["fallido", "El pago falló"],
  ["anulado", "El pago fue anulado"],
]);

export function ResultadoPago({ orderId, resumenInicial }: { orderId?: string; resumenInicial?: ResumenPedido }) {
  const [estado, setEstado] = useState<EstadoPago | undefined>(resumenInicial ? "pagado" : undefined);
  const [resumen, setResumen] = useState(resumenInicial);
  const [terminoEspera, setTerminoEspera] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    function vaciarCarrito() {
      try {
        guardarCarritoShowroom([]);
      } catch {
        setError("El navegador impidió vaciar el carrito.");
      }
    }

    if (resumenInicial) {
      vaciarCarrito();
      return;
    }

    // En pruebas la confirmación depende de esta consulta.
    // https://developers.bold.co/pagos-en-linea/boton-de-pagos/ambiente-pruebas
    const consulta = `/api/pago/estado?orderId=${encodeURIComponent(orderId)}`;
    const controlador = new AbortController();
    const fin = Date.now() + 120_000;
    let reintento: ReturnType<typeof setTimeout>;
    const limite = setTimeout(() => {
      clearTimeout(reintento);
      controlador.abort();
      setTerminoEspera(true);
    }, 120_000);

    async function consultar() {
      const proximaConsulta = Date.now() + 5_000;
      try {
        const respuesta = await fetch(consulta, {
          cache: "no-store",
          signal: controlador.signal,
        });
        const datos = await respuesta.json();
        if (controlador.signal.aborted) return;
        if (respuesta.ok) {
          const recibido: EstadoPago = datos.estado;
          setEstado(recibido);
          if (finales.has(recibido)) {
            clearTimeout(limite);
            if (recibido === "pagado") {
              setResumen(datos.resumen);
              vaciarCarrito();
            }
            return;
          }
        } else if (datos.error === errorPago) {
          clearTimeout(limite);
          setError(errorPago);
          return;
        }
      } catch {
        // Un fallo temporal se vuelve a consultar dentro del mismo plazo.
      }
      if (!controlador.signal.aborted && proximaConsulta < fin) {
        reintento = setTimeout(consultar, Math.max(0, proximaConsulta - Date.now()));
      }
    }

    void consultar();
    return () => {
      clearTimeout(reintento);
      clearTimeout(limite);
      controlador.abort();
    };
  }, [orderId, resumenInicial]);

  const tituloFinal = estado && finales.get(estado);
  const titulo = !orderId ? "Necesitamos la referencia del pedido"
    : tituloFinal || (error ? "No pudimos consultar tu pago" : "Tu pago está pendiente");

  return (
    <section className="mx-auto grid max-w-6xl gap-8 border-t border-neutral-300 py-8 md:grid-cols-[minmax(0,1fr)_24rem] md:gap-12 md:py-12">
      <div role="status" aria-live="polite">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight md:text-6xl"
          style={estado === "pagado" ? { fontFamily: "var(--font-bagel)", fontWeight: 400 } : undefined}>
          {titulo}
        </h1>
        {estado === "pagado" && (
          <p className="mt-5 max-w-md text-lg">Tu pago fue aprobado. Te contactamos por WhatsApp con la fecha de despacho.</p>
        )}
        {tituloFinal && estado !== "pagado" && <p className="mt-5 text-lg">Tu carrito sigue guardado. Puedes intentar el pago de nuevo.</p>}
        {orderId && !tituloFinal && !error && (
          <p className="mt-5 max-w-md text-lg">
            {terminoEspera ? "Bold todavía está confirmando el pago. Puedes recargar esta página para volver a consultar." : "Estamos consultando el resultado de tu pago con Bold."}
          </p>
        )}
        {error && <p className="mt-5 text-lg">{error}</p>}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-5 border-t border-neutral-300 pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        {orderId && (
          <dl>
            <dt className="text-sm font-medium">Referencia</dt>
            <dd className="mt-1 break-all text-base tabular-nums">{resumen?.referencia ?? orderId}</dd>
          </dl>
        )}
        {resumen && (
          <div className="w-full border-t border-neutral-300 pt-4">
            <h2 className="font-bold">Resumen del pedido</h2>
            <ul className="mt-2 space-y-1">
              {resumen.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm tabular-nums [&_dd]:text-right">
              <dt>Subtotal</dt><dd>{formatCOP(resumen.subtotal)}</dd>
              <dt>Envío · {resumen.envio.transportadora}</dt><dd>{formatCOP(resumen.envio.valor)}</dd>
              <dt className="mt-2 border-t border-neutral-300 pt-3 text-lg font-bold">Total</dt><dd className="mt-2 border-t border-neutral-300 pt-3 text-lg font-bold">{formatCOP(resumen.total)}</dd>
            </dl>
          </div>
        )}
        {error === errorPago && <WhatsAppButton variant="neutro" size="sm" />}
        {(!orderId || (tituloFinal && estado !== "pagado")) && (
          <Link href="/carrito" className="font-medium underline underline-offset-4">
            Volver al carrito
          </Link>
        )}
        {estado === "pagado" && <Link href="/mundo" className="font-medium underline underline-offset-4">Volver al catálogo</Link>}
      </div>
    </section>
  );
}
