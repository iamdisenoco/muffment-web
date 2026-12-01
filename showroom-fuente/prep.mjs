// Prepara los modelos de origen para el HTML del showroom.
import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { dedup, prune } from '@gltf-transform/functions';

const [plegable, topshelf, doble, mediano, ovalados, avisosPared, salida] = process.argv.slice(2);
if (!salida) {
  throw new Error('Uso: node prep.mjs <plegable-grande.glb> <topshelf-v2.glb> <doble-5423.glb> <plegable-mediano-5422.glb> <carpeta-ovalados> <carpeta-avisos-pared> <salida-glb>');
}
await mkdir(salida, { recursive: true });
await Promise.all([
  copyFile(plegable, join(salida, 'plegable.glb')),
  copyFile(mediano, join(salida, 'plegable-mediano.glb')),
  copyFile(join(ovalados, 'grande.glb'), join(salida, 'ovalado-grande.glb')),
  copyFile(join(ovalados, 'estandar.glb'), join(salida, 'ovalado-estandar.glb')),
  copyFile(join(avisosPared, '5409-10-menu-display.glb'), join(salida, '5409-10-menu-display.glb')),
]);

// Evita fusionar o simplificar vértices de las dos caras de lámina delgada.
const io = new NodeIO();
for (const [origen, nombre] of [[topshelf, 'topshelf.glb'], [doble, 'doble.glb']]) {
  const doc = await io.read(origen);
  await doc.transform(dedup(), prune());
  await io.write(join(salida, nombre), doc);
}
