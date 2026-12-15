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
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xCDC3B2, 55, 190);
const FOV = 36;
const camera = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.05, 500);
const PSCALE = 1920 / (2 * Math.tan(FOV * Math.PI / 360));
{ const env = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#8fb6e0'); gr.addColorStop(.45, '#eef0ee'); gr.addColorStop(.52, '#8a7d66'); gr.addColorStop(1, '#3b3326'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,248,225,1)'; g.beginPath(); g.arc(w * .7, h * .18, 34, 0, 7); g.fill(); });
  env.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; }
scene.add(new THREE.HemisphereLight(0xd6e6ff, 0x6b5a40, .6));
const sunL = new THREE.DirectionalLight(0xfff0d8, 2.4); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
Object.assign(sunL.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 80 }); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = .03;
scene.add(sunL, sunL.target);
const rimL = new THREE.DirectionalLight(0x9cc8ff, .8); rimL.position.set(-14, 8, -10); scene.add(rimL);
const fillL = new THREE.DirectionalLight(0xffd9a0, .5); fillL.position.set(-6, -4, 12); scene.add(fillL);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0, envMapIntensity: .6 }, o));

// ======================= 2D sky backdrop (parallax) =======================
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const sky = g.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#3C75B6'); sky.addColorStop(.30, '#7FAEDB'); sky.addColorStop(.55, '#D2DCE2'); sky.addColorStop(1, '#D9CDB7');
  g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
  const sun = g.createRadialGradient(W * .78, Hh * .12, 0, W * .78, Hh * .12, 520); sun.addColorStop(0, 'rgba(255,250,225,.95)'); sun.addColorStop(.14, 'rgba(255,240,200,.5)'); sun.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = sun; g.fillRect(0, 0, W, Hh);
  const r = mulberry32(5);
  for (let i = 0; i < 14; i++) { const cx = r() * W, cy = Hh * (.06 + .22 * r()), s = 120 + 220 * r(); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, s);
    gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); }
  g.fillStyle = 'rgba(120,130,140,.55)'; g.beginPath(); g.moveTo(0, Hh * .42); for (let x = 0; x <= W; x += 40) g.lineTo(x, Hh * (.40 + .05 * Math.sin(x * .004) + .03 * r())); g.lineTo(W, Hh * .6); g.lineTo(0, Hh * .6); g.fill(); }

// ======================= textures / geometry helpers =======================
const graniteTex = canvasTex(512, 512, (g, w, h) => { const r = mulberry32(11); g.fillStyle = '#A09089'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .5 ? '181,135,122' : '120,120,126'},${.12 + .18 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 12 + 40 * r(), 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { const q = r(); g.fillStyle = q < .35 ? 'rgba(235,230,224,.85)' : q < .65 ? 'rgba(40,38,42,.8)' : 'rgba(196,130,118,.75)'; g.fillRect(r() * w, r() * h, 1 + 3 * r(), 1 + 3 * r()); } });
const cliffTex = canvasTex(512, 512, (g, w, h) => { const r = mulberry32(17); g.fillStyle = '#8B8378'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,55,48' : '190,180,160'},${.1 + .2 * r()})`; g.fillRect(r() * w, 0, 3 + 22 * r(), h); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${r() < .5 ? '70,64,56' : '170,160,140'},${.12 + .2 * r()})`; g.fillRect(0, r() * h, w, 2 + 14 * r()); } }, [6, 1]);
const dirtTex = canvasTex(512, 512, (g, w, h) => { const r = mulberry32(3); g.fillStyle = '#9A8B72'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < .5 ? '110,95,72' : '190,175,150'},${.1 + .2 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 6 + 30 * r(), 0, 7); g.fill(); }
  for (let i = 0; i < 3500; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,52,42' : '215,205,185'},${.3 + .5 * r()})`; g.fillRect(r() * w, r() * h, 1 + 3 * r(), 1 + 3 * r()); } }, [70, 70]);
const trackTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#1b1c1e'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#34363a'; g.fillRect(x + 2, 4, 11, h - 8); g.fillStyle = '#0c0c0d'; g.fillRect(x + 7, 4, 2, h - 8); } }, [4, 1]);
function roughGeo(w, h, d, sg, amp, seed) {
  const g = new THREE.BoxGeometry(w, h, d, sg, sg, sg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = H(Math.round(x * 997 + seed) * 0.37 + Math.round(y * 991) * 1.13 + Math.round(z * 983) * 2.71 + seed), m = (n - .5) * 2 * amp;
    p.setXYZ(i, x + m * Math.sign(x) * .7, y + m * Math.sign(y) * .7, z + m * Math.sign(z) * .7); }
  g.computeVertexNormals(); return g; }
const graniteMat = mat(0xffffff, { map: graniteTex, roughness: .88, flatShading: true });
const quarry = new THREE.Group(); scene.add(quarry);
const addQ = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; quarry.add(m); return m; };

// ======================= quarry environment =======================
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat(0xffffff, { map: dirtTex, roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; quarry.add(gr);
  const cm = mat(0xffffff, { map: cliffTex, roughness: 1, flatShading: true });
  for (let k = 0; k < 4; k++) addQ(new THREE.Mesh(roughGeo(280, 9, 14, 14, 1.4, 10 + k), cm), 0, 4.5 + k * 8.2, -38 - k * 11).castShadow = false;
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const m = addQ(new THREE.Mesh(roughGeo(16, 9, 90, 10, 1.3, 40 + k + s), cm), s * (36 + k * 12), 4.5 + k * 8.2, -4 - k * 4); m.castShadow = false; }
  const r = mulberry32(9);
  for (let i = 0; i < 9; i++) { const mg = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mat(0x8F8266, { roughness: 1 })); const p = mg.geometry.attributes.position;
    for (let j = 0; j < p.count; j++) { const k = .9 + .2 * H(Math.round(p.getX(j) * 3) * 7.1 + Math.round(p.getY(j) * 3) * 3.3 + Math.round(p.getZ(j) * 3) + i * 17); p.setXYZ(j, p.getX(j) * k, p.getY(j) * k, p.getZ(j) * k); } mg.geometry.computeVertexNormals();
    const s = 3 + 4 * r(); mg.scale.set(s * 1.5, s * .55, s); const sx = (r() < .5 ? -1 : 1) * (16 + 20 * r()); addQ(mg, sx, s * .12, -12 - 22 * r()); }
  for (let i = 0; i < 38; i++) { const mg = new THREE.Mesh(new THREE.IcosahedronGeometry(.25 + .55 * r(), 0), graniteMat); const x = (r() - .5) * 46, z = -6 - r() * 18;
    if (Math.abs(x) < 3 && z > -8) continue; mg.scale.set(1, .6 + .4 * r(), 1); addQ(mg, x, .15, z, r() * 3, r() * 3, 0); }
  // light towers (industrial lighting)
  for (const [x, z] of [[-9, -9], [12, -10]]) { addQ(new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 10, 8), mat(0x555a60, { metalness: .6 })), x, 5, z);
    const lamp = addQ(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1, .3), mat(0x222, { emissive: 0xffe2a8, emissiveIntensity: 1.8 })), x, 10.3, z + .3); lamp.castShadow = false;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,236,190,.9)'); q.addColorStop(.35, 'rgba(255,220,150,.25)'); q.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    gl.position.set(x, 10.3, z + .6); gl.scale.set(9, 6, 1); quarry.add(gl); const pl = new THREE.PointLight(0xffd9a0, 12, 34, 1.6); pl.position.set(x, 9.5, z + 2); quarry.add(pl); }
  // parked dump truck
  { const T = new THREE.Group(), tm = mat(0xD8C21A, { metalness: .3, roughness: .5 }), dk = mat(0x202225);
    const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; T.add(o); return o; };
    b(7, 1, 3.4, dk, 0, 1.6, 0); const bed = b(6, 2.2, 3.4, tm, -.8, 3.2, 0); bed.rotation.z = .12; b(2.2, 2.2, 3.2, tm, 3.9, 2.9, 0); b(.1, 1, 2.6, mat(0x9fc6e8, { metalness: .8, roughness: .1 }), 5.05, 3.3, 0);
    for (const [x, z] of [[-2.6, 1.8], [-2.6, -1.8], [3.2, 1.8], [3.2, -1.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .9, 20), dk); w.rotation.x = Math.PI / 2; w.position.set(x, 1.25, z); w.castShadow = true; T.add(w); }
    T.position.set(-20, 0, -22); T.rotation.y = .5; quarry.add(T); }
  // traffic cones + barriers
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 12), mat(0xFF6A1A, { roughness: .6 })); c.position.set(-5.5 + i * 1.1, .3, 6.8 + (i % 2) * .5); c.castShadow = true; quarry.add(c); }
}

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
const dustP = mkPts(700, 0xC4B49A, false), mistP = mkPts(120, 0xE8F6FF, false), sparkP = mkPts(300, 0xFFC878, true);
const gasP = mkPts(160, 0x6FD6FF, true), oilP = mkPts(320, 0x38BDF8, true), ringsGlow = mkPts(8, 0xFFFFFF, true);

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

