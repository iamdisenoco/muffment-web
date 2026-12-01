export function POST() {
  return Response.json({ error: "Esta ruta de pago fue retirada. Vuelve a /carrito." }, { status: 410 });
}
