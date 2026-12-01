import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { firmarPago } from "@/lib/tienda/bold";
import { POST as cotizar } from "../envio/cotizar/route.ts";
import { POST } from "./crear/route.ts";
import { GET } from "./estado/route.ts";

const referencia = "MW-20261201-ABC123";

function configurar(t: TestContext) {
  for (const [nombre, valor] of Object.entries({
    SUPABASE_URL: "https://supabase.test",
    AVISO_PEDIDO_URL: "https://aviso.test",
    SUPABASE_SERVICE_ROLE_KEY: crypto.randomUUID(),
    NEXT_PUBLIC_BOLD_API_KEY: crypto.randomUUID(),
    BOLD_SECRET_KEY: crypto.randomUUID(),
    ENVIA_API_KEY: crypto.randomUUID(),
  })) {
    const anterior = process.env[nombre];
    process.env[nombre] = valor;
    t.after(() => {
      if (anterior === undefined) delete process.env[nombre];
      else process.env[nombre] = anterior;
    });
  }
}

for (const [cantidad, descripcion] of [[1, "MUFFMENT · 1 aviso"], [2, "MUFFMENT · 2 avisos"]] as const) {
  test(descripcion, async (t) => {
    configurar(t);
    const aviso = { id: "5434", color: "blanco-mate" };
    t.mock.method(globalThis, "fetch", async (entrada: string | URL, opciones: RequestInit) => {
      const cuerpo = JSON.parse(String(opciones.body));
      const url = new URL(entrada);
      if (url.hostname === "api.envia.com") {
        assert.equal(cuerpo.packages.length, cantidad);
        return Response.json({ meta: "rate", data: [{ currency: "COP", service: "ground", totalPrice: 29030 }] });
      }
      assert.equal(url.hostname, "supabase.test");
      assert.equal(cuerpo.items.length, cantidad);
      return Response.json([{ referencia: cuerpo.referencia }], { status: 201 });
    });
    const respuesta = await POST(new Request("https://tienda.test/api/pago/crear", {
      method: "POST",
      body: JSON.stringify({
        carrito: [null, ...Array(cantidad).fill(aviso), null],
        cliente: { nombre: "Ana", documento: "12345678", correo: "ana@example.test", celular: "3001234567" },
        destino: { departamento: "VC", ciudad: "76001", direccion: "Calle 1", barrio: "Centro" },
        opcionEnvioId: "coordinadora:ground",
      }),
    }));
    assert.equal(respuesta.status, 200);
    assert.equal((await respuesta.json()).description, descripcion);
  });
}

