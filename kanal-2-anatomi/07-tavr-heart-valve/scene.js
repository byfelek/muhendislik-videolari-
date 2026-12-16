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
const fillL = new THREE.PointLight(0x7FD8FF, 3, 40, 1.6); fillL.position.set(-2.5, 1.5, 4); scene.add(fillL);
const clipZ = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);     // keeps z <= 0: sagittal cut, camera looks into the cut
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: 0, envMapIntensity: .8 }, o));

// ======================= 2D backdrop: dark clinical studio =======================
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#06222E'); bg.addColorStop(.55, '#04171F'); bg.addColorStop(1, '#03121A'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  // deep blue studio haze (no empty hex grid: the 3D glass body fills the frame)
  { const q = g.createRadialGradient(W*.5, Hh*.45, 0, W*.5, Hh*.45, 900); q.addColorStop(0, 'rgba(30,90,150,.35)'); q.addColorStop(1, 'rgba(3,18,26,0)'); g.fillStyle = q; g.fillRect(0, 0, W, Hh); }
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


// ======================= particles =======================
const cellP = mkPts(300, 0xE5484D, false), glowP = mkPts(300, 0xFF8A8F, true), sparkP = mkPts(200, 0xBFEFFF, true);
const _v = new THREE.Vector3(), dummy = new THREE.Object3D();
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const S = t => t < 3.0 ? 14.3 + .9 * t : t;                // story time: the 0-3 s hook previews the deployment
const beatTau = t => (((t - TL.B0) % TL.TB) + TL.TB) % TL.TB;
const openF = t => { const tau = beatTau(t); return seg(tau, .02, .10) * (1 - seg(tau, .26, .31)); };   // valve open fraction in a beat (closes at the "dub")
const sysF = t => { const tau = beatTau(t); return Math.sin(Math.PI * clamp(tau / .30)); };

// ======================= anatomy: left ventricle outflow + aortic root + arch (sagittal cut-away, camera looks into the cut) =======================
const wallM = (c, e, o) => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: .3, side: THREE.DoubleSide, depthWrite: false, clearcoat: .6, emissive: e, emissiveIntensity: .45, clippingPlanes: [clipZ] });
const aortaM = wallM(0xE79C9F, 0x5a1d28, .26), lvM = wallM(0xD6798C, 0x4d1626, .30);
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 56, 0, Math.PI * 2);
const lvMesh = new THREE.Mesh(lathe([[0, -3.5], [.55, -3.42], [1.0, -3.1], [1.4, -2.6], [1.6, -2.0], [1.5, -1.3], [1.15, -.65], [.92, -.25], [.82, 0]]), lvM);
const rootMesh = new THREE.Mesh(lathe([[.82, 0], [.98, .4], [1.04, .75], [.86, 1.1], [.74, 1.4], [.72, 2.0], [.72, 2.6]]), aortaM); scene.add(lvMesh, rootMesh);
lvMesh.clippingPlanes = null;
const FLOWP = [[0, -2.8], [0, -1.2], [0, 0], [0, 1.5], [0, 2.6], [-.5, 3.9], [-1.5, 4.6], [-2.4, 3.9], [-2.8, 2.6], [-2.8, .5], [-2.8, -5.5]];
const flowCurve = new THREE.CatmullRomCurve3(FLOWP.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const archCurve = new THREE.CatmullRomCurve3([V3(0, 2.6, 0), V3(-.5, 3.9, 0), V3(-1.5, 4.6, 0), V3(-2.4, 3.9, 0), V3(-2.8, 2.6, 0), V3(-2.8, .5, -.3), V3(-2.8, -5, -1.5), V3(-2.9, -12, -3)], false, 'centripetal');
scene.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 200, .72, 28, false), aortaM));
const lowerTubes = [[[V3(-2.9, -12, -3), V3(-2.8, -20, -4.5), V3(-2.8, -26, -4.8)], .55], [[V3(-2.8, -26, -4.8), V3(-3.6, -30.5, -2.5), V3(-5, -34.5, 1), V3(-6.4, -38.2, 3.6)], .34], [[V3(-2.8, -26, -4.8), V3(.5, -30.5, -2.5), V3(1.9, -34.5, 1), V3(3.4, -38.2, 3.6)], .34]];
lowerTubes.forEach(([p, r]) => scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), 60, r, 16, false), aortaM)));
{ const mk = side => { const o = []; for (let i = 0; i <= 120; i++) { const u = i / 120, p = archCurve.getPointAt(u), T = archCurve.getTangentAt(u); o.push(new THREE.Vector3(p.x - T.y * .72 * side, p.y + T.x * .72 * side, p.z - .01)); } return o; };
  let outlineM = new THREE.MeshBasicMaterial({ color: 0x7DEAD9 });
  for (const sd of [-1, 1]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mk(sd)), 180, .014, 6), outlineM));
  const prof = [[.82, 0], [.98, .4], [1.04, .75], [.86, 1.1], [.74, 1.4], [.72, 2.0], [.72, 2.6]], lv = [[1.6, -2.0], [1.5, -1.3], [1.15, -.65], [.92, -.25], [.82, 0]];
  for (const sd of [-1, 1]) { const pts = [...lv, ...prof.slice(1)].map(p => new THREE.Vector3(p[0] * sd, p[1], -.01)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, .014, 6), outlineM)); } }
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(.82, .03, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7DEAD9 })); ring.rotation.set(Math.PI / 2, 0, Math.PI); ring.position.y = 0; scene.add(ring); }