// ======================= excavator builder =======================
function mkExcavator(kind, fwd) {      // fwd = -1: faces -x ; +1 faces +x. Cab sits on the camera (+z) side.
  const G = new THREE.Group(), ex = { G, kind, fwd, Lb: 4.6, Ls: 3.1 };
  const yel = mat(0xE8A200, { roughness: .45, metalness: .3 }), blk = mat(0x24282c, { roughness: .6, metalness: .45 }), stl = mat(0x9aa1a8, { roughness: .3, metalness: .85 }), dgr = mat(0x3a3f44, { roughness: .6, metalness: .4 });
  const trk = mat(0xffffff, { map: trackTex, roughness: .9 });
  const add = (geo, m, x, y, z, par = G) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const B = (w, h, d, m, x, y, z, par) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, par);
  const Cy = (r, h, m, x, y, z, ax = 'x', par, seg = 20) => { const o = add(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z, par); if (ax === 'z') o.rotation.x = Math.PI / 2; if (ax === 'x') o.rotation.z = Math.PI / 2; return o; };
  const sgn = fwd < 0 ? 1 : -1;      // mirror helper: machine built facing -x, mirrored in x if fwd > 0 (via root rotation) -> we rotate root instead
  for (const z of [-1.5, 1.5]) { B(3.2, 1.15, .9, trk, 0, .6, z); for (const x of [-1.6, 1.6]) Cy(.575, .9, trk, x, .6, z, 'z');
    for (let i = -2; i <= 2; i++) Cy(.2, .08, stl, i * .7, .35, z + Math.sign(z) * .46, 'z', G, 12); Cy(.3, .08, dgr, -1.6, .6, z + Math.sign(z) * .46, 'z', G, 14); Cy(.3, .08, dgr, 1.6, .6, z + Math.sign(z) * .46, 'z', G, 14); }
  B(3.4, .6, 2.4, blk, 0, 1.2, 0); Cy(1.25, .18, stl, 0, 1.6, 0, 'y', G, 28);
  B(4.1, .45, 3.0, dgr, .2, 1.85, 0);
  B(1.7, 1.05, 2.8, yel, 1.45, 2.6, 0); for (let i = 0; i < 5; i++) B(.04, .7, 2.4, blk, 0.62, 2.7, -1 + i * .5 + .0 + 0);   // vents
  B(1.15, 1.35, 3.0, mat(0x2f3338, { roughness: .6, metalness: .4 }), 2.7, 2.25, 0); B(1.2, .1, 3.04, yel, 2.7, 2.98, 0);
  Cy(.09, .9, blk, 1.9, 3.5, -.7, 'y', G, 8);
  B(.95, .9, 1.1, yel, -1.45, 2.45, 0);    // boom foot
  // --- cab (glass) + operator ---
  const cab = new THREE.Group(); cab.position.set(-.25, 2.1, 1.0); G.add(cab); ex.cab = cab;
  const gl = new THREE.MeshPhysicalMaterial({ color: 0xaad8ff, transparent: true, opacity: .2, roughness: .05, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  B(1.6, .08, 1.3, dgr, 0, 0, 0, cab); B(1.8, .1, 1.5, yel, 0, 1.75, 0, cab);
  for (const [x, z] of [[-.78, -.62], [-.78, .62], [.78, -.62], [.78, .62]]) B(.07, 1.7, .07, yel, x, .88, z, cab);
  for (const [w, d, x, z] of [[.02, 1.2, -.8, 0], [.02, 1.2, .8, 0], [1.6, .02, 0, .64], [1.6, .02, 0, -.64]]) B(w, 1.6, d, gl, x, .9, z, cab).castShadow = false;
  B(.5, .14, .5, blk, .12, .4, 0, cab); B(.1, .62, .5, blk, .36, .7, 0, cab);                                   // seat
  const op = new THREE.Group(); cab.add(op); ex.op = op;
  B(.36, .58, .34, mat(0xC6F000, { roughness: .6 }), .08, 1.0, 0, op); B(.37, .06, .35, mat(0x888888), .08, .92, 0, op); B(.37, .06, .35, mat(0x888888), .08, 1.08, 0, op);
  B(.62, .16, .3, mat(0x2b3a55), -.18, .55, 0, op); B(.16, .5, .26, mat(0x2b3a55), -.48, .3, 0, op);
  add(new THREE.SphereGeometry(.15, 16, 12), mat(0xD9A27C, { roughness: .8 }), .06, 1.46, 0, op);
  const hat = add(new THREE.SphereGeometry(.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xF4F4F4, { roughness: .4 }), .06, 1.49, 0, op); B(.24, .02, .2, mat(0xF4F4F4), -.04, 1.49, 0, op);
  B(.14, .4, .14, mat(0xC6F000), .06, 1.08, .24, op).visible = false;
  const lever = new THREE.Group(); lever.position.set(-.38, .35, .28); cab.add(lever); ex.lever = lever;
  Cy(.03, .5, blk, 0, .25, 0, 'y', lever, 8); add(new THREE.SphereGeometry(.07, 10, 8), mat(0xE02020, { roughness: .4 }), 0, .52, 0, lever);
  B(.4, .2, .4, blk, -.38, .12, .28, cab);
  const arm1 = Cy(.055, 1, mat(0xC6F000), 0, 0, 0, 'y', cab, 8), arm2 = Cy(.045, 1, mat(0xD9A27C), 0, 0, 0, 'y', cab, 8);   // operator arm (upper + hand-forearm)
  ex.arm1 = arm1; ex.arm2 = arm2; ex.sh = new THREE.Vector3(.1, 1.18, .24); ex.shUp = new THREE.Vector3();
  const beacon = add(new THREE.SphereGeometry(.1, 10, 8), mat(0xff8800, { emissive: 0xff7700, emissiveIntensity: 2 }), .4, 1.88, .2, cab); ex.beacon = beacon;
  // --- arm (boom + stick + attachment) in a yawed frame: local +x = machine forward ---
  const arm = new THREE.Group(); arm.position.set(-1.45, 2.45, 0); arm.rotation.y = Math.PI; G.add(arm); ex.arm = arm;
  const boomS = new THREE.Shape(); [[-.35, .2], [1.5, .85], [4.6, .3], [4.6, -.3], [2.0, .22], [.4, -.42], [-.35, -.45]].forEach((p, i) => i ? boomS.lineTo(p[0], p[1]) : boomS.moveTo(p[0], p[1]));
  const boomG = new THREE.Group(); arm.add(boomG); ex.boomG = boomG;
  const bm = add(new THREE.ExtrudeGeometry(boomS, { depth: .6, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }), yel, 0, 0, -.3, boomG);
  const stickS = new THREE.Shape(); [[-.3, .28], [.6, .4], [3.1, .18], [3.1, -.18], [.6, -.34], [-.3, -.28]].forEach((p, i) => i ? stickS.lineTo(p[0], p[1]) : stickS.moveTo(p[0], p[1]));
  const stickG = new THREE.Group(); arm.add(stickG); ex.stickG = stickG;
  add(new THREE.ExtrudeGeometry(stickS, { depth: .46, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }), yel, 0, 0, -.23, stickG);
  for (const p of [[0, 0], [ex.Lb, 0]]) Cy(.2, .9, stl, p[0], p[1], 0, 'z', p[0] ? stickG : boomG, 14);
  ex.ramBoom = [Cy(.14, 1, dgr, 0, 0, 0, 'y', arm, 10), Cy(.085, 1, stl, 0, 0, 0, 'y', arm, 8)]; ex.ramStick = [Cy(.14, 1, dgr, 0, 0, 0, 'y', arm, 10), Cy(.085, 1, stl, 0, 0, 0, 'y', arm, 8)];
  ex.ramBoom.forEach(r => r.position.z = .5); ex.ramStick.forEach(r => r.position.z = .5);
  // anchors for the hydraulic hose
  const anc = (par, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); par.add(o); return o; };
  ex.hA = anc(G, -.9, 2.35, -.4); ex.hB = anc(boomG, 1.4, .72, -.28); ex.hC = anc(stickG, 1.1, .38, -.28); ex.hD = anc(G, 0, 0, 0);
  // --- attachment ---
  const att = new THREE.Group(); arm.add(att); ex.att = att;
  if (kind === 'breaker') {
    const brk = new THREE.Group(); att.add(brk); ex.brk = brk;
    B(.55, .5, .5, dgr, 0, -.1, 0, brk); const body = B(.74, 1.6, .74, mat(0x2c3034, { roughness: .5, metalness: .5 }), 0, -1.2, 0, brk); B(.78, .22, .78, mat(0xE8A200), 0, -.65, 0, brk); B(.78, .18, .78, mat(0xE8A200), 0, -1.65, 0, brk);
    B(.62, .5, .62, blk, 0, -2.25, 0, brk);
    const chis = new THREE.Group(); chis.position.set(0, -2.45, 0); brk.add(chis); ex.chisel = chis;
    const cm = mat(0xB9C0C7, { roughness: .28, metalness: .95 }); add(new THREE.CylinderGeometry(.1, .1, 1.25, 16), cm, 0, -.62, 0, chis); add(new THREE.ConeGeometry(.1, .24, 16), cm, 0, -1.37, 0, chis).rotation.z = Math.PI;
    ex.chiselAnc = anc(chis, 0, -.6, .12); ex.noz = anc(brk, .36, -1.95, 0); ex.hD.parent.remove(ex.hD); ex.hD = anc(brk, .1, -.2, -.3); ex.tipAnc = anc(chis, 0, -1.49, 0); ex.HB = 2.45 + 1.49;
    ex.noz.visible = true; B(.1, .1, .18, stl, .4, -1.95, 0, brk);
  } else {
    const bs = new THREE.Shape(); [[.25, .45], [-.05, -.1], [.1, -.65], [.55, -1.02], [1.0, -1.12], [1.4, -.98], [1.02, -.84], [.65, -.68], [.45, -.3], [.5, .2]].forEach((p, i) => i ? bs.lineTo(p[0], p[1]) : bs.moveTo(p[0], p[1]));
    const buck = new THREE.Group(); att.add(buck); ex.buck = buck;
    add(new THREE.ExtrudeGeometry(bs, { depth: 1.5, bevelEnabled: false }), mat(0x30353a, { roughness: .5, metalness: .6 }), 0, 0, -.75, buck);
    for (let i = 0; i < 5; i++) B(.4, .1, .16, stl, 1.28, -1.03, -.6 + i * .3, buck).rotation.z = -.5;
    ex.bucketAnc = anc(buck, .72, -.62, 0);
  }
  return ex; }

