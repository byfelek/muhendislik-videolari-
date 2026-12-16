
// ======================= renderer / scene =======================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const FOV = 36, camera = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.05, 200), PSCALE = 1920 / (2 * Math.tan(FOV * Math.PI / 360));
{ const env = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d3b4a'); gr.addColorStop(.5, '#0a2a36'); gr.addColorStop(1, '#03121A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(220,245,255,.95)'; g.fillRect(w * .12, h * .18, w * .16, h * .22); g.fillRect(w * .62, h * .1, w * .2, h * .16); g.fillStyle = 'rgba(45,212,191,.7)'; g.fillRect(w * .42, h * .55, w * .1, h * .3); });
  env.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; }
scene.add(new THREE.HemisphereLight(0xcdd8ff, 0x1a1030, 1.1)); scene.fog = new THREE.Fog(0x0b0a22, 16, 60);
const keyL = new THREE.DirectionalLight(0xffffff, 2.4); keyL.position.set(3, 7, 8); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x6AA8FF, 2.2); rimL.position.set(-6, 4, -7); scene.add(rimL);
const fillL = new THREE.PointLight(0xFFE2B0, 10, 20, 1.6); fillL.position.set(-1.5, 1.4, 1.2); const fillL2 = new THREE.PointLight(0x9FD0FF, 8, 18, 1.6); fillL2.position.set(1.4, 1.8, -1.6); scene.add(fillL2); scene.add(fillL);
const clipZ = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);     // keeps z <= 0: sagittal cut, camera looks into the cut
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, envMapIntensity: .8 }, o));

// ======================= 2D backdrop: dark bowling-alley interior (neon bokeh, light strips) =======================
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#0B0A22'); bg.addColorStop(.45, '#160F33'); bg.addColorStop(.75, '#0C1030'); bg.addColorStop(1, '#05070F'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  const r = mulberry32(21);
  g.save(); g.filter = 'blur(10px)';   // ceiling light strips receding to a vanishing point
  for (let i = 0; i < 11; i++) { const y = 140 + i * i * 9, w = 90 + i * 70, a = .16 + i * .018; g.fillStyle = `rgba(150,205,255,${a})`; g.fillRect(W / 2 - w / 2, y, w, 7 + i * 1.6); }
  g.restore();
  g.save(); g.filter = 'blur(26px)'; const cols = ['224,64,251', '56,189,248', '255,170,60', '80,120,255'];   // neon bokeh
  for (let i = 0; i < 34; i++) { const cx = r() * W, cy = Hh * (.04 + .62 * r()), s = 40 + 130 * r(), q = g.createRadialGradient(cx, cy, 0, cx, cy, s); const col = cols[Math.floor(r() * 4)]; q.addColorStop(0, `rgba(${col},.34)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); }
  g.restore();
  g.save(); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(10,12,30,.8)';   // silhouettes of neighbouring pinsetter hoods
  for (let i = 0; i < 6; i++) { const x = i * 220 - 40, h = 220 + 60 * (i % 2); g.fillRect(x, 700 - h, 190, h); } g.restore(); }