for (const [departamento, ciudad, servicio, precio, modo] of [
  ["AN", "05001", "Envío estándar", 20_000, "sin llave"],
  ["DC", "11001", "Envío nacional", 40_000, "sin llave"],
  ["AN", "05212", "Envío estándar", 20_000, "con error de Envía"],
  ["DC", "11001", "Terrestre", 29_030, "con tarifa de Envía"],
] as const) {
  test(`Cotización y firma de pago para ${ciudad} ${modo}`, async (t) => {
    configurar(t);
    if (modo === "sin llave") delete process.env.ENVIA_API_KEY;
    let solicitudesEnvia = 0;
    let subtotal = 0;
    const id = modo === "con tarifa de Envía" ? "coordinadora:ground" : "fijo";
    const fuente = id === "fijo" ? "fijo" : undefined;
    t.mock.method(globalThis, "fetch", async (entrada: string | URL, opciones: RequestInit) => {
      const url = new URL(entrada);
      if (url.hostname === "api.envia.com") {
        solicitudesEnvia++;
        if (modo === "con error de Envía") return Response.json({}, { status: 503 });
        return Response.json({
          meta: "rate",
          data: [{ currency: "COP", service: "ground", serviceDescription: servicio, totalPrice: precio }],
        });
      }
      assert.equal(url.hostname, "supabase.test");
      const pedido = JSON.parse(String(opciones.body));
      subtotal = pedido.subtotal;
      assert.equal(pedido.items.length, 2);
      assert.equal(pedido.valor_envio, precio);
      assert.equal(pedido.total, subtotal + precio);
      assert.equal(pedido.cotizacion_envio.fuente, fuente);
      if (!fuente) assert.equal(pedido.cotizacion_envio.respuesta.totalPrice, precio);
      return Response.json([{ referencia: pedido.referencia }], { status: 201 });
    });

    const aviso = { id: "5434", color: "blanco-mate" };
    const datos = {
      carrito: [aviso, aviso],
      cliente: { nombre: "Ana", documento: "12345678", correo: "ana@example.test", celular: "3001234567" },
      destino: { departamento, ciudad, direccion: "Calle 1", barrio: "Centro" },
    };
    const respuesta = await cotizar(new Request("https://tienda.test/api/envio/cotizar", {
      method: "POST", body: JSON.stringify(datos),
    }));
    assert.equal(respuesta.status, 200);
    const { opciones } = await respuesta.json();
    assert.equal(opciones[0].id, id);
    assert.equal(opciones[0].precio, precio);
    assert.equal(opciones[0].servicio, servicio);
    if (fuente) {
      assert.equal(opciones.length, 1);
      assert.equal(opciones[0].fuente, "fijo");
      assert.equal(opciones[0].transportadora, "MUFFMENT (coordinamos el envío)");
      assert.equal(opciones[0].diasEstimados, "3 a 6 días hábiles");
    }

    const pago = await POST(new Request("https://tienda.test/api/pago/crear", {
      method: "POST",
      body: JSON.stringify({
        ...datos, opcionEnvioId: id, valor_envio: 1, amount: 1,
        cotizacion_envio: { ...opciones[0], precio: 1 },
      }),
    }));
    assert.equal(pago.status, 200);
    const { orderId, amount, integritySignature } = await pago.json();
    assert.ok(subtotal > 0);
    assert.equal(amount, subtotal + precio);
    assert.equal(integritySignature, firmarPago(orderId, amount, "COP", process.env.BOLD_SECRET_KEY!));
    assert.equal(solicitudesEnvia, modo === "sin llave" ? 0 : 8);
  });
}

for (const [estadoBold, estadoApi] of [["REJECTED", "rechazado"], ["FAILED", "fallido"]]) {
  test(`Bold ${estadoBold} rechaza únicamente el pedido pendiente y no envía aviso`, async (t) => {
    configurar(t);
    let estado: string;
    let escrituras = 0;
    t.mock.method(globalThis, "fetch", async (entrada: string | URL, opciones: RequestInit) => {
      const url = new URL(entrada);
      if (url.hostname === "payments.api.bold.co") {
        return Response.json({ payment_status: estadoBold, payment_id: "transaccion-prueba" });
      }
      assert.equal(url.hostname, "supabase.test");
      assert.equal(url.searchParams.get("referencia"), `eq.${referencia}`);
      if (opciones.method === "PATCH") {
        escrituras++;
        assert.equal(estado, "pendiente_pago");
        assert.equal(url.searchParams.get("estado"), "eq.pendiente_pago");
        const cuerpo = JSON.parse(String(opciones.body));
        assert.equal(cuerpo.estado, "rechazado");
        assert.equal(Object.hasOwn(cuerpo, "pagado_en"), false);
        estado = cuerpo.estado;
      }
      return Response.json([{ referencia, estado }]);
    });
    for (const [inicial, esperado] of [
      ["pendiente_pago", "rechazado"], ["rechazado", "rechazado"], ["anulado", "anulado"],
    ]) {
      estado = inicial;
      const respuesta = await GET(new Request(`https://tienda.test/api/pago/estado?orderId=${referencia}`));
      assert.equal(respuesta.status, 200);
      assert.deepEqual(await respuesta.json(), { estado: estadoApi });
      assert.equal(estado, esperado);
    }
    assert.equal(escrituras, 1);
  });
}