// 2-link IK in the arm plane. wrist target in world (wx,wy). returns [theta1, a2]
const _v = new THREE.Vector3();
function poseArm(ex, wx, wy) {
  ex.arm.getWorldPosition(_v); const ax = _v.x, ay = _v.y; const sg = ex.fwd;       // forward direction in world x
  let X = (wx - ax) * sg, Y = wy - ay; const Lb = ex.Lb, Ls = ex.Ls;
  let d = Math.hypot(X, Y), dc = clamp(d, Math.abs(Lb - Ls) + .08, Lb + Ls - .08); if (d > 0) { X *= dc / d; Y *= dc / d; d = dc; }
  const al = Math.atan2(Y, X), be = Math.acos(clamp((Lb * Lb + d * d - Ls * Ls) / (2 * Lb * d), -1, 1)), th = al + be;
  const P1 = [Lb * Math.cos(th), Lb * Math.sin(th)], a2 = Math.atan2(Y - P1[1], X - P1[0]);
  ex.boomG.rotation.z = th; ex.stickG.position.set(P1[0], P1[1], 0); ex.stickG.rotation.z = a2; ex.att.position.set(X, Y, 0);
  const rm = (r, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) - Math.PI / 2;
    r[0].position.set(a[0] + dx * .28, a[1] + dy * .28, .5); r[0].scale.y = L * .56; r[0].rotation.z = ang; r[1].position.set(a[0] + dx * .72, a[1] + dy * .72, .5); r[1].scale.y = L * .56; r[1].rotation.z = ang; };
  const bp = (u, nrm) => [P1[0] * u - Math.sin(th) * nrm, P1[1] * u + Math.cos(th) * nrm];
  rm(ex.ramBoom, [-.6, -.2], bp(.34, -.45)); const sp = (u, nrm) => [P1[0] + Ls * u * Math.cos(a2) - Math.sin(a2) * nrm, P1[1] + Ls * u * Math.sin(a2) + Math.cos(a2) * nrm];
  rm(ex.ramStick, bp(.58, .62), sp(.18, .5));
  return [th, a2]; }

// ======================= machines =======================
const A = mkExcavator('breaker', -1); A.G.position.set(6.6, 0, 0); quarry.add(A.G);
const C = mkExcavator('bucket', 1); C.G.position.set(-9.8, 0, 0); C.G.rotation.y = Math.PI; C.G.scale.z = -1; quarry.add(C.G);
for (const m of [A, C]) m.G.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });

// ---- hydraulic hose (carrier -> breaker) with oil glow ----
const hoseMat = mat(0x141516, { roughness: .6, metalness: .2 }), oilGlowMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
let hoseMesh = null, hoseGlow = null, hoseCurve = null;
function updHose(flow) {
  const P = [A.hA, A.hB, A.hC, A.hD].map(o => o.getWorldPosition(new THREE.Vector3()));
  const mid = P[0].clone().lerp(P[1], .5); mid.y += .35; const mid2 = P[2].clone().lerp(P[3], .5); mid2.x += .18 * Math.sign(A.fwd) * -1; mid2.y -= .1;
  hoseCurve = new THREE.CatmullRomCurve3([P[0], mid, P[1], P[2], mid2, P[3]], false, 'centripetal');
  if (hoseMesh) { quarry.remove(hoseMesh, hoseGlow); hoseMesh.geometry.dispose(); hoseGlow.geometry.dispose(); }
  hoseMesh = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 60, .07, 8), hoseMat); hoseMesh.castShadow = true;
  hoseGlow = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 60, .1, 8), oilGlowMat); quarry.add(hoseMesh, hoseGlow); oilGlowMat.opacity = .5 * flow; }

