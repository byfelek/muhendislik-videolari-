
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
scene.add(new THREE.HemisphereLight(0xcdeeff, 0x0a2a36, .9));
const keyL = new THREE.DirectionalLight(0xffffff, 2.2); keyL.position.set(4, 6, 9); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x2DD4BF, 2.0); rimL.position.set(-6, 3, -7); scene.add(rimL);
const fillL = new THREE.PointLight(0x7FD8FF, 8, 14, 2); fillL.position.set(-2.5, 1.5, 4); scene.add(fillL);
const clipZ = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);     // keeps z <= 0: sagittal cut, camera looks into the cut
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, envMapIntensity: .8 }, o));

// ======================= 2D backdrop: dark clinical studio =======================
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#06222E'); bg.addColorStop(.55, '#04171F'); bg.addColorStop(1, '#03121A'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  // faint hexagon grid
  g.strokeStyle = 'rgba(45,212,191,.07)'; g.lineWidth = 2; const R = 60, hh = R * Math.sqrt(3);
  for (let row = -1; row < Hh / hh + 1; row++) for (let col = -1; col < W / (R * 1.5) + 1; col++) { const x = col * R * 1.5, y = row * hh + (col % 2 ? hh / 2 : 0); g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); } g.closePath(); g.stroke(); }
  // faint torso silhouette with glowing lumbar region
  g.save(); g.translate(W * .5, Hh * .52); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(30,110,130,.16)'; g.beginPath(); g.ellipse(0, -520, 130, 150, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-330, -380); g.quadraticCurveTo(-380, 100, -230, 640); g.lineTo(230, 640); g.quadraticCurveTo(380, 100, 330, -380); g.quadraticCurveTo(0, -450, -330, -380); g.fill();
  const gl = g.createRadialGradient(0, 120, 0, 0, 120, 260); gl.addColorStop(0, 'rgba(45,212,191,.35)'); gl.addColorStop(1, 'rgba(45,212,191,0)'); g.fillStyle = gl; g.fillRect(-300, -140, 600, 520); g.restore();
  // soft clinic bokeh (overhead surgical lights)
  const r = mulberry32(8); for (let i = 0; i < 16; i++) { const cx = r() * W, cy = Hh * (.04 + .28 * r()), s = 50 + 110 * r(); const q = g.createRadialGradient(cx, cy, 0, cx, cy, s); q.addColorStop(0, 'rgba(190,240,255,.20)'); q.addColorStop(1, 'rgba(190,240,255,0)'); g.fillStyle = q; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); } }
