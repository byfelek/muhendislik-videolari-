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


// ======================= helpers =======================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), dummy = new THREE.Object3D(), tmpV = new THREE.Vector3();
const qAxis = (x, y, z, a) => new THREE.Quaternion().setFromAxisAngle(V3(x, y, z).normalize(), a);
const Q_ID = new THREE.Quaternion(), lieQ = (dx, dz) => { const l = Math.hypot(dx, dz); return qAxis(dz / l, 0, -dx / l, Math.PI / 2); }, QX = lieQ(1, 0);
const steel = mat(0xC9D0D8, { metalness: 1, roughness: .26 }), dark = mat(0x2d323a, { metalness: .9, roughness: .4 }), brass = mat(0xD9A441, { metalness: 1, roughness: .3 }),
  orange = mat(0xF59E0B, { metalness: .45, roughness: .38 }), rubber = mat(0x15171b, { roughness: .85 }), blueM = mat(0x2D7DD2, { metalness: .5, roughness: .35 });
const box = (w, h, d, m, x, y, z, par = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); par.add(o); return o; };
const cyl = (r, h, m, x, y, z, ax = 'y', par = scene, seg = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; par.add(o); return o; };
const rod = (a, b, r, m, par = scene) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), m); par.add(o); o.userData = { a, b }; return o; };
const setRod = (o, a, b) => { tmpV.copy(b).sub(a); const L = tmpV.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), tmpV.normalize()); o.scale.set(1, L, 1); };

