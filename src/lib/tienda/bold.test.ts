import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { POST } from "../../app/api/bold/webhook/route.ts";
import { firmarPago } from "./bold.ts";
import { leerPedido, registrarPedido } from "./pedido.ts";

test("La firma concatena referencia, pesos enteros, moneda y secreto sin separadores", () => {
  // Vector calculado por separado con sha256sum sobre MW-20261201-ABC123805000COPfixture.
  assert.equal(firmarPago("MW-20261201-ABC123", 805000, "COP", "fixture"),
    "51567c40e6f66ec533fc3690a4d8bf4fb7fb87854ea491f5c5426c9f05185336");
});

test("El webhook exige una firma válida y aplica cada payment_id una sola vez", async (t) => {
  const secreto = "fixture";
  const anterior = process.env.BOLD_SECRET_KEY;
  process.env.BOLD_SECRET_KEY = secreto;
  t.after(() => {
    if (anterior === undefined) delete process.env.BOLD_SECRET_KEY;
    else process.env.BOLD_SECRET_KEY = anterior;
  });

  const [primero, segundo] = ["MW-20261201-ABC123", "MW-20261201-ABC124"];
  for (const orderId of [primero, segundo]) {
    await registrarPedido({
      orderId, estado: "pendiente_pago", cliente: {}, destino: {}, carrito: [], avisos: [],
      envio: { id: "prueba", transportadora: "Prueba", servicio: "Prueba", precio: 5000, diasEstimados: null, masBarata: true },
      monto: 805000, moneda: "COP",
    });
  }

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

  assert.equal((await POST(solicitud(primero, "ausente"))).status, 401);
  assert.equal((await POST(solicitud(primero, "invalida"))).status, 401);
  assert.equal((await leerPedido(primero))?.estado, "pendiente_pago");
  assert.equal((await POST(solicitud(primero, "valida"))).status, 200);
  assert.equal((await leerPedido(primero))?.estado, "pagado");
  assert.equal((await POST(solicitud(primero, "valida"))).status, 200);
  assert.equal((await POST(solicitud(segundo, "valida"))).status, 200);
  assert.equal((await leerPedido(segundo))?.estado, "pendiente_pago");
});
