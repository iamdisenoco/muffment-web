"use client";

import { useState, type FormEvent } from "react";

import { campos, validarDatos, type Campo, type Datos } from "@/lib/tienda/datos-envio";
import municipios from "@/lib/tienda/municipios.json";

const clave = "muffment.tienda.datos-envio.v1";
export function leerDatos(): Datos {
  try {
    const valor = JSON.parse(sessionStorage.getItem(clave) ?? "{}");
    const datos: Datos = Object.fromEntries(campos.flatMap(({ id }) =>
      typeof valor?.[id] === "string" ? [[id, valor[id]]] : [],
    ));
    const normalizar = (texto: string) => texto.normalize("NFD").replace(/\p{Diacritic}|[^\p{L}\p{N} ]/gu, "").toLowerCase();
    const departamento = municipios.departamentos.find(({ codigo, nombre }) =>
      codigo === datos.departamento || normalizar(nombre) === normalizar(datos.departamento ?? ""),
    );
    datos.departamento = departamento?.codigo;
    datos.ciudad = departamento?.municipios.find(([codigo, nombre]) =>
      codigo === datos.ciudad || normalizar(nombre) === normalizar(datos.ciudad ?? ""),
    )?.[0];
    return datos;
  } catch {
    return {};
  }
}

export function DatosEnvio({ datos, onChange, accionPrincipal }: {
  datos: Datos;
  onChange: (datos: Datos) => void;
  accionPrincipal: boolean;
}) {
  const departamento = municipios.departamentos.find(({ codigo }) => codigo === datos.departamento);
  const [validado, setValidado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(false);
  const errores = validado ? validarDatos(datos) : {};

  function actualizar(id: Campo, valor: string) {
    const siguientes = { ...datos, [id]: valor };
    if (id === "departamento") siguientes.ciudad = "";
    onChange(siguientes);
    setConfirmado(false);
    try {
      sessionStorage.setItem(clave, JSON.stringify(siguientes));
      setErrorGuardado(false);
    } catch {
      setErrorGuardado(true);
    }
  }

  function revisar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidado(true);
    const pendientes = validarDatos(datos);
    const primero = campos.find(({ id }) => pendientes[id]);
    if (primero) {
      document.getElementById(`envio-${primero.id}`)?.focus();
      return;
    }
    setConfirmado(true);
  }

  return (
    <form noValidate onSubmit={revisar} aria-labelledby="datos-titulo" className="min-w-0 lg:col-start-1">
      <h2 id="datos-titulo" className="mb-4 text-2xl font-bold tracking-tight">Datos de envío</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {campos.map((campo) => {
          const { id, label } = campo;
          const inputId = `envio-${id}`;
          const props = {
            id: inputId,
            name: id,
            value: datos[id] ?? "",
            "aria-invalid": Boolean(errores[id]),
            "aria-describedby": errores[id] ? `${inputId}-error` : undefined,
            className: "mt-1 w-full rounded-md border border-neutral-400 bg-white px-3 py-2.5 text-base aria-invalid:border-neutral-700",
          };
          return (
            <div key={id} className={id === "indicaciones" ? "sm:col-span-2" : undefined}>
              <label htmlFor={inputId} className="text-sm font-medium">{label}</label>
              {id === "indicaciones"
                ? <textarea {...props} rows={2} onChange={(event) => actualizar(id, event.target.value)} />
                : id === "departamento" || id === "ciudad"
                  ? <select {...props} required disabled={id === "ciudad" && !departamento}
                      autoComplete={campo.autoComplete}
                      onChange={(event) => actualizar(id, event.target.value)}>
                      <option value="">{id === "departamento" ? "Selecciona un departamento" : "Selecciona un municipio"}</option>
                      {id === "departamento"
                        ? municipios.departamentos.map(({ codigo, nombre }) => <option key={codigo} value={codigo}>{nombre}</option>)
                        : departamento?.municipios.map(([codigo, nombre]) => <option key={codigo} value={codigo}>{nombre}</option>)}
                    </select>
                  : <input {...props} required={id !== "codigoPostal"}
                    type={"type" in campo ? campo.type : "text"}
                    inputMode={"inputMode" in campo ? campo.inputMode : undefined}
                    autoComplete={"autoComplete" in campo ? campo.autoComplete : undefined}
                    onChange={(event) => actualizar(id, event.target.value)} />}
              {errores[id] && <p id={`${inputId}-error`} className="mt-2 border-l-2 border-neutral-500 pl-2 text-sm font-medium text-neutral-800">{errores[id]}</p>}
            </div>
          );
        })}
      </div>
      <button type="submit" className={accionPrincipal
        ? "mt-4 w-full rounded-md bg-cobalt px-5 py-3 font-bold text-white hover:bg-cobalt-dark sm:w-auto"
        : "mt-4 rounded-md px-1 py-3 font-medium text-neutral-700 underline underline-offset-4"}>
        Validar datos
      </button>
      <div role="status" className="mt-2 text-sm">
        {confirmado && "Datos de envío completos."}
        {errorGuardado && <p>El navegador impidió guardar tus datos para la próxima recarga.</p>}
      </div>
    </form>
  );
}
