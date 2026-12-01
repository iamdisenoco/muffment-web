import type { Cotizacion } from "./precios";

type Caja = readonly [largo: number, ancho: number, alto: number, peso: number];

// ESTADO.md, «Propuesta: caja plana por producto». POR CONFIRMAR CON JON.
const paredPequena: Caja = [50, 40, 5, 2];
const paredMediana: Caja = [65, 60, 5, 4];
const hablador: Caja = [30, 25, 8, 1];
const piso: Caja = [105, 65, 8, 12];
const cajas = new Map<string, Caja>([
  ["plegable", [100, 75, 8, 18]],
  ["topshelf", [75, 60, 10, 12]],
  ["doble", [170, 65, 10, 22]],
  ["menu-display", [90, 60, 8, 12]],
  ["ovalado-grande", [150, 70, 10, 20]],
  ["ovalado-estandar", [105, 65, 8, 14]],
  ["plegable-mediano", [80, 65, 8, 11]],
  ["flag-pared", [60, 60, 8, 7]],
  ["5436", piso], ["5437", piso], ["5438", piso],
  ["5402", paredPequena], ["5403", paredPequena], ["5404", paredPequena],
  ["5405", paredPequena], ["5418", paredPequena], ["5427", paredPequena],
  ["5403-1", paredMediana], ["5404-1", paredMediana], ["5425", paredMediana],
  ["5425-1", paredMediana], ["5434", paredMediana],
  ["5411", hablador], ["5411-2", hablador], ["5411-4", hablador], ["5411-5", hablador],
]);

export function armarPaquetes(lineas: Cotizacion["lineas"]) {
  return lineas.map(({ id, nombre, valor, error }) => {
    const caja = id === undefined ? undefined : cajas.get(id);
    if (!caja || valor === null || error) throw new Error(`No pudimos preparar la caja de ${nombre}.`);
    const [length, width, height, weight] = caja;
    return {
      content: nombre,
      amount: 1,
      type: "box",
      weight,
      insurance: 0,
      declaredValue: valor,
      weightUnit: "KG",
      lengthUnit: "CM",
      dimensions: { length, width, height },
    };
  });
}