// ======================= alley environment: lanes, floor, masking wall, ceiling lights =======================
const laneTex = canvasTex(512, 2048, (g, w, h) => { const r = mulberry32(5); for (let i = 0; i < 39; i++) { const x = i * w / 39; g.fillStyle = `hsl(${32 + 6 * r()},${58 + 10 * r()}%,${58 + 8 * r()}%)`; g.fillRect(x, 0, w / 39 + 1, h); g.fillStyle = 'rgba(80,45,15,.35)'; g.fillRect(x, 0, 1.5, h); }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,70,25,${.05 + .1 * r()})`; g.fillRect(r() * w, r() * h, 1 + 2 * r(), 18 + 50 * r()); }
  g.fillStyle = 'rgba(60,30,10,.75)'; for (let i = 0; i < 7; i++) { const x = w * (.5 + (i - 3) * .125), y = h * (.33 + .05 * (1 - Math.abs(i - 3) / 3)); g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x - 9, y + 14); g.lineTo(x + 9, y + 14); g.fill(); }
  g.fillStyle = 'rgba(60,30,10,.7)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * (.5 + (i - 2) * .16), h * .06, 5, 0, 7); g.fill(); } });
const laneM = new THREE.MeshPhysicalMaterial({ map: laneTex, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, color: 0xFFE9CF });
for (const cx of [0, -1.78, 1.78]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 12), laneM); l.rotation.x = -Math.PI / 2; l.position.set(cx, 0, 5); scene.add(l);
  for (const sd of [-1, 1]) box(.26, .03, 12, mat(0x1a1d26, { roughness: .5 }), cx + sd * .655, -.02, 5); }
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0x150f24, { roughness: .22, metalness: .3 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -.42, 0); scene.add(fl); }
// ceiling light bars + neon
for (let i = 0; i < 8; i++) box(5, .05, .12, new THREE.MeshBasicMaterial({ color: 0xBFD8FF }), 0, 3.4, 3.5 - i * 1.6);
for (const [c, x] of [[0xE040FB, -3.2], [0x38BDF8, 3.2]]) box(.06, 1.8, .06, new THREE.MeshBasicMaterial({ color: c }), x, 1.6, -.9);

// pit (floor + low side walls), neighbouring (opaque) pinsetters and wall sections
const PITY = -.32;
box(1.5, .04, 1.2, dark, 0, PITY - .02, -1.6); box(.04, .32, 1.2, dark, -.75, PITY + .16, -1.6); box(.04, .32, 1.2, dark, .75, PITY + .16, -1.6);
for (const sd of [-1, 1]) { box(2.8, 3.0, 1.9, mat(0x232a38, { metalness: .6, roughness: .45 }), sd * 2.65, 1.1, -1.85); box(2.8, 2.6, .08, mat(0x1b1f33, { metalness: .4, roughness: .5 }), sd * 2.65, 1.5, -.94); }
const signTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#10122a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#38BDF8'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#9ED8FF'; g.font = '800 72px Arial'; g.textAlign = 'center'; g.fillText('LANE 12', w / 2, 92); });

// ======================= outer sheet-metal shell of the pinsetter bay (turns into x-ray glass) =======================
const shellMats = [], shellEdges = [];
const shellPanel = (w, h, d, x, y, z, color) => { const m = new THREE.MeshStandardMaterial({ color, metalness: .65, roughness: .38, transparent: true, opacity: 1, envMapIntensity: .9 }); shellMats.push(m);
  const geo = new THREE.BoxGeometry(w, h, d), o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.renderOrder = 8; scene.add(o);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0 })); o.add(e); shellEdges.push(e); return o; };
const wallC = shellPanel(2.5, 1.9, .06, 0, 1.45, -1.0, 0x3a4460);                       // masking wall (centre bay)
{ const sg = new THREE.Mesh(new THREE.PlaneGeometry(.9, .225), new THREE.MeshBasicMaterial({ map: signTex, transparent: true })); sg.position.set(0, 0, .035); wallC.add(sg); shellMats.push(sg.material); }
shellPanel(2.5, 1.35, .1, 0, 1.65, .5, 0x4a5578);                                       // hood front fascia
shellPanel(2.5, .06, 3.3, 0, 2.3, -1.15, 0x4a5578);                                     // roof
shellPanel(.05, 2.7, 3.3, -1.25, .95, -1.15, 0x3a4460); shellPanel(.05, 2.7, 3.3, 1.25, .95, -1.15, 0x3a4460);   // side panels
shellPanel(2.5, 2.7, .05, 0, .95, -2.72, 0x3a4460);                                     // back panel
{ const hz = box(2.5, .09, .02, new THREE.MeshBasicMaterial({ color: 0xF59E0B }), 0, 1.0, .56); }   // hazard stripe on hood lip

// ======================= drive train: motor, shaft, spur gears (mesh), crank wheels =======================
function gearGeo(N, rp, thick) { const s = new THREE.Shape(), ro = rp + .02, rr = rp - .025, step = Math.PI * 2 / N; const pts = [];
  for (let i = 0; i < N; i++) { const a = i * step; for (const [da, r] of [[-.30, rr], [-.17, ro], [.17, ro], [.30, rr]]) pts.push([a + da * step * 1.0, r]); }
  pts.forEach(([a, r], i) => i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)));
  const hole = new THREE.Path(); hole.absarc(0, 0, rp * .22, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -thick / 2); return g; }
const NA = 12, NB = 36, RPA = .12, RPB = .36, DC = RPA + RPB, GX = .95, GY_B = 1.55, GZ = -.4;
const gears = [];
for (const sd of [-1, 1]) { const gB = new THREE.Mesh(gearGeo(NB, RPB, .06), brass), gA = new THREE.Mesh(gearGeo(NA, RPA, .06), steel); const grpB = new THREE.Group(), grpA = new THREE.Group();
  grpB.add(gB); grpA.add(gA); grpB.position.set(sd * GX, GY_B, GZ); grpA.position.set(sd * GX, GY_B - DC, GZ); grpB.rotation.y = Math.PI / 2; grpA.rotation.y = Math.PI / 2; scene.add(grpB, grpA);
  const pin = cyl(.03, .12, orange, sd * (GX + .0), GY_B, GZ, 'x'); pin.userData.sd = sd; scene.add(pin); gears.push({ gB, gA, sd, pin, grpB, grpA }); }
cyl(.05, 2.3, steel, 0, GY_B - DC, GZ, 'x'); { const mo = cyl(.19, .38, blueM, 1.13, GY_B - DC, GZ, 'x'); for (let i = 0; i < 6; i++) cyl(.2, .015, dark, 1.0 + i * .06, GY_B - DC, GZ, 'x'); }
const CR = .275, CL = .95, YB = GY_B;        // crank radius, link length
const crankY = ph => YB - CR * Math.cos(ph) - Math.sqrt(CL * CL - Math.pow(CR * Math.sin(ph), 2));
const tableYof = s => crankY(Math.acos(1 - 2 * s)) - crankY(0);
const links = [-1, 1].map(sd => rod(V3(), V3(), .03, steel));

// ======================= pin table (10 grip cells), guide rods =======================
const PIN = { 1: [0, 0], 2: [-.1524, -.264], 3: [.1524, -.264], 4: [-.3048, -.528], 5: [0, -.528], 6: [.3048, -.528], 7: [-.4572, -.792], 8: [-.1524, -.792], 9: [.1524, -.792], 10: [.4572, -.792] };
const table = new THREE.Group(); scene.add(table); const jaws = {};
for (const n in PIN) { const [x, z] = PIN[n]; const ring = new THREE.Mesh(new THREE.TorusGeometry(.078, .014, 8, 28), dark); ring.rotation.x = Math.PI / 2; ring.position.set(x, .254, z); table.add(ring);
  box(.13, .1, .13, dark, x, .36, z, table); cyl(.025, .16, steel, x, .46, z, 'y', table); jaws[n] = [-1, 1].map(sd => box(.025, .07, .06, brass, x + sd * .09, .254, z, table)); }
for (const z of [0, -.264, -.528, -.792]) box(1.3, .03, .04, dark, 0, .33, z, table);
for (const sd of [-1, 1]) { box(.04, .03, .96, dark, sd * .62, .33, -.4, table); cyl(.03, 1.7, steel, sd * .62, 1.15, -.4, 'y', table); }
const guides = [-1, 1].map(sd => cyl(.05, .45, dark, sd * .62, 1.95, -.4));

// ======================= sweep bar + actuator arms =======================
const sweep = new THREE.Group(); scene.add(sweep); box(1.1, .1, .05, orange, 0, 0, 0, sweep); box(1.1, .03, .06, rubber, 0, -.045, 0, sweep);
const SPV = [-1, 1].map(sd => V3(sd * 1.1, 1.7, .3)), sArms = [-1, 1].map(() => [rod(V3(), V3(), .04, orange), rod(V3(), V3(), .024, steel)]);
for (const p of SPV) { box(.16, .16, .16, dark, p.x, p.y, p.z); cyl(.07, .14, steel, p.x, p.y, p.z, 'x'); }

// ======================= elevator wheel, belts, distributor conveyor =======================
const WC = V3(0, 1.28, -2.3), WR = .65, wheel = new THREE.Group(); wheel.position.copy(WC); scene.add(wheel);
for (const sx of [-.24, .24]) { const tr = new THREE.Mesh(new THREE.TorusGeometry(WR, .035, 10, 64), steel); tr.rotation.y = Math.PI / 2; tr.position.x = sx; wheel.add(tr); }
cyl(.09, .6, brass, 0, 0, 0, 'x', wheel);
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, ry = -Math.cos(a), rz = -Math.sin(a), rot = a + Math.PI;
  for (const sx of [-.24, .24]) box(.03, WR, .03, dark, sx, ry * WR / 2, rz * WR / 2, wheel).rotation.x = rot;
  box(.46, .02, .09, orange, 0, ry * (WR + .015), rz * (WR + .015), wheel).rotation.x = rot;
  for (const sx of [-.23, .23]) box(.02, .08, .09, orange, sx, ry * (WR + .05), rz * (WR + .05), wheel).rotation.x = rot; }
cyl(.06, .75, steel, 0, WC.y, WC.z, 'x');
// pit belt (flat + incline) with cleats
const BP = [V3(0, PITY + .02, -1.0), V3(0, PITY + .02, -1.9), V3(0, WC.y - WR, WC.z)]; const beltLen = [BP[0].distanceTo(BP[1]), BP[1].distanceTo(BP[2])];
box(.7, .03, beltLen[0], rubber, 0, PITY + .005, -1.45); { const inc = box(.7, .03, beltLen[1], rubber, 0, 0, 0); inc.position.copy(BP[1]).add(BP[2]).multiplyScalar(.5); inc.lookAt(BP[2]); }
const cleatN = 16, cleats = new THREE.InstancedMesh(new THREE.BoxGeometry(.66, .035, .04), orange, cleatN); scene.add(cleats);
const beltPoint = (s, out) => { const L0 = beltLen[0], L1 = beltLen[1], u = s % (L0 + L1); if (u < L0) out.copy(BP[0]).lerp(BP[1], u / L0); else out.copy(BP[1]).lerp(BP[2], (u - L0) / L1); return out; };
// distributor conveyor over the table
const CBY = 1.87, CBZ0 = -2.3, CBZ1 = .12;
box(.44, .03, CBZ1 - CBZ0, rubber, 0, CBY - .02, (CBZ0 + CBZ1) / 2); for (const sx of [-.25, .25]) box(.03, .09, CBZ1 - CBZ0, dark, sx, CBY + .02, (CBZ0 + CBZ1) / 2);
cyl(.05, .46, steel, 0, CBY - .03, CBZ0, 'x'); cyl(.05, .46, steel, 0, CBY - .03, CBZ1, 'x');
const cCl = new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .02, .03), steel, 22); scene.add(cCl);
const pusher = new THREE.Group(); scene.add(pusher); box(.06, .08, .14, orange, 0, 0, 0, pusher); box(.02, .02, .3, steel, 0, 0, .2, pusher);
for (const sx of [-.5, .5]) box(.04, .05, 2.5, dark, sx * .0 + (sx < 0 ? -.55 : .55), CBY + .17, -1.1);   // rails the pusher runs on

// chain drive: sprocket on the cross shaft -> sprocket on wheel axle
const SPA = V3(-1.05, GY_B - DC, GZ), SPB = V3(-1.05, WC.y, WC.z); cyl(.1, .04, steel, SPA.x, SPA.y, SPA.z, 'x'); cyl(.22, .04, steel, SPB.x, SPB.y, SPB.z, 'x'); cyl(.03, 1.0, steel, -.6, WC.y, WC.z, 'x');
const chainN = 90, chain = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .05, .05), dark, chainN); scene.add(chain);
const chainPt = (s, out) => { const dz = SPB.z - SPA.z, dy = SPB.y - SPA.y, L = Math.hypot(dz, dy), tz = dz / L, ty = dy / L, nz = -ty, ny = tz, r1 = .1, r2 = .22;   // (z,y) plane
  const L1 = Math.hypot(L, r2 - r1), tot = 2 * L1 + Math.PI * (r1 + r2); let u = ((s % tot) + tot) % tot, z, y;
  if (u < L1) { const k = u / L1; z = lerp(SPA.z + nz * r1, SPB.z + nz * r2, k); y = lerp(SPA.y + ny * r1, SPB.y + ny * r2, k); }
  else if ((u -= L1) < Math.PI * r2) { const a0 = Math.atan2(ny, nz), a = a0 - u / r2; z = SPB.z + r2 * Math.cos(a); y = SPB.y + r2 * Math.sin(a); }
  else if ((u -= Math.PI * r2) < L1) { const k = u / L1; z = lerp(SPB.z - nz * r2, SPA.z - nz * r1, k); y = lerp(SPB.y - ny * r2, SPA.y - ny * r1, k); }
  else { u -= L1; const a0 = Math.atan2(-ny, -nz), a = a0 - u / r1; z = SPA.z + r1 * Math.cos(a); y = SPA.y + r1 * Math.sin(a); }
  out.set(SPA.x, y, z); return tot; };
const chainTot = chainPt(0, V3());

// ball lift ramp + ball return track (outside the bay)
const BLR = [V3(.55, PITY + .12, -1.7), V3(.8, .6, -2.5), V3(1.4, .52, -2.5)], RET = [V3(1.4, .52, -2.5), V3(1.4, .2, 4.2)];
for (const o of [-.05, .05]) { const a = rod(V3(), V3(), .02, steel); setRod(a, BLR[0].clone().add(V3(o, 0, 0)), BLR[1].clone().add(V3(o, 0, 0))); const b = rod(V3(), V3(), .02, steel); setRod(b, BLR[1].clone().add(V3(0, 0, o)), BLR[2].clone().add(V3(0, 0, o)));
  const c = rod(V3(), V3(), .02, steel); setRod(c, RET[0].clone().add(V3(o, 0, 0)), RET[1].clone().add(V3(o, 0, 0))); }
for (let i = 0; i < 6; i++) { const z = -2.3 + i * 1.1; box(.16, .03, .05, dark, 1.4, lerp(.5, .18, (z + 2.5) / 6.7), z); box(.03, .3 + i * -.03, .03, dark, 1.4, .2, z); }

// ======================= bowling ball and ten pins =======================
const BALLR = .108, ballTex = canvasTex(256, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1d4ed8'); q.addColorStop(.5, '#6d28d9'); q.addColorStop(1, '#1e3a8a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(180,200,255,.5)'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, h * i / 7); g.bezierCurveTo(w * .3, h * (i / 7 + .25), w * .7, h * (i / 7 - .25), w, h * i / 7); g.stroke(); } });
const ball = new THREE.Mesh(new THREE.SphereGeometry(BALLR, 40, 28), new THREE.MeshPhysicalMaterial({ map: ballTex, roughness: .12, clearcoat: 1, metalness: .1 })); scene.add(ball);
const pinTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#F4F4F0'; g.fillRect(0, 0, w, h); g.fillStyle = '#D42B2B'; g.fillRect(0, h * .56, w, h * .055); g.fillRect(0, h * .65, w, h * .055); });
const pinProf = [[0, 0], [.0285, 0], [.032, .012], [.048, .06], [.0605, .114], [.0545, .17], [.0415, .22], [.0228, .254], [.028, .29], [.0318, .33], [.0275, .365], [0, .381]];
const pinGeo = new THREE.LatheGeometry(pinProf.map(p => new THREE.Vector2(p[0], p[1])), 32); const pinM = new THREE.MeshPhysicalMaterial({ map: pinTex, roughness: .18, clearcoat: 1, color: 0xffffff });
const pinMesh = {}; for (const n in PIN) { const m = new THREE.Mesh(pinGeo, pinM); m.frustumCulled = false; scene.add(m); pinMesh[n] = m; }

// ======================= timeline model =======================
const tl = TL, omega = (Math.PI / 4) / tl.cad, SURV = [6, 7, 10], CELLS = [9, 8, 5, 4, 3, 2, 1], NORD = [8, 9, 5, 1, 2, 3, 4];
const tA = k => tl.t0w + tl.cad * k, Ttop = k => tA(k) + Math.PI / omega, cz = n => PIN[n][1], Td = k => Ttop(k) + (cz(CELLS[k]) - tl.zTop) / tl.vb, seatT = k => Td(k) + .5, sK = k => tA(k) - 2.4;
const WRP = .59, BELT_Y = WC.y + WRP;
function tblS(t) { const d = tl.tblDown, u = tl.tblUp, l = tl.tblLow, r = tl.tblRise; if (t < d[0]) return 1; if (t < d[1]) return 1 - seg(t, d[0], d[1]); if (t < u[0]) return 0; if (t < u[1]) return seg(t, u[0], u[1]); if (t < l[0]) return 1; if (t < l[1]) return 1 - seg(t, l[0], l[1]); if (t < r[0]) return 0; return seg(t, r[0], r[1]); }
const tY = t => tableYof(tblS(t));
const zBar = t => t < tl.swRun[0] ? .5 : lerp(.5, -1.0, seg(t, tl.swRun[0], tl.swRun[1]));
const yBar = t => t < tl.swUp[0] ? lerp(.95, .06, seg(t, tl.swDown[0], tl.swDown[1])) : lerp(.06, .95, seg(t, tl.swUp[0], tl.swUp[1]));
const lin = x => x;
const BALLK = [[0, 0, .108, 2.2], [.34, .03, .108, .12], [.62, .05, .108, -.85], [.78, .06, .0, -1.15], [.92, .08, PITY + BALLR, -1.3], [1.0, .1, PITY + BALLR, -1.45], [1.55, .55, PITY + BALLR, -1.7], [1.8, .55, PITY + .23, -1.7], [2.9, .8, .71, -2.5], [3.25, 1.4, .63, -2.5], [7.0, 1.4, .31, 4.2]];
// fallen pins: rest poses in the pit, deck rest poses, launch parameters
const PITREST = { 8: [-.28, -1.28, .2], 9: [.22, -1.36, -.3], 5: [.02, -1.52, .1], 1: [-.15, -1.34, .4], 2: [.12, -1.48, -.2], 3: [-.3, -1.5, .15], 4: [.3, -1.28, -.35] };
const pitC = n => V3(PITREST[n][0], PITY + .06, PITREST[n][1]), pitQ = n => qAxis(0, 1, 0, PITREST[n][2]).multiply(QX);
const DECK = { 1: [.05, -.40, .25, -1, .34], 2: [-.33, -.35, -1, -.3, .42], 3: [.30, -.50, .8, -.6, .44], 4: [-.50, -.30, -.5, .8, .52] }, FLY = { 8: [.60, .5], 9: [.62, .52], 5: [.47, .58] };
const isFall = n => !SURV.includes(n), qSlerp = (a, b, k) => a.clone().slerp(b, k), rq = (seed) => qAxis(H(seed), H(seed + 1) - .5, H(seed + 2) - .5, 2.4 + 2 * H(seed + 3));
function keyPose(keys, t, C, q) { if (t <= keys[0][0]) { C.copy(keys[0][1]); q.copy(keys[0][2]); return; } for (let i = 0; i < keys.length - 1; i++) { const A = keys[i], B = keys[i + 1]; if (t <= B[0]) { const u = (t - A[0]) / (B[0] - A[0]), k = e2io(u); C.copy(A[1]).lerp(B[1], k); q.copy(A[2]).slerp(B[2], k); C.y += (B[3] || 0) * 4 * u * (1 - u); return; } } const L = keys[keys.length - 1]; C.copy(L[1]); q.copy(L[2]); }
const PINK = {};
for (const n of [8, 9, 5]) { const [l, T] = FLY[n], c0 = V3(PIN[n][0], .19, PIN[n][1]), rc = pitC(n); PINK[n] = [[l, c0, Q_ID], [l + .2 * T, c0.clone().lerp(rc, .3).add(V3(0, .4, 0)), rq(n * 7)], [l + T, rc, pitQ(n)]]; }
for (const n of [1, 2, 3, 4]) { const [rx, rz, dx, dz, l] = DECK[n], c0 = V3(PIN[n][0], .19, PIN[n][1]), rc = V3(rx, .06, rz), lq = lieQ(dx, dz); PINK[n] = [[l, c0, Q_ID], [l + .2, c0.clone().lerp(rc, .35).add(V3(0, .25, 0)), qSlerp(Q_ID, lq, .55)], [l + .55, rc, lq]]; }
const _a = V3(), _b = V3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), UPV = V3(0, 1, 0);
function pinPose(n, t, C, q) {
  if (SURV.includes(n)) { C.set(PIN[n][0], .19, PIN[n][1]); q.copy(Q_ID); if (t >= 1.3 && t < tl.jawOpen[0]) C.y = tY(t) + .19; return; }
  const k = NORD.indexOf(n), cell = CELLS[k], xc = PIN[cell][0], zc = PIN[cell][1];
  if (t < sK(k)) {     // knock-over, sweep, fall into pit
    if (FLY[n]) { keyPose(PINK[n], t, C, q); return; }
    keyPose(PINK[n], Math.min(t, DECK[n][4] + .55), C, q);
    if (t > tl.swRun[0]) { const zp = zBar(t) - .21; if (zp < C.z) C.z = zp; const lip = clamp((-1.0 - C.z) / .28); C.y = .06 - lip * lip * .3;
      if (t > tl.swRun[1]) { const u = seg(t, tl.swRun[1], tl.swRun[1] + .45), z0 = zBar(tl.swRun[1]) - .21, rc = pitC(n); C.set(lerp(C.x, rc.x, u), lerp(.06 - .22, rc.y, u * u), lerp(z0, rc.z, u)); q.copy(qSlerp(lieQ(DECK[n][2], DECK[n][3]), pitQ(n), u)); } else q.copy(lieQ(DECK[n][2], DECK[n][3])); }
    return; }
  const s0 = sK(k), rc = (() => { const c = pitC(n); return c; })(), qrest = pitQ(n);
  if (t < s0 + .45) { const u = seg(t, s0, s0 + .45); C.set(lerp(rc.x, 0, u), rc.y, lerp(rc.z, rc.z - .05, u)); q.copy(qSlerp(qrest, QX, u)); return; }
  if (t < s0 + 1.3) { const u = (t - s0 - .45) / .85; C.set(0, rc.y, lerp(rc.z - .05, -1.9, u)); q.copy(QX); return; }
  if (t < tA(k)) { const u = (t - s0 - 1.3) / (tA(k) - s0 - 1.3); C.set(0, lerp(PITY + .06, BELT_Y, u), lerp(-1.9, WC.z, u)); q.copy(QX); return; }
  if (t < Ttop(k)) { const a = omega * (t - tA(k)); C.set(0, WC.y - WRP * Math.cos(a), WC.z - WRP * Math.sin(a)); q.copy(QX); return; }
  if (t < Td(k)) { C.set(0, BELT_Y, tl.zTop + tl.vb * (t - Ttop(k))); q.copy(QX); return; }
  const d = t - Td(k);
  if (d < .18) { const u = e2io(d / .18); C.set(lerp(0, xc, u), BELT_Y, zc); q.copy(qSlerp(QX, Q_ID, u)); return; }
  if (d < .5) { const u = (d - .18) / .32; C.set(xc, lerp(BELT_Y, tY(t) + .19, u * u), zc); q.copy(Q_ID); return; }
  C.set(xc, t < tl.jawOpen[0] ? tY(t) + .19 : .19, zc); q.copy(Q_ID);
}
// pusher (distributor arm) keys
const PUSHK = []; { for (let k = 0; k < 7; k++) { const xc = PIN[CELLS[k]][0], sg = xc >= 0 ? 1 : -1, z = cz(CELLS[k]); PUSHK.push([Td(k) - .12, -sg * .27, z], [Td(k), -sg * .27, z], [Td(k) + .18, xc - sg * .2, z], [Td(k) + .3, -sg * .27, z]); } }
// contact events for pressure rings: [t, x, y, z, size, tableAttached]
const EVT = [[tl.hit, 0, .02, 0, .5, 0], [1.3, PIN[6][0], .254, PIN[6][1], .13, 0], [1.34, PIN[7][0], .254, PIN[7][1], .13, 0], [1.38, PIN[10][0], .254, PIN[10][1], .13, 0], [.95, .15, PITY + .03, -1.6, .35, 0]];
for (let k = 0; k < 7; k++) EVT.push([seatT(k), PIN[CELLS[k]][0], .02, PIN[CELLS[k]][1], .13, 1]); EVT.push([tl.jawOpen[0], 0, .02, -.4, .6, 0]);
const ringM = EVT.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
const dustP = mkPts(160, 0xFFE9C4, true), swarfP = mkPts(120, 0xFFD27A, true);

// ======================= labels =======================
let curT = 0, ballPos = V3();
const fixed = (x, y, z) => () => V3(x, y, z);
const LABELS = [
  { t: [.95, 1.95], x: 60, y: 330, w: 500, title: 'MECHANICAL GRIPPERS', sub: 'pin-neck clamps · 10 cells', side: 'r', anchor: () => V3(PIN[10][0], tY(curT) + .254, PIN[10][1]) },
  { t: [2.05, 3.0], x: 60, y: 330, w: 500, title: 'SWEEP BAR', sub: 'rake arm · clears the deck', side: 'r', anchor: () => V3(0, yBar(curT), zBar(curT)) },
  { t: [3.35, 5.55], x: 60, y: 330, w: 500, title: 'BALL RETURN TRACK', sub: 'lift ramp → return rails', side: 'r', anchor: () => ballPos.clone() },
  { t: [8.35, 10.7], x: 60, y: 330, w: 500, title: 'PIN ELEVATOR WHEEL', sub: 'cup carrier · 8 cups', side: 'r', anchor: fixed(0, 1.28, -2.3) },
  { t: [11.0, 13.8], x: 60, y: 330, w: 500, title: 'DISTRIBUTOR CONVEYOR', sub: 'belt + pusher arm → 10 cells', side: 'r', anchor: fixed(0, 1.85, -1.3) },
  { t: [14.15, 17.2], x: 60, y: 330, w: 500, title: '10-PIN SETTER DECK', sub: 'triangle · 12 in pin spacing', side: 'r', anchor: () => V3(0, tY(curT) + .33, -.4) },
  { t: [18.5, 24.2], x: 60, y: 330, w: 520, title: 'RESET IN ABOUT 8 SECONDS', sub: 'real cycle · shown in slow motion', side: 'r', anchor: fixed(0, .03, -.4) },
];
LABELS.forEach((L, i) => { if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
const labelsEl = document.getElementById('labels'), linesEl = document.getElementById('lines'), NS = 'http://www.w3.org/2000/svg';
for (const L of LABELS) { const d = document.createElement('div'); d.className = 'lbl'; d.style.left = L.x + 'px'; d.style.top = L.y + 'px'; d.style.width = L.w + 'px'; d.innerHTML = `<b>${L.title}</b><i>${L.sub}</i>`; labelsEl.appendChild(d); L.el = d;
  L.ln = document.createElementNS(NS, 'line'); L.ln.setAttribute('stroke', '#38BDF8'); L.ln.setAttribute('stroke-width', '3'); linesEl.appendChild(L.ln);
  L.dot = document.createElementNS(NS, 'circle'); L.dot.setAttribute('r', '8'); L.dot.setAttribute('fill', '#38BDF8'); linesEl.appendChild(L.dot);
  L.halo = document.createElementNS(NS, 'circle'); L.halo.setAttribute('fill', 'none'); L.halo.setAttribute('stroke', '#38BDF8'); L.halo.setAttribute('stroke-width', '2'); linesEl.appendChild(L.halo); }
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


// ======================= camera =======================
const CAM = [[0, 0, .8, -1.0, 8.6, .55, .12], [.55, 0, .8, -1.0, 8.2, .52, .12], [1.7, 0, .55, -.55, 2.7, .25, .17], [3.0, 0, .5, -.6, 2.4, -.25, .15],
  [3.06, .9, .65, -2.1, 3.6, -.7, .12], [5.6, 1.1, .5, -1.5, 3.9, -.9, .12], [5.66, 0, .2, -1.9, 3.3, .45, .38], [8.4, 0, .35, -2.0, 3.0, .4, .3],
  [8.46, 0, 1.25, -2.3, 3.4, -.35, .12], [10.7, 0, 1.4, -2.0, 3.4, -.3, .12], [10.76, 0, 1.8, -1.1, 3.6, .55, .22], [13.0, 0, 1.8, -.9, 3.3, -.5, .2], [13.9, 0, 1.4, -.5, 3.8, -.5, .2],
  [13.97, 0, .9, -.4, 3.3, .35, .2], [14.8, 0, .8, -.4, 3.1, .3, .2], [14.9, 0, .45, -.4, 2.3, -.25, .16], [16.3, 0, .4, -.4, 2.5, .3, .16], [17.5, 0, .45, -.4, 3.0, .35, .15],
  [17.6, 0, .8, -1.0, 6.0, -.4, .13], [20.5, 0, .7, -.9, 7.5, .1, .12], [24.6, 0, .8, -1.0, 9.2, .4, .1]];
const CUTS = [3.06, 5.66, 8.46, 10.76, 13.97];
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(56,189,248,0) 0%,rgba(160,220,255,.5) 50%,rgba(56,189,248,0) 100%)'; document.body.appendChild(wipe);
const _C = V3(), _q = new THREE.Quaternion(), _ax = V3(), _bt = V3(), _bt2 = V3();
window.renderAt = function (t) {
  curT = t; const hitT = tl.hit;
  // ---- x-ray shell ----
  const op = lerp(1, .09, seg(t, .35, 1.35)) + .5 * seg(t, 19.0, 22.0) * (1 - 0), sh = clamp(op, 0, 1);
  shellMats.forEach(m => { m.opacity = sh; m.depthWrite = sh > .95; m.transparent = true; }); shellEdges.forEach(e => e.material.opacity = (1 - sh) * .85);
  // ---- table, gears, links ----
  const s = tblS(t), phi = Math.acos(1 - 2 * s), ty = tableYof(s); table.position.y = ty;
  gears.forEach(g => { g.gB.rotation.z = -Math.PI / 2 + phi; g.gA.rotation.z = Math.PI / 2 + Math.PI / NA - phi * NB / NA; g.pin.position.set(g.sd * (GX + .0), YB - CR * Math.cos(phi), GZ - CR * Math.sin(phi)); });
  links.forEach((l, i) => { const sd = i ? 1 : -1; setRod(l, V3(sd * GX, YB - CR * Math.cos(phi), GZ - CR * Math.sin(phi)), V3(sd * .62, ty + .325, GZ)); });
  for (const n in jaws) { let g; const k = NORD.indexOf(+n) < 0 ? -1 : CELLS.indexOf(+n); if (SURV.includes(+n)) g = seg(t, tl.jawGrab[0], tl.jawGrab[1]) * (1 - seg(t, tl.jawOpen[0], tl.jawOpen[1])); else { const kk = CELLS.indexOf(+n); g = seg(t, seatT(kk) - .02, seatT(kk) + .2) * (1 - seg(t, tl.jawOpen[0], tl.jawOpen[1])); }
    const off = lerp(.095, .03, g), [x] = PIN[n]; jaws[n][0].position.x = x - off; jaws[n][1].position.x = x + off; }
  // ---- sweep bar + arms ----
  const yb = yBar(t), zb = zBar(t); sweep.position.set(0, yb, zb);
  sArms.forEach(([o, i], k) => { const sd = k ? 1 : -1, P = SPV[k], E = V3(sd * .56, yb, zb), M = P.clone().lerp(E, .45), M2 = P.clone().lerp(E, .4); setRod(o, P, M); setRod(i, M2, E); });
  // ---- elevator wheel, chain, belts ----
  const wt = Math.min(t, 14.2), psi = t < 5.8 ? omega * (5.8 - tl.t0w) : omega * (wt - tl.t0w); wheel.rotation.x = psi;
  for (let i = 0; i < chainN; i++) { chainPt(i * chainTot / chainN + (t < 5.8 ? 0 : (wt - 5.8)) * .22 * omega * 1.0, _bt); chainPt(i * chainTot / chainN + (t < 5.8 ? 0 : (wt - 5.8)) * .22 * omega * 1.0 + .01, _bt2);
    dummy.position.copy(_bt); dummy.quaternion.setFromUnitVectors(V3(0, 0, 1), _bt2.clone().sub(_bt).normalize()); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); chain.setMatrixAt(i, dummy.matrix); } chain.instanceMatrix.needsUpdate = true;
  { const tot = beltLen[0] + beltLen[1], off = .5 * (clamp(t, tl.belt0, 10.8) - tl.belt0); for (let i = 0; i < cleatN; i++) { beltPoint(i * tot / cleatN + off, _bt); dummy.position.copy(_bt).add(V3(0, .03, 0)); dummy.lookAt(dummy.position.clone().add(i * tot / cleatN + off < 99 ? V3(0, 0, 1) : V3(0, 0, 1))); const u = ((i * tot / cleatN + off) % tot); dummy.rotation.set(u < beltLen[0] ? 0 : -Math.atan2(BP[2].y - BP[1].y, Math.abs(BP[2].z - BP[1].z)) * 1 + 0, 0, 0); if (u >= beltLen[0]) dummy.rotation.x = Math.atan2(BP[2].y - BP[1].y, BP[1].z - BP[2].z) * 1 - Math.PI / 2 * 0; dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cleats.setMatrixAt(i, dummy.matrix); } cleats.instanceMatrix.needsUpdate = true; }
  { const len = CBZ1 - CBZ0, off = tl.vb * (clamp(t, 9.5, 14.6) - 9.5); for (let i = 0; i < 22; i++) { dummy.position.set(0, CBY - .003, CBZ0 + (i * .11 + off) % len); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cCl.setMatrixAt(i, dummy.matrix); } cCl.instanceMatrix.needsUpdate = true; }
  { const [, px, pz] = [0].concat(track(t, PUSHK.map(k => [k[0], k[1], k[2]]), e2io)); pusher.position.set(px, CBY + .06, pz); }
  // ---- ball ----
  { const [bx, by, bz] = track(t, BALLK, lin); ball.position.set(bx, by, bz); ballPos.set(bx, by, bz); ball.rotation.x = -bz / BALLR * .9 - bx / BALLR * 0; ball.rotation.z = bx / BALLR * .5; }
  // ---- pins ----
  for (const n in PIN) { pinPose(+n, t, _C, _q); _ax.copy(UPV).applyQuaternion(_q); pinMesh[n].quaternion.copy(_q); pinMesh[n].position.copy(_C).addScaledVector(_ax, -.19); }
  // ---- pressure rings ----
  EVT.forEach((e, i) => { const m = ringM[i], a = t - e[0]; m.material.opacity = 0; if (a < 0 || a > .45) return; const k = a / .45; m.position.set(e[1], e[2] + (e[5] ? tY(t) : 0), e[3]); m.scale.setScalar(.03 + e[4] * e2o(k)); m.material.opacity = .85 * (1 - k); });
  dustP.begin(); { const a = t - hitT; if (a > 0 && a < 1.2) for (let i = 0; i < 90; i++) { const r1 = H(i * 2.3), r2 = H(i * 3.9), r3 = H(i * 5.7), u = Math.min(a * (.6 + r1), 1.2); dustP.add((r2 - .5) * 1.0 * u, .03 + .25 * r3 * Math.min(1, a * 3) - .1 * u * u, -.1 - r1 * 1.0 * u, .03 + .03 * r2, .5 * (1 - a / 1.2)); } } dustP.end();
  swarfP.begin(); if (t > tl.swRun[0] && t < tl.swRun[1] + .3) for (let i = 0; i < 60; i++) { const u = fract(t * 3 + i / 60), r = H(i * 1.7); swarfP.add((r - .5) * 1.0, .05 + .1 * u, zb + .1 - u * .3, .02, (1 - u) * .7); } swarfP.end();
  // ---- camera ----
  const [tx, ty2, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty2 + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty2, tz); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 60}px, ${-ty2 * 10}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = CUTS[0]; for (const c of CUTS) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .85; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
