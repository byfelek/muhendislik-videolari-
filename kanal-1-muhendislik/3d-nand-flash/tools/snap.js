// usage: node tools/snap.js outdir t1 t2 ...
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 200)); });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?render=1');
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  for (const t of ts) { await p.evaluate(t => window.renderAt(t), +t); await p.screenshot({ path: `${out}/s_${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 80 }); }
  await b.close();
})();