// ======================= leaflets (bezier ribbons, animated) =======================
function mkLeaf(side, P, material, nodules) {
  const NU = 14, NV = 6, pos = new Float32Array(NU * NV * 3), idx = [];
  for (let i = 0; i < NU - 1; i++) for (let j = 0; j < NV - 1; j++) { const a = i * NV + j, b = a + 1, c = a + NV, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; scene.add(mesh);
  const L = { mesh, g, side, P, nod: [] };
  L.pt = (u, v, phi) => { const H = [side * P.hx, P.hy], T = [side * lerp(P.tcx, P.tox, phi), lerp(P.tcy, P.toy, phi)], C = [side * lerp(P.ccx, P.cox, phi), lerp(P.ccy, P.coy, phi)], w = 1 - u;
    return [w * w * H[0] + 2 * u * w * C[0] + u * u * T[0], w * w * H[1] + 2 * u * w * C[1] + u * u * T[1], -v * P.zw * (1 - .4 * u)]; };
  L.update = phi => { for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const p = L.pt(i / (NU - 1), j / (NV - 1), phi), k = (i * NV + j) * 3; pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); L.nod.forEach(n => { const p = L.pt(n.u, n.v, phi); n.m.position.set(p[0], p[1], p[2]); }); };
  (nodules || []).forEach(([u, v, s], q) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: 0xFFF1BE, emissive: 0xE8C86A, emissiveIntensity: .35, roughness: .6, flatShading: true })); scene.add(m); L.nod.push({ u, v, m }); });
  return L; }
const oldM = new THREE.MeshPhysicalMaterial({ color: 0xE6D9B5, roughness: .55, side: THREE.DoubleSide, emissive: 0x4a3f1e, emissiveIntensity: .35, transparent: true, opacity: .93 });
const newM = new THREE.MeshPhysicalMaterial({ color: 0xF7D2D2, roughness: .35, side: THREE.DoubleSide, emissive: 0x7a2f3b, emissiveIntensity: .4, transparent: true, opacity: 0, clearcoat: .6 });
const OLDP = { hx: .80, hy: .02, tcx: .05, tcy: -.2, tox: .98, toy: .62, ccx: .42, ccy: -.12, cox: .86, coy: .1, zw: .8 };
const NEWP = { hx: .58, hy: .32, tcx: .03, tcy: -.06, tox: .60, toy: .98, ccx: .30, ccy: .06, cox: .62, coy: .58, zw: .55 };
const oldL = [-1, 1].map(sd => mkLeaf(sd, OLDP, oldM, [[.3, .25, .075], [.5, .55, .06], [.72, .3, .07], [.4, .85, .055], [.85, .7, .05]]));
const newL = [-1, 1].map(sd => mkLeaf(sd, NEWP, newM));

// ======================= nitinol frame (diamond-cell cage, expands from the catheter) =======================
const RINGS = 6, MM = 10, FY = [-.7, -.32, .06, .44, .82, 1.2], FRX = [.82, .76, .72, .72, .74, .76], FRC = .2;
const nitM = new THREE.MeshStandardMaterial({ color: 0xC9D6DE, metalness: 1, roughness: .22, emissive: 0x1d4a52, emissiveIntensity: .5, clippingPlanes: [clipZ] });
const struts = [];
for (let k = 0; k < RINGS - 1; k++) for (let j = 0; j < MM; j++) { const a0 = (j + (k % 2) * .5), n0 = [k, a0]; for (const dj of [-.5, .5]) struts.push([[k, a0], [k + 1, a0 + dj]]); }
const frameIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1), nitM, struts.length); frameIM.frustumCulled = false; scene.add(frameIM);
const ringE = [0, 0, 0, 0, 0, 0];
const nodeP = (k, a, E) => { const r = lerp(FRC, FRX[k], E), ang = a * 2 * Math.PI / MM; return new THREE.Vector3(r * Math.cos(ang), FY[k], r * Math.sin(ang)); };
function updFrame(capBottom, vis) {
  for (let k = 0; k < RINGS; k++) { const e = clamp((capBottom - (FY[k] - .12)) / .55); ringE[k] = e * e * (3 - 2 * e) * (1 + .05 * Math.sin(Math.PI * e)); }
  struts.forEach(([A, B], i) => { const a = nodeP(A[0], A[1], ringE[A[0]]), b = nodeP(B[0], B[1], ringE[B[0]]), d = b.clone().sub(a); dummy.position.copy(a).addScaledVector(d, .5); dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); const r = .016 * vis; dummy.scale.set(r, d.length(), r); dummy.updateMatrix(); frameIM.setMatrixAt(i, dummy.matrix); });
  frameIM.instanceMatrix.needsUpdate = true; }

