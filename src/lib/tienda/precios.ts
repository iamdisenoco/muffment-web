import "server-only";

import catalogo from "../../../showroom-fuente/productos.json" with { type: "json" };
import { COLORS } from "../../data/colors.ts";

type Producto = {
  nombre: string;
  valor: number | null;
  acabadoFijo?: string;
  cargaDiferida?: boolean;
  informacion: { tamano: string; caras: number; formatos?: string[]; precioImpresion?: number };
};

const productos = new Map<string, Producto>(Object.entries(catalogo));

// showroom-fuente/index.src.html, líneas 2449–2458 (tarifaInformacion y paquete vigente).
const tarifas = new Map<string, readonly (number | null)[]>([
  ["mesa", [15000, 15000, null]],
  ["pared-pequeno", [18000, 35000, 65000]],
  ["pared-mediano", [35000, 45000, 110000]],
  ["piso-mediano", [35000, 45000, 110000]],
  ["piso-grande", [60000, 95000, 180000]],
  ["pared-grande", [60000, 95000, 180000]],
]);
const paqueteLetrasVigente = "450";
const precioPaqueteLetras = 320000;

// showroom-fuente/index.src.html, líneas 2431, 2460–2468 y 3702 (nombres del carrito).
const tonosAdhesivo = new Map([["blanco", "Blanco"], ["negro", "Negro"], ["dorado", "Dorado"]]);
const formatos = new Map([
  ["impresa", "Información impresa"], ["adhesivo", "Adhesivo"],
  ["lamina", "Lámina magnética"], ["letras", "Letras magnéticas"], ["relieve", "Alto relieve"],
]);

// La paleta del showroom se genera desde la carta con este filtro (showroom-fuente/armar.py:42–55).
const lisos = new Set(["brillante", "semi-brillante", "mate", "semi-mate"]);
const colores = new Map(COLORS.filter(({ finishes }) =>
  finishes.length && finishes.every((acabado) => lisos.has(acabado)),
).map(({ id, name }) => [id, name]));

function registro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function color(id: unknown) {
  return typeof id === "string" ? colores.get(id) : undefined;
}

function tarifa(producto: Producto, formato: string) {
  const { tamano, formatos, precioImpresion } = producto.informacion;
  if (formatos && !formatos.includes(formato)) return null;
  if (formato === "impresa") return precioImpresion ?? null;
  if (formato === "letras") return precioPaqueteLetras;
  const columna = formato === "adhesivo" ? 0 : formato === "lamina" ? 1 : 2;
  return tarifas.get(tamano)?.[columna] ?? null;
}

function cotizarOpcion(producto: Producto, opcion: unknown) {
  if (!registro(opcion)) return [];
  const { formato, cantidad } = opcion;
  if (typeof formato !== "string" || typeof cantidad !== "number" ||
    !Number.isInteger(cantidad) || cantidad < 1) return [];

  const nombre = formatos.get(formato);
  if (!nombre) return [];

  // showroom-fuente/index.src.html, líneas 2655–2658 y 3704–3713.
  const limitada = formato === "impresa" || formato === "adhesivo" || formato === "relieve";
  if (limitada && cantidad > (producto.cargaDiferida ? producto.informacion.caras : 2)) return [];
  if (formato === "letras" && opcion.paqueteLetras !== paqueteLetrasVigente) return [];

  const unitario = tarifa(producto, formato);
  if (unitario === null || unitario <= 0) return [];

  const variante = formato === "relieve" ? color(opcion.colorRelieve)
    : formato === "adhesivo" && typeof opcion.colorVinilo === "string"
      ? tonosAdhesivo.get(opcion.colorVinilo) : undefined;
  const descripcion = formato === "letras"
    ? `Paquete de ${paqueteLetrasVigente} letras magnéticas ${opcion.colorLetras === "blanco" ? "blancas" : "negras"}`
    : [nombre, variante].filter(Boolean).join(" ");

  return [{ formato, descripcion, cantidad, unitario, subtotal: cantidad * unitario }];
}

export function cotizarCarrito(carrito: unknown) {
  if (!Array.isArray(carrito)) throw new TypeError("El carrito debe ser una lista de avisos.");

  const lineas = carrito.map((entrada: unknown) => {
    const id = registro(entrada) && (typeof entrada.id === "string" || typeof entrada.id === "number")
      ? String(entrada.id) : undefined;
    const producto = id === undefined ? undefined : productos.get(id);
    const nombreColor = registro(entrada) ? color(entrada.color) : undefined;

    if (!producto || !nombreColor || !registro(entrada)) {
      return {
        id, nombre: producto?.nombre ?? "Aviso desconocido", color: nombreColor,
        informacion: [], valor: null, subtotal: null,
        error: "Este aviso o color ya no está disponible.",
      };
    }

    const opciones = Array.isArray(entrada.informacion) ? entrada.informacion : [];
    const informacion = opciones.flatMap((opcion: unknown) => cotizarOpcion(producto, opcion));
    const valorInformacion = informacion.reduce((suma, opcion) => suma + opcion.subtotal, 0);
    const subtotal = producto.valor === null ? null : producto.valor + valorInformacion;
    const error = subtotal === null ? `${producto.nombre}: por cotizar, escríbenos por WhatsApp.`
      : !Number.isSafeInteger(subtotal) ? "La cantidad de información es demasiado alta." : undefined;

    return {
      id, nombre: producto.nombre, color: producto.acabadoFijo ?? nombreColor,
      informacion, valor: producto.valor, subtotal: error ? null : subtotal, error,
    };
  });

  const total = lineas.reduce((suma, linea) => suma + (linea.subtotal ?? 0), 0);
  const error = lineas.find((linea) => linea.error)?.error ??
    (!Number.isSafeInteger(total) ? "El total del carrito es demasiado alto." : undefined);

  return { lineas, total: error ? null : total, error };
}

export type Cotizacion = ReturnType<typeof cotizarCarrito>;
