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
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dummy = new THREE.Object3D(), UP = V3(0, 1, 0);
function rodMesh(r, m, parent) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), m); (parent || scene).add(o); return o; }
function placeRod(o, a, b) { const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, d.clone().normalize()); o.scale.set(1, Math.max(.001, d.length()), 1); }
function noiseTex(sz, oct, seed, rep, contrast = 1) { const c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'), im = g.createImageData(sz, sz), r = mulberry32(seed), grids = [];
  for (let o = 0; o < oct; o++) { const n = 4 << o, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); grids.push([n, a]); }
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { let v = 0, amp = 1, tot = 0; for (const [n, a] of grids) { const fx = x / sz * n, fy = y / sz * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g00 = a[(iy % n) * n + ix % n], g10 = a[(iy % n) * n + (ix + 1) % n], g01 = a[((iy + 1) % n) * n + ix % n], g11 = a[((iy + 1) % n) * n + (ix + 1) % n]; v += amp * ((g00 * (1 - sx) + g10 * sx) * (1 - sy) + (g01 * (1 - sx) + g11 * sx) * sy); tot += amp; amp *= .5; }
    v = clamp((v / tot - .5) * contrast + .5) * 255; const k = (y * sz + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
const sandTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, h); const r = mulberry32(31); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < .5 ? '120,80,40' : '240,200,140'},${.1 + .2 * r()})`; g.fillRect(r() * w, r() * h, 2 + 5 * r(), 1 + 2 * r()); } }, [60, 60]);
const steelL = mat(0xB8C2CC, { metalness: 1, roughness: .28, envMapIntensity: 1.5 }), steelD = mat(0x3a4048, { metalness: .8, roughness: .4 }), brassM = mat(0xC89B3C, { metalness: 1, roughness: .3 }), tan = mat(0xB59C6A, { roughness: .6 });
const orange = mat(0xE8702A, { roughness: .45 }), dartM = mat(0x8a929c, { metalness: 1, roughness: .25 }), caseM = mat(0xA7743A, { roughness: .55 }), blueM = mat(0x3C8FE0, { roughness: .35, emissive: 0x0a2a58, emissiveIntensity: .4 });
const bumpS = noiseTex(256, 5, 7, 6, 2.2);
// ---- ground, rocks, target ----
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1, bumpMap: bumpS, bumpScale: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; scene.add(ground);
const ROCK_N = 160, rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat(0x8a6a48, { roughness: .9 }), ROCK_N), rk = []; { const r = mulberry32(77); for (let i = 0; i < ROCK_N; i++) rk.push([(r() - .5) * 90, (r() - .5) * 140, .15 + .5 * r() * r() * 2, r() * 6]); }
scene.add(rocks);
const targetG = new THREE.Group(); targetG.position.set(0, 2.6, -34); scene.add(targetG);
{ const tm = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .6, side: THREE.DoubleSide }); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CircleGeometry(2.6 - i * .6, 40), i % 2 ? tm : new THREE.MeshStandardMaterial({ color: 0xd23a2a, roughness: .6, side: THREE.DoubleSide })); r.position.z = i * .01; targetG.add(r); } const post = rodMesh(.1, steelD, targetG); placeRod(post, V3(0, -2.6, -.1), V3(0, -.2, -.1)); }

// ======================= tank =======================
const tank = new THREE.Group(); scene.add(tank);
const shellMats = [], shellEdges = [];
function shell(geo, color) { const m = new THREE.MeshPhysicalMaterial({ color, roughness: .45, metalness: .35, clearcoat: .3, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: true, envMapIntensity: .9 }); shellMats.push(m);
  const o = new THREE.Mesh(geo, m); o.renderOrder = 6; const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0 })); e.renderOrder = 7; shellEdges.push(e); o.add(e); return o; }
// hull (profile in side view; a = forward distance, world z = -a)
{ const sh = new THREE.Shape(); [[-3.9, .5], [3.0, .5], [3.95, 1.1], [2.6, 1.95], [-3.9, 1.95]].forEach(([a, y], i) => i ? sh.lineTo(a, y) : sh.moveTo(a, y)); const g = new THREE.ExtrudeGeometry(sh, { depth: 3.3, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-1.65, 0, 0); tank.add(shell(g, 0xB59C6A));
  for (const sd of [-1, 1]) { const sk = shell(new THREE.BoxGeometry(.18, .7, 6.8), 0xA58C5C); sk.position.set(sd * 1.85, .9, .3); tank.add(sk); } }
// tracks, wheels, sprockets, idlers
const TR = { r: .45, zr: 3.4, zf: -3.55, yc: .57 }, trackLen = 2 * (TR.zr - TR.zf) + 2 * Math.PI * TR.r, NL = 66, links = [], wheels = [];
for (const sd of [-1, 1]) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.64, .06, .27), steelD, NL); im.userData.sd = sd; tank.add(im); links.push(im);
  const wm = mat(0x2a2f36, { metalness: .6, roughness: .5 }); for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .3, 22), wm); w.rotation.z = Math.PI / 2; w.position.set(sd * 1.7, .45, -2.9 + .88 * i); tank.add(w); wheels.push(w); }
  for (const z of [TR.zr, TR.zf]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(z > 0 ? .42 : .36, z > 0 ? .42 : .36, .34, 22), steelL); w.rotation.z = Math.PI / 2; w.position.set(sd * 1.7, TR.yc, z); tank.add(w); wheels.push(w); } }
function trackPoint(s, out) { s = ((s % trackLen) + trackLen) % trackLen; const L = TR.zr - TR.zf, arc = Math.PI * TR.r;
  if (s < L) { out.z = TR.zf + s; out.y = TR.yc - TR.r; out.rot = 0; } else if (s < L + arc) { const a = (s - L) / TR.r; out.z = TR.zr + Math.sin(a) * TR.r; out.y = TR.yc - Math.cos(a) * TR.r; out.rot = a; }
  else if (s < 2 * L + arc) { out.z = TR.zr - (s - L - arc); out.y = TR.yc + TR.r; out.rot = Math.PI; } else { const a = (s - 2 * L - arc) / TR.r; out.z = TR.zf - Math.sin(a) * TR.r; out.y = TR.yc + Math.cos(a) * TR.r; out.rot = Math.PI + a; } return out; }
// ---- turret ----
const turret = new THREE.Group(); turret.position.set(0, 1.95, -.3); tank.add(turret);
{ const sh = new THREE.Shape(); [[-.9, 2.3], [.9, 2.3], [1.7, 1.4], [1.85, -.2], [1.55, -.3], [1.55, -2.1], [-1.55, -2.1], [-1.55, -.3], [-1.85, -.2], [-1.7, 1.4]].forEach(([x, a], i) => i ? sh.lineTo(x, a) : sh.moveTo(x, a)); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); turret.add(shell(g, 0xB59C6A));
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .06, 32), steelD); fl.position.y = .03; turret.add(fl); }
// ---- gun (pivot near the mantlet) ----
const gunG = new THREE.Group(); gunG.position.set(0, .55, -1.9); turret.add(gunG);
const recoilG = new THREE.Group(); gunG.add(recoilG);
{ const bar = new THREE.Mesh(new THREE.CylinderGeometry(.095, .105, 5.5, 24), steelL); bar.rotation.x = Math.PI / 2; bar.position.z = -.9; recoilG.add(bar);
  const fx = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .7, 24), steelD); fx.rotation.x = Math.PI / 2; fx.position.z = -1.9; recoilG.add(fx);
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 2.2, 24), mat(0x6b6048, { roughness: .7 })); sl.rotation.x = Math.PI / 2; sl.position.z = -2.5 + 1.5; recoilG.add(sl);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, 1.15, 24), steelL); ch.rotation.x = Math.PI / 2; ch.position.z = 1.3; recoilG.add(ch);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(.55, .6, .75), steelD); bk.position.set(0, 0, 2.1); recoilG.add(bk);
  const blk = new THREE.Mesh(new THREE.BoxGeometry(.5, .35, .22), brassM); blk.position.set(0, .0, 1.95); recoilG.add(blk); recoilG.userData.blk = blk;
  const mant = new THREE.Mesh(new THREE.BoxGeometry(1.1, .8, .45), steelD); mant.position.set(0, 0, -.3); gunG.add(mant); }
// recoil cylinders (fixed cradle) + piston rods (move with the gun) + fluid glow
const rcMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb4c8, metalness: .9, roughness: .25, transparent: true, opacity: .45 }), fluidM = new THREE.MeshBasicMaterial({ color: 0x3ab0ff, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false });
const rods = [], fluids = [];
for (const sd of [-1, 1]) { const cy = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.3, 20), rcMat); cy.rotation.x = Math.PI / 2; cy.position.set(sd * .26, .3, .35); gunG.add(cy);
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.2, 16), fluidM.clone()); fl.rotation.x = Math.PI / 2; fl.position.copy(cy.position); gunG.add(fl); fluids.push(fl);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.5, 12), steelL); rod.rotation.x = Math.PI / 2; rod.position.set(sd * .26, .3, 1.5); recoilG.add(rod); rods.push(rod);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .1, 16), steelD); cap.rotation.x = Math.PI / 2; cap.position.set(sd * .26, .3, 1.02); gunG.add(cap); }
// ---- ammo compartment (bustle) with blast door and rack ----
const door = new THREE.Group(); door.position.set(0, .55, .95); turret.add(door);
{ const sl = new THREE.Mesh(new THREE.BoxGeometry(1.5, .9, .13), mat(0x58606a, { metalness: .8, roughness: .4 })); door.add(sl); for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .14), mat(i % 2 ? 0xFFC400 : 0x222222, { roughness: .6 })); st.position.x = -.65 + i * .26; st.rotation.z = .0; door.add(st); }
  for (const [w, h, x, y] of [[1.9, .12, 0, 1.06], [1.9, .12, 0, .04], [.12, 1.1, -.88, .55], [.12, 1.1, .88, .55]]) { const fb = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), steelD); fb.position.set(x, y, 1.0); turret.add(fb); } }
function makeRound() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .62, 20), caseM); c.rotation.x = Math.PI / 2; c.position.z = .2; g.add(c); const bs = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .06, 20), brassM); bs.rotation.x = Math.PI / 2; bs.position.z = .54; g.add(bs);
  const pj = new THREE.Mesh(new THREE.CylinderGeometry(.06, .075, .3, 20), dartM); pj.rotation.x = Math.PI / 2; pj.position.z = -.26; g.add(pj); const nose = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 20), dartM); nose.rotation.x = -Math.PI / 2; nose.position.z = -.5; g.add(nose); return g; }
const rackRounds = []; { let n = 0; for (const [x, y] of [[-.45, .3], [-.15, .3], [.15, .3], [.45, .3], [-.45, .0], [-.15, .0], [.15, .0], [.45, .0]]) { const r = makeRound(); r.position.set(x, y + .02, 1.55); turret.add(r); rackRounds.push(r); } }
const roundMain = makeRound(); turret.add(roundMain);
// ---- crew: loader body + arm (olive glove, hand drives the round) ----
const uni = mat(0x5a6538, { roughness: .8 }), glove = mat(0x6b7342, { roughness: .6 });
const loader = new THREE.Group(); turret.add(loader); { const tor = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .35, 6, 14), uni); tor.position.set(.78, .55, .55); loader.add(tor); const hd = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), mat(0x3a3f2a)); hd.position.set(.78, 1.0, .5); loader.add(hd); const hb = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12, 0, 6.283, 0, 1.6), mat(0x4a5230)); hb.position.set(.78, 1.04, .5); loader.add(hb);
  const gun2 = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .3, 6, 14), uni); gun2.position.set(-.85, .5, -.2); loader.add(gun2); const hd2 = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), mat(0x3a3f2a)); hd2.position.set(-.85, .9, -.25); loader.add(hd2); }
const upperArm = rodMesh(.07, uni, turret), foreArm = rodMesh(.06, uni, turret);
function makeHand(sc) { const H = new THREE.Group(); H.userData.f = []; H.add(new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.7, 5.2), glove));
  [-1.8, -.6, .6, 1.8].forEach((x, i) => { const g1 = new THREE.Group(); g1.position.set(x, 0, 2.6); H.add(g1); const l1 = [2.7, 3.0, 2.9, 2.4][i], l2 = l1 * .75, l3 = l1 * .55, r = .62; const cp = (rr, a, b, par) => { const gg = new THREE.Mesh(new THREE.CapsuleGeometry(rr, b, 6, 12), glove); gg.position.z = b / 2; gg.rotation.x = Math.PI / 2; par.add(gg); };
    cp(r, 0, l1, g1); const g2 = new THREE.Group(); g2.position.z = l1; g1.add(g2); cp(r * .95, 0, l2, g2); const g3 = new THREE.Group(); g3.position.z = l2; g2.add(g3); cp(r * .88, 0, l3, g3); H.userData.f.push([g1, g2, g3]); });
  const t1 = new THREE.Group(); t1.position.set(2.7, -.2, .6); t1.rotation.y = -.7; H.add(t1); const tt = new THREE.Mesh(new THREE.CapsuleGeometry(.78, 2.6, 6, 12), glove); tt.rotation.x = Math.PI / 2; tt.position.z = 1.3; t1.add(tt);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.6, 20), mat(0x4a5230)); cuff.rotation.x = Math.PI / 2; cuff.position.z = -3.2; H.add(cuff); H.scale.setScalar(sc); turret.add(H); return H; }
const hand = makeHand(.026);
hand.userData.f.forEach(f => { f[0].rotation.x = 1.05; f[1].rotation.x = 1.3; f[2].rotation.x = 1.0; });
// ---- composite armor block (cheek) ----
const armG = new THREE.Group(); { const nA = V3(.85, 0, -.5).normalize(); armG.position.set(1.62, .55, -1.2); armG.quaternion.setFromUnitVectors(V3(0, 0, 1), nA); turret.add(armG); }
const LAY = [[.05, 0x9aa4ae, 'steel face'], [.075, 0xF2EFE6, 'ceramic'], [.03, 0x1c1c1e, 'rubber'], [.06, 0x4a8f8c, 'composite mesh'], [.075, 0xF2EFE6, 'ceramic'], [.04, 0x1c1c1e, 'rubber'], [.05, 0x6a7480, 'backing steel']]; const layerMeshes = [], layerZ = [];
{ let z = .2; LAY.forEach(([th, col], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .95, th * 1.0), new THREE.MeshStandardMaterial({ color: col, roughness: .5, metalness: i % 3 === 0 ? .8 : .1, emissive: 0x000000, transparent: true, opacity: .96 })); z -= th / 2; m.position.z = z + .0; layerZ.push([z + th / 2, z - th / 2]); z -= th / 2; m.scale.z = 1; armG.add(m); layerMeshes.push(m); if (i === 1 || i === 4) { for (let k = 0; k < 6; k++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(.012, .93, th * 1.05), new THREE.MeshBasicMaterial({ color: 0x33414c })); ln.position.set(-.45 + k * .18, 0, m.position.z); armG.add(ln); } } }); }
const spall = new THREE.Mesh(new THREE.BoxGeometry(1.1, .95, .02), new THREE.MeshStandardMaterial({ color: 0xE8702A, roughness: .6 })); spall.position.z = layerZ[layerZ.length - 1][1] - .05; armG.add(spall);
const jetM = new THREE.MeshBasicMaterial({ color: 0xFFB060, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), jet = new THREE.Mesh(new THREE.CylinderGeometry(.006, .03, 1, 12), jetM); jet.rotation.x = Math.PI / 2; armG.add(jet);
const rocket = new THREE.Group(); { const rb = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 12), mat(0x555a40, { roughness: .5 })); rb.rotation.x = Math.PI / 2; rocket.add(rb); const rn = new THREE.Mesh(new THREE.ConeGeometry(.06, .18, 12), steelL); rn.rotation.x = -Math.PI / 2; rn.position.z = -.34; rocket.add(rn); const tr = new THREE.Mesh(new THREE.ConeGeometry(.05, 1.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xFF9A40, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); tr.rotation.x = Math.PI / 2; tr.position.z = .85; rocket.add(tr); armG.add(rocket); }
// ---- engine: gas turbine, drive train ----
const eng = new THREE.Group(); eng.position.set(0, 1.2, 2.7); tank.add(eng);
const rotor = new THREE.Group(); eng.add(rotor); const bladeM = mat(0xD8DEE4, { metalness: 1, roughness: .25 });
{ for (const [z, r, n, len] of [[-.85, .42, 26, .1], [-.6, .4, 26, .1], [-.35, .38, 26, .1], [.45, .36, 30, .09], [.7, .34, 30, .09]]) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, r * .55, len), bladeM, n); for (let i = 0; i < n; i++) { const a = i / n * 6.283; dummy.position.set(Math.cos(a) * r * .72, Math.sin(a) * r * .72, z); dummy.rotation.set(0, 0, a + 1.57); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } rotor.add(im); const dsk = new THREE.Mesh(new THREE.CylinderGeometry(r * .3, r * .3, .06, 20), steelL); dsk.rotation.x = Math.PI / 2; dsk.position.z = z; rotor.add(dsk); }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 14), steelL); shaft.rotation.x = Math.PI / 2; rotor.add(shaft); }
const casing = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 2.4, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x9aa6b2, metalness: .9, roughness: .25, transparent: true, opacity: .22, side: THREE.DoubleSide })); casing.rotation.x = Math.PI / 2; eng.add(casing);
const combM = new THREE.MeshStandardMaterial({ color: 0x6a4a3a, emissive: 0xFF6A1A, emissiveIntensity: .0, roughness: .5 }); for (const sd of [-1, 1]) { const cn = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .75, 18), combM); cn.rotation.x = Math.PI / 2; cn.position.set(sd * .62, .12, .1); eng.add(cn); }
{ const ex = new THREE.Mesh(new THREE.BoxGeometry(1.5, .5, .5), steelD); ex.position.set(0, .35, 1.7); eng.add(ex); const gr = new THREE.Mesh(new THREE.BoxGeometry(1.7, .08, .9), steelL); gr.position.set(0, .75, 1.0); eng.add(gr); const intake = new THREE.Mesh(new THREE.BoxGeometry(1.4, .3, 1.0), steelD); intake.position.set(0, .8, -.9); eng.add(intake);
  const gb = new THREE.Mesh(new THREE.BoxGeometry(2.0, .5, .5), steelD); gb.position.set(0, -.15, 1.35); eng.add(gb); for (const sd of [-1, 1]) { const ax = rodMesh(.06, steelL, eng); placeRod(ax, V3(sd * .9, -.15, 1.35), V3(sd * 1.7, -.6, 1.35)); } }
const combLight = new THREE.PointLight(0xFF7A2A, 0, 5, 1.6); combLight.position.set(0, 1.4, 2.7); tank.add(combLight);
// aim line + effects
const aimLine = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(aimLine);
const muzzleM = new THREE.Object3D(); muzzleM.position.set(0, 0, -3.65); recoilG.add(muzzleM);
const flashSp = (() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,255,230,1)'); q.addColorStop(.25, 'rgba(255,200,90,.9)'); q.addColorStop(.6, 'rgba(255,120,40,.35)'); q.addColorStop(1, 'rgba(255,100,30,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 9; scene.add(s); return s; })();
const flashCh = flashSp.clone(); flashCh.material = flashSp.material.clone(); scene.add(flashCh);
const dartG = new THREE.Group(); { const dc = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .7, 10), dartM); dc.rotation.x = Math.PI / 2; dartG.add(dc); const dn = new THREE.Mesh(new THREE.ConeGeometry(.018, .1, 10), dartM); dn.rotation.x = -Math.PI / 2; dn.position.z = -.4; dartG.add(dn); const tail = new THREE.Mesh(new THREE.CylinderGeometry(.04, .01, 2.0, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFC070, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); tail.rotation.x = Math.PI / 2; tail.position.z = 1.35; dartG.add(tail); scene.add(dartG); }
const petals = []; for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, .02, .5), steelL); scene.add(p); petals.push(p); }
const ringM = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0xBDE6FF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.renderOrder = 8; scene.add(m); ringM.push(m); }
const sparkP = mkPts(240, 0xFFC878, true), dustP = mkPts(260, 0xD8B888, false), smokeP = mkPts(160, 0x8a8a8a, false), flowP = mkPts(260, 0x6ac0ff, true), airP = mkPts(160, 0xBFE6FF, true), heatP = mkPts(140, 0xFF8A3A, true);

// ======================= timeline =======================
const tF = 11.2;
const doorY = t => seg(t, .9, 1.5) - seg(t, 4.0, 4.9);
const roundZ = t => lerp(1.55, -.55, seg(t, 1.7, 3.1));
const blkY = t => lerp(-.45, 0, seg(t, 3.2, 3.5));
const vOf = t => 18 * seg(t, 17.4, 20.0);
let Dcache = { t: 0, D: 0 }; function Dist(t) { let D = 0; for (let s = 17.4; s < t; s += .05) D += vOf(s + .025) * Math.min(.05, t - s); return D; }
const sf = t => seg(t, 17.6, 20.2);
const labelEx = {};
const LABELS = [
  { t: [.9, 2.45], title: 'BLAST-PROOF AMMO DOOR', sub: 'armored slide · isolates the ammo', anchor: () => turret.localToWorld(V3(0, .55 + doorY(curT), .95)) },
  { t: [2.65, 4.3], title: '120MM SMOOTHBORE BREECH', sub: 'M256 gun · round locks in', anchor: () => turret.localToWorld(V3(0, .55, -.2)) },
  { t: [6.2, 10.4], title: 'COMPOSITE ARMOR LAYERS', sub: 'steel · ceramic · rubber · mesh', anchor: () => armG.localToWorld(V3(0, .5, -.1)) },
  { t: [11.3, 12.6], title: 'HYDROPNEUMATIC RECOIL', sub: 'oil + gas cylinders absorb the kick', anchor: () => gunG.localToWorld(V3(.26, .3, .4 + recoilG.position.z)) },
  { t: [15.0, 19.9], title: '1,500 HP GAS TURBINE', sub: 'Honeywell AGT1500 · multi-fuel', anchor: () => eng.localToWorld(V3(0, 0, 0)) },
  { t: [21.2, 24.7], title: 'GYRO-STABILIZED BARREL', sub: 'holds aim over rough ground', anchor: () => muzzleM.getWorldPosition(V3()) },
];
let curT = 0;
LABELS.forEach((L, i) => { L.x = 60; L.y = 330; L.w = 560; L.side = 'r'; if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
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


// ======================= blur discs, camera =======================
const blurDiscs = [-.6, .45].map(z => { const m = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshBasicMaterial({ color: 0xDCE8F4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.z = z; eng.add(m); return m; });
jet.rotation.x = -Math.PI / 2;
const CAM = [[0, 0, 1.6, 0, 24, .6, .15], [.5, 0, 1.7, 0, 22, .55, .15], [1.25, 0, 2.5, .1, 5.2, -.3, .5], [2.9, 0, 2.4, -.1, 4.8, -.7, .42],
  [2.95, 0, 2.45, -.45, 4.6, -1.0, .35], [5.3, 0, 2.45, -.4, 5.0, -.7, .35], [5.9, 1.55, 2.5, -1.45, 3.8, .53, .12], [8.7, 1.55, 2.5, -1.45, 2.5, .6, .12],
  [8.8, 1.0, 2.6, -1.0, 6.5, 1.75, .3], [10.6, 1.0, 2.6, -1.0, 7.5, 1.9, .3], [10.7, 0, 2.5, -.4, 4.6, -.7, .4], [11.2, 0, 2.5, -.4, 4.0, -.8, .4],
  [11.25, 0, 2.8, -1.1, 3.6, 1.57, .1], [12.6, 0, 2.8, -1.1, 3.0, 1.5, .1], [12.7, 0, 2.3, -5.6, 7.5, .9, .1], [14.4, 0, 2.3, -5.0, 9.5, .6, .12],
  [14.5, 0, 1.4, 2.7, 4.2, -.9, .5], [17.4, 0, 1.4, 2.7, 3.6, -.5, .5], [17.45, 1.6, .8, 2.4, 6, 1.4, .2], [20.5, 1.6, .9, 2.4, 6.5, 1.35, .2],
  [20.65, 0, 2.5, -6, 22, .38, .15], [22.7, 0, 2.5, -6, 20, .5, .14], [25, 0, 2.5, -6, 27, .9, .14]];
const CUTS = [2.95, 5.9, 8.8, 10.7, 11.25, 12.7, 14.5, 17.45, 20.65];
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(56,189,248,0) 0%,rgba(190,230,255,.55) 50%,rgba(56,189,248,0) 100%)'; document.body.appendChild(wipe);
const _p = V3(), _q = V3(), _m = V3(), qq = new THREE.Quaternion();
function ringAt(i, p, n, size, a) { const m = ringM[i]; if (a < 0 || a > .5) { m.material.opacity = 0; return; } const k = a / .5; m.position.copy(p); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); m.scale.setScalar(size * (.3 + e2o(k))); m.material.opacity = .85 * (1 - k); }

window.renderAt = function (t) {
  curT = t;
  // ---- terrain, motion, hull bounce, gun stabilisation ----
  const D = Dist(t), s = sf(t), pitch = s * (.03 * Math.sin(2 * Math.PI * 1.2 * t) + .015 * Math.sin(2 * Math.PI * 2.9 * t + 2)), roll = s * .02 * Math.sin(2 * Math.PI * 1.7 * t + .5);
  tank.position.y = s * (.05 * Math.sin(2 * Math.PI * 2.1 * t) + .03 * Math.sin(2 * Math.PI * 3.3 * t + 1)); tank.rotation.set(pitch, 0, roll);
  sandTex.offset.y = -D / 8.33 * 1; ground.material.map.needsUpdate = false;
  rk.forEach(([x, z, sz, ro], i) => { let zz = ((z + D + 70) % 140 + 140) % 140 - 70; dummy.position.set(x + (Math.abs(x) < 4 ? Math.sign(x || 1) * 4 : 0), sz * .3 - .05, zz); dummy.rotation.set(ro, ro * 2, 0); dummy.scale.set(sz, sz * .6, sz); dummy.updateMatrix(); rocks.setMatrixAt(i, dummy.matrix); }); rocks.instanceMatrix.needsUpdate = true;
  links.forEach(im => { for (let i = 0; i < NL; i++) { const o = trackPoint(i * trackLen / NL + D, {}); dummy.position.set(im.userData.sd * 1.7, o.y, o.z); dummy.rotation.set(o.rot, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } im.instanceMatrix.needsUpdate = true; });
  // ---- x-ray shell ----
  const sh = lerp(.85, .12, seg(t, .45, 1.3)) + .4 * seg(t, 20.3, 21.2); shellMats.forEach(m => { m.opacity = sh; m.depthWrite = sh > .8; }); shellEdges.forEach(e => e.material.opacity = (1 - sh) * 1.1);
  // ---- recoil + gun ----
  const R = .38 * seg(t, tF, tF + .1, e2o) * (1 - seg(t, tF + .15, tF + 1.1)); recoilG.position.z = R; gunG.rotation.x = -pitch * .96 + .01;
  fluids.forEach(f => { f.material.opacity = .45 + 1.6 * (R / .38) * (R > 0 ? 1 : 0); }); recoilG.userData.blk.position.y = blkY(t) * 1.0;
  // ---- door, round, hand, arm ----
  door.position.y = .55 + doorY(t); const rz = roundZ(t), rv = t < tF; roundMain.visible = rv; roundMain.position.set(0, .55, rz); if (t >= 3.1) roundMain.position.z = -.55 + R * 1;
  { const vis = t >= 1.35 && t < 4.3; hand.visible = vis; const back = seg(t, 3.15, 3.9), W = V3(0, .55 + .12 + .4 * back, rz + .5 + 1.0 * back);
    hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(-1, 0, 0), V3(0, 1, 0), V3(0, 0, -1))); hand.position.copy(W).add(V3(0, .01, .05));
    const S = V3(.78, .85, .75), Wr = hand.position.clone().add(V3(0, 0, .08)), E = S.clone().lerp(Wr, .5).add(V3(.18, -.2, .1)); placeRod(upperArm, S, E); placeRod(foreArm, E, Wr); upperArm.visible = foreArm.visible = vis; }
  armG.visible = t > 5.85 && t < 8.85;
  // ---- armor test ----
  { const tr = (t - 6.0) / .85, rr = t < 6.0 ? 0 : t < 6.85 ? 1 : 0; rocket.visible = rr > 0; rocket.position.set(0, 0, lerp(6.5, .22, e2io(clamp(tr)))); rocket.scale.setScalar(1);
    const dp = .27 * seg(t, 6.88, 7.45, e2o), len = dp + .12 * (1 - seg(t, 7.3, 7.9)); const on = t >= 6.88 && t < 8.1; jet.visible = on; jetM.opacity = on ? 1 - seg(t, 7.5, 8.1) : 0; jet.scale.set(1 + 2 * seg(t, 7.3, 7.9), len, 1 + 2 * seg(t, 7.3, 7.9)); jet.position.z = .2 - dp + len / 2;
    let acc = 0; layerMeshes.forEach((m, i) => { const top = .2 - layerZ.length * 0 - (i === 0 ? 0 : layerZ[i][0] * 0); const dTop = .2 - layerZ[i][0]; const hit = dp > dTop - .001 && t > 6.88; m.material.emissive.setRGB(hit ? .9 * (1 - seg(t, 7.3, 8.8)) : 0, hit ? .45 * (1 - seg(t, 7.3, 8.8)) : 0, hit ? .1 : 0); }); }
  // ---- engine ----
  { const w = 8 * Math.pow(Math.max(0, t - 14.5), 2), wc = Math.min(w, 40 * Math.max(0, t - 14.5) - 70 + 0 > 0 ? w : w); rotor.rotation.z = t < 14.5 ? 0 : (t < 17.5 ? 8 * Math.pow(t - 14.5, 2) : 72 + 36 * (t - 17.5)); const spd = seg(t, 14.5, 17.5); blurDiscs.forEach(b => b.material.opacity = .28 * spd);
    combM.emissiveIntensity = 1.5 * seg(t, 14.8, 16.5); combLight.intensity = 6 * seg(t, 14.8, 16.5); }
  flowP.begin(); airP.begin(); heatP.begin(); if (t > 14.6 && t < 21) for (let i = 0; i < 160; i++) { const u = fract(i / 160 + t * .55), a = H(i * 3.1) * 6.283, rr = .12 + .3 * H(i * 1.7), z = lerp(-1.4, 2.2, u), p = eng.localToWorld(V3(Math.cos(a) * rr * (u < .5 ? 1 : .8), Math.sin(a) * rr * (u < .5 ? 1 : .8) + (u > .7 ? .3 * (u - .7) : 0), z)); if (u < .42) airP.add(p.x, p.y, p.z, .06, .9); else heatP.add(p.x, p.y, p.z, .09, u < .75 ? .95 : .6 * (1 - (u - .75) / .25)); }
  flowP.end(); airP.end(); heatP.end();
  // ---- muzzle flash, dart, sabot petals, shock, dust ----
  const mz = muzzleM.getWorldPosition(V3()), dir = V3(0, 0, -1).applyQuaternion(gunG.getWorldQuaternion(qq)).normalize(), a = t - tF;
  flashSp.material.opacity = a > 0 && a < .3 ? 1 - a / .3 : 0; flashSp.position.copy(mz).addScaledVector(dir, .5); flashSp.scale.setScalar(.5 + 5 * clamp(a / .15));
  { const ch = gunG.localToWorld(V3(0, 0, 1.3)); flashCh.material.opacity = a > -.04 && a < .25 ? (a < 0 ? 1 : 1 - a / .25) * .9 : 0; flashCh.position.copy(ch); flashCh.scale.setScalar(.7 + 1.2 * clamp(a / .2)); }
  dartG.visible = a > 0 && a < .9; { const dd = 80 * Math.max(0, a); dartG.position.copy(mz).addScaledVector(dir, 1.0 + dd); dartG.lookAt(dartG.position.clone().add(dir)); dartG.children.forEach(c => { if (c.material && c.material.transparent) c.material.opacity = .8 * (1 - seg(a, .3, .9)); }); }
  petals.forEach((p, i) => { p.visible = a > 0 && a < 1.0; const ang = i * 2.094 + .5, v = V3(Math.cos(ang) * 4, Math.sin(ang) * 4, 0), pp = mz.clone().addScaledVector(dir, 6 * a + .5).addScaledVector(v, a); pp.y -= 4.9 * a * a * .2; p.position.copy(pp); p.rotation.set(a * 6 + i, a * 4, a * 3); });
  ringAt(0, tank.localToWorld(turret.localToWorld(V3(0, .55, -.6)).sub(tank.position)).clone(), V3(0, 1, 0), .7, t - 3.1);
  ringAt(1, turret.localToWorld(V3(0, .3, -.1)), V3(0, 0, 1), .7, t - 3.4); ringAt(2, turret.localToWorld(V3(0, .55, .95)), V3(0, 0, 1), 1.1, t - 4.95);
  ringAt(3, armG.localToWorld(V3(0, 0, .22)), V3(.85, 0, -.5).normalize(), .7, t - 6.85); ringAt(4, gunG.localToWorld(V3(0, 0, 1.3)), V3(0, 0, 1), .6, t - tF); ringAt(5, gunG.localToWorld(V3(.26, .3, 1.02)), V3(0, 0, 1), .5, t - 11.5);
  ringAt(6, mz.clone().addScaledVector(dir, .6), dir, 3.0, t - tF); ringAt(7, mz.clone().addScaledVector(dir, 2.4), dir, 5, t - tF - .15);
  sparkP.begin(); dustP.begin(); smokeP.begin();
  { const b = t - 6.85; if (b > 0 && b < 1.4) for (let i = 0; i < 90; i++) { const sp = 1.2 + 2.8 * H(i * 2.3), ang = H(i * 3.7) * 6.283, u = Math.min(b * (.5 + H(i)), 1.4), p = armG.localToWorld(V3(Math.cos(ang) * .25 * u * sp, Math.sin(ang) * .25 * u * sp, .22 + .5 * u * (H(i * 5.1) - .3))); sparkP.add(p.x, p.y, p.z, .05, (1 - b / 1.4) * .9); } }
  if (a > 0 && a < 2.2) { for (let i = 0; i < 100; i++) { const u = a * (.5 + H(i)), ang = H(i * 2.3) * 6.283, p = mz.clone().addScaledVector(dir, 1 + 3 * u * H(i * 4)).add(V3(Math.cos(ang) * 1.8 * u, -.5 + Math.abs(Math.sin(ang)) * .9 * u + .4 * u, Math.sin(ang) * 1.8 * u)); smokeP.add(p.x, p.y, p.z, .9 + 1.2 * u, .5 * (1 - a / 2.2)); }
    for (let i = 0; i < 100; i++) { const u = a * (.7 + H(i + 9)), ang = H(i * 1.3) * 6.283, p = V3(Math.cos(ang) * 3.2 * u, .2 + .8 * u * H(i * 3), mz.z - 1.5 + Math.sin(ang) * 3.2 * u); dustP.add(p.x, p.y, p.z, .8 + 1.4 * u, .55 * (1 - a / 2.2)); } }
  if (t > 17.7) for (let i = 0; i < 120; i++) { const ph = fract(t * .9 + i / 120), p = V3((H(i * 2.7) - .5) * 3.4, .15 + 1.4 * ph * H(i * 1.3), 4.2 + ph * 7 + H(i * 6.1)); dustP.add(p.x, p.y, p.z, .5 + 1.6 * ph, .45 * (1 - ph) * seg(t, 17.7, 19)); }
  sparkP.end(); dustP.end(); smokeP.end(); flowP.end();
  // ---- aim line ----
  { const tp = targetG.position.clone(), on = seg(t, 21.0, 21.5); aimLine.visible = on > 0; aimLine.material.opacity = .5 * on; placeRod(aimLine, mz, tp); }
  // ---- camera ----
  const [tx, ty, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 40}px, 0px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = 2.95; for (const c of CUTS) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .85; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  LABELS.forEach(Lb => drawLabel(Lb, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
