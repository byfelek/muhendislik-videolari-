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
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 56, Math.PI / 2, Math.PI);
const lvMesh = new THREE.Mesh(lathe([[0, -3.5], [.55, -3.42], [1.0, -3.1], [1.4, -2.6], [1.6, -2.0], [1.5, -1.3], [1.15, -.65], [.92, -.25], [.82, 0]]), lvM);
const rootMesh = new THREE.Mesh(lathe([[.82, 0], [.98, .4], [1.04, .75], [.86, 1.1], [.74, 1.4], [.72, 2.0], [.72, 2.6]]), aortaM); scene.add(lvMesh, rootMesh);
lvMesh.clippingPlanes = null;
const FLOWP = [[0, -2.8], [0, -1.2], [0, 0], [0, 1.5], [0, 2.6], [-.5, 3.9], [-1.5, 4.6], [-2.4, 3.9], [-2.8, 2.6], [-2.8, .5], [-2.8, -5.5]];
const flowCurve = new THREE.CatmullRomCurve3(FLOWP.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
const archPts = [[0, 2.6], [-.5, 3.9], [-1.5, 4.6], [-2.4, 3.9], [-2.8, 2.6], [-2.8, .5], [-2.8, -5.5]].map(p => new THREE.Vector3(p[0], p[1], 0));
const archCurve = new THREE.CatmullRomCurve3(archPts, false, 'centripetal');
scene.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 140, .72, 28, false), aortaM));
{ const mk = side => { const o = []; for (let i = 0; i <= 90; i++) { const u = i / 90, p = archCurve.getPointAt(u), T = archCurve.getTangentAt(u); o.push(new THREE.Vector3(p.x - T.y * .72 * side, p.y + T.x * .72 * side, -.01)); } return o; };
  for (const sd of [-1, 1]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mk(sd)), 140, .014, 6), outlineM = new THREE.MeshBasicMaterial({ color: 0x7DEAD9 })));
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
const CP = [[-2.8, -5.5], [-2.8, -2], [-2.8, .5], [-2.8, 2.6], [-2.4, 3.9], [-1.5, 4.6], [-.5, 3.9], [0, 2.6], [0, 1.4], [0, 0], [0, -1.0]].map(p => new THREE.Vector3(p[0], p[1], 0));
const pathC = new THREE.CatmullRomCurve3(CP, false, 'centripetal'), LC = pathC.getLength();
const uAt = y => { let best = .99, bd = 9; for (let i = 600; i <= 1000; i++) { const u = i / 1000, p = pathC.getPointAt(u), d = Math.abs(p.y - y) + Math.abs(p.x) * 2; if (d < bd) { bd = d; best = u; } } return best; };
const uB = uAt(0), uCap0 = uAt(.15), uNose0 = uAt(-.95), uBottom = .03;
const cathM = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, clippingPlanes: [clipZ], color: 0xDDE6EC, roughness: .35, metalness: .3, emissive: 0x20404a, emissiveIntensity: .4 }), capM = new THREE.MeshPhysicalMaterial({ color: 0xA9BAC6, transparent: true, opacity: .42, roughness: .25, metalness: .2, side: THREE.DoubleSide, clippingPlanes: [clipZ], depthWrite: false });
const shaftMesh = new THREE.Mesh(new THREE.BufferGeometry(), cathM), shaft2Mesh = new THREE.Mesh(new THREE.BufferGeometry(), cathM); scene.add(shaftMesh, shaft2Mesh);
function tubeUpdate(mesh, curve, u0, u1, r) { mesh.geometry.dispose(); if (u1 - u0 < .012) { mesh.visible = false; return; } mesh.visible = true; const pts = []; for (let i = 0; i < 40; i++) pts.push(curve.getPointAt(lerp(u0, u1, i / 39))); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
const balloon = new THREE.Mesh(new THREE.LatheGeometry([[0, -.7], [.5, -.62], [.8, -.45], [1, -.3], [1, .3], [.8, .45], [.5, .62], [0, .7]].map(p => new THREE.Vector2(p[0], p[1])), 40), new THREE.MeshPhysicalMaterial({ color: 0x7DD3FC, transparent: true, opacity: .5, roughness: .1, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x1d6a8f, emissiveIntensity: .6, clippingPlanes: [clipZ], depthWrite: false })); scene.add(balloon);
const capsule = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 2.0, 32, 1, true), capM), nose = new THREE.Mesh(new THREE.ConeGeometry(.3, .55, 24), new THREE.MeshStandardMaterial({ color: 0x6FB7D6, roughness: .3, emissive: 0x16414f, emissiveIntensity: .5, clippingPlanes: [clipZ], side: THREE.DoubleSide })); scene.add(capsule, nose);
const tanQ = (u, out) => { const T = pathC.getTangentAt(u); out.setFromUnitVectors(new THREE.Vector3(0, 1, 0), T.clone().normalize()); };

