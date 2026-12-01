// Simplifica las exportaciones CAD para el showroom y genera sus niveles de distancia.
import { mkdir } from 'node:fs/promises';
import { join as ruta } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, join, meshopt, prune, simplify } from '@gltf-transform/functions';
import meshoptimizer from 'meshoptimizer';

const [origen, salida, niveles] = process.argv.slice(2);
if (!origen || !salida || !niveles) {
  throw new Error('Uso: node preparar-lod.mjs <glb-de-origen> <glb-de-detalle> <glb-de-distancia>');
}

const { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } = meshoptimizer;
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder,
});
const modelos = [
  'plegable', 'topshelf', 'doble', 'ovalado-grande', 'ovalado-estandar',
  'plegable-mediano', '5409-10-menu-display', 'materas',
];

function familia(nombre, modelo) {
  if (/pl[aá]st[ií]c|tap[oó]n|nylon/i.test(nombre)) return 'nylon';
  if (/acr[ií]lico/i.test(nombre)) return 'acrilico';
  if (/madera|roble/i.test(nombre)) return 'madera';
  if (/vinilo/i.test(nombre)) return 'vinilo';
  if (modelo === 'plegable' && /seguro_49111/i.test(nombre)) return 'pintura';
  if (modelo === 'doble' && /separador[ _]inferior[ _]c14/i.test(nombre)) return 'pintura';
  return /tornillo|tuerca|arandela|remachable|separador|(?:^| )acero(?: |$)|^A-0[12]_\d+\b/i.test(nombre)
    ? 'herraje' : 'pintura';
}

function agruparFamilias(doc, modelo) {
  const materiales = new Map();
  const nombresOriginales = new Map(doc.getRoot().listNodes().map(nodo => [nodo, nodo.getName()]));
  for (const [nodo, nombre] of nombresOriginales) {
    const malla = nodo.getMesh();
    if (!malla) continue;
    const padre = nombresOriginales.get(nodo.getParentNode()) ?? '';
    const independiente = doc.createMesh();
    for (const primitiva of malla.listPrimitives()) {
      const etiqueta = malla.listPrimitives().length > 1 ? malla.getName() : nombre;
      const tipo = familia([etiqueta, padre, primitiva.getMaterial()?.getName()].join(' '), modelo);
      if (!materiales.has(tipo)) materiales.set(tipo, doc.createMaterial(tipo));
      independiente.addPrimitive(primitiva.clone().setMaterial(materiales.get(tipo)));
    }
    nodo.setMesh(independiente);
    nodo.setName('');
  }
}

const simplificadorDistancia = {
  ...MeshoptSimplifier,
  simplify(indices, posiciones, stride, objetivo, error, banderas = []) {
    return MeshoptSimplifier.simplify(indices, posiciones, stride, objetivo, error, [...banderas, 'Prune']);
  },
};

function triangulos(doc) {
  return doc.getRoot().listMeshes().flatMap(malla => malla.listPrimitives())
    .reduce((total, primitiva) => total + (primitiva.getIndices() ?? primitiva.getAttribute('POSITION')).getCount() / 3, 0);
}

await Promise.all([mkdir(salida, { recursive: true }), mkdir(niveles, { recursive: true })]);
const detalle = new Map();
for (const nombre of modelos) {
  const archivo = nombre + '.glb';
  for (const ligero of [false, true]) {
    const doc = await io.read(ruta(origen, archivo));
    if (nombre !== 'materas') {
      agruparFamilias(doc, nombre);
      await doc.transform(prune(), flatten(), join(), prune());
    }
    const inicial = triangulos(doc);
    const objetivo = nombre === 'materas' ? (ligero ? 950 : 1650) : (ligero ? 1850 : 12000);
    if (inicial > objetivo) {
      await doc.transform(simplify({
        simplifier: ligero ? simplificadorDistancia : MeshoptSimplifier,
        ratio: objetivo / inicial * 0.94,
        error: nombre === 'materas' ? 0.085 : ligero ? 0.035 : 0.006,
      }));
    }
    const final = triangulos(doc);
    if (!ligero) detalle.set(nombre, final);
    console.log(`${nombre}${ligero ? ' (distancia)' : ''}: ${inicial} → ${final}`);
    await doc.transform(
      prune(),
      meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 15, quantizeNormal: 10 }),
    );
    const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
    for (const accesor of doc.getRoot().listAccessors()) accesor.setBuffer(buffer);
    await io.write(ruta(ligero ? niveles : salida, archivo), doc);
  }
}

for (const [nombre, base] of detalle) {
  if (nombre === 'materas') continue;
  const total = base + (nombre === 'topshelf' ? detalle.get('materas') : 0);
  if (total > 15000) throw new Error(`${nombre} usa ${total} triángulos en detalle (máximo 15000)`);
}
