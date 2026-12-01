import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

// https://developers.bold.co/pagos-en-linea/boton-de-pagos/ambiente-pruebas
const base = process.env.PAGO_BASE_URL || "http://localhost:3000";
const capturas = process.env.PAGO_CAPTURAS || "/tmp/encargo-04-capturas";
const sinLlaves = process.argv.includes("--sin-llaves");
const claveCarrito = "muffment.showroom.carrito.v1";
const tarjetas = [
  ["aprobado", "4111111111111111"],
  ["rechazado", "4970110000000062"],
];

await mkdir(capturas, { recursive: true });
const navegador = await chromium.launch({ executablePath: process.env.PAGO_CHROMIUM });

async function abrirCarrito(contexto) {
  await contexto.addInitScript((clave) => {
    if (location.pathname === "/carrito" && localStorage.getItem(clave) === null) {
      localStorage.setItem(clave, JSON.stringify([{ id: "plegable", color: "blanco-mate", informacion: [] }]));
    }
  }, claveCarrito);
  const pagina = await contexto.newPage();
  await pagina.goto(new URL("/carrito", base).href);
  await pagina.getByRole("heading", { name: "Plegable Grande" }).waitFor();
  return pagina;
}

async function completarDatos(pagina) {
  await pagina.locator("#envio-nombre").fill("Cliente Prueba");
  await pagina.locator("#envio-documento").fill("1234567890");
  await pagina.locator("#envio-celular").fill("3000000000");
  await pagina.locator("#envio-correo").fill("cliente@example.com");
  await pagina.locator("#envio-departamento").selectOption("DC");
  await pagina.locator("#envio-ciudad").selectOption("11001");
  await pagina.locator("#envio-direccion").fill("Calle 72 # 10-34");
  await pagina.locator("#envio-barrio").fill("Chapinero");
  await pagina.locator("#envio-codigoPostal").fill("110231");
  await pagina.getByRole("button", { name: "Validar datos" }).click();
  await pagina.getByText("Datos de envío completos.").waitFor();
  await pagina.getByRole("radio").first().check({ timeout: 30_000 });
}

async function pagarConTarjeta(pagina, tarjeta, tipo) {
  const modo = pagina.getByText(/modo de pruebas/i).first();
  await modo.waitFor({ timeout: 60_000 });
  await pagina.screenshot({ path: join(capturas, `${tipo}-02-bold-pruebas.png`), fullPage: true });

  await pagina.getByText(/^(?:tarjetas?|tarjeta de crédito.*|crédito y débito|tarjeta débito.*)$/i).first().click();
  await pagina.getByRole("textbox", { name: /número de (?:la )?tarjeta/i }).or(pagina.getByPlaceholder(/0000 0000|número de tarjeta/i)).first().fill(tarjeta);
  await pagina.getByRole("textbox", { name: /vencimiento|expiración|fecha/i }).or(pagina.getByPlaceholder(/mm\s*\/\s*(?:aa|yy)/i)).first().fill(`12${String(new Date().getFullYear() + 2).slice(-2)}`);
  await pagina.getByRole("textbox", { name: /cvv|cvc|código de seguridad/i }).or(pagina.getByPlaceholder(/cvv|cvc/i)).first().fill("123");

  const cuotas = pagina.getByRole("combobox", { name: /cuotas/i });
  if (await cuotas.isVisible()) {
    if (await cuotas.evaluate((elemento) => elemento.tagName === "SELECT")) {
      await cuotas.selectOption({ index: 1 });
    } else {
      await cuotas.click();
      await pagina.getByRole("option", { name: /^1(?: cuota)?$/i }).click();
    }
  }
  const terminos = pagina.getByRole("checkbox", { name: /términos|condiciones/i });
  if (await terminos.isVisible()) await terminos.check();
  await pagina.getByRole("button", { name: /^(?:pagar|realizar pago|confirmar pago)(?:\s.*)?$/i }).last().click();
  const volver = pagina.getByRole("link", { name: /volver a (?:la|tu) tienda|volver al comercio/i })
    .or(pagina.getByRole("button", { name: /volver a (?:la|tu) tienda|volver al comercio/i })).first();
  await volver.waitFor({ timeout: 90_000 });
  await pagina.screenshot({ path: join(capturas, `${tipo}-03-comprobante.png`), fullPage: true });
  await volver.click();
}

try {
  if (sinLlaves) {
    const contexto = await navegador.newContext();
    const pagina = await abrirCarrito(contexto);
    const aviso = pagina.getByRole("alert").filter({ hasText: "No pudimos iniciar el pago, escríbenos por WhatsApp" });
    await aviso.waitFor();
    assert.match(await aviso.getByRole("link").getAttribute("href"), /^https:\/\/wa\.me\//);
    assert.equal(await pagina.getByRole("button", { name: "Continuar al pago" }).isDisabled(), true);
    await pagina.screenshot({ path: join(capturas, "sin-llaves-carrito.png"), fullPage: true });
    await contexto.close();
  } else {
    for (const [tipo, tarjeta] of tarjetas) {
      const contexto = await navegador.newContext();
      const pagina = await abrirCarrito(contexto);
      await completarDatos(pagina);
      const continuar = pagina.getByRole("button", { name: "Continuar al pago" });
      await continuar.scrollIntoViewIfNeeded();
      await pagina.screenshot({ path: join(capturas, `${tipo}-01-carrito-bogota.png`), fullPage: true });
      await continuar.click({ timeout: 30_000 });
      await pagina.waitForURL("https://checkout.bold.co/**");
      await pagarConTarjeta(pagina, tarjeta, tipo);
      await pagina.waitForURL(/\/gracias\?[^#]*bold-order-id=/, { timeout: 30_000 });

      const titulo = tipo === "aprobado" ? "¡Gracias por tu compra!" : "El pago fue rechazado";
      await pagina.getByRole("heading", { name: titulo }).waitFor({ timeout: 125_000 });
      const carrito = await pagina.evaluate((clave) => JSON.parse(localStorage.getItem(clave) || "[]"), claveCarrito);
      assert.equal(carrito.length, tipo === "aprobado" ? 0 : 1);
      await pagina.screenshot({ path: join(capturas, `${tipo}-04-gracias.png`), fullPage: true });
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
}
