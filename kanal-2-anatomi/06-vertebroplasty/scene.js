// ======================= helpers =======================
const TL = window.TL, DUR = TL.DUR;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const e2io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const e3io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const e2o = k => 1 - (1 - k) * (1 - k);
const seg = (t, a, b, ease = e2io) => ease(clamp((t - a) / (b - a)));
const fract = x => x - Math.floor(x);
const H = n => fract(Math.sin(n * 12.9898 + 4.1414) * 43758.5453);          // deterministic hash
function track(t, keys, ease = e3io) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) { const A = keys[i], B = keys[i + 1];
    if (t <= B[0]) { const k = ease((t - A[0]) / (B[0] - A[0])); return A.slice(1).map((v, j) => lerp(v, B[j + 1], k)); } }
  return keys[keys.length - 1].slice(1);
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; if ('colorSpace' in tx) tx.colorSpace = THREE.SRGBColorSpace;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); } return tx; }
// last strike index with time <= t in sorted array (-1 if none)
function lastIdx(arr, t) { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
const hitEnv = (arr, t, k = 16) => { const i = lastIdx(arr, t); return i < 0 ? 0 : Math.exp(-(t - arr[i]) * k); };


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
// ======================= soft point-sprite particle systems =======================
const PVS = `attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale;
void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aSize * uScale / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }`;
const PFS = `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .05, d) * vA; if (a < .004) discard; gl_FragColor = vec4(uColor, a); }`;
function mkPts(n, color, additive) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uScale: { value: PSCALE }, uColor: { value: new THREE.Color(color) } } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const P = { pts, n, i: 0, begin() { this.i = 0; al.fill(0); }, add(x, y, z, s, a) { if (this.i >= n) return; const k = this.i++; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; sz[k] = s; al[k] = a; },
    end() { g.attributes.position.needsUpdate = g.attributes.aSize.needsUpdate = g.attributes.aAlpha.needsUpdate = true; } };
  return P; }

