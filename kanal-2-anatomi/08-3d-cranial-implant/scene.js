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
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dummy = new THREE.Object3D();
function capsule(r, a, b, m, parent) { const d = b.clone().sub(a), g = new THREE.CapsuleGeometry(r, Math.max(.001, d.length()), 6, 12), o = new THREE.Mesh(g, m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); (parent || scene).add(o); return o; }
function noiseTex(sz, oct, seed, rep, contrast = 1) { const c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'), im = g.createImageData(sz, sz), r = mulberry32(seed), grids = [];
  for (let o = 0; o < oct; o++) { const n = 4 << o, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); grids.push([n, a]); }
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { let v = 0, amp = 1, tot = 0; for (const [n, a] of grids) { const fx = x / sz * n, fy = y / sz * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g00 = a[(iy % n) * n + ix % n], g10 = a[(iy % n) * n + (ix + 1) % n], g01 = a[((iy + 1) % n) * n + ix % n], g11 = a[((iy + 1) % n) * n + (ix + 1) % n]; v += amp * ((g00 * (1 - sx) + g10 * sx) * (1 - sy) + (g01 * (1 - sx) + g11 * sx) * sy); tot += amp; amp *= .5; }
    v = clamp((v / tot - .5) * contrast + .5) * 255; const k = (y * sz + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
const bumpN = noiseTex(256, 5, 5, 2, 2.2), bumpBrain = noiseTex(512, 6, 11, 3, 3.4);
const fadeMats = [], secMats = [];
const addFade = (m, o) => { fadeMats.push([m, o]); return m; };
const sec = m => { m.clippingPlanes = [secP]; secMats.push(m); return m; };
const tis = (mesh, ro = -3) => { mesh.renderOrder = ro; scene.add(mesh); return mesh; };
const ELL = (rx, ry, rz, x, y, z, m, ro) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); return tis(o, ro); };

// ======================= glass mannequin (head + upper torso) =======================
const glassM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uFade: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 wp = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition-wp.xyz; vY = wp.y; gl_Position = projectionMatrix*viewMatrix*wp; }',
  fragmentShader: 'uniform float uFade; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.0); vec3 c = mix(vec3(.08,.30,.62), vec3(.50,.88,1.), f); c += vec3(.0,.05,.09)*smoothstep(-50.,15.,vY); gl_FragColor = vec4(c, (.05+.62*f)*uFade); }' });
const BK = [[-9, 4.6, 4.8, -1.2], [-14, 5.2, 5.4, -1.4], [-19, 12, 6.6, -1.8], [-22, 18.5, 8.2, -2.2], [-32, 17.5, 10, -2.5], [-45, 15, 9.5, -2.5], [-55, 14, 9, -2.5]];
function torsoRaw(y) { y = clamp(y, BK[BK.length - 1][0], BK[0][0]); for (let i = 0; i < BK.length - 1; i++) if (y <= BK[i][0] && y >= BK[i + 1][0]) { const k = (BK[i][0] - y) / (BK[i][0] - BK[i + 1][0]); return [1, 2, 3].map(j => lerp(BK[i][j], BK[i + 1][j], k)); } return BK[0].slice(1); }
const torsoAt = y => { const a = torsoRaw(y - 1.2), b = torsoRaw(y), c = torsoRaw(y + 1.2); return [0, 1, 2].map(j => (a[j] + 2 * b[j] + c[j]) / 4); };
{ const NR = 60, NS = 64, pos = [], idx = []; for (let i = 0; i <= NR; i++) { const y = lerp(-8, -55, i / NR), [rx, rz, zc] = torsoAt(y); for (let j = 0; j <= NS; j++) { const a = j / NS * Math.PI * 2; pos.push(rx * Math.cos(a), y, zc + rz * Math.sin(a)); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, glassM); m.renderOrder = 6; scene.add(m); }
const glassPart = (sx, sy, sz, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), glassM); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.renderOrder = 6; scene.add(o); return o; };
glassPart(8.7, 10.5, 10.7, 0, .3, -.2);                    // head
glassPart(5.8, 4.6, 6.2, 0, -8.2, 3.0);                    // jaw / chin
glassPart(1.4, 1.9, 2.2, 0, -2.6, 10.6);                   // nose
for (const sd of [-1, 1]) { glassPart(.9, 2.0, 1.5, sd * 8.6, -1.6, -.2); const sh = glassPart(4.4, 4.4, 4.4, sd * 18.2, -22, -2.2); }
for (const sd of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.6, 26, 28, 1, true), glassM); a.position.set(sd * 20, -36, -2.4); a.rotation.z = sd * .06; a.renderOrder = 6; scene.add(a); }

