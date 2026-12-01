"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import catalogo from "../../../showroom-fuente/productos.json";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { guardarCarritoShowroom, useCarritoShowroom } from "@/lib/tienda/carrito-showroom";
import type { RespuestaEnvio } from "@/lib/tienda/envia";
import type { Cotizacion } from "@/lib/tienda/precios";
import { formatCOP, whatsappLink } from "@/lib/utils";
import { validarDatos, type Datos } from "@/lib/tienda/datos-envio";
import { errorPago, errorRegistroPedido, type PagoBold } from "@/lib/tienda/pago";
import { DatosEnvio, leerDatos } from "./DatosEnvio";

type CheckoutBold = new (datos: Omit<PagoBold, "amount"> & { amount: string }) => { open(): void };

function mostrarPrecio(valor: number) {
  return formatCOP(valor).replace(/\s/g, "");
}

function miniaturaAviso(entrada: unknown, id: string | undefined) {
  if (entrada && typeof entrada === "object" && "miniatura" in entrada &&
    typeof entrada.miniatura === "string" && /^data:image\/(webp|png);base64,/.test(entrada.miniatura)) {
    return entrada.miniatura;
  }
  if (id && Object.hasOwn(catalogo, id)) return `/mundo/miniaturas/${id}.webp`;
}

type Respuesta = { carrito: unknown[]; cotizacion?: Cotizacion; error?: string };

function MensajePago({ mensaje }: { mensaje: string }) {
  return (
    <p role="alert" className="mt-3 text-sm">
      {mensaje === errorPago || mensaje === errorRegistroPedido
        ? <>{mensaje.split(", ")[0]}, <a className="underline underline-offset-4" href={whatsappLink("Hola MUFFMENT, necesito ayuda con el pago de mi pedido.")} target="_blank" rel="noopener noreferrer">escríbenos por WhatsApp</a></>
        : mensaje}
    </p>
  );
}

