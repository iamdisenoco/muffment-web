import assert from "node:assert/strict";
import { test } from "node:test";
import { armarPaquetes } from "./cajas.ts";
import { cotizarCarrito } from "./precios.ts";

test("Cada aviso va en su caja y declara el valor base del aviso", () => {
  const { lineas } = cotizarCarrito([
    { id: "plegable", color: "blanco-mate", informacion: [
      { formato: "adhesivo", cantidad: 1 },
      { formato: "lamina", cantidad: 1 },
      { formato: "letras", cantidad: 1, paqueteLetras: "450" },
    ] },
    { id: 5403, color: "blanco-mate", valor: 1 },
    { id: "5403", color: "blanco-mate" },
  ]);
  assert.equal(lineas[0].informacion.length, 3);
  const paquetes = armarPaquetes(lineas);
  assert.deepEqual(paquetes.map(({ amount, declaredValue, weight, dimensions }) =>
    ({ amount, declaredValue, weight, dimensions })), [
    { amount: 1, declaredValue: 780000, weight: 18, dimensions: { length: 100, width: 75, height: 8 } },
    { amount: 1, declaredValue: 110000, weight: 2, dimensions: { length: 50, width: 40, height: 5 } },
    { amount: 1, declaredValue: 110000, weight: 2, dimensions: { length: 50, width: 40, height: 5 } },
  ]);
});

test("Un aviso sin precio impide cotizar el envío del carrito", () => {
  const { lineas } = cotizarCarrito([{ id: "5434", color: "blanco-mate" }]);
  assert.equal(armarPaquetes(lineas)[0].declaredValue, 260000);
  const sinPrecio = { ...lineas[0], nombre: "Aviso de prueba", valor: null, subtotal: null };
  assert.throws(() => armarPaquetes([sinPrecio]), /No pudimos preparar la caja de Aviso de prueba/);
});
