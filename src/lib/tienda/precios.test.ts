import assert from "node:assert/strict";
import { test } from "node:test";
import catalogo from "../../../showroom-fuente/productos.json" with { type: "json" };

const idSinPrecio = "aviso-de-prueba";
const productos = Object.assign(catalogo, {
  [idSinPrecio]: { ...catalogo["5434"], nombre: "Aviso de prueba", valor: null },
});
const { cotizarCarrito } = await import("./precios.ts");
Reflect.deleteProperty(productos, idSinPrecio);

const color = "blanco-mate";

test("Plegable Grande solo: $780.000", () => {
  const cotizacion = cotizarCarrito([{ id: "plegable", color, informacion: [], valor: 1 }]);
  assert.equal(cotizacion.lineas[0].subtotal, 780000);
  assert.equal(cotizacion.total, 780000);
});

test("Plegable Grande con dos adhesivos: $900.000", () => {
  const { lineas, total } = cotizarCarrito([{
    id: "plegable", color, informacion: [{ formato: "adhesivo", cantidad: 2, unitario: 1 }],
  }]);
  assert.equal(lineas[0].informacion[0].unitario, 60000);
  assert.equal(total, 900000);
});

test("Menú Display con un paquete de letras negras: $970.000", () => {
  const { lineas, total } = cotizarCarrito([{
    id: "menu-display", color, informacion: [
      { formato: "letras", cantidad: 1, paqueteLetras: "450", colorLetras: "negro" },
      { formato: "letras", cantidad: 1, paqueteLetras: "300" },
    ],
  }]);
  assert.deepEqual(lineas[0].informacion.map(({ descripcion }) => descripcion), ["Paquete de 450 letras magnéticas negras"]);
  assert.equal(total, 970000);
});

test("Hablador CLEAR con dos impresas de $14.900: $99.800", () => {
  const { lineas, total } = cotizarCarrito([{
    id: "5411-2", color, informacion: [
      { formato: "impresa", cantidad: 2 }, { formato: "letras", cantidad: 1, paqueteLetras: "450" },
    ],
  }]);
  assert.equal(lineas[0].informacion[0].unitario, 14900);
  assert.equal(total, 99800);
});

test("Aviso de Pared Cuad con un alto relieve: $175.000", () => {
  const { total } = cotizarCarrito([{
    id: "5403", color, informacion: [
      { formato: "relieve", cantidad: 1, colorRelieve: color },
      { formato: "relieve", cantidad: 2 },
      { formato: "lamina", cantidad: "1" },
    ],
  }]);
  assert.equal(total, 175000);
});

test("5434 cotiza $260.000", () => {
  const { lineas, total } = cotizarCarrito([{ id: "5434", color }]);
  assert.equal(lineas[0].valor, 260000);
  assert.equal(total, 260000);
});

test("Un aviso del catálogo sin precio queda por cotizar", () => {
  const { lineas, total, error } = cotizarCarrito([{ id: idSinPrecio, color }]);
  assert.equal(lineas[0].subtotal, null);
  assert.equal(total, null);
  assert.match(error ?? "", /por cotizar, escríbenos por WhatsApp/);
});
