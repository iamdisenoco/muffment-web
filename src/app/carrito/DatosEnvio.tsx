"use client";

import { useState, type FormEvent } from "react";

import municipios from "@/lib/tienda/municipios.json";

const clave = "muffment.tienda.datos-envio.v1";
const campos = [
  { id: "nombre", label: "Nombre completo", autoComplete: "name" },
  { id: "documento", label: "Cédula o NIT", inputMode: "numeric" },
  { id: "celular", label: "Celular", type: "tel", autoComplete: "tel" },
  { id: "correo", label: "Correo", type: "email", autoComplete: "email" },
  { id: "departamento", label: "Departamento", autoComplete: "address-level1" },
  { id: "ciudad", label: "Ciudad o municipio", autoComplete: "address-level2" },
  { id: "direccion", label: "Dirección", autoComplete: "street-address" },
  { id: "barrio", label: "Barrio", autoComplete: "address-level3" },
  { id: "codigoPostal", label: "Código postal", autoComplete: "postal-code", inputMode: "numeric" },
  { id: "indicaciones", label: "Indicaciones (opcional)" },
] as const;

type Campo = (typeof campos)[number]["id"];
export type Datos = Partial<Record<Campo, string>>;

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

function validar(datos: Datos): Datos {
  const errores: Datos = {};
  for (const { id, label } of campos) {
    if (id !== "indicaciones" && !datos[id]?.trim()) errores[id] = `Completa el campo «${label}».`;
  }
  if (datos.documento?.trim() && !/^\d+(?:[.\s]\d+)*(?:-\d)?$/.test(datos.documento.trim())) {
    errores.documento = "Ingresa una cédula o NIT válido.";
  }
  if (datos.celular?.trim() && !/^(?:\+57)?3\d{9}$/.test(datos.celular.replace(/[\s()-]/g, ""))) {
    errores.celular = "Ingresa un celular colombiano de 10 dígitos.";
  }
  if (datos.correo?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
    errores.correo = "Ingresa un correo válido.";
  }
  if (datos.codigoPostal?.trim() && !/^\d{6}$/.test(datos.codigoPostal.trim())) {
    errores.codigoPostal = "Ingresa un código postal de 6 dígitos.";
  }
  return errores;
}

export function DatosEnvio({ datos, onChange }: { datos: Datos; onChange: (datos: Datos) => void }) {
  const departamento = municipios.departamentos.find(({ codigo }) => codigo === datos.departamento);
  const [validado, setValidado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(false);
  const errores = validado ? validar(datos) : {};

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
    const pendientes = validar(datos);
    const primero = campos.find(({ id }) => pendientes[id]);
    if (primero) {
      document.getElementById(`envio-${primero.id}`)?.focus();
      return;
    }
    setConfirmado(true);
  }

  return (
    <form noValidate onSubmit={revisar} aria-labelledby="datos-titulo" className="min-w-0 lg:col-start-1">
      <h2 id="datos-titulo" className="mb-5 text-3xl" style={{ fontFamily: "var(--font-bagel)" }}>Datos de envío</h2>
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
            className: "mt-1 w-full rounded-xl border border-cobalt/30 bg-white px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt aria-invalid:border-red-700",
          };
          return (
            <div key={id} className={id === "indicaciones" ? "sm:col-span-2" : undefined}>
              <label htmlFor={inputId} className="text-sm font-semibold">{label}</label>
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
                  : <input {...props} required
                    type={"type" in campo ? campo.type : "text"}
                    inputMode={"inputMode" in campo ? campo.inputMode : undefined}
                    autoComplete={"autoComplete" in campo ? campo.autoComplete : undefined}
                    onChange={(event) => actualizar(id, event.target.value)} />}
              {errores[id] && <p id={`${inputId}-error`} className="mt-1 text-sm text-red-800">{errores[id]}</p>}
            </div>
          );
        })}
      </div>
      <button type="submit" className="mt-4 rounded-full border border-cobalt px-5 py-2.5 font-semibold hover:bg-cobalt/10">
        Validar datos
      </button>
      <div role="status" className="mt-2 text-sm">
        {confirmado && "Datos de envío completos."}
        {errorGuardado && <p>El navegador impidió guardar tus datos para la próxima recarga.</p>}
      </div>
    </form>
  );
}
