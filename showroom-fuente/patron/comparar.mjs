import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import { comprobarColor } from './colores.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');
const { values: opciones } = parseArgs({
  options: {
    'cambio-esperado': { type: 'string', multiple: true, default: [] },
    actualizar: { type: 'boolean', default: false },
  },
});
const ancho = 390;
const alto = 844;
const limite = 0.02;
const archivo = nombre => new URL(nombre, import.meta.url);
const catalogo = JSON.parse(await readFile(archivo('../productos.json'), 'utf8'));
const productos = Object.keys(catalogo);
const vistas = ['calle', ...productos];
const vistasAlternas = new Set(productos.map(id => id + '-naranja'));
const esperadas = new Set(opciones['cambio-esperado']);
for (const vista of esperadas) {
  if (!vistas.includes(vista) && !vistasAlternas.has(vista)) throw new Error(`Vista desconocida: ${vista}`);
}

const referencias = new Set((await readdir(archivo('./'))).filter(nombre => nombre.endsWith('.png')));
for (const nombre of referencias) {
  if (!vistas.includes(nombre.slice(0, -4)) && !vistasAlternas.has(nombre.slice(0, -4))) throw new Error(`Patrón sin vista en el catálogo: ${nombre}`);
}

const navegador = await chromium.launch({
  executablePath: process.env.SHOWROOM_CHROMIUM,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

function leerPNG(datos) {
  const imagen = PNG.sync.read(datos);
  if (imagen.width !== ancho || imagen.height !== alto) {
    throw new Error(`Se esperaba una captura de ${ancho} × ${alto}`);
  }
  return imagen.data;
}

const pendientes = new Map();
let fallo = false;
async function compararCaptura(pagina, vista, esperado) {
  const nombre = vista + '.png';
  const captura = await pagina.screenshot({ scale: 'css', animations: 'disabled' });
  const imagen = leerPNG(captura);
  const nuevaAlterna = vistasAlternas.has(vista) && !referencias.has(nombre);
  if (opciones.actualizar && (esperado || nuevaAlterna || !referencias.size)) {
    pendientes.set(nombre, captura);
  }
  if (!referencias.has(nombre)) {
    if (!pendientes.has(nombre)) throw new Error(`Falta la captura ${nombre}`);
    console.log(`${vista}: referencia capturada`);
    return;
  }
  const patron = leerPNG(await readFile(archivo(nombre)));
  const diferencia = pixelmatch(patron, imagen, null, ancho, alto, {
    includeAA: true,
    threshold: 0.1,
  }) / (ancho * alto);
  console.log(`${vista}: ${(diferencia * 100).toFixed(2)} %${esperado ? ' (cambio esperado)' : ''}`);
  if (diferencia > limite && !esperado) fallo = true;
}

try {
  const pagina = await navegador.newPage({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: 2,
    isMobile: true,
    offline: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    locale: 'es-CO',
  });
  const errores = [];
  pagina.on('pageerror', error => errores.push(error.message));
  for (const vista of vistas) {
    const codigo = vista === 'calle' ? null : vista;
    const url = archivo('../dist/showroom.html');
    if (codigo) url.searchParams.set('p', codigo);
    try {
      await pagina.goto(url.href, { waitUntil: 'load' });
      await pagina.waitForFunction(id => {
        if (!escenaLista || !$('carga').hidden || transicion || inicioPanorama || marcoPendiente) return false;
        if (!id) return !detalle;
        return detalle?.aviso.id === id && detalle.aviso.cargado &&
          detalle.aviso.color === PALETA.findIndex(color => color.id === PRODUCTOS[id].color);
      }, codigo);
      await pagina.evaluate(async () => {
        await document.fonts.ready;
        // prepararModelosCercanos arranca el trabajo diferido después de 300 ms.
        await new Promise(resolve => setTimeout(resolve, 400));
        await Promise.all(avisos.flatMap(aviso => [aviso.carga, aviso.cargaLigera]));
        if (marcoPendiente) await new Promise(requestAnimationFrame);
      });
      if (errores.length) throw new Error(errores.join('\n'));

      await compararCaptura(pagina, vista, esperadas.has(vista));
      if (codigo) {
        const alterna = vista + '-naranja';
        const color = await pagina.evaluate(() => {
          const indice = PALETA.findIndex(opcion => opcion.id === 'tulum-zink');
          if (indice < 0 || detalle.aviso.color === indice) throw new Error('Falta el color alterno');
          opcionesColor[indice].click();
          return indice;
        });
        await pagina.waitForFunction(indice => detalle.aviso.color === indice && !marcoPendiente, color);
        const { pintura, tornilleria } = await comprobarColor(pagina, codigo);
        if (errores.length) throw new Error(errores.join('\n'));
        console.log(`${alterna}: ${pintura} mallas de lámina y ${tornilleria} de tornillería verificadas`);
        await pagina.waitForFunction(() => !marcoPendiente);
        await compararCaptura(pagina, alterna, esperadas.has(vista) || esperadas.has(alterna));
      }
    } catch (error) {
      console.error(`${vista}: ${error.message}`);
      fallo = true;
    } finally {
      errores.length = 0;
    }
  }
} finally {
  await navegador.close();
}

if (fallo) {
  console.error('Falló la verificación visual del showroom. Límite por vista: 2 %.');
  process.exitCode = 1;
} else {
  for (const [nombre, captura] of pendientes) {
    await writeFile(archivo(nombre), captura);
    console.log(`Patrón actualizado: ${nombre}`);
  }
}