// ======================= ribbons (cracks) =======================
function ribbon(pts, width, side) {   // pts: THREE.Vector3[], side: Vector3 (unit) -> mesh w/ vertex colours, drawRange reveals progressively
  const n = pts.length, pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
  pts.forEach((p, i) => { const w = width * (1 - .55 * i / (n - 1)); pos.set([p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w], i * 6); if (i) idx.push((i - 1) * 2, (i - 1) * 2 + 1, i * 2, i * 2, (i - 1) * 2 + 1, i * 2 + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  return { g, n, col, idxCount: idx.length }; }
function crackSet(parent, paths, side, widthDark, widthGlow) {   // dark crack + additive glow overlay sharing the same paths
  return paths.map(pts => { const d = ribbon(pts, widthDark, side), gl = ribbon(pts, widthGlow, side);
    const dm = new THREE.Mesh(d.g, new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    const gm = new THREE.Mesh(gl.g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    dm.frustumCulled = gm.frustumCulled = false; parent.add(dm, gm); return { d, gl, dm, gm }; }); }
function updCrack(c, prog, pulseU, pulseI) {   // prog 0..1 draw progress, pulse travelling down the crack
  const n = c.d.n, k = Math.floor(prog * (n - 1)); c.d.g.setDrawRange(0, Math.max(0, k * 6)); c.gl.g.setDrawRange(0, Math.max(0, k * 6));
  for (let i = 0; i < n; i++) { const u = i / (n - 1), p = Math.exp(-Math.pow((u - pulseU) * 7, 2)) * pulseI, b = .14 + p; c.gl.col[i * 6] = c.gl.col[i * 6 + 3] = .3 * b; c.gl.col[i * 6 + 1] = c.gl.col[i * 6 + 4] = .85 * b; c.gl.col[i * 6 + 2] = c.gl.col[i * 6 + 5] = 1.0 * b; }
  c.gl.g.attributes.color.needsUpdate = true; c.dm.visible = c.gm.visible = k > 0; }
function zig(a, b, n, amp, seed, axis) { const o = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = a.clone().lerp(b, u); const j = (H(seed + i * 3.7) - .5) * amp * (i && i < n - 1 ? 1 : .3); p[axis] += j; o.push(p); } return o; }

// ======================= captions =======================
const capEl = document.getElementById('cap'); let capIdx = -2;
function drawCaptions(t) {
  const G = window.CAPS; let gi = -1;
  for (let i = 0; i < G.length; i++) { const s = G[i][0].s - .08, e = i + 1 < G.length ? Math.min(G[i + 1][0].s - .08, G[i][G[i].length - 1].e + .5) : G[i][G[i].length - 1].e + .5; if (t >= s && t < e) { gi = i; break; } }
  if (gi !== capIdx) { capIdx = gi; capEl.innerHTML = gi < 0 ? '' : '<span class="strip">' + G[gi].map((w, j) => `<span class="w" id="w${j}">${w.t}</span>`).join(' ') + '</span>'; }
  if (gi < 0) return; const g = G[gi];
  g.forEach((w, j) => { const nx = j + 1 < g.length ? g[j + 1].s : w.e + .3; document.getElementById('w' + j).className = 'w' + (t >= w.s && t < Math.max(nx, w.e) ? ' on' : ''); });
  const k = seg(t, g[0].s - .08, g[0].s + .06, e2o), st = capEl.firstChild; st.style.transform = `scale(${.92 + .08 * k})`; st.style.opacity = k; }


// ======================= particle systems =======================
const jetP = mkPts(260, 0xFFF1D0, false), chipP = mkPts(80, 0xEFE3CB, false), sparkP = mkPts(260, 0xBFEFFF, true), pulseP = mkPts(60, 0xFDE047, true);
const loadA = mkPts(150, 0xFFB347, true), loadG = mkPts(150, 0x2DD4BF, true), lumenP = mkPts(60, 0xFFF1D0, false);
const _v = new THREE.Vector3(), dummy = new THREE.Object3D();

// ======================= spine model (sagittal cut-away, anterior = -x, posterior = +x, canal at x ~ 1.5) =======================
const BX = 1.0, BZ = 1.15, DIR = new THREE.Vector3(Math.cos(.489), Math.sin(.489), 0);     // needle axis (28 deg up toward posterior)
const hAt = (cr, x) => cr ? lerp(.30, .62, (x + BX) / (2 * BX)) : .72;
const spine = new THREE.Group(); scene.add(spine);
const glassBone = new THREE.MeshPhysicalMaterial({ color: 0xE6F2EE, transparent: true, opacity: .20, roughness: .25, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, emissive: 0x1d5560, emissiveIntensity: .6 });
const archM = new THREE.MeshPhysicalMaterial({ color: 0xDCD2BC, transparent: true, opacity: .38, roughness: .45, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [clipZ], emissive: 0x1b3b3f, emissiveIntensity: .5 });
const discM = new THREE.MeshPhysicalMaterial({ color: 0x4DB8CC, transparent: true, opacity: .55, roughness: .3, side: THREE.DoubleSide, emissive: 0x0e4a58, emissiveIntensity: .7, clearcoat: .8 });
const outlineM = new THREE.MeshBasicMaterial({ color: 0x7DEAD9 });
const rodGeo = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
function mkVertebra(yc, cr, seed) {
  const G = new THREE.Group(); G.position.y = yc; spine.add(G);
  const sh = new THREE.CylinderGeometry(1, 1, 2, 56, 4, false, Math.PI / 2, Math.PI), p = sh.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * BX; p.setXYZ(i, x, p.getY(i) * hAt(cr, x), p.getZ(i) * BZ); } sh.computeVertexNormals(); G.add(new THREE.Mesh(sh, glassBone));
  const pts = []; for (let k = 0; k <= 12; k++) { const x = lerp(-BX, BX, k / 12); pts.push(new THREE.Vector3(x, hAt(cr, x), -.02)); }
  for (let k = 1; k < 4; k++) pts.push(new THREE.Vector3(BX + .02, lerp(hAt(cr, BX), -hAt(cr, BX), k / 4), -.02));
  for (let k = 12; k >= 0; k--) { const x = lerp(-BX, BX, k / 12); pts.push(new THREE.Vector3(x, -hAt(cr, x), -.02)); }
  for (let k = 1; k < 4; k++) pts.push(new THREE.Vector3(-BX - .02 + .06 * Math.sin(Math.PI * k / 4), lerp(-hAt(cr, -BX), hAt(cr, -BX), k / 4), -.02));
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, .016, 6, true), outlineM));
  // posterior elements (pedicle, lamina, spinous process) behind the canal
  const bx = (w, h, d, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), archM); m.position.set(x, y, z); m.rotation.z = rz; G.add(m); return m; };
  const py = cr ? .65 : .3; bx(.95, .48, .6, 1.45, py, -.55); bx(.3, 1.55, 1.5, 2.0, .1, -.4); bx(1.2, .3, .3, 2.7, -.1, -.35, -.25); bx(.7, .28, .9, 1.8, -.55, -.7);
  // trabecular lattice
  const r = mulberry32(seed), nodes = [], N = cr ? 190 : 80;
  while (nodes.length < N) { const x = (r() * 2 - 1) * BX, z = -r() * BZ, yn = r() * 2 - 1; if ((x / BX) ** 2 + (z / BZ) ** 2 < .86) nodes.push(new THREE.Vector3(x, yn * hAt(cr, x) * .94, z)); }
  const edges = new Set(), E = []; nodes.forEach((a, i) => { const d = nodes.map((b, j) => [a.distanceTo(b), j]).filter(q => q[1] !== i).sort((u, w) => u[0] - w[0]).slice(0, 3);
    d.forEach(([, j]) => { const k = i < j ? i + '_' + j : j + '_' + i; if (!edges.has(k)) { edges.add(k); E.push([i, j]); } }); });
  const im = new THREE.InstancedMesh(rodGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), E.length); im.frustumCulled = false; G.add(im);
  const rods = E.map(([i, j], q) => { const a = nodes[i], b = nodes[j], m = a.clone().add(b).multiplyScalar(.5), d = b.clone().sub(a), L = d.length(); const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return { m, L, quat, n: H(q * 1.37 + seed) }; });
  return { G, im, rods, cr, yc }; }
