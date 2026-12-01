import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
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