// ======================= skull geometry helpers =======================
const RX = 7.5, RY = 9.3, RZ = 9.6, TH = .7;                    // skull outer radii (cm-like units), bone thickness
const surf = (d, k) => V3((RX - k) * d.x, (RY - k) * d.y, (RZ - k) * d.z);
const Dd = V3(.553, .755, .352).normalize(), E1 = V3(0, 1, 0).cross(Dd).normalize(), E2 = Dd.clone().cross(E1).normalize();
const Rh = psi => .40 * (1 + .10 * Math.sin(3 * psi + .5) + .06 * Math.cos(2 * psi));      // irregular custom defect outline (tangent-plane radius)
const dirAB = (a, b) => Dd.clone().addScaledVector(E1, a).addScaledVector(E2, b).normalize();
const sAB = (r, psi, k) => surf(dirAB(r * Math.cos(psi), r * Math.sin(psi), 0), k);
const nrm = p => V3(p.x / (RX * RX), p.y / (RY * RY), p.z / (RZ * RZ)).normalize();
const PC = sAB(0, 0, 0), NC = nrm(PC);
const inHole = (d, pad = 0) => { const t = d.dot(Dd); if (t <= .05) return false; const a = d.dot(E1) / t, b = d.dot(E2) / t; return Math.hypot(a, b) < Rh(Math.atan2(b, a)) + pad; };

// ---- skull cap (outer + inner table) with the custom defect ----
const boneM = addFade(sec(new THREE.MeshStandardMaterial({ color: 0xD9ECF8, roughness: .45, emissive: 0x24506f, emissiveIntensity: .4, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, bumpMap: bumpN, bumpScale: .5 })), .26);
{ const NT = 240, NP = 150, pos = [], idx = [], vd = []; for (let i = 0; i <= NP; i++) { const ph = i / NP * Math.PI; for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, d = V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); vd.push(d); } }
  const mk = k => { const p = [], id = []; vd.forEach(d => { const q = surf(d, k); p.push(q.x, q.y, q.z); });
    for (let i = 0; i < NP; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + 1, c = a + NT + 1, d = c + 1; const cen = vd[a].clone().add(vd[b]).add(vd[c]).add(vd[d]).normalize(); if (cen.y < -.45) continue; if (inHole(cen, .9 - Rh(Math.atan2(cen.dot(E2), cen.dot(E1))))) continue; id.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return new THREE.Mesh(g, boneM); };
  tis(mk(0), -1); tis(mk(TH), -1); }
// facial bones (orbits, maxilla, mandible), spine, clavicles, ribs
{ const bm = addFade(sec(new THREE.MeshStandardMaterial({ color: 0xD0E6F5, roughness: .5, emissive: 0x2a5a80, emissiveIntensity: .5, transparent: true, opacity: .3, depthWrite: false })), .3);
  for (const sd of [-1, 1]) { const o = new THREE.Mesh(new THREE.TorusGeometry(1.7, .28, 8, 24), bm); o.position.set(sd * 3.2, -2.2, 9.0); o.rotation.y = sd * .15; tis(o, -2); }
  ELL(3.3, 2.4, 3.0, 0, -7, 8.0, bm, -2); const pts = []; for (let k = 0; k <= 20; k++) { const th = -Math.PI * .5 + k / 20 * Math.PI; pts.push(V3(Math.sin(th) * 6.3, -9.6 + (th > 0 ? th : -th) * .5 * 0 - 1.2 * Math.cos(th * 1.0) * .0, 1.4 + Math.cos(th) * 6.4)); }
  tis(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .55, 8), bm), -2);
  const vb = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.1, 1.1, 1.3, 14), bm, 12); for (let i = 0; i < 12; i++) { const y = -8 - 1.8 * i; dummy.position.set(0, y, -3.6 - .05 * i); dummy.quaternion.identity(); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); vb.setMatrixAt(i, dummy.matrix); } tis(vb, -2);
  for (const sd of [-1, 1]) capsule(.5, V3(sd * 1.5, -19.5, 4), V3(sd * 16.5, -20.5, 1.5), bm, scene);
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const yb = -22.5 - 2.7 * i, [rx, rz, zc] = torsoAt(yb), pts = []; for (let k = 0; k <= 20; k++) { const th = .1 * Math.PI + k / 20 * .85 * Math.PI; pts.push(V3(sd * rx * .88 * Math.sin(th), yb - 2.6 * th / Math.PI, zc - rz * .85 * Math.cos(th))); } tis(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .28, 6), bm), -2); }
  const st = new THREE.Mesh(new THREE.BoxGeometry(2.2, 12, .7), bm); st.position.set(0, -27, torsoAt(-27)[2] + torsoAt(-27)[1] * .9); tis(st, -2); }