// ======================= rocks =======================
// hook block: two halves + crack ribbons
const blockG = new THREE.Group(); quarry.add(blockG);
const bL = new THREE.Mesh(roughGeo(1.2, 1.7, 1.8, 5, .018, 1), graniteMat), bR = new THREE.Mesh(roughGeo(1.2, 1.7, 1.8, 5, .018, 2), graniteMat);
bL.position.set(-.6, .85, 0); bR.position.set(.6, .85, 0); for (const b of [bL, bR]) { b.castShadow = b.receiveShadow = true; blockG.add(b); }
const topDeb = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(roughGeo(.28 + .12 * H(i), .2, .26, 2, .03, 70 + i), graniteMat); m.castShadow = true; blockG.add(m); topDeb.push(m); }
const crackA = []; {
  const fr = (x0, x1, y0, y1, seed, n = 22) => zig(new THREE.Vector3(x0, y0, .97), new THREE.Vector3(x1, y1, .97), n, .16, seed, 'x');
  crackA.push(...crackSet(blockG, [fr(0, .02, 1.7, .08, 3), fr(.02, .75, 1.25, .55, 9, 12), fr(-.02, -.62, .9, .3, 21, 10)], new THREE.Vector3(0, 0, 1).cross(new THREE.Vector3(0, 1, 0)).multiplyScalar(-1).normalize(), .02, .05));
  crackA.push(...crackSet(blockG, [zig(new THREE.Vector3(0, 1.72, 0), new THREE.Vector3(.05, 1.72, .93), 12, .12, 31, 'x'), zig(new THREE.Vector3(0, 1.72, 0), new THREE.Vector3(-.04, 1.72, -.93), 12, .12, 41, 'x')], new THREE.Vector3(1, 0, 0), .02, .05)); }
// boulder: 3x2x2 chunk grid
const boulderG = new THREE.Group(); quarry.add(boulderG);
const chunks = []; { let id = 0; for (let ix = 0; ix < 3; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) { id++;
  const m = new THREE.Mesh(roughGeo(1.0, 1.1, 1.0, 5, .07, 100 + id), graniteMat); m.castShadow = m.receiveShadow = true; boulderG.add(m);
  const start = new THREE.Vector3((ix - 1) * 1.0, .55 + iy * 1.1, (iz - .5) * 1.0);
  const r = n => H(id * 13.7 + n);
  const land = new THREE.Vector3((ix - 1) * 1.55 - 1.0 + (r(1) - .5) * .9, .3 + .12 * r(2), (iz - .5) * 1.7 + (r(3) - .5) * .8);
  chunks.push({ m, start, land, ix, iy, iz, rot: new THREE.Vector3(r(4) * 2 - 1, r(5) * 2 - 1, r(6) * 2 - 1), pick: ix <= 1 && iy === 0 }); } }
const pickIdx = chunks.map((c, i) => c.pick ? i : -1).filter(i => i >= 0);   // chunks the bucket carries away
const crackD = crackSet(boulderG, [zig(new THREE.Vector3(0, 2.25, 1.04), new THREE.Vector3(.1, .05, 1.04), 24, .22, 51, 'x'), zig(new THREE.Vector3(-.3, 2.0, 1.04), new THREE.Vector3(-1.45, 1.0, 1.04), 14, .18, 61, 'y'), zig(new THREE.Vector3(.35, 1.4, 1.04), new THREE.Vector3(1.48, .5, 1.04), 14, .18, 71, 'y'),
  zig(new THREE.Vector3(0, 2.24, -.1), new THREE.Vector3(.03, 2.24, 1.0), 12, .12, 81, 'x')], new THREE.Vector3(1, 0, 0), .025, .06);
const SRK = [];        // all hammer strikes on rock: x, y of the contact point
TL.A.forEach((t, i) => SRK.push({ t, x: 0, y: 1.7, big: i === TL.A.length - 1 })); TL.B.forEach(t => SRK.push({ t, x: .55, y: 1.7, big: 0 })); TL.D.forEach((t, i) => SRK.push({ t, x: 0, y: 2.2, big: i === TL.D.length - 1 }));
const SRt = SRK.map(s => s.t);
const chipMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, .075, .09), graniteMat, 900); chipMesh.castShadow = true; chipMesh.frustumCulled = false; quarry.add(chipMesh);
const impRing = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.88, 1, 48), new THREE.MeshBasicMaterial({ color: 0xBFEFFF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; quarry.add(m); impRing.push(m); }

// ======================= mechanism cut-away =======================
const XM = 60, mech = new THREE.Group(); mech.position.set(XM, 0, 0); scene.add(mech);
const M = (geo, m, x, y, z, par = mech) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
const steel = mat(0xB4BCC5, { roughness: .3, metalness: .9 }), darkSt = mat(0x3C4650, { roughness: .45, metalness: .85, side: THREE.DoubleSide });
const glassM = new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, transparent: true, opacity: .09, roughness: .05, side: THREE.DoubleSide, depthWrite: false });
const cyanLine = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
const shell = (r0, r1, y0, y1) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 56, 1, true, Math.PI / 2, Math.PI), q = new THREE.CylinderGeometry(r1, r0, y1 - y0, 56, 1, true, -Math.PI / 2, Math.PI);
  M(g, darkSt, 0, (y0 + y1) / 2, 0); M(q, glassM, 0, (y0 + y1) / 2, 0).castShadow = false;
  for (const s of [-1, 1]) { M(new THREE.BoxGeometry(.035, y1 - y0, .035), cyanLine, s * (r0 + r1) / 2, (y0 + y1) / 2, 0); }
  for (const y of [y0, y1]) { const t = M(new THREE.TorusGeometry(y === y0 ? r0 : r1, .018, 8, 56), cyanLine, 0, y, 0); t.rotation.x = Math.PI / 2; } };
