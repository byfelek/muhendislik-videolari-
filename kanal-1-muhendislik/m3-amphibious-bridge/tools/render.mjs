// usage: node tools/render.mjs snap out.png t1 t2 ...   |   node tools/render.mjs frames <fps> <from> <to> <outdir>
import { createRequire } from "module"; const require = createRequire(import.meta.url); const { chromium } = require("playwright"); import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TL = JSON.parse(fs.readFileSync(R + "/timeline.json")), CAPS = JSON.parse(fs.readFileSync(R + "/captions.json"));
const [mode, ...rest] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu"] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
pg.on("pageerror", (e) => { console.error("PAGEERR", e.message); process.exit(1); });
pg.on("console", (m) => { if (m.type() === "error") console.error("CONSOLE", m.text()); });
await pg.addInitScript(`window.TL=${JSON.stringify(TL)};window.CAPS=${JSON.stringify(CAPS)};`);
await pg.goto("file://" + R + "/render.html"); await pg.waitForFunction("window.__ready"); await pg.evaluate(() => document.fonts.ready);
const cv = await pg.$("#c");
if (mode === "snap") { const [out, ...ts] = rest; for (const t of ts) { await pg.evaluate((t) => render(t), +t); await cv.screenshot({ path: `${out}_${t}.png` }); } }
else { const [fps, from, to, dir] = rest; fs.mkdirSync(dir, { recursive: true });
  for (let i = +from; i < +to; i++) { await pg.evaluate((t) => render(t), i / +fps); await cv.screenshot({ path: `${dir}/f_${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 96 }); } }
await b.close();
