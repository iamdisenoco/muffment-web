// Modelos originales MUFFMENT, CC0 1.0.
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { BufferAttribute, BufferGeometry, Color, LatheGeometry, Vector2 } from 'three';

const [,, salida] = process.argv;
if (!salida) throw new Error('Uso: node materas.mjs <salida.glb>');
const doc = new Document();
const escena = doc.createScene('Materas del Top Shelf');
const buffer = doc.createBuffer();
let semilla = 5428;
function azar() {
  semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
  return semilla / 4294967296;
}

function malla(nombre, piezas, rugosidad) {
  const posiciones = [], normales = [], colores = [], indices = [];
  for (const { geo } of piezas) {
    const inicio = posiciones.length / 3;
    posiciones.push(...geo.attributes.position.array);
    normales.push(...geo.attributes.normal.array);
    colores.push(...geo.attributes.color.array);
    for (const i of geo.index.array) indices.push(inicio + i);
  }
  const atributo = (tipo, datos) =>
    doc.createAccessor().setType(tipo).setArray(Float32Array.from(datos)).setBuffer(buffer);
  const material = doc.createMaterial(nombre).setRoughnessFactor(rugosidad)
    .setMetallicFactor(0);
  const prim = doc.createPrimitive().setMaterial(material)
    .setAttribute('POSITION', atributo('VEC3', posiciones))
    .setAttribute('NORMAL', atributo('VEC3', normales))
    .setAttribute('COLOR_0', atributo('VEC3', colores))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(Uint16Array.from(indices)).setBuffer(buffer));
  escena.addChild(doc.createNode(nombre).setMesh(doc.createMesh(nombre).addPrimitive(prim)));
}

function torneado(perfil, centro, tono, estrias = 0) {
  const geo = new LatheGeometry(perfil.map(([r, y]) => new Vector2(r, y)), 64);
  const pos = geo.attributes.position;
  const color = new Color(tono).convertSRGBToLinear();
  const colores = [];
  for (let i = 0; i < pos.count; i++) {
    const angulo = Math.atan2(pos.getX(i), pos.getZ(i));
    const terron = estrias * (1 - Math.cos(16 * angulo)) / 2;
    const factor = 1 - terron;
    pos.setX(i, pos.getX(i) * factor);
    pos.setZ(i, pos.getZ(i) * factor);
    const matiz = 0.92 + 0.12 * azar() + 0.06 * Math.sin(i * 2.2);
    colores.push(color.r * matiz, color.g * matiz, color.b * matiz);
  }
  if (estrias) geo.computeVertexNormals();
  geo.setAttribute('color', new BufferAttribute(Float32Array.from(colores), 3));
  geo.translate(...centro);
  return { geo };
}

function maceta(centro, r, h, tono, estrias) {
  const perfil = [[0, 0], [.63*r, 0], [.69*r, .035*h], [.70*r, .085*h],
    [.79*r, .13*h], [.89*r, .66*h], [.95*r, .86*h], [r, .89*h],
    [r, .97*h], [.97*r, h], [.88*r, h], [.85*r, .96*h], [.84*r, .84*h], [.69*r, .16*h], [0, .16*h]];
  return torneado(perfil, centro, tono, estrias);
}

function tierra(centro, r, h) {
  return torneado([[0, .80*h], [.28*r, .79*h], [.55*r, .80*h], [.74*r, .78*h],
    [.86*r, .79*h], [.86*r, .76*h], [0, .76*h]], centro, 0x483327);
}

// La sección elíptica de cada hoja da grosor, curvatura y un nervio iluminado.
function hoja(centro, angulo, largo, altura, ancho, tono, forma) {
  const posiciones = [], colores = [], caras = [];
  const color = new Color(tono).convertSRGBToLinear();
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const formaHoja = Math.max(.02, Math.sin(Math.PI * t) ** forma);
    const x = largo * t;
    const y = altura * t + largo * .29 * Math.sin(Math.PI * t);
    for (let j = 0; j <= 8; j++) {
      const a = 2 * Math.PI * j / 8;
      const lado = ancho * formaHoja * Math.cos(a);
      const espesor = .28 * ancho * formaHoja * Math.sin(a);
      posiciones.push(centro[0] + x * Math.cos(angulo) - lado * Math.sin(angulo),
        centro[1] + y + espesor, centro[2] + x * Math.sin(angulo) + lado * Math.cos(angulo));
      const nervio = (j === 2 || j === 6 ? 1.1 : .95);
      const matiz = (.76 + .33 * t + .10 * azar()) * nervio;
      colores.push(color.r * matiz, color.g * (matiz + .025), color.b * matiz);
      if (i < 8 && j < 8) {
        const v = i * 9 + j;
        caras.push(v, v+9, v+1, v+1, v+9, v+10);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(Float32Array.from(posiciones), 3));
  geo.setAttribute('color', new BufferAttribute(Float32Array.from(colores), 3));
  geo.setIndex(caras);
  geo.deleteAttribute('normal');
  geo.computeVertexNormals();
  return { geo };
}

// El fondo interior del GLB está a −48,7765 mm. Las tres bases pisan esa cara.
const bandeja = -.0487765;
const montajes = [
  { centro: [-.022, bandeja, .078], radio: .058, alto: .073, tono: 0xbb6645, estrias: 0 },
  { centro: [.021, bandeja, .242], radio: .066, alto: .101, tono: 0xe1d4b7, estrias: .043 },
  { centro: [-.018, bandeja, .398], radio: .049, alto: .066, tono: 0xad795d, estrias: 0 },
];
montajes.forEach((m, i) => {
  malla(`Maceta ${i + 1}`, [maceta(m.centro, m.radio, m.alto, m.tono, m.estrias)], .91);
});
malla('Sustrato', montajes.map(m => tierra(m.centro, m.radio, m.alto)), 1);

const rosetas = [];
for (const [m, tonos] of [[montajes[0], [0x618e71, 0x729f82, 0x8bac89]],
  [montajes[2], [0x77964c, 0x97ab60, 0xb0ad6d]]]) {
  const [x, y, z] = m.centro;
  for (let ronda = 0; ronda < 3; ronda++) {
    const n = 8 - ronda * 2;
    for (let i = 0; i < n; i++) {
      rosetas.push(hoja([x, y + m.alto * .81 + ronda * .011, z],
        i * 2 * Math.PI / n + ronda * 1.36 + azar() * .21,
        m.radio * (1.16 - .26 * ronda) * (.91 + azar() * .19),
        .028 + ronda * .013 + azar() * .01,
        m.radio * (.26 - ronda * .032),
        tonos[(i + ronda) % tonos.length], .74));
    }
  }
}
malla('Suculentas en roseta', rosetas, .75);

const follaje = [];
const { centro: [x, y, z], alto } = montajes[1];
const tonos = [0x386238, 0x577749, 0x748d48, 0x476a36];
for (let i = 0; i < 13; i++) {
  const angulo = i * 2.399963;
  const radio = .006 + azar() * .016;
  follaje.push(hoja([x + radio * Math.cos(angulo), y + alto * .79, z + radio * Math.sin(angulo)],
    angulo, .015 + azar() * .067, .096 + azar() * .111,
    .009 + azar() * .006, tonos[i % tonos.length], .55));
}
malla('Follaje erguido', follaje, .72);
await MeshoptEncoder.ready;
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(salida, doc);
