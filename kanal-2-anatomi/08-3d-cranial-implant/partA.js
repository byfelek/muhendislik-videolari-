// ======================= renderer / scene =======================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const FOV = 36, camera = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.05, 400), PSCALE = 1920 / (2 * Math.tan(FOV * Math.PI / 360));
{ const env = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#12365c'); gr.addColorStop(.5, '#0a2440'); gr.addColorStop(1, '#030c1c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(225,240,255,.95)'; g.fillRect(w * .12, h * .18, w * .16, h * .22); g.fillRect(w * .62, h * .1, w * .2, h * .16); g.fillStyle = 'rgba(56,189,248,.8)'; g.fillRect(w * .42, h * .55, w * .1, h * .3); });
  env.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; }
scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x0a1a38, .9));
const keyL = new THREE.DirectionalLight(0xffffff, 2.3); keyL.position.set(8, 14, 12); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x38BDF8, 2.2); rimL.position.set(-8, 6, -10); scene.add(rimL);
const fillL = new THREE.PointLight(0x8fd0ff, 3, 80, 1.5); fillL.position.set(-6, 8, 14); scene.add(fillL);
const secP = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1000);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, envMapIntensity: .8 }, o));
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#071a33'); bg.addColorStop(.55, '#051226'); bg.addColorStop(1, '#030a18'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  { const q = g.createRadialGradient(W*.5, Hh*.42, 0, W*.5, Hh*.42, 950); q.addColorStop(0, 'rgba(40,110,190,.42)'); q.addColorStop(1, 'rgba(3,10,24,0)'); g.fillStyle = q; g.fillRect(0, 0, W, Hh); }
  const r = mulberry32(8); for (let i = 0; i < 18; i++) { const cx = r() * W, cy = Hh * (.04 + .3 * r()), s = 50 + 120 * r(); const q = g.createRadialGradient(cx, cy, 0, cx, cy, s); q.addColorStop(0, 'rgba(170,215,255,.2)'); q.addColorStop(1, 'rgba(170,215,255,0)'); g.fillStyle = q; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); } }