// ======================= catheters, balloon (path-following) =======================
const CP = [[-14.5, -46.5, 11.5], [-6.4, -38.2, 3.6], [-5, -34.5, 1], [-3.6, -30.5, -2.5], [-2.8, -26, -4.8], [-2.8, -20, -4.5], [-2.9, -12, -3], [-2.8, -5, -1.5], [-2.8, .5, -.3], [-2.8, 2.6, 0], [-2.4, 3.9, 0], [-1.5, 4.6, 0], [-.5, 3.9, 0], [0, 2.6, 0], [0, 1.4, 0], [0, 0, 0], [0, -1.0, 0]].map(p => V3(...p));
const pathC = new THREE.CatmullRomCurve3(CP, false, 'centripetal'), LC = pathC.getLength();
const uAt = y => { let best = .99, bd = 9; for (let i = 820; i <= 1000; i++) { const u = i / 1000, p = pathC.getPointAt(u), d = Math.abs(p.y - y) + Math.abs(p.x) * 2; if (d < bd) { bd = d; best = u; } } return best; };
const uB = uAt(0), uCap0 = uAt(.15), uNose0 = uAt(-.95), uBottom = .03, uSkin = (() => { let b = .1, d = 9; for (let i = 20; i < 300; i++) { const p = pathC.getPointAt(i / 1000); const q = p.distanceTo(V3(-6.4, -38.2, 3.6)); if (q < d) { d = q; b = i / 1000; } } return b; })();
const cathM = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, clippingPlanes: [clipZ], color: 0xDDE6EC, roughness: .35, metalness: .3, emissive: 0x20404a, emissiveIntensity: .4 }), capM = new THREE.MeshPhysicalMaterial({ color: 0xA9BAC6, transparent: true, opacity: .42, roughness: .25, metalness: .2, side: THREE.DoubleSide, clippingPlanes: [clipZ], depthWrite: false });
const shaftMesh = new THREE.Mesh(new THREE.BufferGeometry(), cathM), shaft2Mesh = new THREE.Mesh(new THREE.BufferGeometry(), cathM); scene.add(shaftMesh, shaft2Mesh);
function tubeUpdate(mesh, curve, u0, u1, r) { mesh.geometry.dispose(); if (u1 - u0 < .012) { mesh.visible = false; return; } mesh.visible = true; const pts = []; for (let i = 0; i < 40; i++) pts.push(curve.getPointAt(lerp(u0, u1, i / 39))); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
const balloon = new THREE.Mesh(new THREE.LatheGeometry([[0, -.7], [.5, -.62], [.8, -.45], [1, -.3], [1, .3], [.8, .45], [.5, .62], [0, .7]].map(p => new THREE.Vector2(p[0], p[1])), 40), new THREE.MeshPhysicalMaterial({ color: 0x7DD3FC, transparent: true, opacity: .5, roughness: .1, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x1d6a8f, emissiveIntensity: .6, clippingPlanes: [clipZ], depthWrite: false })); scene.add(balloon);
const capsule = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 2.0, 32, 1, true), capM), nose = new THREE.Mesh(new THREE.ConeGeometry(.3, .55, 24), new THREE.MeshStandardMaterial({ color: 0x6FB7D6, roughness: .3, emissive: 0x16414f, emissiveIntensity: .5, clippingPlanes: [clipZ], side: THREE.DoubleSide })); scene.add(capsule, nose);
const tanQ = (u, out) => { const T = pathC.getTangentAt(u); out.setFromUnitVectors(new THREE.Vector3(0, 1, 0), T.clone().normalize()); };

// ======================= gloved hand + catheter handle, in the main 3D scene at the femoral access site =======================
const glove = new THREE.MeshStandardMaterial({ color: 0x3B6EF0, roughness: .32, emissive: 0x1a2a7a, emissiveIntensity: .3 }), gloveD = new THREE.MeshStandardMaterial({ color: 0x8FB2FF, roughness: .4 });
const iHand = new THREE.Group(); scene.add(iHand);
const icap = (r, len, m, a, b, par) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), m); o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length() / (len + 2 * r), 1); par.add(o); return o; };
{ const bx = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .7), glove); bx.position.set(-.55, -.38, 0); iHand.add(bx);
  for (let k = 0; k < 4; k++) { const z = -.26 + .17 * k; icap(.09, .2, glove, V3(-.2, -.3, z), V3(.3, -.08, z), iHand); icap(.08, .1, glove, V3(.3, -.08, z), V3(.28, .15, z), iHand); }
  icap(.11, .3, glove, V3(-.6, -.1, .2), V3(.15, .15, .15), iHand); iHand.scale.setScalar(4.0); }
