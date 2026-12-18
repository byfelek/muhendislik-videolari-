// ======================= renderer / scene =======================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const FOV = 36, camera = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.05, 600), PSCALE = 1920 / (2 * Math.tan(FOV * Math.PI / 360));
{ const env = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb2e8'); gr.addColorStop(.5, '#f0c890'); gr.addColorStop(1, '#8a6a44'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,245,220,.98)'; g.fillRect(w * .12, h * .16, w * .12, h * .2); g.fillRect(w * .62, h * .1, w * .2, h * .14); });
  env.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; }
scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x7a5a38, .85));
const keyL = new THREE.DirectionalLight(0xfff0d8, 2.6); keyL.position.set(14, 22, 12); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x6aa8ff, 1.6); rimL.position.set(-12, 8, -14); scene.add(rimL);
const fillL = new THREE.PointLight(0xaed4ff, 2.2, 30, 1.6); fillL.position.set(0, 3.6, 1.5); scene.add(fillL);
scene.fog = new THREE.Fog(0xe0b890, 60, 360);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, envMapIntensity: .8 }, o));
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#5b8fd0'); bg.addColorStop(.3, '#a9c4e0'); bg.addColorStop(.5, '#f2c58f'); bg.addColorStop(.62, '#d9a06a'); bg.addColorStop(1, '#a06c3e'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  { const q = g.createRadialGradient(W * .72, Hh * .34, 0, W * .72, Hh * .34, 420); q.addColorStop(0, 'rgba(255,245,210,.95)'); q.addColorStop(.3, 'rgba(255,220,150,.45)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(0, 0, W, Hh); }
  const r = mulberry32(5); for (const [y0, col, amp] of [[.5, '#8d6d58', 90], [.55, '#a47a52', 60]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, Hh * y0 + 200); for (let x = 0; x <= W; x += 40) g.lineTo(x, Hh * y0 - amp * (.4 + .6 * Math.abs(Math.sin(x * .004 + y0 * 9 + r() * .8)))); g.lineTo(W, Hh * y0 + 400); g.lineTo(0, Hh * y0 + 400); g.fill(); }
  for (let i = 0; i < 24; i++) { const cx = r() * W, cy = Hh * (.04 + .25 * r()), s = 80 + 160 * r(); const q = g.createRadialGradient(cx, cy, 0, cx, cy, s); q.addColorStop(0, 'rgba(255,255,255,.18)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); } }
