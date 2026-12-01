import { armarPaquetes } from "@/lib/tienda/cajas";
import { cotizarEnvio } from "@/lib/tienda/envia";
import municipios from "@/lib/tienda/municipios.json";
import { cotizarCarrito } from "@/lib/tienda/precios";

const errorEnvio = "No pudimos cotizar el envío";

function texto(valor: unknown) {
  return typeof valor === "string" ? valor.trim() : "";
}

export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => null);
  if (!Array.isArray(cuerpo?.carrito) || !cuerpo.carrito.length) {
    return Response.json({ error: "Envía un carrito con al menos un aviso." }, { status: 400 });
  }

  const departamento = texto(cuerpo.destino?.departamento);
  const ciudad = texto(cuerpo.destino?.ciudad);
  const direccion = texto(cuerpo.destino?.direccion);
  const barrio = texto(cuerpo.destino?.barrio);
  const codigoPostal = texto(cuerpo.destino?.codigoPostal);
  const zona = municipios.departamentos.find(({ codigo }) => codigo === departamento);
  if (!zona?.municipios.some(([codigo]) => codigo === ciudad)) {
    return Response.json({ error: "Selecciona una ciudad o municipio válido para el departamento." }, { status: 422 });
  }
  if (!direccion || !barrio || !/^\d{6}$/.test(codigoPostal) || !codigoPostal.startsWith(ciudad.slice(0, 2))) {
    return Response.json({ error: "Completa la dirección y el barrio e ingresa un código postal válido del departamento." }, { status: 422 });
  }

  const apiKey = process.env.ENVIA_API_KEY?.trim();
  if (!apiKey) return Response.json({ error: errorEnvio }, { status: 503 });

  const cotizacion = cotizarCarrito(cuerpo.carrito);
  if (cotizacion.error) return Response.json({ error: cotizacion.error }, { status: 422 });

  try {
    const paquetes = armarPaquetes(cotizacion.lineas);
    const nombre = texto(cuerpo.destino?.nombre);
    const celular = texto(cuerpo.destino?.celular).replace(/[\s()-]/g, "").replace(/^\+57/, "");
    const { opciones, huboRespuesta } = await cotizarEnvio({
      departamento, ciudad, direccion, barrio, codigoPostal,
      nombre: nombre.slice(0, 100),
      celular: /^3\d{9}$/.test(celular) ? celular : undefined,
    }, paquetes, apiKey);
    if (opciones.length) return Response.json({ opciones });
    if (huboRespuesta) {
      return Response.json({ error: "No hay opciones de envío para esta dirección.", sinOpciones: true }, { status: 422 });
    }
    return Response.json({ error: errorEnvio }, { status: 502 });
  } catch {
    return Response.json({ error: errorEnvio }, { status: 502 });
  }
}