const foreArm = icap(1.05, 8, glove, V3(0, 0, 0), V3(0, 1, 0), scene), cuff = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.2, 20), gloveD); scene.add(cuff);
const handle = new THREE.Group(); scene.add(handle);
{ const hm = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 3.6, 20), new THREE.MeshStandardMaterial({ color: 0x2D9CDB, roughness: .4 })); hm.rotation.z = Math.PI / 2; handle.add(hm); }
const knob = new THREE.Group(); handle.add(knob); knob.position.x = 2.2;
{ const km = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.0, 20), new THREE.MeshStandardMaterial({ color: 0xE8E8E8, roughness: .5 })); km.rotation.z = Math.PI / 2; knob.add(km);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = new THREE.Mesh(new THREE.BoxGeometry(1.1, .3, .3), new THREE.MeshStandardMaterial({ color: 0x777777 })); b.position.set(0, Math.cos(a) * 1.2, Math.sin(a) * 1.2); knob.add(b); } }
function poseHand(push) {   // hand grips the catheter just outside the skin; handle sits at the outer end
  const ug = clamp(uSkin - (3.6 + push) / LC, .001, .5), P = pathC.getPointAt(ug), T = pathC.getTangentAt(ug).normalize(), up = V3(.15, .55, .8), yA = up.clone().addScaledVector(T, -up.dot(T)).normalize(), zA = new THREE.Vector3().crossVectors(T, yA);
  iHand.position.copy(P).addScaledVector(yA, .1); iHand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T, yA, zA));
  const wr = P.clone().addScaledVector(T, -2.5).addScaledVector(yA, -1.6), dir = V3(.3, -1, .9).normalize(), end = wr.clone().addScaledVector(dir, 11);
  foreArm.position.copy(wr).add(end).multiplyScalar(.5); foreArm.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); foreArm.scale.set(1, 11 / 10.6, 1); cuff.position.copy(wr).addScaledVector(dir, 5.2); cuff.quaternion.copy(foreArm.quaternion);
  const P0 = pathC.getPointAt(0), T0 = pathC.getTangentAt(0).normalize(); handle.position.copy(P0).addScaledVector(T0, -1.2); handle.quaternion.setFromUnitVectors(V3(1, 0, 0), T0); }
poseHand(0);

// ======================= labels =======================
const wp = (o, x = 0, y = 0, z = 0) => () => { _v.set(x, y, z); o.localToWorld(_v); return _v.clone(); };
const fixed = (x, y, z) => () => new THREE.Vector3(x, y, z);
const LABELS = [
  { t: [.3, 2.9], x: 60, y: 330, w: 500, title: 'SELF-EXPANDING VALVE', sub: 'valva aortica · transcatheter', side: 'r', anchor: fixed(.72, .85, -.1) },
  { t: [3.4, 6.9], x: 60, y: 330, w: 500, title: 'CALCIFIED AORTIC VALVE', sub: 'stenosis valvae aorticae', side: 'r', anchor: fixed(-.45, .03, -.3) },
  { t: [10.95, 13.0], x: 60, y: 330, w: 500, title: 'BALLOON CATHETER', sub: 'pre-dilates the stiff leaflets', side: 'r', anchor: fixed(.5, .1, -.1) },
  { t: [14.0, 16.9], x: 60, y: 330, w: 500, title: 'NITINOL STENT FRAME', sub: 'shape-memory alloy · self-expanding', side: 'r', anchor: fixed(-.73, .45, 0) },
  { t: [17.6, 22.9], x: 60, y: 470, w: 520, title: 'FULL BLOOD FLOW', sub: 'systemic circulation · aorta ascendens', side: 'r', anchor: fixed(0, 2.2, -.15) },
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


// ======================= transparent glass mannequin + low-opacity surrounding tissue =======================
const bodyG = new THREE.Group(); scene.add(bodyG);
const fadeMats = [];   // [material, base opacity] — front-of-chest layers fade out as the camera dives in
const addFade = (m, o) => { fadeMats.push([m, o]); return m; };
function noiseTex(sz, oct, seed, rep, contrast = 1) { const c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'), im = g.createImageData(sz, sz), r = mulberry32(seed), grids = [];
  for (let o = 0; o < oct; o++) { const n = 4 << o, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); grids.push([n, a]); }
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { let v = 0, amp = 1, tot = 0; for (const [n, a] of grids) { const fx = x / sz * n, fy = y / sz * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g00 = a[(iy % n) * n + ix % n], g10 = a[(iy % n) * n + (ix + 1) % n], g01 = a[((iy + 1) % n) * n + ix % n], g11 = a[((iy + 1) % n) * n + (ix + 1) % n]; v += amp * ((g00 * (1 - sx) + g10 * sx) * (1 - sy) + (g01 * (1 - sx) + g11 * sx) * sy); tot += amp; amp *= .5; }
    v = clamp((v / tot - .5) * contrast + .5) * 255; const k = (y * sz + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
function fibTex(seed, c1, c2, rep) { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); const r = mulberry32(seed); for (let i = 0; i < 1400; i++) { g.strokeStyle = c2; g.globalAlpha = .15 + .35 * r(); g.lineWidth = .6 + 2.2 * r(); const x = r() * w, y = r() * h, L = 40 + 140 * r(), a = .25 + .25 * (r() - .5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * Math.cos(a), y + L * Math.sin(a)); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
const bumpN = noiseTex(256, 5, 5, 2, 2.2), bumpL = noiseTex(256, 6, 9, 3, 2.6), fibM = fibTex(3, '#8a2f3a', '#d2606a', 3), fibH = fibTex(7, '#7a2630', '#e07a80', 2);

// ---- glass skin (fresnel, blue) ----
const glassM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uFade: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 wp = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition-wp.xyz; vY = wp.y; gl_Position = projectionMatrix*viewMatrix*wp; }',
  fragmentShader: 'uniform float uFade; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.0); vec3 c = mix(vec3(.08,.30,.62), vec3(.50,.88,1.), f); c += vec3(.0,.05,.09)*smoothstep(-40.,20.,vY); gl_FragColor = vec4(c, (.05+.62*f)*uFade); }' });
const BK = [[14, 5.5, 4, -3.5], [12, 11, 5.8, -3.8], [9, 12.5, 7.6, -3.5], [4, 12, 8, -3.4], [-4, 11, 7.4, -3.4], [-14, 9.8, 6.4, -3.4], [-24, 11, 7, -3.2], [-32, 12.5, 7.6, -3], [-37, 12, 7, -3]];
function torsoRaw(y) { y = clamp(y, BK[BK.length - 1][0], BK[0][0]); for (let i = 0; i < BK.length - 1; i++) if (y <= BK[i][0] && y >= BK[i + 1][0]) { const k = (BK[i][0] - y) / (BK[i][0] - BK[i + 1][0]); return [1, 2, 3].map(j => lerp(BK[i][j], BK[i + 1][j], k)); } return BK[0].slice(1); }
const torsoAt = y => { const a = torsoRaw(y - 1.5), b = torsoRaw(y), c = torsoRaw(y + 1.5); return [0, 1, 2].map(j => (a[j] + 2 * b[j] + c[j]) / 4); };
{ const NR = 80, NS = 64, pos = [], idx = []; for (let i = 0; i <= NR; i++) { const y = lerp(14, -37, i / NR), [rx, rz, zc] = torsoAt(y); for (let j = 0; j <= NS; j++) { const a = j / NS * Math.PI * 2; pos.push(rx * Math.cos(a), y, zc + rz * Math.sin(a)); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, glassM); m.renderOrder = 6; bodyG.add(m); }
const limb = (p0, p1, r0, r1) => { const d = p1.clone().sub(p0), g = new THREE.CylinderGeometry(r1, r0, d.length(), 40, 1, true), m = new THREE.Mesh(g, glassM); m.position.copy(p0).add(p1).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); m.renderOrder = 6; bodyG.add(m); return m; };
for (const sd of [-1, 1]) { limb(V3(sd * 6.2, -35, -2.8), V3(sd * 6.6, -62, -2), 5.4, 3.6); limb(V3(sd * 13.6, 10.5, -3.6), V3(sd * 17.5, -12, -3), 3.0, 2.3);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(3.1, 24, 18), glassM); sh.position.set(sd * 13.6, 10.5, -3.6); sh.renderOrder = 6; bodyG.add(sh); }
limb(V3(0, 12.5, -3.4), V3(0, 17.5, -2.8), 2.9, 2.5);
{ const h = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), glassM); h.scale.set(4.7, 6.3, 5.4); h.position.set(0, 22, -2.2); h.renderOrder = 6; bodyG.add(h); }

