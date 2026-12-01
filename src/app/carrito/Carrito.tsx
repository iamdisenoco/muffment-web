"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { guardarCarritoShowroom, useCarritoShowroom } from "@/lib/tienda/carrito-showroom";
import type { RespuestaEnvio } from "@/lib/tienda/envia";
import type { Cotizacion } from "@/lib/tienda/precios";
import { formatCOP } from "@/lib/utils";
import { DatosEnvio, leerDatos, type Datos } from "./DatosEnvio";

function mostrarPrecio(valor: number) {
  return formatCOP(valor).replace(/\s/g, "");
}

type Respuesta = { carrito: unknown[]; cotizacion?: Cotizacion; error?: string };

export function Carrito() {
  const carrito = useCarritoShowroom();
  const [respuesta, setRespuesta] = useState<Respuesta>();
  const [datos, setDatos] = useState<Datos>(leerDatos);
  const [envio, setEnvio] = useState<{ solicitud: string; respuesta: RespuestaEnvio }>();
  const [seleccion, setSeleccion] = useState<{ respuesta: RespuestaEnvio; id: string }>();
  const vigente = respuesta?.carrito === carrito ? respuesta : undefined;
  const cotizacion = vigente?.cotizacion;
  const { departamento, ciudad, direccion, barrio, codigoPostal } = datos;
  const solicitud = cotizacion?.total != null && departamento && ciudad && direccion?.trim() &&
    barrio?.trim() && /^\d{6}$/.test(codigoPostal?.trim() ?? "")
    ? JSON.stringify({ carrito, destino: { departamento, ciudad, direccion: direccion.trim(), barrio: barrio.trim(), codigoPostal: codigoPostal?.trim() } })
    : "";
  const envioVigente = envio?.solicitud === solicitud ? envio.respuesta : undefined;
  const opciones = envioVigente && "opciones" in envioVigente ? envioVigente.opciones : undefined;
  const elegida = opciones?.find(({ id }) => seleccion?.respuesta === envioVigente && seleccion?.id === id) ?? opciones?.[0];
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
  }, [solicitud]);

  if (carrito === null) return <p role="status">Cargando carrito…</p>;

  if (!carrito.length) {
    return (
      <section className="border-y border-cobalt/20 py-10 md:py-14">
        <p className="mb-6 text-xl">Tu carrito está vacío.</p>
        <Link href="/mundo" prefetch={false} className="inline-flex rounded-full bg-cobalt px-6 py-3 font-semibold text-cream">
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

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-16">
      <section aria-labelledby="avisos-titulo" className="min-w-0 lg:col-start-1">
        <h2 id="avisos-titulo" className="mb-4 text-3xl" style={{ fontFamily: "var(--font-bagel)" }}>Tus avisos</h2>
        {!vigente && <p role="status">Calculando el total…</p>}
        {vigente?.error && <p role="alert">{vigente.error}</p>}
        {errorGuardar && <p role="alert">{errorGuardar}</p>}
        <ul className="divide-y divide-cobalt/20 border-y border-cobalt/20">
          {cotizacion?.lineas.map((linea, indice) => (
            <li key={indice} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-4">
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
            </li>
          ))}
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
          {!solicitud && <p className="mt-1 text-sm">Completa el destino y el código postal para cotizar el envío.</p>}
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
                    <span>{opcion.diasEstimados ?? "Plazo por confirmar"}</span>
                    {opcion.masBarata && <span className="block text-xs font-semibold">Menor precio</span>}
                  </span>
                  <span className="font-bold tabular-nums">{mostrarPrecio(opcion.precio)}</span>
                </label>
              ))}
            </fieldset>
          )}
        </section>
        <button type="button" disabled aria-describedby="pago-pendiente" className="w-full cursor-not-allowed rounded-full bg-cream/20 px-4 py-3 font-semibold">
          Continuar al pago
        </button>
        <p id="pago-pendiente" className="mt-2 text-center text-sm">El pago se habilita en el siguiente paso</p>
      </aside>
    </div>
  );
}
