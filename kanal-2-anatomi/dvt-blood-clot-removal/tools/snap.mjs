// dev harness: node tools/snap.mjs out_prefix t1 t2 ...  (software WebGL; same scene.js)
import { createRequire } from "module"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
import path from "path"; import { fileURLToPath } from "url"; const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [out, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on("pageerror", (e) => { console.error("PAGEERR", e.message); }); pg.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.error(m.type().toUpperCase(), m.text().slice(0, 300)); });
await pg.goto("file://" + R + "/dev.html"); await pg.waitForFunction("window.__renderAt");
for (const t of ts) { const t0 = Date.now(); await pg.evaluate((t) => window.__renderAt(t), +t); await pg.screenshot({ path: `${out}_${t}.png` }); console.log(t, Date.now() - t0, "ms"); }
await b.close();