// ---- tissue materials ----
const boneM = () => addFade(new THREE.MeshStandardMaterial({ color: 0xD6EAF5, roughness: .5, emissive: 0x2a5a78, emissiveIntensity: .45, transparent: true, opacity: .3, depthWrite: false }), .3);
const muscleM = (o, map) => addFade(new THREE.MeshPhysicalMaterial({ color: 0xE08088, map: map || null, roughness: .35, clearcoat: .7, emissive: 0x501018, emissiveIntensity: .5, transparent: true, opacity: o, depthWrite: false, bumpMap: bumpN, bumpScale: 1.2 }), o);
const tis = (mesh, ro = -3) => { mesh.renderOrder = ro; bodyG.add(mesh); return mesh; };
const ELL = (rx, ry, rz, x, y, z, m, ro) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); return tis(o, ro); };

// ---- rib cage, sternum, spine, pelvis, femurs ----
{ const bm = boneM(); for (let i = 0; i < 10; i++) { const yb = 11 - 2.55 * i, [rx, rz, zc] = torsoAt(yb); for (const sd of [-1, 1]) { const pts = []; for (let k = 0; k <= 24; k++) { const th = .06 * Math.PI + (k / 24) * .94 * Math.PI, a = rx * .9, b = rz * .88; pts.push(V3(sd * a * Math.sin(th), yb - 5.5 * (th / Math.PI) - .6 * Math.sin(th), zc - b * Math.cos(th))); }
    tis(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .3 + .02 * (i < 5 ? i : 5 - i * 0), 6), bm), -2); } }
  const [rxs, rzs, zcs] = torsoAt(5); const st = tis(new THREE.Mesh(new THREE.BoxGeometry(2.4, 13, .8), bm), -2); st.position.set(0, 5, zcs + rzs * .9);
  const vb = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.05, 1.05, 1.5, 14), bm, 26); for (let i = 0; i < 26; i++) { const y = 14 - 1.95 * i, [, rz, zc] = torsoAt(y); dummy.position.set(0, y, zc - rz * .86); dummy.quaternion.identity(); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); vb.setMatrixAt(i, dummy.matrix); } tis(vb, -2);
  for (const sd of [-1, 1]) { const w = ELL(3.9, 5.4, 1.0, sd * 7.5, -27, -5, bm, -2); w.rotation.y = sd * .8; const fh = ELL(1.9, 1.9, 1.9, sd * 5.8, -34, -2.8, bm, -2); const fm = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 22, 6, 12), bm); fm.position.set(sd * 6.4, -46, -2.6); fm.rotation.z = sd * .03; tis(fm, -2); }
  { const sac = new THREE.Mesh(new THREE.BoxGeometry(5, 7, 1.4), bm); sac.position.set(0, -31, -9.4); tis(sac, -2); } }

