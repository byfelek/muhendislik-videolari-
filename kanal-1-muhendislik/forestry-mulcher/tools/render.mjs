// node tools/render.mjs snap <outprefix> t1 t2 ...  |  node tools/render.mjs video <workdir> [fps] [workers]
import { createRequire } from "module"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
import fs from "fs"; import path from "path"; import { spawn } from "child_process"; import { fileURLToPath } from "url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), [mode, out, ...rest] = process.argv.slice(2);
async function page() { const b = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on("pageerror", e => { console.error("PAGEERR", e.message, e.stack); process.exit(1); }); await p.goto("file://" + R + "/render.html"); await p.waitForFunction("window.__ready"); await p.evaluate(() => document.fonts.ready); return [b, p]; }
const grab = (p, t, q) => p.evaluate(([t, q]) => { render(t); return document.getElementById("c").toDataURL("image/jpeg", q).slice(23); }, [t, q]);
if (mode === "events") { const [b, p] = await page(); fs.writeFileSync(R + "/events.json", JSON.stringify(await p.evaluate(() => ({ strike: STRIKE.map(s => s.t), hits: HIT_T })))); await b.close(); }
else if (mode === "snap") { const [b, p] = await page(); for (const t of rest) fs.writeFileSync(`${out}_${(+t).toFixed(2).padStart(5, "0")}.jpg`, Buffer.from(await grab(p, +t, .9), "base64")); await b.close(); }
else { const fps = +(rest[0] || 60), n = +(rest[1] || 4), dur = +/DUR=([\d.]+)/.exec(fs.readFileSync(R + "/data.js", "utf8"))[1], N = Math.round(dur * fps); fs.mkdirSync(out, { recursive: true });
  const CH = 60, chunks = []; for (let i = 0; i < N; i += CH) chunks.push([i, Math.min(N, i + CH)]); const only = process.env.ONLY?.split(',').map(Number), jobs = chunks.map((_, i) => i).filter(i => !only || only.includes(i)); // ONLY=7,8 re-renders single seconds
  
  await Promise.all([...Array(n)].map(async () => { const [b, p] = await page(); while (jobs.length) { const id = jobs.shift(), [a, z] = chunks[id]; const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", fps, "-i", "-", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "8", "-threads", "1", "-pix_fmt", "yuv420p", `${out}/s_${String(id).padStart(3, "0")}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = a; i < z; i++) { const buf = Buffer.from(await grab(p, i / fps, .97), "base64"); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); } ff.stdin.end(); await new Promise((r, j) => ff.on("close", c => c ? j(new Error("ffmpeg " + c)) : r())); } await b.close(); }));
  fs.writeFileSync(`${out}/list.txt`, chunks.map((_, i) => `file 's_${String(i).padStart(3, "0")}.mp4'`).join("\n")); console.log(N, "frames"); }