shell(.62, .62, 1.25, 2.5); shell(.76, .76, 2.5, 4.7); shell(.7, .7, 4.7, 5.75);
M(new THREE.CylinderGeometry(.72, .72, .16, 40), darkSt, 0, 5.83, 0); M(new THREE.CylinderGeometry(.14, .14, .3, 14), steel, 0, 6.05, 0);          // top cap + charge valve
{ const lin = M(new THREE.CylinderGeometry(.54, .54, 2.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .12, wireframe: true, side: THREE.DoubleSide }), 0, 3.6, 0); lin.castShadow = false; }
// chisel
const chiselG = new THREE.Group(); mech.add(chiselG);
M(new THREE.CylinderGeometry(.17, .17, 2.0, 6), mat(0xCFD6DC, { roughness: .25, metalness: .95, flatShading: true }), 0, 1.25, 0, chiselG); M(new THREE.ConeGeometry(.17, .3, 6), mat(0xCFD6DC, { roughness: .25, metalness: .95 }), 0, .1, 0, chiselG).rotation.z = Math.PI;
M(new THREE.CylinderGeometry(.27, .27, .12, 24), steel, 0, 2.2, 0, chiselG);
for (const y of [1.65, 1.95]) { const p = M(new THREE.CylinderGeometry(.06, .06, .7, 10), mat(0xE8A200, { metalness: .6, roughness: .4 }), 0, y, 0, chiselG); p.rotation.x = Math.PI / 2; }
for (const y of [1.45, 2.35]) M(new THREE.CylinderGeometry(.36, .36, .14, 28), mat(0x62707C, { roughness: .4, metalness: .85 }), 0, y, 0);
// piston (local y=0 at its bottom)
const pistonG = new THREE.Group(); mech.add(pistonG);
M(new THREE.CylinderGeometry(.2, .2, .55, 24), steel, 0, .275, 0, pistonG); M(new THREE.CylinderGeometry(.5, .5, .4, 36), mat(0xE6EBEF, { roughness: .22, metalness: .95 }), 0, .75, 0, pistonG);
M(new THREE.CylinderGeometry(.34, .34, .95, 30), steel, 0, 1.425, 0, pistonG); M(new THREE.CylinderGeometry(.24, .24, .3, 24), steel, 0, 2.05, 0, pistonG);
{ for (const y of [.55, .95]) { const t = M(new THREE.TorusGeometry(.5, .025, 8, 40), mat(0xF08A00, { metalness: .4, roughness: .4 }), 0, y, 0, pistonG); t.rotation.x = Math.PI / 2; } }
const pistonAnc = new THREE.Object3D(); pistonAnc.position.set(.3, 1.45, .18); pistonG.add(pistonAnc);
// gas + oil volumes
const gasMat = new THREE.MeshBasicMaterial({ color: 0x2FB0FF, transparent: true, opacity: .26, blending: THREE.AdditiveBlending, depthWrite: false });
const gasM = M(new THREE.CylinderGeometry(.5, .5, 1, 36), gasMat, 0, 5, 0); gasM.castShadow = false;
const oilMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false });
const oilM = M(new THREE.CylinderGeometry(.54, .54, 1, 36), oilMat, 0, 3, 0); oilM.castShadow = false;
const oilAnc = new THREE.Object3D(); mech.add(oilAnc);
// hoses (in / out ports)
const portIn = [new THREE.Vector3(3.2, 4.3, .15), new THREE.Vector3(1.9, 3.7, .12), new THREE.Vector3(1.2, 3.4, 0), new THREE.Vector3(.76, 3.3, 0)];
const portOut = [new THREE.Vector3(.76, 2.75, 0), new THREE.Vector3(1.2, 2.7, -.05), new THREE.Vector3(2.0, 2.3, -.15), new THREE.Vector3(3.2, 2.0, -.2)];
const cIn = new THREE.CatmullRomCurve3(portIn), cOut = new THREE.CatmullRomCurve3(portOut);
for (const c of [cIn, cOut]) { M(new THREE.TubeGeometry(c, 30, .11, 10), mat(0x151719, { roughness: .5 }), 0, 0, 0); M(new THREE.TubeGeometry(c, 30, .135, 10), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0).castShadow = false; }
// recoil rings
const recoil = [2.62, 3.6, 4.58].map(y => { const t = M(new THREE.TorusGeometry(.8, .075, 14, 56), mat(0xF08A00, { roughness: .45, metalness: .3, emissive: 0xff7000, emissiveIntensity: 0 }), 0, y, 0); t.rotation.x = Math.PI / 2; t.userData.y = y; return t; });
const ringAnc = new THREE.Object3D(); ringAnc.position.set(.8, 3.6, 0); mech.add(ringAnc);
const gasAnc = new THREE.Object3D(); gasAnc.position.set(.42, 5.2, .25); mech.add(gasAnc);
// floor
{ const gh = new THREE.GridHelper(14, 28, 0x38BDF8, 0x1c5f86); gh.material.transparent = true; gh.material.opacity = .45; mech.add(gh);
  const rg = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.2, 64), new THREE.MeshBasicMaterial({ color: 0x38BDF8, side: THREE.DoubleSide })); rg.rotation.x = -Math.PI / 2; rg.position.y = .01; mech.add(rg); }
const mFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,225,160,.7)'); q.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
mFlash.position.set(0, 2.25, .2); mech.add(mFlash);
const mRing = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xBFEFFF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 2.2; mech.add(m); mRing.push(m); }
const mLight = new THREE.PointLight(0x58C8FF, 30, 14, 2); mLight.position.set(2.2, 3.6, 3.2); mech.add(mLight);
const mLight2 = new THREE.PointLight(0xFFB060, 0, 8, 2); mLight2.position.set(0, 2.4, 1.2); mech.add(mLight2);
// piston cycle (single source: TL.C0 + TL.C strike times)
const CS = [TL.C0, ...TL.C.slice(0, -1)], CE = TL.C;
function pist(t) { for (let i = 0; i < CE.length; i++) if (t < CE[i]) { if (t < CS[i]) break; const u = (t - CS[i]) / (CE[i] - CS[i]);
    if (u < .72) return { yp: lerp(2.2, 3.25, e2io(u / .72)), u, mode: 0 }; if (u < .88) return { yp: 3.25, u, mode: 1 }; const f = (u - .88) / .12; return { yp: lerp(3.25, 2.2, f * f), u, mode: 2 }; }
  return { yp: 2.2, u: 0, mode: 3 }; }