// ---- lungs + bronchial tree ----
{ const lm = addFade(new THREE.MeshPhysicalMaterial({ color: 0xE8A9BC, roughness: .5, clearcoat: .5, emissive: 0x4a1f36, emissiveIntensity: .45, transparent: true, opacity: .2, depthWrite: false, bumpMap: bumpL, bumpScale: 2.2 }), .2);
  ELL(5.2, 9.6, 5.2, -7.4, 4, -4.6, lm, -4); ELL(4.8, 9.2, 5.0, 7.0, 4, -4.6, lm, -4);
  const bm2 = addFade(new THREE.MeshStandardMaterial({ color: 0xBFE6F2, roughness: .4, emissive: 0x2a6a88, emissiveIntensity: .5, transparent: true, opacity: .35, depthWrite: false }), .35), cyl = new THREE.CylinderGeometry(1, 1, 1, 6), br = [];
  const grow = (p, d, L, r, depth) => { br.push([p.clone(), d.clone(), L, r]); if (depth <= 0) return; const e = p.clone().addScaledVector(d, L); for (const s of [-1, 1]) { const nd = d.clone().add(V3(s * .55, -.25, (Math.sin(depth * 3 + s) * .3))).normalize(); grow(e, nd, L * .72, r * .72, depth - 1); } };
  br.push([V3(0, 15, -5), V3(0, -1, 0), 8.5, .8]); grow(V3(0, 6.5, -5), V3(-1, -.7, 0).normalize(), 3.2, .5, 4); grow(V3(0, 6.5, -5), V3(1, -.7, 0).normalize(), 3.2, .5, 4);
  const im = new THREE.InstancedMesh(cyl, bm2, br.length); br.forEach(([p, d, L, r], i) => { dummy.position.copy(p).addScaledVector(d, L / 2); dummy.quaternion.setFromUnitVectors(V3(0, 1, 0), d); dummy.scale.set(r, L, r); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); tis(im, -3); }

// ---- muscle fibre layers: pectoral fans, rectus abdominis, obliques, thighs ----
{ const mm = muscleM(.17), fibs = [], surf = (x, y, k = 1.0) => { const [rx, rz, zc] = torsoAt(y), q = clamp(x / (rx * .97), -.98, .98); return V3(x, y, zc + rz * .97 * Math.sqrt(1 - q * q) * k); };
  const poly = (a, b, n, lift) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, p = surf(lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)), q = surf(lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)); fibs.push([p, q]); } };
  for (const sd of [-1, 1]) { for (let j = 0; j < 46; j++) { const u = j / 45; poly([sd * 1.4, lerp(10, -1.5, u)], [sd * 11.2, lerp(9.8, 4.6, u) + (H(j) - .5) * .6], 6); }
    for (let j = 0; j < 30; j++) { const u = j / 29; poly([sd * lerp(3.0, 9.5, u), -10 - 4 * H(j)], [sd * lerp(4.5, 11, u), -28 - 2 * H(j + 7)], 8); } }
  for (const sd of [-1, 1]) for (let j = 0; j < 12; j++) poly([sd * (.4 + .27 * j), -6], [sd * (.5 + .27 * j), -31], 9);
  for (const sd of [-1, 1]) for (let j = 0; j < 22; j++) { const a = j / 22 * 6.283, y0 = -36; for (let k = 0; k < 7; k++) { const y1 = y0 - 3.5 * k, y2 = y0 - 3.5 * (k + 1), r = 5.3 - .06 * (-y1 - 36), cx = sd * 6.2, cz = -2.8; fibs.push([V3(cx + r * Math.cos(a), y1, cz + r * Math.sin(a)), V3(cx + (r - .1) * Math.cos(a), y2, cz + (r - .1) * Math.sin(a))]); } }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), mm, fibs.length); fibs.forEach(([p, q], i) => { const d = q.clone().sub(p); dummy.position.copy(p).add(q).multiplyScalar(.5); dummy.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); dummy.scale.set(.11, d.length(), .11); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); tis(im, -2);
  // diaphragm dome
  const dm = addFade(new THREE.MeshPhysicalMaterial({ color: 0xD07078, roughness: .4, emissive: 0x401018, emissiveIntensity: .4, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }), .16);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, 6.283, 0, 1.5), dm); dome.scale.set(10.5, 4.2, 6.4); dome.position.set(0, -7.4, -3.4); tis(dome, -4); }

// ---- abdomen: intestines, liver, kidneys ----
{ const pts = []; for (let r = 0; r < 9; r++) { const y = -9.5 - 2.2 * r; for (let k = 0; k <= 10; k++) { const u = k / 10, x = (r % 2 ? 1 - u : u) * 12 - 6; pts.push(V3(x, y + .5 * Math.sin(k * 1.7 + r), -3.2 + 3.2 * Math.sin(k * .9 + r * 1.3) - 1.8)); } }
  const im = addFade(new THREE.MeshPhysicalMaterial({ color: 0xEBA0A8, roughness: .3, clearcoat: .9, emissive: 0x5a2230, emissiveIntensity: .5, transparent: true, opacity: .34, depthWrite: false, bumpMap: bumpN, bumpScale: 2 }), .34);
  tis(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), 700, .9, 12), im), -3);
  const lv = addFade(new THREE.MeshPhysicalMaterial({ color: 0xA2503A, roughness: .35, clearcoat: .6, emissive: 0x3a160a, emissiveIntensity: .5, transparent: true, opacity: .24, depthWrite: false, bumpMap: bumpN, bumpScale: 1.4 }), .24);
  ELL(5.8, 3.3, 3.8, 5.6, -8.6, -1.2, lv, -3); for (const sd of [-1, 1]) ELL(1.3, 2.5, 1.1, sd * 4.2, -14, -8, lv, -3); }

