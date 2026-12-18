// usage: node tools/snap2.cjs out.png w h  '[{"t":10,"cam":[px,py,pz,tx,ty,tz,fov]}, ...]'   -> contact sheet
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, list] = [process.argv[2], JSON.parse(process.argv[3])];
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('pageerror:', e.message));
  await page.goto('file://' + path.resolve('index.html')); await page.waitForFunction(() => window.ready);
  let i = 0; for (const it of list) { await page.evaluate(it => { window.camOv = it.cam || null; renderAt(it.t); }, it); await page.screenshot({ path: `${out}_${i++}.png` }); }
  await browser.close();
})();
