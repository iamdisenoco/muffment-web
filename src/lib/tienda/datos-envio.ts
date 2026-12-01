import municipios from "./municipios.json" with { type: "json" };

export const campos = [
  { id: "nombre", label: "Nombre completo", autoComplete: "name" },
  { id: "documento", label: "Cédula o NIT", inputMode: "numeric" },
  { id: "celular", label: "Celular", type: "tel", autoComplete: "tel" },
  { id: "correo", label: "Correo", type: "email", autoComplete: "email" },
  { id: "departamento", label: "Departamento", autoComplete: "address-level1" },
  { id: "ciudad", label: "Ciudad o municipio", autoComplete: "address-level2" },
  { id: "direccion", label: "Dirección", autoComplete: "street-address" },
  { id: "barrio", label: "Barrio", autoComplete: "address-level3" },
  { id: "codigoPostal", label: "Código postal (opcional)", autoComplete: "postal-code", inputMode: "numeric" },
  { id: "indicaciones", label: "Indicaciones (opcional)" },
] as const;

export type Campo = (typeof campos)[number]["id"];
export type Datos = Partial<Record<Campo, string>>;

export function validarDatos(datos: Datos): Datos {
  const errores: Datos = {};
  for (const { id, label } of campos) {
    if (id !== "indicaciones" && id !== "codigoPostal" && !datos[id]?.trim()) errores[id] = `Completa el campo «${label}».`;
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
  const zona = municipios.departamentos.find(({ codigo }) => codigo === datos.departamento);
  if (datos.ciudad && !zona?.municipios.some(([codigo]) => codigo === datos.ciudad)) {
    errores.ciudad = "Selecciona una ciudad o municipio válido para el departamento.";
  }
  if (datos.ciudad && datos.codigoPostal?.trim() && !datos.codigoPostal.trim().startsWith(datos.ciudad.slice(0, 2))) {
    errores.codigoPostal = "Ingresa un código postal válido del departamento.";
  }
  return errores;
}

export function texto(valor: unknown) {
  return typeof valor === "string" ? valor.trim() : "";
}

export function validarDestino(destino: {
  departamento: string;
  ciudad: string;
  direccion: string;
  barrio: string;
  codigoPostal: string;
}) {
  const zona = municipios.departamentos.find(({ codigo }) => codigo === destino.departamento);
  if (!zona?.municipios.some(([codigo]) => codigo === destino.ciudad)) {
    return "Selecciona una ciudad o municipio válido para el departamento.";
  }
  if (!destino.direccion || !destino.barrio) {
    return "Completa la dirección y el barrio.";
  }
  if (destino.codigoPostal && (!/^\d{6}$/.test(destino.codigoPostal) ||
      !destino.codigoPostal.startsWith(destino.ciudad.slice(0, 2)))) {
    return "Ingresa un código postal válido del departamento.";
  }
}