const VU = mkVertebra(1.68, false, 3), VC = mkVertebra(0, true, 5), VL = mkVertebra(-1.68, false, 7);
for (const y of [.78, -.78, 2.46, -2.46]) { const g = new THREE.CylinderGeometry(1.02, 1.02, .3, 48, 1, false, Math.PI / 2, Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * BX, p.getY(i), p.getZ(i) * BZ); g.computeVertexNormals(); const m = new THREE.Mesh(g, discM); m.position.y = y; spine.add(m); }
{ const base = new THREE.Color(.52, .6, .56), tmp = new THREE.Color(); for (const V of [VU, VL]) { V.rods.forEach((q, i) => { dummy.position.copy(q.m); dummy.quaternion.copy(q.quat); dummy.scale.set(.011, q.L, .011); dummy.updateMatrix(); V.im.setMatrixAt(i, dummy.matrix); V.im.setColorAt(i, base); }); V.im.instanceColor.needsUpdate = true; } }
// spinal cord + dura (glowing), nerve impulse pulses ride on it
const cord = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 9, 24), new THREE.MeshStandardMaterial({ color: 0xF4F59A, emissive: 0xE6F26A, emissiveIntensity: .7, roughness: .4, clippingPlanes: [clipZ], side: THREE.DoubleSide, transparent: true, opacity: .5, depthWrite: false })); cord.position.set(1.5, 0, 0); spine.add(cord);
const dura = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 9, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x9FE9F5, transparent: true, opacity: .16, roughness: .2, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [clipZ] })); dura.position.set(1.5, 0, 0); spine.add(dura);
// shield plane at the posterior vertebral wall (shows the cement staying contained)
const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ color: 0x2DD4BF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); shield.rotation.y = Math.PI / 2; shield.position.set(1.04, 0, -.5); spine.add(shield);
// fracture cracks (amber glow) on the crushed body
const crackCol = { r: 1, g: .66, b: .2 };
const cracks = crackSet(VC.G, [zig(new THREE.Vector3(-.97, .02, -.06), new THREE.Vector3(.97, .0, -.06), 26, .12, 3, 'y'), zig(new THREE.Vector3(-.2, .28, -.06), new THREE.Vector3(-.3, -.26, -.06), 12, .1, 9, 'x'), zig(new THREE.Vector3(.35, .05, -.06), new THREE.Vector3(.6, .55, -.06), 10, .08, 17, 'x')], new THREE.Vector3(0, 1, 0), .012, .035);
function updCracks(prog, pulse, inten) {
  for (const c of cracks) { const n = c.d.n, k = Math.floor(prog * (n - 1)); c.d.g.setDrawRange(0, Math.max(0, k * 6)); c.gl.g.setDrawRange(0, Math.max(0, k * 6));
    for (let i = 0; i < n; i++) { const u = i / (n - 1), b = (.55 + pulse * Math.exp(-Math.pow((u - ((pulse * 3) % 1)) * 5, 2))) * inten; c.gl.col[i * 6] = c.gl.col[i * 6 + 3] = crackCol.r * b; c.gl.col[i * 6 + 1] = c.gl.col[i * 6 + 4] = crackCol.g * b; c.gl.col[i * 6 + 2] = c.gl.col[i * 6 + 5] = crackCol.b * b; }
    c.gl.g.attributes.color.needsUpdate = true; c.dm.visible = c.gm.visible = k > 0 && inten > .01; } }