// neck + trapezius muscle fibres (organic tissue around the head)
{ const mm = addFade(sec(new THREE.MeshPhysicalMaterial({ color: 0xE08088, roughness: .35, clearcoat: .7, emissive: 0x501018, emissiveIntensity: .5, transparent: true, opacity: .2, depthWrite: false })), .2), fibs = [];
  for (const sd of [-1, 1]) { for (let j = 0; j < 40; j++) { const u = j / 39, a = V3(sd * (.8 + 1.6 * u), -9.2 - 2 * u, -3.9 - 1.2 * u), b = V3(sd * (4.5 + 13 * u), -19.5 - 1.5 * u, -3.6 - 1.8 * u); for (let k = 0; k < 8; k++) fibs.push([a.clone().lerp(b, k / 8), a.clone().lerp(b, (k + 1) / 8)]); }
    for (let j = 0; j < 18; j++) { const a = V3(sd * (1 + .22 * j), -9, 3.2 - .3 * j), b = V3(sd * (2.0 + .35 * j), -18.5, 2.5 - .35 * j); for (let k = 0; k < 6; k++) fibs.push([a.clone().lerp(b, k / 6), a.clone().lerp(b, (k + 1) / 6)]); }
    for (let j = 0; j < 26; j++) { const th = j / 26 * 2.2 - 1.1, a = V3(sd * 3.0 + sd * 2.2 * Math.cos(th), -9.0, 3.5 * Math.sin(th) + 2), b = V3(sd * 7 + sd * 2 * Math.cos(th), -18, 3 * Math.sin(th) + 1); for (let k = 0; k < 5; k++) fibs.push([a.clone().lerp(b, k / 5), a.clone().lerp(b, (k + 1) / 5)]); } }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), mm, fibs.length); fibs.forEach(([p, q], i) => { const d = q.clone().sub(p); dummy.position.copy(p).add(q).multiplyScalar(.5); dummy.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); dummy.scale.set(.13, d.length(), .13); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); tis(im, -2); }

// ======================= dura mater + brain (organic tissue under the skull) =======================
const duraM = addFade(sec(new THREE.MeshPhysicalMaterial({ color: 0x9ab4d4, roughness: .6, clearcoat: 0, envMapIntensity: .25, emissive: 0x1c3a5c, emissiveIntensity: .35, transparent: true, opacity: .24, depthWrite: false, side: THREE.DoubleSide, bumpMap: bumpN, bumpScale: .6,
  map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5d7ea8'; g.fillRect(0, 0, w, h); const r = mulberry32(21); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = w * .5, y = h * .5, a = r() * 6.283; g.strokeStyle = i % 2 ? 'rgba(210,95,110,.65)' : 'rgba(110,150,230,.6)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (r() - .5) * .8; x += Math.cos(a) * 34; y += Math.sin(a) * 34; g.lineTo(x, y); } g.stroke(); } }) })), .66);
{ const o = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), duraM); o.scale.set(RX - 1.0, RY - 1.0, RZ - 1.0); o.renderOrder = -2; scene.add(o); }
const brainM = sec(new THREE.MeshPhysicalMaterial({ color: 0xF0B4C0, roughness: .45, clearcoat: .4, emissive: 0x7a2c40, emissiveIntensity: .8, bumpMap: bumpBrain, bumpScale: 3.4, transparent: true, opacity: .9, depthWrite: false })); fadeMats.push([brainM, .9]);
const brain = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), brainM); brain.scale.set(RX - 1.5, RY - 1.55, RZ - 1.6); brain.renderOrder = -4; scene.add(brain);
for (const sd of [-1, 1]) { const cb = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), brainM); cb.scale.set(3.2, 2.2, 3.2); cb.position.set(sd * 2.2, -5.6, -5.6); cb.renderOrder = -4; scene.add(cb); }
capsule(1.1, V3(0, -4.5, -3), V3(0, -16, -3.8), brainM, scene).renderOrder = -4;

// ======================= 3D-printed titanium plate (honeycomb lattice) + tabs =======================
const hexTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#d9e3ec'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; const R = 36, dx = R * 1.5, dy = R * Math.sqrt(3);
  for (let cx = -R, i = 0; cx < w + R; cx += dx, i++) for (let cy = (i % 2 ? dy / 2 : 0) - dy; cy < h + dy; cy += dy) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(cx + (R - 8) * Math.cos(a), cy + (R - 8) * Math.sin(a)); } g.closePath(); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#e4edf5'; g.lineWidth = w / 2 * .2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 * .9, 0, 6.283); g.stroke(); });
