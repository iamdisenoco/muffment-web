// Con el servidor local en marcha: node scripts/probar-ensamble-plegable.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const enlace = process.env.ENSAMBLE_URL ?? 'http://localhost:3015/mundo/ensamble/plegable';
import assert from 'node:assert/strict';
(async () => {
  await mkdir('capturas-ensamble', { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.ENSAMBLE_CHROMIUM,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 920 } });
      const errors = [];
      const models = new Set();
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      page.on('pageerror', err => errors.push(err.message));
      page.on('response', res => { if (res.ok() && res.url().endsWith('.glb')) models.add(res.url()); });
      assert.equal((await page.goto(enlace)).status(), 200);
      await page.locator('#gesto').waitFor();
      assert.equal(models.size, 20);
      await page.evaluate(() => document.fonts.ready);
      await page.getByRole('button', { name: 'Pausar', exact: true }).click();
      const progreso = page.getByRole('slider');
      const ajustar = async value => {
        await progreso.evaluate((el, v) => {
          el.value = v;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }, value);
        await progreso.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      };
      for (const [step, position] of [[1, 250], [2, 720], [3, 135], [4, 710], [5, 1000]]) {
        if (step > 1) await page.getByRole('button', { name: 'Siguiente →' }).click();
        assert.equal(await page.locator('[aria-current="step"]').textContent(), String(step));
        await ajustar(position);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if ([1, 4, 5].includes(step)) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: `capturas-ensamble/${width}-paso-${step}.png`, fullPage: true });
        }
      }
      await page.getByRole('button', { name: 'Volver al paso 1' }).click();
      await page.getByRole('button', { name: /Paso 3/ }).click();
      await page.getByRole('button', { name: '← Anterior' }).click();
      assert.equal(await page.locator('#contador').textContent(), 'Paso 2 de 5');
      await ajustar(1000);
      await page.getByRole('button', { name: 'Repetir' }).click();
      assert.equal(await page.getByRole('button', { name: 'Pausar' }).count(), 1);
      await page.getByRole('button', { name: 'Pausar' }).click();
      await page.locator('canvas').press('ArrowLeft');
      await page.getByRole('button', { name: 'Centrar vista' }).click();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.getByRole('button', { name: /Paso 5/ }).click();
      assert.equal(await progreso.inputValue(), '1000');
      assert.equal(await page.getByRole('button', { name: 'Repetir' }).count(), 1);
      assert.deepEqual(errors, []);
      console.log(width, '20 GLB, navegación, reproducción, progreso, cámara y capturas OK');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