// ======================= femoral-access inset scene (gloved hand + catheter handle) =======================
const XI = 500, inset = new THREE.Group(); inset.position.set(XI, 0, 0); scene.add(inset);
const insetCam = new THREE.PerspectiveCamera(30, 1, .1, 60); insetCam.position.set(XI + .4, .9, 7.2); insetCam.lookAt(XI + .4, .5, 0);
const IM = (geo, m, x, y, z, par = inset) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); par.add(o); return o; };
IM(new THREE.BoxGeometry(7, 1.9, 2.4), new THREE.MeshPhysicalMaterial({ color: 0xE9B9A0, transparent: true, opacity: .2, roughness: .4, depthWrite: false, side: THREE.DoubleSide }), 0, -.2, 0);
const IPTS = [[2.6, 2.4], [1.8, 1.6], [1.0, .8], [.6, -.05], [-.2, -.1], [-1.4, -.1], [-2.4, -.1]].map(p => new THREE.Vector3(p[0], p[1], 0)), iCurve = new THREE.CatmullRomCurve3(IPTS, false, 'centripetal'), uEnt = (() => { let b = .4, d = 9; for (let i = 200; i < 700; i++) { const p = iCurve.getPointAt(i / 1000); const q = Math.abs(p.y - (-.05)); if (q < d) { d = q; b = i / 1000; } } return b; })();
{ const art = IM(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-3.4, -.1, 0), V3(3.4, -.1, 0)]), 8, .3, 16), new THREE.MeshPhysicalMaterial({ color: 0xE5484D, transparent: true, opacity: .28, roughness: .3, depthWrite: false }), 0, 0, 0); }
function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
const iShaft = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xF2F5F7, roughness: .3, metalness: .3, emissive: 0x20404a, emissiveIntensity: .4 })); inset.add(iShaft);
const glove = new THREE.MeshStandardMaterial({ color: 0x3B6EF0, roughness: .32, emissive: 0x1a2a7a, emissiveIntensity: .25 }), gloveD = new THREE.MeshStandardMaterial({ color: 0x5B4FD6, roughness: .35 });
const iHand = new THREE.Group(); inset.add(iHand);
const icap = (r, len, m, a, b, par = iHand) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), m); o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length() / (len + 2 * r), 1); par.add(o); return o; };
IM(new THREE.BoxGeometry(.8, .5, .7), glove, -.55, -.38, 0, iHand);
for (let k = 0; k < 4; k++) { const z = -.26 + .17 * k; icap(.09, .2, glove, V3(-.2, -.3, z), V3(.3, -.08, z)); icap(.08, .1, glove, V3(.3, -.08, z), V3(.28, .15, z)); }
icap(.11, .3, glove, V3(-.6, -.1, .2), V3(.15, .15, .15)); icap(.24, 2.4, glove, V3(-.9, -.45, 0), V3(-3.3, -.2, 0)); icap(.27, .3, gloveD, V3(-1.0, -.45, 0), V3(-1.35, -.42, 0));
const handle = new THREE.Group(); inset.add(handle); IM(new THREE.CylinderGeometry(.22, .22, .9, 20), new THREE.MeshStandardMaterial({ color: 0x2D9CDB, roughness: .4 }), 0, 0, 0, handle).rotation.z = Math.PI / 2;
const knob = new THREE.Group(); handle.add(knob); knob.position.x = .55; IM(new THREE.CylinderGeometry(.3, .3, .26, 16), new THREE.MeshStandardMaterial({ color: 0xE8E8E8, roughness: .5 }), 0, 0, 0, knob).rotation.z = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; IM(new THREE.BoxGeometry(.28, .08, .08), new THREE.MeshStandardMaterial({ color: 0x777777 }), 0, Math.cos(a) * .3, Math.sin(a) * .3, knob); }
IM(new THREE.CylinderGeometry(.12, .12, .6, 12), new THREE.MeshPhysicalMaterial({ color: 0xCFEFFF, transparent: true, opacity: .4 }), 1.0, .72, 0).rotation.z = .6;   // introducer sheath at the skin entry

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


