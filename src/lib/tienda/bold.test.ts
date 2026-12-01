import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { POST } from "../../app/api/bold/webhook/route.ts";
import { firmarPago } from "./bold.ts";

test("La firma concatena referencia, pesos enteros, moneda y secreto sin separadores", () => {
  // Vector calculado por separado con sha256sum sobre MW-20261201-ABC123805000COPfixture.
  assert.equal(firmarPago("MW-20261201-ABC123", 805000, "COP", "fixture"),
    "51567c40e6f66ec533fc3690a4d8bf4fb7fb87854ea491f5c5426c9f05185336");
});

test("El webhook exige una firma válida y tolera eventos repetidos", async (t) => {
  const secreto = "fixture";
  const variables = {
    BOLD_SECRET_KEY: secreto,
    SUPABASE_URL: "https://supabase.test",
    SUPABASE_SERVICE_ROLE_KEY: crypto.randomUUID(),
  };
  for (const [nombre, valor] of Object.entries(variables)) {
    const anterior = process.env[nombre];
    process.env[nombre] = valor;
    t.after(() => {
      if (anterior === undefined) delete process.env[nombre];
      else process.env[nombre] = anterior;
    });
  }
  const avisoAnterior = process.env.AVISO_PEDIDO_URL;
  delete process.env.AVISO_PEDIDO_URL;
  t.after(() => {
    if (avisoAnterior !== undefined) process.env.AVISO_PEDIDO_URL = avisoAnterior;
  });
  const referencia = "MW-20261201-ABC123";
  let estado = "pendiente_pago";
  const fetchSimulado = t.mock.method(globalThis, "fetch", async (entrada: URL, opciones: RequestInit) => {
    const url = new URL(entrada);
    assert.equal(url.hostname, "supabase.test");
    assert.equal(url.searchParams.get("referencia"), `eq.${referencia}`);
    if (opciones.method === "PATCH") {
      assert.equal(url.searchParams.get("estado"), "eq.pendiente_pago");
      if (estado === "pagado") return Response.json([]);
      const cambio = JSON.parse(String(opciones.body));
      assert.deepEqual(cambio.bold, { estado: "pagado", payment_id: "pago-prueba" });
      estado = cambio.estado;
      return Response.json([{ referencia, estado }]);
    }
    return Response.json([{ referencia, estado }]);
  });

  function solicitud(referencia: string, tipoFirma: "valida" | "invalida" | "ausente") {
    const body = JSON.stringify({
      type: "SALE_APPROVED",
      data: { payment_id: "pago-prueba", metadata: { reference: referencia } },
    }, null, 2);
    const firma = createHmac("sha256", secreto).update(Buffer.from(body).toString("base64")).digest("hex");
    const headers = new Headers();
    if (tipoFirma !== "ausente") headers.set("x-bold-signature", tipoFirma === "valida" ? firma : "0".repeat(64));
    return new Request("http://localhost/api/bold/webhook", { method: "POST", body, headers });
  }

  assert.equal((await POST(solicitud(referencia, "ausente"))).status, 401);
  assert.equal((await POST(solicitud(referencia, "invalida"))).status, 401);
  assert.equal(fetchSimulado.mock.callCount(), 0);
  assert.equal((await POST(solicitud(referencia, "valida"))).status, 200);
  assert.equal(estado, "pagado");
  assert.equal((await POST(solicitud(referencia, "valida"))).status, 200);
});