// ======================= labels (one leader-line label at a time) =======================
const wp = (o, x = 0, y = 0, z = 0) => () => { _v.set(x, y, z); o.localToWorld(_v); return _v.clone(); };
const fixed = (x, y, z) => () => new THREE.Vector3(x, y, z);
const LABELS = [
  { t: [.3, 2.2], x: 60, y: 520, w: 470, title: 'HARDENED STEEL CHISEL', sub: 'forged tool steel · moil point', side: 'r', anchor: wp(A.chisel, 0, -.55, .1) },
  { t: [2.3, 3.9], x: 540, y: 520, w: 470, title: 'SHOCKWAVE FRACTURE', sub: 'stress crack splits the granite', side: 'l', anchor: fixed(.02, 1.0, 1.0) },
  { t: [9.75, 12.5], x: 60, y: 470, w: 520, title: 'HIGH-PRESSURE HYDRAULICS', sub: 'carrier oil line · ≈170 bar', side: 'r', anchor: () => hoseCurve ? hoseCurve.getPointAt(.52) : fixed(2, 4, 0)() },
  { t: [13.85, 15.9], x: 60, y: 430, w: 440, title: 'IMPACT PISTON', sub: 'forged steel · lifted by oil', side: 'r', anchor: wp(pistonAnc, 0, 0, 0) },
  { t: [15.95, 21.3], x: 520, y: 430, w: 480, title: 'NITROGEN GAS CHAMBER', sub: 'compressed gas spring', side: 'l', anchor: wp(gasAnc, 0, 0, 0) },
  { t: [24.85, 28.0], x: 60, y: 430, w: 440, title: 'RECOIL RINGS', sub: 'absorb the rebound', side: 'r', anchor: wp(ringAnc, 0, 0, 0) },
  { t: [28.15, 31.2], x: 520, y: 430, w: 480, title: '1,500 BPM IMPACT RATE', sub: 'blows per minute · up to', side: 'l', anchor: wp(A.chisel, 0, -.9, .1) },
];
LABELS.forEach((L, i) => { if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
const labelsEl = document.getElementById('labels'), linesEl = document.getElementById('lines'), NS = 'http://www.w3.org/2000/svg';
for (const L of LABELS) {
  const d = document.createElement('div'); d.className = 'lbl'; d.style.left = L.x + 'px'; d.style.top = L.y + 'px'; d.style.width = L.w + 'px'; d.innerHTML = `<b>${L.title}</b><i>${L.sub}</i>`; labelsEl.appendChild(d); L.el = d;
  L.ln = document.createElementNS(NS, 'line'); L.ln.setAttribute('stroke', '#38BDF8'); L.ln.setAttribute('stroke-width', '3'); linesEl.appendChild(L.ln);
  L.dot = document.createElementNS(NS, 'circle'); L.dot.setAttribute('r', '8'); L.dot.setAttribute('fill', '#38BDF8'); linesEl.appendChild(L.dot);
  L.halo = document.createElementNS(NS, 'circle'); L.halo.setAttribute('fill', 'none'); L.halo.setAttribute('stroke', '#38BDF8'); L.halo.setAttribute('stroke-width', '2'); linesEl.appendChild(L.halo); }
function project(v) { v.project(camera); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; }
function drawLabel(L, t) {
  const [a, b] = L.t, show = t >= a && t < b + .35;
  for (const e of [L.ln, L.dot, L.halo]) e.setAttribute('opacity', 0);
  if (!show) { L.el.style.opacity = 0; return; }
  const out = 1 - seg(t, b, b + .35, e2o), kLine = seg(t, a, a + .35, e2o), kBox = seg(t, a + .15, a + .55, e2o);
  const [ax, ay] = project(L.anchor()); const h = L.el.offsetHeight, bx = L.side === 'r' ? L.x + L.w : L.x, by = L.y + h / 2;
  L.ln.setAttribute('x1', ax); L.ln.setAttribute('y1', ay); L.ln.setAttribute('x2', lerp(ax, bx, kLine * out)); L.ln.setAttribute('y2', lerp(ay, by, kLine * out)); L.ln.setAttribute('opacity', out * (kLine > 0 ? .95 : 0));
  L.dot.setAttribute('cx', ax); L.dot.setAttribute('cy', ay); L.dot.setAttribute('opacity', out * clamp(kLine * 3));
  const ph = ((t - a) % 1.2) / 1.2; L.halo.setAttribute('cx', ax); L.halo.setAttribute('cy', ay); L.halo.setAttribute('r', 10 + 22 * ph); L.halo.setAttribute('opacity', out * (1 - ph) * .8);
  L.el.style.opacity = out * kBox; L.el.style.transform = `translateX(${(L.side === 'r' ? -1 : 1) * 30 * (1 - kBox)}px)`; }

// ======================= captions =======================
const capEl = document.getElementById('cap'); let capIdx = -2;
function drawCaptions(t) {
  const G = window.CAPS; let gi = -1;
  for (let i = 0; i < G.length; i++) { const s = G[i][0].s - .08, e = i + 1 < G.length ? Math.min(G[i + 1][0].s - .08, G[i][G[i].length - 1].e + .5) : G[i][G[i].length - 1].e + .5; if (t >= s && t < e) { gi = i; break; } }
  if (gi !== capIdx) { capIdx = gi; capEl.innerHTML = gi < 0 ? '' : '<span class="strip">' + G[gi].map((w, j) => `<span class="w" id="w${j}">${w.t}</span>`).join(' ') + '</span>'; }
  if (gi < 0) return; const g = G[gi];
  g.forEach((w, j) => { const nx = j + 1 < g.length ? g[j + 1].s : w.e + .3; document.getElementById('w' + j).className = 'w' + (t >= w.s && t < Math.max(nx, w.e) ? ' on' : ''); });
  const k = seg(t, g[0].s - .08, g[0].s + .06, e2o), st = capEl.firstChild; st.style.transform = `scale(${.92 + .08 * k})`; st.style.opacity = k; }

// ======================= camera [t, tx, ty, tz, dist, azimuth, elevation] =======================
const CAM = [
  [0, .2, 1.95, 0, 6.8, .55, .13], [1.8, .1, 1.6, 0, 5.2, .25, .22], [3.35, .2, 1.5, 0, 6.6, -.22, .1],
  [4.4, 3.4, 3.1, 0, 25, .12, .08], [6.0, 4.8, 3.2, 0, 17, .3, .08], [7.3, 6.0, 3.0, 1.0, 5.6, .6, .05], [9.3, 6.1, 3.2, .5, 6.4, .42, .07],
  [10.6, 2.8, 4.4, 0, 12.5, -.1, .1], [12.69, .6, 4.5, 0, 8, -.25, .1],
  [12.72, XM + .5, 3.2, 0, 11.5, .3, .12], [14.0, XM + .3, 3.0, 0, 8.5, .32, .1], [15.6, XM, 3.2, 0, 6.5, .1, .06], [16.2, XM, 4.9, 0, 4.8, -.25, .05],
  [18.5, XM, 4.7, 0, 5.2, -.4, .15], [19.5, XM, 3.9, 0, 7, .25, .2], [21.3, XM, 3.2, 0, 6.5, .1, .1], [22.3, XM, 2.5, 0, 4.6, 0, .04],
  [23.4, XM, 3.0, 0, 6.5, -.2, .1], [24.7, XM + .3, 3.2, 0, 7.2, .5, .12], [26.3, XM, 2.9, 0, 6.0, .15, .1], [27.93, XM, 3.2, 0, 9, -.3, .12],
  [27.96, 1.6, 3.4, 0, 18, .3, .1], [30.0, 1.5, 3.0, 0, 12.5, -.2, .1], [31.1, 1.2, 2.8, 0, 10.5, -.1, .1], [31.9, -2.4, 2.6, 0, 19, .12, .1], [DUR, -3.2, 2.8, 0, 17, -.08, .1],
];

// ======================= render =======================
const dummy = new THREE.Object3D(), vA_ = new THREE.Vector3(), vB_ = new THREE.Vector3();
function placeCyl(m, a, b) { vB_.copy(b).sub(a); const L = vB_.length(); m.position.copy(a).addScaledVector(vB_, .5); m.scale.y = L; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vB_.normalize()); }
const GR = 9.8;
function rockFX(t) {
  dustP.begin(); sparkP.begin(); let nc = 0;
  for (let i = lastIdx(SRt, t); i >= 0; i--) { const s = SRK[i], a = t - s.t; if (a > 2.1) break;
    const big = s.big, nd = big ? 36 : 5, nch = big ? 46 : 7, vs = big ? 2.8 : 1.15;
    for (let j = 0; j < nd; j++) { const r1 = H(i * 31 + j * 7), r2 = H(i * 17 + j * 5 + 1), r3 = H(i * 13 + j * 3 + 2), ang = r1 * 6.283, sp = (.3 + r2) * vs;
      const life = 1.8 + (big ? .9 : 0); if (a > life) continue; const k = a / life;
      dustP.add(s.x + Math.cos(ang) * sp * a * (1 - .35 * a) , s.y + .1 + (.4 + r3) * a * (big ? 1.6 : 1) - .05 * a * a, Math.sin(ang) * sp * a * (1 - .35 * a), (big ? .55 : .35) + (big ? 1.9 : 1.2) * k * (.6 + r3), (big ? .62 : .42) * Math.pow(1 - k, 1.4) * clamp(a / .06)); }
    for (let j = 0; j < nch && nc < 880; j++) { if (a > 1.5) break; const r1 = H(i * 53 + j * 11 + 3), r2 = H(i * 29 + j * 13 + 4), r3 = H(i * 41 + j * 17 + 5), r4 = H(i * 19 + j * 23 + 6);
      const ang = r1 * 6.283, sp = (.6 + 2.2 * r2) * (big ? 1.8 : 1), vy = (2.2 + 4 * r3) * (big ? 1.3 : 1);
      let y = s.y + vy * a - .5 * GR * a * a; const gy = .06; let px = s.x + Math.cos(ang) * sp * Math.min(a, 1.0), pz = Math.sin(ang) * sp * Math.min(a, 1.0);
      if (y < gy) y = gy; const fade = 1 - seg(a, 1.15, 1.5, e2o);
      dummy.position.set(px, y, pz); dummy.rotation.set(a * 9 * r4, a * 7 * r1, a * 8 * r2); dummy.scale.setScalar((big ? 1.8 : 1) * (.5 + r4) * fade); dummy.updateMatrix(); chipMesh.setMatrixAt(nc++, dummy.matrix); }
    if (a < .35) for (let j = 0; j < (big ? 40 : 9); j++) { const r1 = H(i * 61 + j * 3), r2 = H(i * 67 + j * 5), r3 = H(i * 71 + j * 7), ang = r1 * 6.283, sp = (1.5 + 4 * r2) * (big ? 1.5 : 1);
      sparkP.add(s.x + Math.cos(ang) * sp * a * .6, s.y + .06 + (2 + 3 * r3) * a - 4.5 * a * a, Math.sin(ang) * sp * a * .6, .06, 1 - a / .35); } }
  chipMesh.count = nc; chipMesh.instanceMatrix.needsUpdate = true; dustP.end(); sparkP.end();
  // pressure rings at the contact point
  const li = lastIdx(SRt, t);
  impRing.forEach((r, j) => { r.material.opacity = 0; if (li < 0) return; const i = li - (((li - j) % 4) + 4) % 4; if (i < 0) return; const s = SRK[i], a = t - s.t; if (a > .4 || a < 0) return;
    r.position.set(s.x, s.y + .02, 0); const k = a / .4; r.scale.setScalar(.2 + (s.big ? 1.9 : .85) * e2o(k)); r.material.opacity = (s.big ? .8 : .45) * (1 - k); }); }
function mistFX(t, on) {
  mistP.begin(); if (on) { const n = A.noz.getWorldPosition(new THREE.Vector3()), tip = A.tipAnc.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < 48; i++) { const u = fract(t * 2.3 + i / 48), j = H(i * 3.3); mistP.add(lerp(n.x, tip.x, u) + (H(i + 9) - .5) * .12 * u, lerp(n.y, tip.y + .08, u) - .3 * Math.sin(Math.PI * u) * 0 + (H(i + 4) - .5) * .06, lerp(n.z, tip.z, u) + (j - .5) * .14, .07 + .1 * u, .55 * Math.sin(Math.PI * u)); } }
  mistP.end(); }