// ---- beating heart muscle around the left-ventricular outflow (striated, wet) ----
const heartM = new THREE.MeshPhysicalMaterial({ color: 0xE49096, map: fibH, bumpMap: bumpN, bumpScale: 1.6, roughness: .32, clearcoat: .8, emissive: 0x5a1822, emissiveIntensity: .5, transparent: true, opacity: .58, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [clipZ] });
const heartMesh = new THREE.Mesh(new THREE.LatheGeometry([[0, -4.4], [.9, -4.25], [1.7, -3.7], [2.25, -2.9], [2.45, -2.0], [2.25, -1.1], [1.8, -.5], [1.5, -.2], [1.3, 0]].map(p => new THREE.Vector2(p[0], p[1])), 56, 0, Math.PI * 2), heartM); heartMesh.renderOrder = -3; scene.add(heartMesh);
{ const cm = new THREE.MeshPhysicalMaterial({ color: 0xE5484D, roughness: .35, clearcoat: .8, emissive: 0x601018, emissiveIntensity: .5, clippingPlanes: [clipZ], side: THREE.DoubleSide });
  for (const sd of [-1, 1]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(sd * 1.0, .7, sd > 0 ? -.2 : -.4), V3(sd * 1.9, .2, -1.0), V3(sd * 2.3, -1.2, -1.2), V3(sd * 2.0, -2.6, -.8)]), 40, .05, 8), cm)); }
// heart glow so the viewer can find the valve at body scale
const glowTex = canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,120,130,.9)'); q.addColorStop(.35, 'rgba(255,80,100,.35)'); q.addColorStop(1, 'rgba(255,80,100,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
const heartGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); heartGlow.scale.set(14, 14, 1); heartGlow.position.set(0, -1.2, -.4); heartGlow.renderOrder = 7; scene.add(heartGlow);

// ======================= render =======================
const ringM = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); ringM.push(m); }
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(45,212,191,0) 0%,rgba(125,234,217,.55) 50%,rgba(45,212,191,0) 100%)'; document.body.appendChild(wipe);
const CAM = [[0, -3, -13, 0, 84, -.05, .04], [.5, -3, -13, 0, 80, -.03, .04], [1.75, 0, .2, -.2, 7.5, .3, .1], [2.94, 0, .2, -.2, 7.0, -.3, .12],
  [3.06, 0, .1, -.2, 8.7, 0, .05], [5.0, 0, .1, -.2, 6.0, .25, .12], [6.9, 0, .3, -.2, 8, 0, .05],
  [7.0, -7, -39, 3, 30, .6, .15], [7.9, -6.5, -37, 2, 28, .5, .15], [9.4, 0, 0, 0, 17, 0, .05], [10.3, 0, .6, -.1, 11, .1, .08], [10.9, 0, .2, -.1, 6.4, .2, .1], [12.0, 0, .2, -.1, 5.7, -.2, .1], [12.9, 0, .3, -.1, 6.4, 0, .08],
  [12.97, -7, -39, 3, 28, .6, .15], [14.0, -7, -38.5, 3, 24, .5, .15], [14.07, 0, .4, -.1, 5.2, -.3, .1], [15.2, 0, .4, -.1, 4.9, .25, .15], [16.3, 0, .5, -.1, 6.3, 0, .08],
  [16.7, -1.2, 1.0, 0, 14, 0, .05], [18.5, -1.0, 1.5, 0, 12.5, -.25, .1], [19.5, 0, .3, -.2, 8.5, .3, .1], [21.6, 0, .9, 0, 7.5, -.1, .1], [22.8, 0, .5, 0, 14, 0, .03], [24.6, -2, -8, 0, 62, .1, .03]];