// ======================= render =======================
const ringM = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); ringM.push(m); }
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(45,212,191,0) 0%,rgba(125,234,217,.55) 50%,rgba(45,212,191,0) 100%)'; document.body.appendChild(wipe);
const insetEl = document.getElementById('inset'), insetFr = document.getElementById('insetFrame');
const CAM = [[0, 0, .3, -.2, 5.4, .35, .1], [1.5, 0, .2, -.2, 4.6, -.2, .15], [2.94, 0, .3, -.2, 5.0, -.35, .12], [3.06, 0, .1, -.2, 6.0, 0, .05], [5.0, 0, .1, -.2, 4.0, .25, .12], [6.9, 0, .3, -.2, 5.5, 0, .05],
  [7.0, -2.8, -3.5, 0, 9.0, 0, 0], [8.2, -2.8, 1.2, 0, 8.0, 0, 0], [9.2, -1.5, 3.7, 0, 8.0, 0, .05], [10.3, -.3, 1.8, 0, 6.5, 0, .05], [10.9, 0, .2, -.1, 4.4, .2, .1], [12.0, 0, .2, -.1, 3.9, -.2, .1], [12.8, 0, .3, -.1, 4.4, 0, .08],
  [13.5, 0, .4, -.1, 5.5, 0, .05], [13.95, 0, .4, -.1, 3.9, -.3, .1], [15.2, 0, .4, -.1, 3.6, .25, .15], [16.3, 0, .5, -.1, 4.6, 0, .08], [16.7, -1.2, 1.0, 0, 13, 0, .05], [18.5, -1.0, 1.5, 0, 12, -.25, .1],
  [19.5, 0, .3, -.2, 6.5, .3, .1], [21.6, 0, .9, 0, 5.2, -.1, .1], [22.8, -1.2, 1.0, 0, 13.5, 0, 0], [24.6, -1.2, 1.0, 0, 12.6, .08, 0]];
CAM.forEach(k => { if (k[4] < 7) k[4] *= 1.45; });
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
  shaftMesh.visible = e1 > .002; if (e1 > .002) tubeUpdate(shaftMesh, pathC, 0, Math.max(.02, uc - .5 / LC), .075);
  balloon.visible = e1 > .002; if (e1 > .002) { place(balloon, uc); const rb = lerp(.11, .78, infl); balloon.scale.set(rb, .95, rb); }
  // --- delivery capsule + frame ---
  const e2 = seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)), un = e2 * uNose0, prog = seg(s, 13.95, 16.2, x => x), capBottom = -.85 + 2.2 * prog, shift = Math.max(0, capBottom + .85);
  const vis2 = e2 > .002; capsule.visible = nose.visible = shaft2Mesh.visible = vis2;
  if (vis2) { place(nose, un, .275); place(capsule, un, .55 + 1.0 + shift); const uBack = un - (.55 + 2.0 + shift) / LC; tubeUpdate(shaft2Mesh, pathC, 0, Math.max(.02, uBack), .075); }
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
  // --- inset (gloved hand outside the body) ---
  const iv = Math.max(seg(t, 0, .25) * (1 - seg(t, 2.7, 2.95)), seg(t, 6.9, 7.2) * (1 - seg(t, 16.0, 16.3)));
  insetEl.style.opacity = iv; insetFr.style.opacity = iv;
  const ex = ext(s), tipU = lerp(uEnt, .99, ex), uh = lerp(.04, uEnt - .1, ex);
  tubeUpdate(iShaft, iCurve, uh, Math.max(uh + .02, tipU), .075);
  { const Ph = iCurve.getPointAt(uh), Th = iCurve.getTangentAt(uh), ang = Math.atan2(Th.y, Th.x); iHand.position.copy(Ph); iHand.rotation.z = ang; handle.position.copy(Ph); handle.rotation.z = ang; knob.rotation.x = 7 * Math.PI * seg(s, 13.95, 16.2) + 6 * seg(s, 10.95, 12.0); }
  // --- camera + render ---
  const [tx, ty, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  inset.visible = false; renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080, 1920); renderer.clear(); renderer.render(scene, camera);
  if (iv > .01) { inset.visible = true; const keep = []; scene.traverse(o => { if (o.isMesh || o.isPoints) { if (!(o.parent === inset || inset.children.includes(o) || isInInset(o))) { keep.push([o, o.visible]); o.visible = false; } } });
    renderer.setScissorTest(true); renderer.setViewport(640, 1260, 320, 320); renderer.setScissor(640, 1260, 320, 320); renderer.clear(); renderer.render(scene, insetCam); renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080, 1920); keep.forEach(([o, v]) => o.visible = v); inset.visible = false; }
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  wipe.style.opacity = Math.max(0, 1 - Math.abs(t - 3.0) / .14) * .9; wipe.style.top = (1920 * (.5 - (t - 3.0) * 3.5) - 960) + 'px';
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
function isInInset(o) { while (o) { if (o === inset) return true; o = o.parent; } return false; }
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
