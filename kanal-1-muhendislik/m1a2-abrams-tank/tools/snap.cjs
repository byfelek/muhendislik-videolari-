// usage: node tools/snap.cjs out_dir t1 t2 ...   -> PNG snapshots at those seconds
const { chromium } = require('playwright');
const path = require('path');
(async () => {
const [out, ...ts] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
page.on('pageerror', e => console.log('pageerror:', e.message));
await page.goto('file://' + path.resolve('index.html'));
await page.waitForFunction(() => window.ready);
for (const t of ts) {
  const t0 = Date.now(); await page.evaluate(t => renderAt(t), +t);
  await page.screenshot({ path: `${out}/t${t}.png` }); console.log(t, Date.now() - t0, 'ms');
}
await browser.close();
})();