window.renderAt = function (t) {
  const inC = t >= 12.7 && t < 27.95;
  quarry.visible = !inC; mech.visible = inC; C.G.visible = t >= 27.95; blockG.visible = t < 12.7; boulderG.visible = t >= 27.95;
  const dimK = seg(t, 12.55, 12.9) * (1 - seg(t, 27.8, 28.1)); document.getElementById('dim').style.opacity = .92 * dimK;
  const sc = document.getElementById('scan'); const sk = t >= 12.5 && t < 13.1 ? (t - 12.5) / .6 : t >= 27.8 && t < 28.3 ? 1 - (t - 27.8) / .5 : -1; sc.style.opacity = sk < 0 ? 0 : .95 * Math.sin(Math.PI * clamp(sk)); sc.style.top = (sk < 0 ? 0 : clamp(sk) * 1914) + 'px';
  // ---- quarry scene ----
  if (!inC) {
    const hit = hitEnv(SRt, t, 20);
    // block A: cracks, split
    const sp = seg(t, 3.4, 4.4, e2o), pr = seg(t, .1, 3.38, x => x);
    const pu = (t - (SRt[lastIdx(SRt, t)] || 0)) * 5.5;
    bL.position.set(-.6 - .5 * sp, .85, 0); bL.rotation.z = .1 * sp; bR.position.set(.6 + .55 * sp, .85, 0); bR.rotation.z = -.12 * sp;
    crackA.forEach((c, i) => { const p = i < 3 ? clamp(pr * 1.1 - i * .08) : clamp(pr * 3); updCrack(c, p, pu, hit * .9); c.dm.visible = c.gm.visible = c.dm.visible && t < 3.4; });
    topDeb.forEach((m, i) => { const a = Math.max(0, t - 3.4); if (t < 3.4) { m.visible = false; return; } m.visible = a < 1.6; const r = H(i * 5.1), ang = (i / 9) * 6.283; m.position.set(Math.cos(ang) * (.2 + 1.4 * r * Math.min(a, .9)), 1.72 + (3 + 3 * r) * a - 4.9 * a * a, Math.sin(ang) * (.4 + 1.2 * r * Math.min(a, .9))); m.rotation.set(a * 6, a * 4, a * 5); if (m.position.y < .1) m.position.y = .1; });
    // boulder D
    const sh = seg(t, 31.2, 32.1, x => x), tD = t - 31.2, pk = seg(t, 28.2, 31.15, x => x);
    crackD.forEach((c, i) => updCrack(c, clamp(pk * 1.3 - i * .12), (t - (SRt[lastIdx(SRt, t)] || 0)) * 5.5, hit * .9)); boulderG.children.forEach(o => { if (o.isMesh && o.geometry.type !== 'BoxGeometry') { /*crack meshes keep*/ } });
    crackD.forEach(c => { c.dm.visible = c.gm.visible = c.dm.visible && t < 31.2; });
    chunks.forEach((c, i) => { const m = c.m; let px = c.start.x, py = c.start.y, pz = c.start.z, rx = 0, ry = 0, rz = 0;
      const shake = t < 31.2 && t >= 28.2 ? .018 * hit * Math.sin(t * 90 + i) * (.4 + pk) : 0; px += shake; py += pk * .035 * (c.iy ? 1 : 0.3) * 0;
      if (t >= 31.2) { const a = tD, T1 = .85, k = clamp(a / T1); const lx = lerp(c.start.x, c.land.x, e2o(k)), lz = lerp(c.start.z, c.land.z, e2o(k)); const ly = lerp(c.start.y, c.land.y, k) + Math.sin(Math.PI * k) * (1.8 + .7 * H(i)) ;
        px = lx; py = ly; pz = lz; rx = c.rot.x * 2.4 * e2o(k); ry = c.rot.y * 1.6 * e2o(k); rz = c.rot.z * 2.0 * e2o(k);
        if (c.pick) { const tp = 32.25, td = 33.35, kp = seg(t, tp, tp + .35);
          if (kp > 0) { C.bucketAnc.getWorldPosition(vA_); const o = pickIdx.indexOf(i); const bx = vA_.x + (o % 2 - .5) * .45, by = vA_.y + .18 + Math.floor(o / 2) * .3, bz = (o % 2 ? 1 : -1) * .2;
            px = lerp(px, bx, kp); py = lerp(py, by, kp); pz = lerp(pz, bz, kp); }
          if (t >= td) { const ad = t - td, kd = clamp(ad / .5); px = lerp(vA_.x + (pickIdx.indexOf(i) % 2 - .5) * .45, -7.0 - .5 * (pickIdx.indexOf(i) % 3), kd); pz = lerp(pz, (pickIdx.indexOf(i) - 1.5) * .6, kd); py = lerp(py, .3 + .4 * Math.floor(pickIdx.indexOf(i) / 2), kd * kd); } } }
      m.position.set(px, py, pz); m.rotation.set(rx, ry, rz); });
    rockFX(t);
    // ---- machines ----
    let tx = 0 + .55 * seg(t, 3.4, 4.0), ty = 1.7, rt = 0; if (t >= 27.95) { tx = 0; ty = 2.2; rt = seg(t, 31.28, 32.3); tx += 2.4 * rt; ty += 2.8 * rt; }
    poseArm(A, tx, ty + A.HB + .05 * hit * (t < 31.25 ? 1 : 0)); A.chisel.position.y = -2.45 + .09 * hit;
    A.G.updateMatrixWorld(true); const flow = t < 9 ? .45 : t < 12.7 ? 1 : .7; updHose(flow);
    // oil pulses along the hose
    oilP.begin(); if (hoseCurve) for (let i = 0; i < 70; i++) { const u = fract(t * (.5 + .5 * flow) + i / 70); const p = hoseCurve.getPointAt(u); oilP.add(p.x + (H(i) - .5) * .06, p.y + (H(i + 5) - .5) * .06, p.z + (H(i + 9) - .5) * .06, .16 + .1 * flow, (.35 + .6 * flow) * Math.sin(Math.PI * u)); }
    oilP.end(); gasP.begin(); gasP.end(); mistFX(t, (t < 3.45) || (t >= 4 && t < 12.7) || (t >= 28 && t < 31.25));
    // bucket machine (D)
    if (t >= 27.95) { let bx, by, cu; const k1 = seg(t, 31.1, 32.1), k2 = seg(t, 32.3, 33.1), k3 = seg(t, 33.3, 33.8);
      bx = lerp(lerp(-4.9, -2.9, k1), -5.2, k2); by = lerp(lerp(3.7, 1.15, k1), 4.1, k2); cu = lerp(lerp(.1, .15, k1), .95, seg(t, 32.2, 32.6)); bx = lerp(bx, -6.3, k3); by = lerp(by, 3.8, k3); cu = lerp(cu, -.5, k3);
      poseArm(C, bx, by); C.att.rotation.z = 0; C.buck.rotation.z = cu - .35 + (t < 31.1 ? 0 : 0); C.G.updateMatrixWorld(true); }
    // operator lever + arm
    for (const E of [A, C]) { const tilt = E === A ? (.32 * seg(t, 6.3, 6.9) * (1 - .35 * Math.abs(Math.sin(t * 2.4))) * (1 - seg(t, 9.6, 10.1)) + .05 * Math.sin(t * 3)) : 0; E.lever.rotation.z = tilt;
      const hand = new THREE.Vector3(-.38 - .52 * Math.sin(tilt), .35 + .52 * Math.cos(tilt), .28), sh = E.sh, el = sh.clone().lerp(hand, .5).add(new THREE.Vector3(0, -.2, .1));
      placeCyl(E.arm1, sh, el); placeCyl(E.arm2, el, hand); E.beacon.material.emissiveIntensity = 1.2 + 1.2 * Math.sin(t * 6.3); }
    sunL.target.position.set(2, 0, 0); sunL.position.set(14, 24, 18); sunL.target.updateMatrixWorld();
  }
  // ---- mechanism ----
  if (inC) {
    const ps = pist(t), hit = hitEnv(TL.C, t, 14), gasTop = ps.yp + 2.2, capY = 5.65, gasH = Math.max(.12, capY - gasTop);
    pistonG.position.y = ps.yp; chiselG.position.y = -.07 * hit; pistonG.rotation.y = 0;
    gasM.scale.set(1, gasH, 1); gasM.position.y = gasTop + gasH / 2; const comp = clamp((1.45 - gasH) / 1.3), ign = ps.mode === 1 ? seg(ps.u, .72, .88) : ps.mode === 2 ? 1 - seg(ps.u, .88, 1) * .7 : ps.mode === 0 ? 0 : 0;
    gasMat.color.setRGB(lerp(.16, 1, ign), lerp(.62, .9, ign), lerp(1, .55, ign)); gasMat.opacity = .2 + .28 * comp + .25 * ign;
    const oilTop = ps.yp + .55, oilH = Math.max(.05, oilTop - 2.55); oilM.scale.set(1, oilH, 1); oilM.position.y = 2.55 + oilH / 2; oilMat.opacity = .16 + .16 * (ps.mode === 0 ? 1 : .4);
    recoil.forEach((r, i) => { const k = hit * (i === 1 ? 1 : .8); r.scale.set(1 + .07 * k, 1 + .07 * k, 1 - .45 * k); r.position.y = r.userData.y - .05 * k; r.material.emissiveIntensity = 2.2 * k; });
    mFlash.material.opacity = clamp(hit * 1.2) * (t >= TL.C[0] ? 1 : 0); mFlash.scale.setScalar(1.4 + 2.4 * hit); mLight2.intensity = 22 * hit;
    mRing.forEach((r, j) => { r.material.opacity = 0; const li = lastIdx(TL.C, t); if (li < 0) return; const i = li - (((li - j) % 3) + 3) % 3; if (i < 0) return; const a = t - TL.C[i]; if (a > .5) return; const k = a / .5; r.scale.setScalar(.35 + 1.6 * e2o(k)); r.material.opacity = .9 * (1 - k); });
    // gas particles
    gasP.begin(); for (let i = 0; i < 150; i++) { const ang = H(i * 1.7) * 6.283, rr = Math.sqrt(H(i * 2.3)) * .44, v = H(i * 3.1), sp = .6 + 3 * comp + 3 * ign; const jx = Math.sin(t * sp * 3 + i) * .05 * (1 + comp), jy = Math.cos(t * sp * 3.3 + i * 2) * .05 * (1 + comp);
      gasP.add(Math.cos(ang) * rr + jx, gasTop + .04 + v * (gasH - .08) + jy, Math.sin(ang) * rr, .1 + .06 * comp, .45 + .5 * comp); } gasP.end();
    // oil particles: inflow while the piston rises, outflow on the fire stroke
    oilP.begin(); const inF = ps.mode === 0 ? 1 : ps.mode === 1 ? .35 : 0, outF = ps.mode === 2 ? 1 : ps.mode === 1 ? .2 : 0;
    for (let i = 0; i < 90; i++) { const u = fract(t * (.35 + 1.1 * (t > 22.6 ? 1.6 : 1)) + i / 90); const p = cIn.getPointAt(u); oilP.add(XM + p.x, p.y + (H(i) - .5) * .05, p.z + (H(i + 3) - .5) * .05, .13, .9 * inF * Math.sin(Math.PI * Math.min(1, u * 1.2))); }
    for (let i = 0; i < 70; i++) { const u = fract(t * 1.9 + i / 70); const p = cOut.getPointAt(u); oilP.add(XM + p.x, p.y + (H(i + 7) - .5) * .05, p.z + (H(i + 11) - .5) * .05, .13, .9 * outF * Math.sin(Math.PI * u)); }
    for (let i = 0; i < 110; i++) { const ang = H(i * 4.1) * 6.283 + t * 1.6, rr = .5 + H(i * 5.3) * .04, y = 2.62 + H(i * 6.7) * Math.max(.05, oilH - .1); oilP.add(XM + Math.cos(ang) * rr, y, Math.sin(ang) * rr, .08, (.6 + .35 * Math.sin(t * 8 + i)) * (.5 + .5 * inF)); }
    oilP.end();
    // impact sparks (piston on chisel)
    sparkP.begin(); { const li = lastIdx(TL.C, t); for (let i = li; i >= 0 && i > li - 3; i--) { const a = t - TL.C[i]; if (a > .5) continue; for (let j = 0; j < 22; j++) { const ang = H(i * 9 + j) * 6.283, v = 1.2 + 3 * H(i * 5 + j * 3); sparkP.add(XM + Math.cos(ang) * v * a * .7, 2.3 + (1.2 * H(i + j * 2)) * a * 4 - 4 * a * a, Math.sin(ang) * v * a * .7, .06, 1 - a / .5); } } } sparkP.end();
    dustP.begin(); dustP.end(); mistP.begin(); mistP.end(); chipMesh.count = 0;
    sunL.target.position.set(XM, 0, 0); sunL.position.set(XM + 10, 22, 16); sunL.target.updateMatrixWorld();
  }
  // ---- camera ----
  let [tx2, ty2, tz2, d, az, el] = track(t, CAM);
  const sh = inC ? hitEnv(TL.C, t, 12) : hitEnv(SRt, t, 12), amp = .02 * d / 8 * (inC ? 1.2 : 1);
  camera.position.set(tx2 + d * Math.sin(az) * Math.cos(el) + amp * sh * Math.sin(t * 131), ty2 + d * Math.sin(el) + amp * sh * Math.cos(t * 97), tz2 + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx2, ty2, tz2);
  camera.updateMatrixWorld(); renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 60}px, ${(ty2 - 3) * -3}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 3.3, 3.7)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  document.getElementById('note').style.opacity = seg(t, DUR - 2.0, DUR - 1.6);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); }
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