// cement: smooth fluid blob + faceted hardened blob
const blobGeo = (detail, flat) => { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * (H(Math.round(x * 6) * 3.1 + Math.round(y * 6) * 1.7 + Math.round(z * 6) * 5.3) - .5); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
const fluidM = new THREE.MeshPhysicalMaterial({ color: 0xFFF3D6, transparent: true, opacity: .42, roughness: .15, clearcoat: 1, emissive: 0xFFE9B8, emissiveIntensity: .45, clippingPlanes: [clipZ], depthWrite: false, side: THREE.DoubleSide });
const hardM = new THREE.MeshPhysicalMaterial({ color: 0xEAF6FF, transparent: true, opacity: 0, roughness: .2, metalness: .1, emissive: 0x9fd8ff, emissiveIntensity: .5, clippingPlanes: [clipZ], depthWrite: false, flatShading: true, side: THREE.DoubleSide });
const blobF = new THREE.Mesh(blobGeo(4), fluidM), blobH = new THREE.Mesh(blobGeo(2), hardM); scene.add(blobF, blobH);
const CC = new THREE.Vector3(-.25, -.12, -.5);          // cement centre = needle tip when seated

// ---- gloved surgeon hand + trocar + cement syringe (rig; local +x = needle axis away from the tip) ----
const rig = new THREE.Group(); scene.add(rig); rig.rotation.z = .489;
const chrome = mat(0xD6DEE6, { roughness: .2, metalness: 1 }), plastic = mat(0x2D9CDB, { roughness: .4 }), glove = mat(0x3B6EF0, { roughness: .32, metalness: .0, emissive: 0x1a2a7a, emissiveIntensity: .25 }), gloveD = mat(0x5B4FD6, { roughness: .35 });
const R_ = (geo, m, x, y, z, par = rig) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); par.add(o); return o; };
R_(new THREE.CylinderGeometry(.055, .055, 1.5, 14), chrome, .75, 0, 0).rotation.z = Math.PI / 2; R_(new THREE.ConeGeometry(.055, .16, 14), chrome, .0, 0, 0).rotation.z = Math.PI / 2;
R_(new THREE.BoxGeometry(.26, .2, .22), plastic, 1.6, 0, 0); R_(new THREE.CylinderGeometry(.07, .07, .12, 12), plastic, 1.76, 0, 0).rotation.z = Math.PI / 2;
R_(new THREE.CylinderGeometry(.17, .17, .7, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xDFF6FF, transparent: true, opacity: .25, roughness: .05, side: THREE.DoubleSide, depthWrite: false }), 2.12, 0, 0).rotation.z = Math.PI / 2;
const syrFill = R_(new THREE.CylinderGeometry(.15, .15, 1, 20), new THREE.MeshStandardMaterial({ color: 0xFFF3D6, emissive: 0xFFE9B8, emissiveIntensity: .35, roughness: .3 }), 2.1, 0, 0); syrFill.rotation.z = Math.PI / 2;
R_(new THREE.CylinderGeometry(.3, .3, .04, 24), plastic, 2.48, 0, 0).rotation.z = Math.PI / 2;
const plunger = new THREE.Group(); rig.add(plunger);
R_(new THREE.CylinderGeometry(.06, .06, .6, 10), plastic, .3, 0, 0, plunger).rotation.z = Math.PI / 2; R_(new THREE.CylinderGeometry(.16, .16, .05, 20), plastic, 0, 0, 0, plunger).rotation.z = Math.PI / 2; R_(new THREE.CylinderGeometry(.2, .2, .04, 20), plastic, .62, 0, 0, plunger).rotation.z = Math.PI / 2;
const hand = new THREE.Group(); rig.add(hand); hand.scale.setScalar(1.35); hand.position.set(-3.15 * .35 - .1, .3 * .35 + .06, 0);                      // nitrile glove (blue/purple), stylised
const cap = (r, len, m, a, b, par = hand) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), m); o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = 1; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length() / (len + 2 * r), 1); par.add(o); return o; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
R_(new THREE.BoxGeometry(.55, .36, .55), glove, 3.15, -.3, 0, hand).rotation.z = -.05;
for (let k = 0; k < 4; k++) { const z = -.2 + .13 * k; cap(.062, .2, glove, V3(2.9, -.22, z), V3(2.52, -.14, z)); cap(.055, .12, glove, V3(2.52, -.14, z), V3(2.42, .06, z)); }
const thumb = cap(.075, .25, glove, V3(3.4, -.2, .12), V3(3.0, .1, .1));
cap(.17, 1.6, glove, V3(3.45, -.35, 0), V3(5.2, -1.3, 0)); cap(.19, .2, gloveD, V3(3.5, -.4, 0), V3(3.75, -.53, 0));
const needleLen = { tip: new THREE.Vector3() };
const retractRig = t => 6 * seg(t, TL.wd[0], TL.wd[1]) + .3 * (1 - seg(t, 0, .85));
const RF = t => t < TL.wd[0] ? .08 + 1.12 * (1 - Math.exp(-(Math.max(t, TL.inj0) - TL.inj0) / 4.8)) : .08 + 1.12 * (1 - Math.exp(-(TL.wd[0] - TL.inj0) / 4.8));