export function Carrito({ errorConfiguracion }: { errorConfiguracion?: string }) {
  const pagoDisponible = !errorConfiguracion;
  const carrito = useCarritoShowroom();
  const [respuesta, setRespuesta] = useState<Respuesta>();
  const [datos, setDatos] = useState<Datos>(leerDatos);
  const [envio, setEnvio] = useState<{ solicitud: string; respuesta: RespuestaEnvio }>();
  const [seleccion, setSeleccion] = useState<{ respuesta: RespuestaEnvio; id: string }>();
  const vigente = respuesta?.carrito === carrito ? respuesta : undefined;
  const cotizacion = vigente?.cotizacion;
  const { departamento, ciudad, direccion, barrio, codigoPostal } = datos;
  const solicitud = cotizacion?.total != null && departamento && ciudad && direccion?.trim() &&
    barrio?.trim() && (!codigoPostal?.trim() || /^\d{6}$/.test(codigoPostal.trim()))
    ? JSON.stringify({ carrito, destino: { departamento, ciudad, direccion: direccion.trim(), barrio: barrio.trim(), codigoPostal: codigoPostal?.trim() ?? "" } })
    : "";
  const [revisionEnvio, setRevisionEnvio] = useState(0);
  const [abriendoPago, setAbriendoPago] = useState(false);
  const [errorAlPagar, setErrorAlPagar] = useState("");
  const [scriptListo, setScriptListo] = useState(false);
  const envioVigente = envio?.solicitud === solicitud ? envio.respuesta : undefined;
  const opciones = envioVigente && "opciones" in envioVigente ? envioVigente.opciones : undefined;
  const elegida = opciones?.find(({ id }) => seleccion?.respuesta === envioVigente && seleccion?.id === id) ?? (revisionEnvio === 0 ? opciones?.[0] : undefined);
  const [errorGuardar, setErrorGuardar] = useState("");

  useEffect(() => {
    if (!carrito?.length) return;
    const controlador = new AbortController();

    async function cotizar(avisos: unknown[]) {
      try {
        const response = await fetch("/api/pago/cotizar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(avisos),
          signal: controlador.signal,
        });
        const datos = await response.json();
        if (controlador.signal.aborted) return;
        if (Array.isArray(datos.lineas)) {
          setRespuesta({ carrito: avisos, cotizacion: datos });
        } else {
          setRespuesta({ carrito: avisos, error: datos.error || "No pudimos calcular el total." });
        }
      } catch {
        if (!controlador.signal.aborted) {
          setRespuesta({ carrito: avisos, error: "No pudimos calcular el total. Intenta recargar la página." });
        }
      }
    }

    void cotizar(carrito);
    return () => controlador.abort();
  }, [carrito]);

  useEffect(() => {
    if (!solicitud) return;
    const controlador = new AbortController();

    async function solicitar() {
      try {
        const respuesta = await fetch("/api/envio/cotizar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: solicitud,
          signal: controlador.signal,
        });
        const resultado: RespuestaEnvio = await respuesta.json();
        if (!controlador.signal.aborted) setEnvio({ solicitud, respuesta: resultado });
      } catch {
        if (!controlador.signal.aborted) {
          setEnvio({ solicitud, respuesta: { error: "No pudimos cotizar el envío" } });
        }
      }
    }

    const espera = setTimeout(solicitar, 500);
    return () => {
      clearTimeout(espera);
      controlador.abort();
    };
  }, [solicitud, revisionEnvio]);

  if (carrito === null) return <p role="status">Cargando carrito…</p>;

  if (!carrito.length) {
    return (
      <section className="border-y border-cobalt/20 py-10 md:py-14">
        <p className="text-xl">Tu carrito está vacío.</p>
        {errorConfiguracion && <MensajePago mensaje={errorConfiguracion} />}
        <Link href="/mundo" prefetch={false} className="mt-6 inline-flex rounded-full bg-cobalt px-6 py-3 font-semibold text-cream">
          Ver productos
        </Link>
      </section>
    );
  }

  const avisos = carrito;

  function quitar(indice: number) {
    try {
      guardarCarritoShowroom(avisos.filter((_, posicion) => posicion !== indice));
      setErrorGuardar("");
    } catch {
      setErrorGuardar("No pudimos quitar el aviso. Intenta de nuevo.");
    }
  }

  async function continuarAlPago() {
    if (!elegida || !pagoDisponible || abriendoPago || Object.keys(validarDatos(datos)).length) return;

    setAbriendoPago(true);
    setErrorAlPagar("");
    try {
      const { nombre, documento, celular, correo, indicaciones } = datos;
      const respuesta = await fetch("/api/pago/crear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carrito: avisos,
          cliente: { nombre, documento, celular, correo },
          destino: { departamento, ciudad, direccion, barrio, codigoPostal, indicaciones },
          opcionEnvioId: elegida.id,
        }),
      });
      if (!respuesta.ok) {
        const resultado = await respuesta.json();
        setErrorAlPagar(resultado.error || errorPago);
        if (resultado.volverAElegirEnvio) {
          setSeleccion(undefined);
          setEnvio(undefined);
          setRevisionEnvio((revision) => revision + 1);
        }
        return;
      }

      const pago: PagoBold = await respuesta.json();
      const BoldCheckout = (window as Window & { BoldCheckout?: CheckoutBold }).BoldCheckout;
      if (!BoldCheckout) throw new Error("La biblioteca de Bold no está disponible.");
      new BoldCheckout({ ...pago, amount: String(pago.amount) }).open();
    } catch {
      setErrorAlPagar(errorPago);
    } finally {
      setAbriendoPago(false);
    }
  }

  const mensajePago = errorConfiguracion || errorAlPagar;
  const datosValidos = !Object.keys(validarDatos(datos)).length;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-16">
      <section aria-labelledby="avisos-titulo" className="min-w-0 lg:col-start-1">
        <h2 id="avisos-titulo" className="mb-4 text-3xl" style={{ fontFamily: "var(--font-bagel)" }}>Tus avisos</h2>
        {!vigente && <p role="status">Calculando el total…</p>}
        {vigente?.error && <p role="alert">{vigente.error}</p>}
        {errorGuardar && <p role="alert">{errorGuardar}</p>}
        <ul className="divide-y divide-cobalt/20 border-y border-cobalt/20">
          {cotizacion?.lineas.map((linea, indice) => {
            const miniatura = miniaturaAviso(avisos[indice], linea.id);
            return (
              <li key={indice} className="flex items-center gap-2.5 py-4">
                {miniatura && (
                  <Image
                    src={miniatura}
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                    className="size-16 shrink-0 rounded-[10px] bg-[#f5f5f5] object-contain min-[900px]:size-[72px]"
                  />
                )}
                <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 gap-y-1 wrap-anywhere">
                  <h3 className="text-lg font-bold">{linea.nombre}</h3>
                  {linea.subtotal !== null && <p className="text-right font-bold tabular-nums">{mostrarPrecio(linea.subtotal)}</p>}
                  {linea.color && <p className="col-start-1 text-sm">{linea.color}</p>}
                  {linea.informacion.length > 0 && (
                    <ul className="col-start-1 mt-1 space-y-1 text-sm">
                      {linea.informacion.map((opcion, posicion) => (
                        <li key={posicion}>{opcion.descripcion} ×{opcion.cantidad}</li>
                      ))}
                    </ul>
                  )}
                  {linea.error && <p className="col-start-1 text-sm text-red-800">{linea.error}</p>}
                  <button
                    type="button"
                    aria-label={`Quitar ${linea.nombre}${linea.color ? `, ${linea.color}` : ""}`}
                    onClick={() => quitar(indice)}
                    className="col-start-2 self-end justify-self-end rounded px-1 py-1 text-sm underline underline-offset-4"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <DatosEnvio datos={datos} onChange={setDatos} />
      <aside aria-label="Resumen del carrito" className="rounded-3xl bg-cobalt p-6 text-cream lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-3xl" style={{ fontFamily: "var(--font-bagel)" }}>Total</h2>
          <output className="text-3xl tabular-nums" style={{ fontFamily: "var(--font-bagel)" }}>
            {cotizacion?.total != null ? mostrarPrecio(cotizacion.total + (elegida?.precio ?? 0)) : "—"}
          </output>
        </div>
        {cotizacion?.error?.includes("WhatsApp") && (
          <WhatsAppButton className="mt-4 bg-cream text-cobalt hover:bg-white">Consultar por WhatsApp</WhatsAppButton>
        )}
        <section className="my-5 border-y border-cream/30 py-5" aria-labelledby="envio-titulo">
          <h3 id="envio-titulo" className="text-xl" style={{ fontFamily: "var(--font-bagel)" }}>Envío</h3>
          {elegida && cotizacion?.total != null && (
            <dl className="my-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm tabular-nums">
              <dt>Avisos</dt><dd>{mostrarPrecio(cotizacion.total)}</dd>
              <dt>Envío</dt><dd>{mostrarPrecio(elegida.precio)}</dd>
            </dl>
          )}
          {!solicitud && <p className="mt-1 text-sm">Completa el destino para cotizar el envío.</p>}
          {solicitud && !envioVigente && <p role="status" className="mt-1 text-sm">Cotizando el envío…</p>}
          {envioVigente && "error" in envioVigente && (
            <div role={envioVigente.sinOpciones ? "status" : "alert"} className="mt-2 text-sm">
              <p>{envioVigente.error}</p>
              <WhatsAppButton className="mt-3 bg-cream text-cobalt hover:bg-white">Escríbenos por WhatsApp</WhatsAppButton>
            </div>
          )}
          {opciones && envioVigente && (
            <fieldset className="mt-4 space-y-2" aria-label="Opciones de envío">
              {opciones.map((opcion) => (
                <label key={opcion.id} className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2 rounded-xl border border-cream/35 px-3 py-2.5 text-sm has-checked:bg-cream has-checked:text-cobalt">
                  <input className="mt-1 accent-cobalt" type="radio" name="opcion-envio" value={opcion.id}
                    checked={elegida?.id === opcion.id}
                    onChange={() => setSeleccion({ respuesta: envioVigente, id: opcion.id })} />
                  <span>
                    <span className="block font-semibold">{opcion.servicio}</span>
                    {opcion.fuente === "fijo" && <span className="block">{opcion.transportadora}</span>}
                    <span>{opcion.diasEstimados ?? "Plazo por confirmar"}</span>
                    {opcion.masBarata && <span className="block text-xs font-semibold">Menor precio</span>}
                  </span>
                  <span className="font-bold tabular-nums">{mostrarPrecio(opcion.precio)}</span>
                </label>
              ))}
            </fieldset>
          )}
        </section>
        {/* https://developers.bold.co/pagos-en-linea/boton-de-pagos/integracion-manual/integracion-personalizada */}
        {pagoDisponible && (
          <Script src="https://checkout.bold.co/library/boldPaymentButton.js"
            onReady={() => {
              setScriptListo(true);
              setErrorAlPagar("");
            }}
            onError={() => setErrorAlPagar(errorPago)} />
        )}
        <button type="button" onClick={continuarAlPago}
          disabled={!datosValidos || !elegida || !pagoDisponible || !scriptListo || abriendoPago}
          aria-busy={abriendoPago} aria-describedby="pago-seguro plazo-pedido"
          className="w-full rounded-full bg-cream px-4 py-3 font-semibold text-cobalt enabled:hover:bg-white disabled:cursor-not-allowed disabled:bg-cream/20 disabled:text-cream">
          {abriendoPago ? "Preparando el pago…" : "Continuar al pago"}
        </button>
        {mensajePago && <div className="text-center"><MensajePago mensaje={mensajePago} /></div>}
        <p id="pago-seguro" className="mt-3 text-center text-sm font-semibold">Pago seguro con Bold</p>
        <p id="plazo-pedido" className="mt-1 text-center text-sm text-cream/85">Bajo pedido: entrega aproximada en 4 semanas</p>
      </aside>
    </div>
  );
}
