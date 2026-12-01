import assert from "node:assert/strict";
import test from "node:test";
import { actualizarPedido, leerPedido, pedidosDisponibles, registrarPedido } from "./pedido.ts";
import { errorRegistroPedido } from "./pago.ts";
import { cotizarCarrito } from "./precios.ts";

const referencia = "MW-20261201-ABC123";
const datos = {
  referencia,
  cliente: { nombre: "Ana", celular: "3000000000" },
  envio: { departamento: "VC", ciudad: "76001" },
  items: cotizarCarrito([{ id: "plegable", color: "coralino" }, { id: "plegable", color: "coralino" }]).lineas,
  subtotal: 1_205_537,
  valor_envio: 29_030,
  total: 1_234_567,
  moneda: "COP" as const,
  cotizacion_envio: {
    id: "coordinadora:ground", transportadora: "Coordinadora", servicio: "Ground",
    precio: 29_030, diasEstimados: "3 días", masBarata: true,
  },
};

function entorno(nombre: string, valor: string | undefined) {
  const anterior = process.env[nombre];
  if (valor === undefined) delete process.env[nombre];
  else process.env[nombre] = valor;
  return () => {
    if (anterior === undefined) delete process.env[nombre];
    else process.env[nombre] = anterior;
  };
}

for (const fallaAviso of [false, true]) {
  test(`registra, lee y confirma una sola vez ${fallaAviso ? "si el aviso falla" : "con aviso exitoso"}`, async (t) => {
    t.after(entorno("SUPABASE_URL", "https://supabase.test"));
    t.after(entorno("SUPABASE_SERVICE_ROLE_KEY", crypto.randomUUID()));
    t.after(entorno("AVISO_PEDIDO_URL", "https://aviso.test"));
    const token = fallaAviso ? undefined : crypto.randomUUID();
    t.after(entorno("AVISO_PEDIDO_TOKEN", token));
    let avisos = 0;
    let solicitudAviso: { metodo?: string; autorizacion: string | null; cuerpo: unknown } | undefined;
    let fila: Record<string, unknown> | undefined;

    t.mock.method(globalThis, "fetch", async (entrada: string | URL, opciones: RequestInit) => {
      const url = new URL(entrada);
      if (url.hostname === "aviso.test") {
        avisos++;
        solicitudAviso = {
          metodo: opciones.method,
          autorizacion: new Headers(opciones.headers).get("authorization"),
          cuerpo: JSON.parse(String(opciones.body)),
        };
        return new Response(null, { status: fallaAviso ? 503 : 204 });
      }

      assert.equal(url.pathname, "/rest/v1/pedidos_web");
      const headers = new Headers(opciones.headers);
      assert.equal(headers.get("apikey"), process.env.SUPABASE_SERVICE_ROLE_KEY);
      assert.equal(headers.get("authorization"), `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`);
      if (opciones.method === "POST") {
        assert.equal(url.searchParams.get("on_conflict"), "referencia");
        if (fila) return Response.json([]);
        const cuerpo = JSON.parse(String(opciones.body));
        assert.deepEqual(cuerpo, JSON.parse(JSON.stringify(datos)));
        fila = { ...cuerpo, estado: "pendiente_pago" };
        return Response.json([{ referencia }], { status: 201 });
      }
      assert.equal(url.searchParams.get("referencia"), `eq.${referencia}`);
      if (opciones.method === "PATCH") {
        const cuerpo = JSON.parse(String(opciones.body));
        if (cuerpo.estado === "pagado") {
          assert.equal(url.searchParams.get("estado"), "eq.pendiente_pago");
          if (fila?.estado !== "pendiente_pago") return Response.json([]);
          fila = { ...fila, ...cuerpo };
          return Response.json([fila]);
        }
        fila = { ...fila, ...cuerpo };
        return new Response(null, { status: 204 });
      }
      return Response.json(fila ? [fila] : []);
    });

    assert.equal(await leerPedido(referencia), null);
    assert.equal(await registrarPedido(datos), true);
    assert.equal(await registrarPedido(datos), false);
    assert.equal((await leerPedido(referencia))?.estado, "pendiente_pago");
    const cambio = { estado: "pagado", paymentId: "transaccion-prueba" } as const;
    const resultados = await Promise.all([actualizarPedido(referencia, cambio), actualizarPedido(referencia, cambio)]);
    assert.deepEqual(resultados.map((pedido) => pedido?.estado), ["pagado", "pagado"]);
    assert.equal(avisos, 1);
    assert.equal(solicitudAviso?.metodo, "POST");
    assert.equal(solicitudAviso?.autorizacion, token ? `Bearer ${token}` : null);
    assert.deepEqual(solicitudAviso?.cuerpo, {
      referencia, total: 1_234_567, cliente: { nombre: "Ana", celular: "3000000000", ciudad: "Santiago de Cali" },
      items: ["Plegable Grande ×2"], envio: { transportadora: "Coordinadora", valor: 29_030 },
      voz: false,
      texto: [
        `🛒 Nuevo pedido ${referencia} pagado`,
        "Total: $1.234.567",
        "Cliente: Ana · 300 000 0000 · Santiago de Cali",
        "Avisos: Plegable Grande (Coralino) ×2",
        "Envío: Coordinadora Ground $29.030",
      ].join("\n"),
    });
    assert.deepEqual((await leerPedido(referencia))?.bold, {
      estado: "pagado", payment_id: cambio.paymentId,
      ...(fallaAviso ? { aviso_error: "El servicio de aviso respondió con HTTP 503." } : {}),
    });
  });
}

test("si falta la configuración de Supabase no intenta registrar el pedido", async (t) => {
  t.after(entorno("SUPABASE_URL", undefined));
  t.after(entorno("SUPABASE_SERVICE_ROLE_KEY", undefined));
  const fetchSimulado = t.mock.method(globalThis, "fetch", () => assert.fail("Se llamó a fetch"));
  assert.equal(pedidosDisponibles(), false);
  await assert.rejects(registrarPedido(datos), { message: errorRegistroPedido });
  assert.equal(fetchSimulado.mock.callCount(), 0);
});