// ---- load arrows ----
const arrows = []; for (const x of [-.6, .2, 1.0]) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xFFB347, transparent: true, depthWrite: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .6, 10), m); sh.position.y = .35; const cn = new THREE.Mesh(new THREE.ConeGeometry(.2, .35, 14), m); cn.rotation.z = Math.PI; cn.position.y = -.1; g.add(sh, cn); g.position.set(x, 3.7, -.5); scene.add(g); arrows.push({ g, m }); }

// ======================= labels (one at a time) =======================
const wp = (o, x = 0, y = 0, z = 0) => () => { _v.set(x, y, z); o.localToWorld(_v); return _v.clone(); };
const fixed = (x, y, z) => () => new THREE.Vector3(x, y, z);
const LABELS = [
  { t: [.3, 2.9], x: 60, y: 560, w: 520, title: 'BONE CEMENT INJECTION', sub: 'PMMA · polymethyl methacrylate', side: 'r', anchor: wp(rig, 0, 0, 0) },
  { t: [5.5, 8.3], x: 540, y: 470, w: 500, title: 'COMPRESSION FRACTURE', sub: 'fractura compressiva', side: 'l', anchor: fixed(.1, .02, -.05) },
  { t: [12.0, 14.3], x: 60, y: 470, w: 520, title: 'SPONGY BONE MATRIX', sub: 'substantia spongiosa', side: 'r', anchor: fixed(-.55, .25, -.6) },
  { t: [14.5, 16.4], x: 60, y: 470, w: 520, title: 'SPINAL CORD SAFE', sub: 'canalis vertebralis · cement contained', side: 'r', anchor: fixed(1.5, .35, 0) },
  { t: [20.7, 23.1], x: 540, y: 470, w: 500, title: 'RESTORED STABILITY', sub: 'corpus vertebrae · PMMA column', side: 'l', anchor: fixed(-.1, 0, -.2) },
];
LABELS.forEach((L, i) => { if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
const labelsEl = document.getElementById('labels'), linesEl = document.getElementById('lines'), NS = 'http://www.w3.org/2000/svg';
for (const L of LABELS) {
  const d = document.createElement('div'); d.className = 'lbl'; d.style.left = L.x + 'px'; d.style.top = L.y + 'px'; d.style.width = L.w + 'px'; d.innerHTML = `<b>${L.title}</b><i>${L.sub}</i>`; labelsEl.appendChild(d); L.el = d;
  L.ln = document.createElementNS(NS, 'line'); L.ln.setAttribute('stroke', '#2DD4BF'); L.ln.setAttribute('stroke-width', '3'); linesEl.appendChild(L.ln);
  L.dot = document.createElementNS(NS, 'circle'); L.dot.setAttribute('r', '8'); L.dot.setAttribute('fill', '#2DD4BF'); linesEl.appendChild(L.dot);
  L.halo = document.createElementNS(NS, 'circle'); L.halo.setAttribute('fill', 'none'); L.halo.setAttribute('stroke', '#2DD4BF'); L.halo.setAttribute('stroke-width', '2'); linesEl.appendChild(L.halo); }
function project(v) { v.project(camera); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; }
function drawLabel(L, t) {
  const [a, b] = L.t, show = t >= a && t < b + .35; for (const e of [L.ln, L.dot, L.halo]) e.setAttribute('opacity', 0);
  if (!show) { L.el.style.opacity = 0; return; }
  const out = 1 - seg(t, b, b + .35, e2o), kLine = seg(t, a, a + .35, e2o), kBox = seg(t, a + .15, a + .55, e2o);
  const [ax, ay] = project(L.anchor()); const h = L.el.offsetHeight, bx = L.side === 'r' ? L.x + L.w : L.x, by = L.y + h / 2;
  L.ln.setAttribute('x1', ax); L.ln.setAttribute('y1', ay); L.ln.setAttribute('x2', lerp(ax, bx, kLine * out)); L.ln.setAttribute('y2', lerp(ay, by, kLine * out)); L.ln.setAttribute('opacity', out * (kLine > 0 ? .95 : 0));
  L.dot.setAttribute('cx', ax); L.dot.setAttribute('cy', ay); L.dot.setAttribute('opacity', out * clamp(kLine * 3));
  const ph = ((t - a) % 1.2) / 1.2; L.halo.setAttribute('cx', ax); L.halo.setAttribute('cy', ay); L.halo.setAttribute('r', 10 + 22 * ph); L.halo.setAttribute('opacity', out * (1 - ph) * .8);
  L.el.style.opacity = out * kBox; L.el.style.transform = `translateX(${(L.side === 'r' ? -1 : 1) * 30 * (1 - kBox)}px)`; }

// ======================= camera [t, tx, ty, tz, dist, azimuth, elevation] =======================
const CAM = [
  [0, 1.75, .8, -.4, 11.5, -.2, .06], [2.8, 1.5, .7, -.4, 9.8, -.1, .06], [3.05, .3, .3, -.4, 13, .18, .1], [5.45, .2, .1, -.4, 7.5, .3, .08],
  [8.4, 1.7, .9, -.4, 10.5, -.2, .05], [10.2, 1.3, .9, -.3, 8.5, -.35, .12], [11.95, -.1, 0, -.5, 6.5, .3, .18], [14.35, .9, 0, -.3, 7.5, .72, .1],
  [16.4, 1.5, .8, -.4, 10, .05, .08], [18.0, 0, 0, -.4, 7, -.25, .05], [19.8, 0, 0, -.4, 9, .3, .12], [20.7, 0, .1, -.4, 16, .35, .1], [22.5, 0, .2, -.4, 13, -.2, .08], [DUR, 0, .2, -.4, 12.5, -.1, .08],
];

// ======================= render =======================
const ringM = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); ringM.push(m); }
const RING_T = [.2, .85, 8.5], CHIP_T = [.12, .4, .75], ENTRY = new THREE.Vector3(1.0, .52, -.5);
const cB = [.34, .42, .4], cC = [1.0, .95, .8], cH = [.78, .94, 1.25], tc = new THREE.Color();
window.renderAt = function (t) {
  const R = RF(t), hardK = seg(t, TL.hard[0], TL.hard[1], x => x), Rh = hardK * 1.75, frac = clamp((R - .08) / 1.12);
  // ---- needle / syringe rig (gloved hand pushes, injects, then retracts out of frame) ----
  rig.position.copy(CC).addScaledVector(DIR, retractRig(t)); rig.position.y += .003 * Math.sin(t * 40) * (t < TL.wd[0] ? 1 : 0); rig.updateMatrixWorld(true);
  const head = 2.40 - .45 * frac; plunger.position.x = head; syrFill.position.x = (1.78 + head) / 2; syrFill.scale.y = Math.max(.02, head - 1.78);
  thumb.userData.bx = thumb.userData.bx ?? thumb.position.x; thumb.position.x = thumb.userData.bx + (head - 2.4);
  const tip = rig.localToWorld(new THREE.Vector3(0, 0, 0)), inj = t >= TL.inj0 && t < TL.wd[0];
  // ---- cement blobs ----
  const Lx = Math.max(-.97, CC.x - R), Rx = Math.min(.93, CC.x + R), xm = (Lx + Rx) / 2, sx = Math.max(.02, (Rx - Lx) / 2), sy = Math.max(.02, Math.min(R, hAt(true, xm) * .93)), sz = Math.max(.02, Math.min(R, .47));
  for (const b of [blobF, blobH]) { b.position.set(xm, 0, -.5); b.scale.set(sx, sy, sz); }
  fluidM.opacity = .42 * (1 - hardK * .75); hardM.opacity = .8 * hardK; hardM.emissiveIntensity = .5 + 1.2 * Math.sin(Math.PI * clamp(hardK * 1.05)); blobF.visible = t > .25; blobH.visible = hardK > 0;
  // ---- trabecular lattice of the crushed vertebra: cement colours / thickens the web ----
  VC.rods.forEach((q, i) => { const dx = (q.m.x - CC.x) * .9, dy = (q.m.y - CC.y) * 1.1, dz = q.m.z - CC.z, d = Math.hypot(dx, dy, dz) + q.n * .3;
    let cov = clamp((R * 1.05 - d) / .14); if (q.m.x > .95) cov = 0; const hd = clamp((Rh - d) / .25) * cov;
    const r0 = lerp(lerp(cB[0], cC[0], cov), cH[0], hd), g0 = lerp(lerp(cB[1], cC[1], cov), cH[1], hd), b0 = lerp(lerp(cB[2], cC[2], cov), cH[2], hd);
    dummy.position.copy(q.m); dummy.quaternion.copy(q.quat); const rr = .011 + .03 * cov; dummy.scale.set(rr, q.L, rr); dummy.updateMatrix(); VC.im.setMatrixAt(i, dummy.matrix); VC.im.setColorAt(i, tc.setRGB(r0, g0, b0)); });
  VC.im.instanceMatrix.needsUpdate = true; VC.im.instanceColor.needsUpdate = true;
  // ---- fracture cracks: pulse under load, calm once cement fills ----
  updCracks(seg(t, 0, .6, x => x), t >= 3.4 && t < 8.3 ? .5 + .5 * Math.sin(t * 10) : .2, (t >= 5.5 && t < 8.3 ? 1.4 : 1) * (1 - seg(R, .7, 1.1) * .75) * (1 - hardK));
  // ---- shield at the posterior wall ----
  shield.material.opacity = seg(t, 12.6, 13.6) * (1 - seg(t, 16.3, 17.2)) * (.28 + .16 * Math.sin(t * 7)); shield.scale.set(1, .6 + .4 * seg(t, 12.6, 13.6), 1);
  // ---- particles ----
  jetP.begin(); lumenP.begin(); if (inj) { const k = 1 - .7 * seg(R, .45, 1);
    for (let i = 0; i < 100; i++) { const u = fract(t * 2.6 + i / 100), a = H(i * 2.7) * 6.283, e = H(i * 5.1) * .9; jetP.add(tip.x + Math.cos(a) * Math.cos(e) * u * .45 * (1 + R * .3), tip.y + Math.sin(e) * u * .35, tip.z + Math.sin(a) * Math.cos(e) * u * .3, .045 + .05 * u, .75 * (1 - u) * k); }
    for (let i = 0; i < 40; i++) { const u = fract(t * 2.2 + i / 40); const p = rig.localToWorld(new THREE.Vector3(1.55 * (1 - u), (H(i) - .5) * .03, (H(i + 3) - .5) * .03)); lumenP.add(p.x, p.y, p.z, .05, .9); } }
  jetP.end(); lumenP.end();
  chipP.begin(); CHIP_T.forEach((bt, bi) => { const a = t - bt; if (a < 0 || a > 1) return; for (let j = 0; j < 8; j++) { const r1 = H(bi * 31 + j), r2 = H(bi * 17 + j + 2), r3 = H(bi * 13 + j + 5); chipP.add(ENTRY.x + (r1 - .3) * .9 * a, ENTRY.y + (1.4 + 1.6 * r2) * a - 3.2 * a * a, ENTRY.z + (r3 - .5) * .4 * a, .04, 1 - a); } }); chipP.end();
  ringM.forEach((r, i) => { r.material.opacity = 0; const a = t - RING_T[i]; if (a < 0 || a > .45) return; const k = a / .45; r.position.copy(tip).add(new THREE.Vector3(0, 0, .3)); r.scale.setScalar(.12 + .55 * e2o(k)); r.material.opacity = .85 * (1 - k); });
  sparkP.begin(); if (hardK > 0 && hardK < 1.2) for (let i = 0; i < 220; i++) { const a = H(i * 1.9) * 6.283, e = (H(i * 2.9) - .5) * 2, rr = Rh * (.8 + .35 * H(i * 4.3)); const px = clamp(CC.x + Math.cos(a) * Math.sqrt(1 - e * e) * rr * .95, -.95, .92), py = clamp(e * rr * .6, -.5, .5), pz = clamp(-.5 + Math.sin(a) * Math.sqrt(1 - e * e) * rr * .5, -1.0, -.05);
    sparkP.add(px, py, pz, .045, (.5 + .5 * Math.sin(t * 18 + i * 3)) * .9 * Math.sin(Math.PI * clamp(hardK))); } sparkP.end();
  pulseP.begin(); for (let i = 0; i < 40; i++) { const u = fract(t * .6 + i / 40); pulseP.add(1.5, lerp(-3.6, 3.6, u), -.05, .09, .75 * Math.sin(Math.PI * u)); } pulseP.end();
  loadA.begin(); { const act = seg(t, 3.0, 3.6) * (1 - seg(t, 16.4, 17.4)); if (act > 0) for (let i = 0; i < 150; i++) { const x0 = -.95 + 1.9 * H(i * 3.3), z = -.5 + (H(i * 7.1) - .5) * .7, u = fract(t * .45 + H(i)), y = 3.4 - u * 6.8, conv = Math.exp(-(y * y) / .2);
      loadA.add(lerp(x0, .1 + (H(i * 5) - .5) * .3, conv * .8) + (H(i + 9) - .5) * .12 * conv * Math.sin(t * 40 + i), y, z, .06, act * .85 * (.35 + .65 * conv)); } } loadA.end();
  loadG.begin(); { const act = seg(t, 20.6, 21.2); if (act > 0) for (let i = 0; i < 150; i++) { const x0 = -.95 + 1.9 * H(i * 3.3), z = -.5 + (H(i * 7.1) - .5) * .7, u = fract(t * .55 + H(i)), y = 3.4 - u * 6.8; loadG.add(x0, y, z, .06, act * .85); } } loadG.end();
  arrows.forEach(({ g, m }, i) => { const vis = seg(t, 3.0, 3.5), k = seg(t, 18, 20.7); m.color.setRGB(lerp(1, .17, k), lerp(.7, .83, k), lerp(.28, .75, k)); m.opacity = vis * .9; g.visible = vis > 0;
    g.position.y = 3.05 + .1 * Math.sin(t * (t < 18 ? 9 : 3) + i) - (t < 18 ? .1 * (.5 + .5 * Math.sin(t * 9 + i)) : 0); });
  // ---- camera ----
  const [tx, ty, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