const tipV = new THREE.Vector3(), qT = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
const ext = s => Math.max(seg(s, 7.0, 10.6) * (1 - seg(s, 12.6, 13.3)), seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)));
function place(o, u, back = 0) { const p = pathC.getPointAt(clamp(u - back / LC, .001, .999)); o.position.copy(p); tanQ(clamp(u - back / LC, .001, .999), o.quaternion); }
window.renderAt = function (t) {
  const s = S(t), sys = sysF(t), op = openF(t);
  // --- anatomy pulses with the beat ---
  const pul = 1 - .045 * sys; lvMesh.scale.set(pul, 1, pul);
  // --- old calcified leaflets: stiff -> forced open by balloon -> pushed aside by frame ---
  let phi = .06 + .12 * op; phi = Math.max(phi, .9 * seg(s, 10.95, 11.7) * (1 - seg(s, 12.0, 12.6)), .3 * seg(s, 12.4, 12.9), seg(s, 14.3, 15.6));
  oldL.forEach(L => L.update(phi));
  const nO = seg(s, 15.2, 15.9); newM.opacity = nO; const nph = s >= 16 ? op : 0; newL.forEach(L => { L.update(nph); L.mesh.visible = nO > 0; });
  // --- balloon catheter ---
  const e1 = seg(s, 7.0, 10.6) * (1 - seg(s, 12.6, 13.3)), uc = e1 * uB, infl = seg(s, 10.95, 12.0) * (1 - seg(s, 12.0, 12.6));
  shaftMesh.visible = e1 > .002; if (e1 > .002) tubeUpdate(shaftMesh, pathC, 0, Math.max(.02, uc - .5 / LC), .095);
  balloon.visible = e1 > .002; if (e1 > .002) { place(balloon, uc); const rb = lerp(.11, .78, infl); balloon.scale.set(rb, .95, rb); }
  // --- delivery capsule + frame ---
  const e2 = seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)), un = e2 * uNose0, prog = seg(s, 13.95, 16.2, x => x), capBottom = -.85 + 2.2 * prog, shift = Math.max(0, capBottom + .85);
  const vis2 = e2 > .002; capsule.visible = nose.visible = shaft2Mesh.visible = vis2;
  if (vis2) { place(nose, un, .275); place(capsule, un, .55 + 1.0 + shift); const uBack = un - (.55 + 2.0 + shift) / LC; tubeUpdate(shaft2Mesh, pathC, 0, Math.max(.02, uBack), .095); }
  updFrame(capBottom, seg(s, 13.75, 13.95));
  // --- pressure ring when the frame locks into the wall ---
  ringM.forEach((r, i) => { const a = s - (16.1 + i * .22); r.material.opacity = 0; if (a < 0 || a > .5) return; const k = a / .5; r.position.set(0, .35 + .5 * i, 0); r.scale.setScalar(.6 + .55 * e2o(k)); r.material.opacity = .8 * (1 - k); });
  // --- blood cells along the flow path ---
  const n = Math.floor((t - TL.B0) / TL.TB), tau = beatTau(t), Dd = .045 * (n + seg(tau, 0, .32)) + .006 * t;
  const flowAmp = s < 13.2 ? .55 : 1, sq = s < 14.0 ? .6 : (s < 15.6 ? .35 : .08), NC = 280;
  cellP.begin(); sparkP.begin();
  for (let i = 0; i < NC; i++) { const u = fract(i / NC + Dd), p = flowCurve.getPointAt(u), T = flowCurve.getTangentAt(u), rr = (H(i * 3.7) * 2 - 1) * .8, z0 = -H(i * 5.3) * .6;
    const sqz = 1 - sq * Math.exp(-(p.y * p.y) / .12); const rad = (p.y < -.4 ? .95 : .6) * sqz;
    cellP.add(p.x - T.y * rr * rad, p.y + T.x * rr * rad, z0 * rad, .085, flowAmp * (.8 + .2 * H(i)) * seg(t, 0, .2) * (s > 7 && s < 13.2 && (p.y < 3.5 && p.x > -2.5 && p.y > -2.4 ? 1 : 1)) * (1 - .6 * (s > 7 && s < 13.2 && p.y < -.6 ? 1 : 0) * 0)); }
  if (s > 11.2 && s < 12.0) for (let i = 0; i < 40; i++) { const a = fract(s * 1.3 + H(i) ) ; const ang = H(i * 2.1) * 6.283; sparkP.add(Math.cos(ang) * (.7 + .3 * a), .2 + .8 * a * (H(i + 4) - .3), -Math.abs(Math.sin(ang)) * .8, .05, (1 - a) * .9); }
  if (s > 16 && s < 16.7) for (let i = 0; i < 60; i++) { const a = (s - 16) / .7, ang = H(i * 2.9) * 6.283; sparkP.add(Math.cos(ang) * (.75 + .1 * a), (H(i * 1.3)) * 1.4 - .1, -Math.abs(Math.sin(ang)) * .75, .05, (1 - a) * .8 * (.5 + .5 * Math.sin(i * 7 + t * 30))); }
  cellP.end(); sparkP.end();
  // --- gloved hand grips the catheter at the femoral access (main 3D scene) ---
  poseHand(.55 * Math.sin(t * 7.5) * (e1 > .005 && e1 < .99 ? 1 : 0) + 1.2 * ext(s));
  knob.rotation.x = 3 * Math.PI * seg(s, 13.0, 13.9) + 5 * Math.PI * seg(s, 13.9, 16.2) + 6 * seg(s, 10.95, 12.0);
  // --- camera + render ---
  let [tx, ty, tz, d, az, el] = track(t, CAM);
  { const w1 = seg(t, 7.6, 8.4) * (1 - seg(t, 10.0, 10.9)); if (w1 > 0) { const tp = pathC.getPointAt(clamp(uc, .001, .999)); tx = lerp(tx, tp.x, w1); ty = lerp(ty, tp.y, w1); tz = lerp(tz, tp.z, w1); } }
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  clipZ.constant = 40 * seg(d, 16, 34, x => x);
  const kf = lerp(.12, 1, seg(d, 10, 45, x => x)); fadeMats.forEach(([m, o]) => m.opacity = o * kf); glassM.uniforms.uFade.value = lerp(.35, 1, seg(d, 8, 30, x => x));
  heartGlow.material.opacity = .85 * seg(d, 22, 60, x => x);
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = 3.0; for (const c of [3.0, 12.97, 14.04]) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .9; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
