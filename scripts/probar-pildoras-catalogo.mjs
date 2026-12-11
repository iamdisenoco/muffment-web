// Con el servidor local en marcha: node scripts/probar-pildoras-catalogo.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const productos = JSON.parse(readFileSync('showroom-fuente/productos.json'));
const base = process.env.CATALOGO_URL ?? 'http://localhost:3000/mundo';
const browser = await chromium.launch({
  executablePath: process.env.CATALOGO_CHROMIUM,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const visible = async (locator) => locator.waitFor({ state: 'visible', timeout: 20000 });
const lum = (rgb) => rgb.reduce((sum, c, i) => {
  const v = c / 255;
  return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
}, 0);
try {
  for (const width of [390, 1440]) {
    for (const codigo of ['plegable', '5411', '5402', 'menu-display']) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 920 }, hasTouch: width === 390, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      const activar = (locator) => width === 390 ? locator.tap({timeout: 15000}) : locator.click({timeout: 15000});
      const url = `${base}/${codigo}`;
      assert.equal((await page.goto(url, { timeout: 30000 })).status(), 200);
      await visible(page.locator('#ficha[data-codigo="' + codigo + '"]'));
      if (width === 390) await activar(page.locator('#asa'));
      await page.evaluate(() => document.fonts.ready);
      const lista = page.getByRole('tablist', { name: 'Información del producto' });
      const detalles = lista.getByRole('tab', { name: 'Detalles', exact: true });
      const materiales = lista.getByRole('tab', { name: 'Materiales y medidas' });
      const manuales = lista.getByRole('tab', { name: 'Manuales' });
      const tabs = lista.getByRole('tab');
      const panel = page.getByRole('tabpanel');
      assert.equal(await tabs.count(), 3);
      assert.equal(await panel.getAttribute('id'), 'panel-detalles');
      assert.equal(await page.locator('#f-desc').textContent(), productos[codigo].descripcion);
      const boxes = await tabs.evaluateAll(elements => elements.map(el => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return { x: rect.x, right: rect.right, y: rect.y, height: rect.height, inside: el.scrollWidth <= el.clientWidth,
          colors: [style.color, style.backgroundColor].map(rgb => rgb.match(/\d+/g).map(Number)) };
      }));
      for (const { x, right, y, height, inside, colors } of boxes) {
        assert(y === boxes[0].y && x >= 0 && right <= width && height >= 44 && inside, JSON.stringify(boxes));
        const [a, b] = colors.map(lum).sort((m,n) => n-m);
        assert((a + .05) / (b + .05) >= 4.5);
      }
      if (codigo === 'plegable') await page.screenshot({ path: 'capturas-ensamble/pildoras-' + width + '-plegable-detalles.png' });
      await activar(materiales);
      assert.equal(await panel.getAttribute('id'), 'panel-materiales');
      assert.equal((await detalles.boundingBox()).y, boxes[0].y);
      for (const [id, pares] of Object.entries({ materiales: productos[codigo].materiales, medidas: productos[codigo].medidas })) {
        assert.deepEqual(await page.locator('#f-' + id + ' > *').allTextContents(), pares.flat());
      }
      await page.screenshot({ path: 'capturas-ensamble/pildoras-' + width + '-' + codigo + '-materiales.png' });
      await activar(manuales);
      assert.equal(await panel.getAttribute('id'), 'panel-manuales');
      assert.equal((await detalles.boundingBox()).y, boxes[0].y);
      if (codigo === 'plegable') {
        await visible(page.locator('#abrir-manual'));
        assert.match(await panel.textContent(), /Allen de 5\/32″.*fija de 1\/2″/);
        await page.screenshot({ path: 'capturas-ensamble/pildoras-' + width + '-plegable-manuales.png' });
        await activar(page.locator('#abrir-manual-ficha'));
        await visible(page.locator('#salir-manual'));
        await visible(page.locator('#contador'));
        await page.waitForFunction(() => /Paso 1 de 5/.test(document.querySelector('#contador')?.textContent));
        await activar(page.locator('#salir-manual'));
        await visible(page.locator('#abrir-manual-ficha'));
        assert(await page.locator('#abrir-manual-ficha').evaluate(el => el === document.activeElement));
        assert.equal(await panel.getAttribute('id'), 'panel-manuales');
        assert.equal((await detalles.boundingBox()).y, boxes[0].y);
      } else {
        assert.equal((await panel.textContent()).trim().endsWith('El manual de ensamble va con el producto.'), true);
      }
      await manuales.focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await panel.getAttribute('id'), 'panel-detalles');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await panel.getAttribute('id'), 'panel-manuales');
      assert.equal((await detalles.boundingBox()).y, boxes[0].y);
      await page.keyboard.press('Home');
      assert.equal(await panel.getAttribute('id'), 'panel-detalles');
      const color = page.locator('#color-nombre');
      await visible(color);
      const antes = await color.textContent();
      await page.locator('#rueda-colores .color-opcion[aria-pressed=true]').press('ArrowRight');
      await page.waitForFunction(v => document.querySelector('#color-nombre').textContent !== v, antes);
      const botonInfo = page.locator('#informacion-boton');
      await activar(botonInfo);
      assert.equal(await botonInfo.getAttribute('aria-expanded'), 'true');
      const opcion = page.locator('.info-anadir').first();
      await activar(opcion);
      await activar(materiales);
      await activar(detalles);
      assert.equal(await botonInfo.getAttribute('aria-expanded'), 'true');
      assert.notEqual(await color.textContent(), antes);
      await activar(page.locator('#anadir-carrito'));
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('muffment.showroom.carrito.v1') ?? '[]').length === 1);
      const [item] = await page.evaluate(() => JSON.parse(localStorage.getItem('muffment.showroom.carrito.v1')));
      assert.equal(item.id, codigo);
      assert.equal(item.informacion.length, 1);
      assert.equal(item.color, await page.evaluate(() => PALETA[detalle.aviso.color].id));
      assert.equal(page.url(), url);
      assert.deepEqual(errors, []);
      console.log(width, codigo, 'OK');
      await page.close();
    }
  }
} finally {
  await browser.close();
}