const plateM = new THREE.MeshStandardMaterial({ color: 0xE6EEF6, metalness: .95, roughness: .26, envMapIntensity: 1.7, map: hexTex, alphaTest: .5, side: THREE.DoubleSide, emissive: 0x000000 });
const tabM = new THREE.MeshStandardMaterial({ color: 0xDCE6EE, metalness: .95, roughness: .24, envMapIntensity: 1.7, side: THREE.DoubleSide, emissive: 0x000000 }); [plateM, tabM].forEach(m => secMats.push(m)); plateM.clippingPlanes = tabM.clippingPlanes = [secP];
function patch(rf0, rf1, p0, p1, NS, NR, kO, kI, mat, uvNorm, rimIn) {      // polar patch on the skull surface, thickness between ellipsoid offsets kO..kI
  const pos = [], uv = [], idx = [], nj = NS + 1, grid = (k) => { for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { const psi = lerp(p0, p1, j / NS), r0 = rf0(psi), r1 = rf1(psi), r = lerp(r0, r1, i / NR), q = sAB(r, psi, k); pos.push(q.x, q.y, q.z); if (k === kO) { const rho = uvNorm ? r / rf1(psi) : 0; uv.push(.5 + .5 * rho * Math.cos(psi), .5 + .5 * rho * Math.sin(psi)); } else { const rho = uvNorm ? r / rf1(psi) : 0; uv.push(.5 + .5 * rho * Math.cos(psi), .5 + .5 * rho * Math.sin(psi)); } } };
  grid(kO); const nTop = pos.length / 3; grid(kI); const T = (a, b, c) => idx.push(a, b, c), id = (i, j, o) => o * nTop + i * nj + j;
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { for (const o of [0, 1]) { const a = id(i, j, o), b = id(i, j + 1, o), c = id(i + 1, j, o), d = id(i + 1, j + 1, o); T(a, c, b); T(b, c, d); } }
  const wall = (fa, fb, n) => { for (let s = 0; s < n; s++) { const a = fa(s), b = fa(s + 1), c = fb(s), d = fb(s + 1); T(a, c, b); T(b, c, d); } };
  wall(j => id(NR, j, 0), j => id(NR, j, 1), NS); if (rimIn) wall(j => id(0, j, 0), j => id(0, j, 1), NS); if (p1 - p0 < 6.2) { wall(i => id(i, 0, 0), i => id(i, 0, 1), NR); wall(i => id(i, NS, 0), i => id(i, NS, 1), NR); wall(j => id(0, j, 0), j => id(0, j, 1), NS); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, mat); }
const plateG = new THREE.Group(); scene.add(plateG);
const Rp = psi => Rh(psi) + .014;
{ const pl = patch(() => 0, Rp, 0, Math.PI * 2, 96, 22, -.04, .62, plateM, true); plateG.add(pl); }
tis(patch(psi => Rh(psi), () => .94, 0, Math.PI * 2, 120, 30, 0, TH, boneM, false, true), -1);
const TABPSI = [.45, .45 + Math.PI / 2, .45 + Math.PI, .45 + 1.5 * Math.PI], TABL = .24;
const holeR = psi => Rh(psi) + .12;
TABPSI.forEach(p => { plateG.add(patch(psi => Rh(p) - .03, psi => Rh(p) + TABL, p - .2, p + .2, 14, 8, -.06, .24, tabM, false)); });
const holeRings = TABPSI.map(p => { const c = sAB(holeR(p), p, -.07), n = nrm(c), m = new THREE.Mesh(new THREE.RingGeometry(.12, .32, 28), new THREE.MeshBasicMaterial({ color: 0x0b1522, side: THREE.DoubleSide })); m.position.copy(c).addScaledVector(n, .02); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); plateG.add(m); return m; });
// micro screws
const screwM = new THREE.MeshStandardMaterial({ color: 0xF0F4F8, metalness: 1, roughness: .2, envMapIntensity: 1.8 });
const screws = TABPSI.map(p => { const g = new THREE.Group(), head = new THREE.Mesh(new THREE.CylinderGeometry(.44, .38, .22, 24), screwM); head.position.y = .11; g.add(head);
  const sl = new THREE.Mesh(new THREE.BoxGeometry(.52, .06, .08), new THREE.MeshBasicMaterial({ color: 0x1a2430 })); sl.position.y = .23; g.add(sl); const sl2 = sl.clone(); sl2.rotation.y = Math.PI / 2; g.add(sl2);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.15, .13, .9, 14), screwM); sh.position.y = -.45; g.add(sh); for (let k = 0; k < 6; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.15, .035, 6, 14), screwM); t.rotation.x = Math.PI / 2; t.position.y = -.1 - .14 * k; g.add(t); }
  const cp = sAB(holeR(p), p, -.07); g.userData = { c: cp, n: nrm(cp) }; g.quaternion.setFromUnitVectors(V3(0, 1, 0), g.userData.n); scene.add(g); g.visible = false; return g; });
