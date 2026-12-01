import "server-only";

import type { armarPaquetes } from "./cajas";

const transportadoras = {
  coordinadora: "Coordinadora",
  serviEntrega: "Servientrega",
  interRapidisimo: "Inter Rapidísimo",
  tcc: "TCC",
};

const origen = {
  name: "MUFFMENT",
  company: "MUFFMENT",
  phone: "3000000000",
  street: "Calle 10",
  number: "40",
  district: "El Poblado",
  city: "05001000",
  state: "AN",
  country: "CO",
  postalCode: "050021",
};

export type DestinoEnvio = {
  departamento: string;
  ciudad: string;
  direccion: string;
  barrio: string;
  codigoPostal: string;
  nombre?: string;
  celular?: string;
};

export type OpcionEnvio = {
  id: string;
  transportadora: string;
  servicio: string;
  precio: number;
  diasEstimados: string | null;
  masBarata: boolean;
};

export type RespuestaEnvio =
  | { opciones: OpcionEnvio[] }
  | { error: string; sinOpciones?: boolean };

export type TarifaEnvia = {
  service?: string;
  serviceDescription?: string;
  currency?: string;
  totalPrice?: number | string;
  deliveryEstimate?: string;
  deliveryDate?: { dateDifference?: number; timeUnit?: string };
  dropOff?: number;
};

export async function cotizarEnvio(
  destino: DestinoEnvio,
  paquetes: ReturnType<typeof armarPaquetes>,
  apiKey: string,
) {
  const resultados = await Promise.allSettled(Object.entries(transportadoras).map(async ([carrier, nombre]) => {
    const respuesta = await fetch("https://api.envia.com/ship/rate/", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        origin: origen,
        destination: {
          name: destino.nombre || "Cliente",
          phone: destino.celular || "3000000000",
          street: destino.direccion,
          district: destino.barrio,
          city: `${destino.ciudad}000`,
          state: destino.departamento,
          country: "CO",
          postalCode: destino.codigoPostal,
        },
        packages: paquetes,
        shipment: { carrier, type: 1 },
      }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok || datos?.meta !== "rate" || !Array.isArray(datos.data)) {
      throw new Error("La transportadora no devolvió tarifas.");
    }

    return datos.data.flatMap((tarifa: TarifaEnvia | null): { opcion: OpcionEnvio; tarifa: TarifaEnvia }[] => {
      if (!tarifa || tarifa.currency !== "COP" || typeof tarifa.service !== "string" ||
          !tarifa.service || tarifa.dropOff === 1 ||
          (typeof tarifa.totalPrice !== "number" && typeof tarifa.totalPrice !== "string")) return [];
      const precio = Number(tarifa.totalPrice);
      if (!Number.isFinite(precio) || precio <= 0) return [];
      const estimacion = typeof tarifa.deliveryEstimate === "string" ? tarifa.deliveryEstimate.trim() : "";
      const dias = tarifa.deliveryDate;
      return [{ tarifa, opcion: {
        id: `${carrier}:${tarifa.service}`,
        transportadora: nombre,
        servicio: tarifa.serviceDescription || tarifa.service,
        precio,
        diasEstimados: estimacion || (dias?.timeUnit === "days" && Number.isFinite(dias.dateDifference)
          ? `${dias.dateDifference} días` : null),
        masBarata: false,
      } }];
    });
  }));

  const disponibles = resultados
    .flatMap((resultado) => resultado.status === "fulfilled" ? resultado.value : [])
    .sort(({ opcion: a }, { opcion: b }) => a.precio - b.precio || a.id.localeCompare(b.id));
  const tarifas = new Map<string, TarifaEnvia>();
  const opciones = disponibles.flatMap(({ opcion, tarifa }) => {
    if (tarifas.has(opcion.id)) return [];
    tarifas.set(opcion.id, tarifa);
    return [opcion];
  });
  if (opciones.length) opciones[0].masBarata = true;
  return { opciones, tarifas, huboRespuesta: resultados.some(({ status }) => status === "fulfilled") };
}
