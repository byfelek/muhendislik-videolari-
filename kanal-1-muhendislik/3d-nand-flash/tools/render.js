// tools/render.js — Playwright frame-by-frame capture at 60 fps, piped into FFmpeg (parallel segments)
// usage: node tools/render.js <workers> <outdir>
const { chromium } = require('playwright'); const path = require('path'); const { spawn } = require('child_process'); const fs = require('fs');
const FPS = 60, D = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'))).D, N = Math.round(D * FPS);
(async () => {
  const workers = +process.argv[2] || 3, out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
  const per = Math.ceil(N / workers);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all([...Array(workers).keys()].map(async w => {
    const f0 = w * per, f1 = Math.min(N, f0 + per);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?render=1');
    await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), path.join(out, `seg${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r));
    for (let f = f0; f < f1; f++) {
      await p.evaluate(t => window.renderAt(t), f / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 300 === 0) console.log(`w${w} frame ${f}/${f1}`);
    }
    ff.stdin.end(); await done; await p.close();
  }));
  await b.close();
  fs.writeFileSync(path.join(out, 'list.txt'), [...Array(workers).keys()].map(w => `file 'seg${w}.mp4'`).join('\n'));
  console.log('frames', N);
})();