// screwdriver
const driver = new THREE.Group(); scene.add(driver);
{ const hm = new THREE.MeshStandardMaterial({ color: 0x2D8FE0, roughness: .4 }), sm = new THREE.MeshStandardMaterial({ color: 0xBFC9D2, metalness: 1, roughness: .25, envMapIntensity: 1.6 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 4.4, 12), sm); shaft.position.y = 2.2; driver.add(shaft); const tip = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .07), sm); tip.position.y = .05; driver.add(tip);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .9, 20), sm); fer.position.y = 4.5; driver.add(fer);
  const han = new THREE.Mesh(new THREE.CylinderGeometry(.95, .8, 6.2, 24), hm); han.position.y = 8.0; driver.add(han); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(.9, .06, 6, 24), new THREE.MeshStandardMaterial({ color: 0x1c5a96 })); b.rotation.x = Math.PI / 2; b.position.y = 5.6 + k * 1.0; driver.add(b); } }
// ======================= gloved hand (main 3D scene, nitrile glove) =======================
const glove = new THREE.MeshStandardMaterial({ color: 0x3B6EF0, roughness: .34, emissive: 0x1a2a7a, emissiveIntensity: .35 }), gloveD = new THREE.MeshStandardMaterial({ color: 0x8FB2FF, roughness: .4 });
function makeHand() { const H = new THREE.Group(); H.userData.f = [];
  const palm = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.7, 5.2), glove); H.add(palm); palm.scale.set(1, 1, 1);
  [-1.8, -.6, .6, 1.8].forEach((x, i) => { const L = [2.9, 2.3, 1.7][0], g1 = new THREE.Group(); g1.position.set(x, 0, 2.6); H.add(g1); const l1 = [2.7, 3.0, 2.9, 2.4][i], l2 = l1 * .75, l3 = l1 * .55, r = .62;
    const s1 = capsule(r, V3(0, 0, 0), V3(0, 0, l1), glove, g1), g2 = new THREE.Group(); g2.position.z = l1; g1.add(g2); capsule(r * .95, V3(0, 0, 0), V3(0, 0, l2), glove, g2); const g3 = new THREE.Group(); g3.position.z = l2; g2.add(g3); capsule(r * .88, V3(0, 0, 0), V3(0, 0, l3), glove, g3); H.userData.f.push([g1, g2, g3]); });
  const t1 = new THREE.Group(); t1.position.set(2.7, -.2, .6); t1.rotation.y = -.7; H.add(t1); capsule(.78, V3(0, 0, 0), V3(0, 0, 2.6), glove, t1); const t2 = new THREE.Group(); t2.position.z = 2.6; t1.add(t2); capsule(.7, V3(0, 0, 0), V3(0, 0, 2.2), glove, t2); H.userData.th = [t1, t2];
  const wr = capsule(1.55, V3(0, 0, -2.6), V3(0, 0, -5.4), glove, H); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.5, 24), gloveD); cuff.rotation.x = Math.PI / 2; cuff.position.z = -5.2; H.add(cuff);
  const arm = capsule(1.7, V3(0, 0, -5.8), V3(0, 0, -30), glove, H); H.scale.setScalar(.8); scene.add(H); return H; }
function curl(H, c) { H.userData.f.forEach((f, i) => { const k = c[i]; f[0].rotation.x = k[0]; f[1].rotation.x = k[1]; f[2].rotation.x = k[2]; }); const [t1, t2] = H.userData.th; t1.rotation.x = c[4][0]; t2.rotation.x = c[4][1]; }
const handP = makeHand(), handD = makeHand();                 // handP holds the plate, handD drives the screws
const CURL_PINCH = [[.3, .5, .4], [.35, .5, .4], [1.3, 1.4, 1.0], [1.4, 1.4, 1.0], [.6, .5]], CURL_GRIP = [[1.0, 1.25, 1.0], [1.1, 1.3, 1.0], [1.1, 1.3, 1.0], [1.0, 1.2, 1.0], [.2, .2]];
curl(handP, CURL_PINCH); curl(handD, CURL_GRIP);
function basis(o, X, Y, Z) { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }

