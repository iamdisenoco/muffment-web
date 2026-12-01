import { cotizarCarrito } from "@/lib/tienda/precios";

export async function POST(request: Request) {
  const carrito: unknown = await request.json().catch(() => null);
  if (!Array.isArray(carrito)) {
    return Response.json({ error: "Envía el carrito como una lista de avisos." }, { status: 400 });
  }

  const cotizacion = cotizarCarrito(carrito);
  return Response.json(cotizacion, { status: cotizacion.error ? 422 : 200 });
}