// ======================= effects: pressure rings, impactor, shock shield, bone cells, fuse ring =======================
const ringM = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0xBDE6FF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.renderOrder = 8; scene.add(m); ringM.push(m); }
const impactor = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 20), new THREE.MeshStandardMaterial({ color: 0xE6702A, roughness: .35, metalness: .3, emissive: 0x5a2000, emissiveIntensity: .4 })); scene.add(impactor);
const shockM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: V3() }, uFront: { value: 0 }, uA: { value: 0 } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'uniform vec3 uP; uniform float uFront; uniform float uA; varying vec3 vW; void main(){ float d = distance(vW,uP); float w = exp(-pow((d-uFront)/1.5,2.)); float f = exp(-d*.03); gl_FragColor = vec4(vec3(.35,.78,1.)*(w*1.1+.12*uA*f), (w*.8*uA + .07*uA*f)); }' });
const shock = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), shockM); shock.scale.set(RX + .5, RY + .5, RZ + .5); shock.renderOrder = 9; scene.add(shock);
const fuseRing = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => sAB(Rh(i / 64 * 6.283) + .015, i / 64 * 6.283, .3)), true), 200, .08, 8, true), new THREE.MeshBasicMaterial({ color: 0xFFD98A, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); fuseRing.renderOrder = 8; scene.add(fuseRing);
const cellP = mkPts(160, 0xF3E3B0, false), chipP = mkPts(140, 0xEDE6D6, false), mistP = mkPts(120, 0xB6E6FF, true), glowP = mkPts(80, 0xFFD98A, true);

// ======================= timeline model =======================
const noFade = new Set([boneM, duraM, brainM]);
const tPlate = t => t < .5 ? 1 : t < 2.5 ? 1 - seg(t, .5, 2.5) : t < 5.75 ? 0 : t < 10.3 ? 0 : t < 12.85 ? 1 - seg(t, 10.3, 12.85) : 0;
const plateVis = t => t < 5.75 || t >= 10.3;
const SCR0 = 13.55, SCRD = .8, SEAT = [2.5, 12.88, ...[0, 1, 2, 3].map(k => SCR0 + SCRD * k + .62), 22.2];
const hoverH = 1.5;
const _t = V3(), _t2 = V3(), _t3 = V3(), qTmp = new THREE.Quaternion();
let driverTip = V3(), curScrew = 0, curT = 0, drvSmooth = null;
function screwState(t) { const o = []; for (let k = 0; k < 4; k++) { const tS = SCR0 + SCRD * k, u = (t - tS) / SCRD; o.push({ k, u, h: t < tS + .1 * SCRD ? hoverH : lerp(hoverH, 0, seg(u, .1, .78)), ang: 7 * Math.PI * seg(u, .1, .78), vis: t >= tS - .2 }); } return o; }

// ======================= labels =======================
const LABELS = [
  { t: [1.0, 2.95], title: '3D-PRINTED TITANIUM PLATE', sub: 'porous lattice · patient-specific', anchor: () => PC.clone().addScaledVector(NC, tPlate(curT) * 6.5 + .3) },
  { t: [6.0, 7.9], title: 'SKULL DEFECT', sub: 'missing bone flap', anchor: () => sAB(Rh(.2), .2, 0) },
  { t: [8.2, 10.2], title: 'PROTECTIVE DURA LAYER', sub: 'dura mater · thin membrane', anchor: () => surf(Dd, 1.0) },
  { t: [13.7, 16.5], title: 'MICRO TITANIUM SCREWS', sub: 'tabs lock plate to healthy bone', anchor: () => driverTip.clone() },
  { t: [17.1, 20.0], title: 'POROUS BONE INGROWTH', sub: 'cells grow into the lattice', anchor: () => sAB(.12, .6, .3) },
  { t: [21.2, 24.0], title: 'FULL CRANIAL PROTECTION', sub: 'impact spreads · brain stays calm', anchor: () => PC.clone().addScaledVector(NC, .3) },
];
LABELS.forEach((L, i) => { L.x = 60; L.y = 330; L.w = 540; L.side = 'r'; if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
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
const CAM = [[0, -4.15, -27, -3.4, 105, .55, .08], [.4, -4.15, -27, -3.4, 98, .55, .08], [1.95, 0, 0, 0, 31, 1.05, .8], [2.94, 0, .3, 0, 27, 1.45, .6],
  [3.0, 0, 0, 0, 24, .3, .95], [4.34, 0, 0, 0, 20, .85, .7], [4.4, .3, 0, 0, 15, -.4, .55], [5.69, .3, 0, 0, 13, -.15, .5],
  [5.75, 0, 0, 0, 24, .95, 1.15], [7.64, 0, 0, 0, 20, 1.1, 1.0], [7.7, 0, -.3, 0, 27, 2.57, .1], [10.24, 0, -.3, 0, 22, 2.57, .12],
  [10.3, 0, 0, 0, 28, 1.45, .55], [11.89, 0, 0, 0, 24, 1.25, .62], [11.95, 0, 0, 0, 22, .25, .7], [12.94, 0, 0, 0, 19, .4, .72],
  [13.0, 0, 0, 0, 22, -1.0, .35], [14.84, 0, 0, 0, 20, -.75, .4], [14.9, 0, 0, 0, 21, 2.4, .12], [16.84, 0, 0, 0, 20, 2.15, .18],
  [16.9, 0, -.3, 0, 22, 2.57, .1], [20.14, 0, -.3, 0, 18, 2.57, .1], [20.2, 0, -2.5, 0, 30, .6, .45], [21.9, 0, -2.5, 0, 40, .8, .4], [24.6, 0, -3, 0, 50, 1.0, .35]];
const CUTS = [3.0, 4.4, 5.75, 7.7, 10.3, 11.95, 13.0, 14.9, 16.9, 20.2];
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(56,189,248,0) 0%,rgba(160,220,255,.5) 50%,rgba(56,189,248,0) 100%)'; document.body.appendChild(wipe);
const sdDir = n => { const y = E2.clone().addScaledVector(n, -E2.dot(n)).normalize(); return y; };

window.renderAt = function (t) {
  curT = t;
  // ---- plate ----
  const L = tPlate(t); plateG.visible = plateVis(t);
  { const tilt = L * .35, q = new THREE.Quaternion().setFromAxisAngle(E1, tilt); plateG.quaternion.copy(q); plateG.position.copy(NC).multiplyScalar(L * 6.5).add(PC.clone().sub(PC.clone().applyQuaternion(q))); }
  plateG.updateMatrixWorld(true);
  const warm = seg(t, 19.0, 20.4); plateM.emissive.setRGB(.9 * warm * .22, .6 * warm * .22, .3 * warm * .22); tabM.emissive.copy(plateM.emissive);
  // ---- hand holding the plate ----
  { const ret = Math.max(seg(t, 2.9, 3.6) * (t < 5 ? 1 : 0), seg(t, 13.0, 13.7) * (t > 9 ? 1 : 0)), vis = (t < 3.62 || (t >= 10.0 && t < 13.72)); handP.visible = vis && plateG.visible;
    const psi = .45 + Math.PI, R0 = plateG.localToWorld(sAB(Rh(psi) + .1, psi, -.04)), inw = plateG.localToWorld(PC.clone()).sub(R0).normalize(), n = NC.clone();
    const Z = n.clone().multiplyScalar(-.75).addScaledVector(inw, .5).normalize(), Y = n.clone().addScaledVector(Z, -n.dot(Z)).normalize(), X = Y.clone().cross(Z).normalize();
    basis(handP, X, Y, Z); handP.position.copy(R0).addScaledVector(n, .2).addScaledVector(Z, -6.6).addScaledVector(n, ret * 22).addScaledVector(Z, -ret * 8); }
  // ---- screws + driver + hand ----
  const ss = screwState(t); let k = clamp(Math.floor((t - SCR0) / SCRD), 0, 3); curScrew = k;
  { const ent = 1 - seg(t, 13.1, 13.55), ex = seg(t, 16.6, 17.1), act = t >= 13.0 && t < 17.15; driver.visible = handD.visible = act;
    const sk = ss[k], nk = screws[k].userData.n, ck = screws[k].userData.c; let tip = ck.clone().addScaledVector(nk, sk.h + .22); let nUse = nk.clone();
    if (t < SCR0) { tip = screws[0].userData.c.clone().addScaledVector(screws[0].userData.n, hoverH + .22 + ent * 14); nUse = screws[0].userData.n.clone(); }
    else { const tr = (t - (SCR0 + SCRD * k)) / SCRD, mv = k < 3 ? seg(tr, .78, 1) : 0; if (mv > 0) { const nn = screws[k + 1].userData; tip.lerp(nn.c.clone().addScaledVector(nn.n, hoverH + .22), mv); nUse.lerp(nn.n, mv).normalize(); } }
    if (ex > 0) { tip.addScaledVector(nUse, ex * 16); }
    driverTip.copy(tip).addScaledVector(nUse, -.22);
    qTmp.setFromUnitVectors(V3(0, 1, 0), nUse); driver.quaternion.copy(qTmp).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), sk.ang * (t < SCR0 + SCRD * k + .78 * SCRD ? 1 : 0))); driver.position.copy(tip);
    const Yh = sdDir(nUse), Xh = nUse.clone(), Zh = Xh.clone().cross(Yh).normalize(); const Yo = Zh.clone().cross(Xh).normalize();
    basis(handD, Xh, Yo, Zh); handD.position.copy(tip).addScaledVector(Xh, 8.0).addScaledVector(Yo, 1.7 * .8 + 0).addScaledVector(Zh, -2.6 * .8); }
  screws.forEach((g, i) => { const s = ss[i]; g.visible = s.vis && t < 30; const n = g.userData.n; g.position.copy(g.userData.c).addScaledVector(n, s.h); g.quaternion.setFromUnitVectors(V3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), s.ang)); if (t >= 5.75 && t < 10.3) g.visible = false; if (t < 13.3 && i === 0 && t < SCR0 - .2) g.visible = false; if (t < 12.9 && i > 0) g.visible = false; if (i > 0 && t < SCR0 + SCRD * i - .2) g.visible = false; });
  // ---- impactor + shock shield ----
  { const hv = t < 21.3 ? 99 : t < 22.2 ? lerp(16, 1.45, Math.pow((t - 21.3) / .9, 2)) : 1.45 + 5 * (1 - Math.pow(1 - seg(t, 22.2, 23.1), 2)); impactor.visible = t >= 21.3 && t < 23.4; impactor.position.copy(PC).addScaledVector(NC, hv);
    shockM.uniforms.uP.value.copy(PC); shockM.uniforms.uFront.value = Math.max(0, (t - 22.2) * 9.5); shockM.uniforms.uA.value = seg(t, 22.2, 22.3) * (1 - seg(t, 23.2, 24.4)); shock.visible = t > 22.15; }
  // ---- pressure rings ----
  SEAT.forEach((e, i) => { const m = ringM[i], a = t - e; m.material.opacity = 0; if (a < 0 || a > .5) return; const kk = a / .5, p = i < 2 ? PC : i < 6 ? screws[i - 2].userData.c : PC, n = i < 2 ? NC : i < 6 ? screws[i - 2].userData.n : NC;
    m.position.copy(p).addScaledVector(n, .12); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); m.scale.setScalar((i < 2 || i === 6 ? 1.8 : .5) * (.35 + e2o(kk))); m.material.opacity = .85 * (1 - kk); });
  // ---- bone cells migrating into the lattice, fusion glow ----
  cellP.begin(); glowP.begin(); if (t > 16.8 && t < 21) for (let i = 0; i < 160; i++) { const psi = H(i * 3.1) * 6.283, t0 = 17.1 + 1.6 * H(i * 1.7), p = seg(t, t0, t0 + 1.7), rs = Rh(psi) + .03 + .3 * H(i * 1.3), re = Rh(psi) * (.12 + .75 * H(i * 5.7)), ks = .08 + .5 * H(i * 2.2), ke = .04 + .5 * H(i * 4.4);
      const q = sAB(lerp(rs, re, p), psi, lerp(ks, ke, p)); cellP.add(q.x, q.y, q.z, .3, .9 * seg(t, 16.9, 17.3)); if (p >= 1 && i % 2 === 0) glowP.add(q.x, q.y, q.z, .6, .55 * seg(t, t0 + 1.7, t0 + 2.2) * (1 - seg(t, 20.3, 20.9))); }
  cellP.end(); glowP.end(); fuseRing.material.opacity = .9 * seg(t, 18.7, 19.5) * (1 - seg(t, 20.5, 21.2) * .7); fuseRing.visible = t > 18.6;
  // ---- chips + irrigation mist while screwing ----
  chipP.begin(); mistP.begin(); for (let kk = 0; kk < 4; kk++) { const s = ss[kk], g = screws[kk].userData; if (s.u > .12 && s.u < .86) for (let i = 0; i < 28; i++) { const ph = fract(t * 2.6 + i / 28 + kk * .13), tg = V3(H(i * 2.1 + kk) - .5, H(i * 3.3 + kk) - .5, H(i * 4.7 + kk) - .5); const nn = g.n; tg.addScaledVector(nn, -tg.dot(nn)); const v = 2.2 + 2 * H(i * 5.5);
      const p = g.c.clone().addScaledVector(nn, .15).addScaledVector(tg, v * ph * .55).addScaledVector(nn, 1.6 * ph - 3.2 * ph * ph); if (i < 14) chipP.add(p.x, p.y, p.z, .09, (1 - ph) * .9); else { const p2 = g.c.clone().addScaledVector(nn, .2 + 1.4 * ph).addScaledVector(tg, .9 * ph); mistP.add(p2.x, p2.y, p2.z, .22 + .3 * ph, (1 - ph) * .55); } } }
  chipP.end(); mistP.end();
  // ---- section clip + camera ----
  const secOn = (t >= 7.7 && t < 10.3) || (t >= 16.9 && t < 20.2); secP.normal.copy(E1).negate(); secP.constant = secOn ? E1.dot(PC) : 1000;
  let [ox, oy, oz, d, az, el] = track(t, CAM); let tx = PC.x + ox, ty = PC.y + oy, tz = PC.z + oz;
  { const wf = seg(t, 13.15, 13.9) * (1 - seg(t, 16.3, 16.9)); if (wf > 0) { if (!drvSmooth) drvSmooth = driverTip.clone(); drvSmooth.lerp(driverTip, .35); tx = lerp(tx, drvSmooth.x, wf); ty = lerp(ty, drvSmooth.y, wf); tz = lerp(tz, drvSmooth.z, wf); } drvSmooth = driverTip.clone(); }
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  const kf = lerp(.12, 1, seg(d, 20, 60, x => x)); fadeMats.forEach(([m, o]) => { if (!noFade.has(m)) m.opacity = o * kf; }); glassM.uniforms.uFade.value = lerp(.1, 1, seg(d, 20, 60, x => x));
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 8}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = 3.0; for (const c of CUTS) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .85; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(Lb => drawLabel(Lb, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
