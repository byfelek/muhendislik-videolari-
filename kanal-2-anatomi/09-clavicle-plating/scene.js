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
function setCap(o, a, b) { const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); o.scale.set(1, Math.max(.01, d.length()), 1); }
function rodMesh(r, m, parent) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), m); (parent || scene).add(o); return o; }
function noiseTex(sz, oct, seed, rep, contrast = 1) { const c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'), im = g.createImageData(sz, sz), r = mulberry32(seed), grids = [];
  for (let o = 0; o < oct; o++) { const n = 4 << o, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); grids.push([n, a]); }
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { let v = 0, amp = 1, tot = 0; for (const [n, a] of grids) { const fx = x / sz * n, fy = y / sz * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g00 = a[(iy % n) * n + ix % n], g10 = a[(iy % n) * n + (ix + 1) % n], g01 = a[((iy + 1) % n) * n + ix % n], g11 = a[((iy + 1) % n) * n + (ix + 1) % n]; v += amp * ((g00 * (1 - sx) + g10 * sx) * (1 - sy) + (g01 * (1 - sx) + g11 * sx) * sy); tot += amp; amp *= .5; }
    v = clamp((v / tot - .5) * contrast + .5) * 255; const k = (y * sz + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
const bumpN = noiseTex(256, 5, 5, 2, 2.2), bumpBone = noiseTex(256, 6, 17, 3, 2.4);
const fadeMats = [], noFade = new Set();
const addFade = (m, o) => { fadeMats.push([m, o]); return m; };
const tis = (mesh, ro = -3, parent) => { mesh.renderOrder = ro; (parent || scene).add(mesh); return mesh; };
const ELL = (rx, ry, rz, x, y, z, m, ro, parent) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); return tis(o, ro, parent); };

// ======================= glass mannequin: head, neck, shoulders, chest =======================
const glassM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uFade: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 wp = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition-wp.xyz; vY = wp.y; gl_Position = projectionMatrix*viewMatrix*wp; }',
  fragmentShader: 'uniform float uFade; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.0); vec3 c = mix(vec3(.08,.30,.62), vec3(.50,.88,1.), f); c += vec3(.0,.05,.09)*smoothstep(-50.,15.,vY); gl_FragColor = vec4(c, (.05+.62*f)*uFade); }' });
const BK = [[11, 4.6, 4.8, -1.2], [5, 5.2, 5.4, -1.4], [1, 12, 6.6, -1.6], [-3, 18.5, 8.2, -2.0], [-14, 17.5, 10, -2.4], [-30, 15, 9.5, -2.5], [-48, 14, 9, -2.5]];
function torsoRaw(y) { y = clamp(y, BK[BK.length - 1][0], BK[0][0]); for (let i = 0; i < BK.length - 1; i++) if (y <= BK[i][0] && y >= BK[i + 1][0]) { const k = (BK[i][0] - y) / (BK[i][0] - BK[i + 1][0]); return [1, 2, 3].map(j => lerp(BK[i][j], BK[i + 1][j], k)); } return BK[0].slice(1); }
const torsoAt = y => { const a = torsoRaw(y - 1.2), b = torsoRaw(y), c = torsoRaw(y + 1.2); return [0, 1, 2].map(j => (a[j] + 2 * b[j] + c[j]) / 4); };
{ const NR = 60, NS = 64, pos = [], idx = []; for (let i = 0; i <= NR; i++) { const y = lerp(10, -48, i / NR), [rx, rz, zc] = torsoAt(y); for (let j = 0; j <= NS; j++) { const a = j / NS * Math.PI * 2; pos.push(rx * Math.cos(a), y, zc + rz * Math.sin(a)); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, glassM); m.renderOrder = 6; scene.add(m); }
const glassPart = (sx, sy, sz, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), glassM); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.renderOrder = 6; (parent || scene).add(o); return o; };
glassPart(8.7, 10.5, 10.7, 0, 20, -1.4); glassPart(5.8, 4.6, 6.2, 0, 11.8, 1.6); glassPart(1.4, 1.9, 2.2, 0, 17.4, 9.3);
for (const sd of [-1, 1]) glassPart(4.6, 4.6, 4.6, sd * 18.6, -3.6, -1.2);

// ======================= clavicle geometry (S-curve) =======================
const F0 = V3(0, 0, 3.5), CL = u => V3(1.6 + 14 * u, .5 * u + .15 * Math.sin(u * 3), 3.5 + 2.0 * Math.sin(2 * Math.PI * u));
const CLtan = u => CL(u + .002).sub(CL(u - .002)).normalize();
const Fp = CL(.5), CR = .8;
const boneM = new THREE.MeshPhysicalMaterial({ color: 0xF3EAD6, roughness: .5, clearcoat: .3, emissive: 0x7a6a45, emissiveIntensity: .45, bumpMap: bumpBone, bumpScale: .6, transparent: true, opacity: .93 }); noFade.add(boneM);
const boneDim = addFade(new THREE.MeshStandardMaterial({ color: 0xD0E6F5, roughness: .5, emissive: 0x2a5a80, emissiveIntensity: .5, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }), .3);
function claviTube(u0, u1, mat, parent) { const pts = []; for (let i = 0; i <= 28; i++) pts.push(CL(lerp(u0, u1, i / 28))); const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, CR, 14, false), m = new THREE.Mesh(g, mat); parent.add(m); return m; }
function claviBlock(parent) {   // two fragments + end caps + bulbs
  const eM = [.5 - .008, .5 + .008]; const med = new THREE.Group(), lat = new THREE.Group(); parent.add(med, lat);
  claviTube(0, eM[0], boneM, med); claviTube(eM[1], 1, boneM, lat);
  const sb = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 14), boneM); sb.position.copy(CL(0)); sb.scale.set(1, 1.1, 1.1); med.add(sb); const ab = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), boneM); ab.position.copy(CL(1)); ab.scale.set(1.2, .7, 1.2); lat.add(ab);
  const cap = (u, group) => { const g = new THREE.CircleGeometry(CR, 16), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xE6D7B0, roughness: .8, emissive: 0x6a5230, emissiveIntensity: .4, side: THREE.DoubleSide })); m.position.copy(CL(u)); m.lookAt(CL(u).add(CLtan(u))); group.add(m); };
  cap(eM[0], med); cap(eM[1], lat); return { med, lat }; }
const medG = new THREE.Group(), latP = new THREE.Group(), shoulderG = new THREE.Group(); scene.add(medG, latP); latP.add(shoulderG);
const cb = claviBlock(scene); scene.remove(cb.med, cb.lat); medG.add(cb.med); latP.add(cb.lat);
const JNT = V3(17.2, -3.4, 1.2);
// scapula, acromion, humerus head + arm (move with the lateral fragment)
{ const sm = boneDim; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-12, -2); sh.lineTo(-10, -16); sh.lineTo(-2, -22); sh.lineTo(3, -8); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: .9, bevelEnabled: false }), sc = new THREE.Mesh(g, sm); sc.position.set(15, -1, -5); sc.rotation.y = .15; shoulderG.add(sc); sc.renderOrder = -2;
  const ac = new THREE.Mesh(new THREE.BoxGeometry(5.5, .8, 2.6), boneM); ac.position.set(16.6, -.8, 1.6); shoulderG.add(ac);
  const gl = ELL(2.7, 2.7, 2.7, JNT.x, JNT.y, JNT.z, boneDim, -2, shoulderG); }
const armG = new THREE.Group(); armG.position.copy(JNT); shoulderG.add(armG);
{ const hum = capsule(1.15, V3(0, 0, 0), V3(0, -26, 0), boneDim, armG); hum.renderOrder = -2; const glassArm = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.4, 28, 28, 1, true), glassM); glassArm.position.set(0, -14, 0); glassArm.renderOrder = 6; armG.add(glassArm);
  const dm = addFade(new THREE.MeshPhysicalMaterial({ color: 0xE08088, roughness: .35, clearcoat: .6, emissive: 0x501018, emissiveIntensity: .5, transparent: true, opacity: .22, depthWrite: false }), .22); ELL(2.4, 6.2, 2.6, 1.6, -4.6, 0, dm, -3, armG);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14), glassM); hand.position.set(0, -29, 0); hand.renderOrder = 6; armG.add(hand);
  // dumbbell held in the hand
  const dbM = new THREE.MeshStandardMaterial({ color: 0x9aa7b4, metalness: .9, roughness: .3 }); const db = new THREE.Group(); db.position.set(0, -29, 0); armG.add(db);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 7, 12), dbM); bar.rotation.x = Math.PI / 2; db.add(bar); for (const z of [-3.5, 3.5]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 1.3, 20), dbM); w.rotation.x = Math.PI / 2; w.position.z = z; db.add(w); } armG.userData.db = db; db.visible = false; }
{ const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.4, 28, 28, 1, true), glassM); arm2.position.set(-17.2, -17.4, 1.2); arm2.renderOrder = 6; scene.add(arm2); }
// opposite (intact) side + ribs + sternum + spine + muscles
{ const bm = boneDim, mir = new THREE.Group(); scene.add(mir); mir.scale.x = -1; mir.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => CL(i / 23))), 48, CR, 12), bm));
  const sc = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-12, -2); sh.lineTo(-10, -16); sh.lineTo(-2, -22); sh.lineTo(3, -8); sh.lineTo(0, 0); return sh; })(), { depth: .9, bevelEnabled: false }), bm); sc.position.set(15, -1, -5); mir.add(sc);
  ELL(2.7, 2.7, 2.7, JNT.x, JNT.y, JNT.z, bm, -2, mir);
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const yb = -5 - 2.7 * i, [rx, rz, zc] = torsoAt(yb), pts = []; for (let k = 0; k <= 22; k++) { const th = .08 * Math.PI + k / 22 * .86 * Math.PI; pts.push(V3(sd * rx * .86 * Math.sin(th), yb - 2.6 * th / Math.PI, zc - rz * .84 * Math.cos(th))); } tis(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, .3, 6), bm), -2); }
  const [rx0, rz0, zc0] = torsoAt(-12); const st = new THREE.Mesh(new THREE.BoxGeometry(2.4, 14, .8), bm); st.position.set(0, -9, zc0 + rz0 * .84 + .3); tis(st, -2); const mb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 1), bm); mb.position.set(0, 1.2, 3.8); tis(mb, -2);
  const vb = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.1, 1.1, 1.3, 14), bm, 22); for (let i = 0; i < 22; i++) { dummy.position.set(0, 9 - 2.0 * i, -6.6); dummy.quaternion.identity(); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); vb.setMatrixAt(i, dummy.matrix); } tis(vb, -2); }
{ const mm = addFade(new THREE.MeshPhysicalMaterial({ color: 0xE08088, roughness: .35, clearcoat: .7, emissive: 0x501018, emissiveIntensity: .5, transparent: true, opacity: .2, depthWrite: false }), .2), fibs = [];
  for (const sd of [-1, 1]) { for (let j = 0; j < 30; j++) { const u = j / 29, a = V3(sd * (1.5 + .35 * j * .6), -3 - 9 * u, 6.2), b = V3(sd * (15 + 1 * u), -3.5 - 1.5 * u, 4.2 - 2 * u); for (let k = 0; k < 7; k++) fibs.push([a.clone().lerp(b, k / 7), a.clone().lerp(b, (k + 1) / 7)]); }
    for (let j = 0; j < 22; j++) { const a = V3(sd * (1 + .3 * j), 6.5 - .1 * j, -3.5), b = V3(sd * (4 + .8 * j), 1, -5.5); for (let k = 0; k < 6; k++) fibs.push([a.clone().lerp(b, k / 6), a.clone().lerp(b, (k + 1) / 6)]); }
    for (let j = 0; j < 14; j++) { const a = V3(sd * (1.5 + .5 * j), 8, -1), b = V3(sd * (3 + .3 * j), 2, 5); for (let k = 0; k < 5; k++) fibs.push([a.clone().lerp(b, k / 5), a.clone().lerp(b, (k + 1) / 5)]); } }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), mm, fibs.length); fibs.forEach(([p, q], i) => { const d = q.clone().sub(p); dummy.position.copy(p).add(q).multiplyScalar(.5); dummy.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); dummy.scale.set(.13, d.length(), .13); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); tis(im, -2); }

// ======================= S-curved titanium locking plate =======================
const HU = [.24, .33, .42, .58, .67, .76];
const plateM = new THREE.MeshStandardMaterial({ color: 0xDCE6EE, metalness: .95, roughness: .25, envMapIntensity: 1.7, side: THREE.DoubleSide });
const plateG = new THREE.Group(); scene.add(plateG);
{ const M = 120, u0 = .17, u1 = .83, pos = [], idx = [], thick = .2, off = CR + .12; for (let j = 0; j <= M; j++) { const u = lerp(u0, u1, j / M), c = CL(u), T = CLtan(u), B = T.clone().cross(V3(0, 1, 0)).normalize(); let w = .5; for (const h of HU) w = Math.max(w, .5 + .2 * Math.exp(-Math.pow((u - h) / .016, 2))); const taper = Math.min(1, (j / M) * 12, (1 - j / M) * 12); w *= .72 + .28 * taper; const cy = c.clone().add(V3(0, off, 0));
    for (const [sx, sy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const p = cy.clone().addScaledVector(B, sx * w).add(V3(0, sy * thick / 2, 0)); pos.push(p.x, p.y, p.z); } }
  for (let j = 0; j < M; j++) { const a = j * 4, b = a + 4; for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; idx.push(a + s, b + s, a + s2, a + s2, b + s, b + s2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); plateG.add(new THREE.Mesh(g, plateM)); }
const HOLEP = HU.map(u => CL(u).add(V3(0, CR + .12 + .1, 0)));
HOLEP.forEach(p => { const r = new THREE.Mesh(new THREE.RingGeometry(.2, .36, 28), new THREE.MeshBasicMaterial({ color: 0x0b1522, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.copy(p).add(V3(0, .02, 0)); plateG.add(r); });
const screwM = new THREE.MeshStandardMaterial({ color: 0xF0F4F8, metalness: 1, roughness: .2, envMapIntensity: 1.8 });
const screws = HU.map((u, i) => { const g = new THREE.Group(), head = new THREE.Mesh(new THREE.CylinderGeometry(.4, .34, .2, 22), screwM); head.position.y = .1; g.add(head);
  const sl = new THREE.Mesh(new THREE.BoxGeometry(.5, .05, .08), new THREE.MeshBasicMaterial({ color: 0x1a2430 })); sl.position.y = .21; g.add(sl); const sl2 = sl.clone(); sl2.rotation.y = Math.PI / 2; g.add(sl2);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.16, .14, 1.9, 14), screwM); sh.position.y = -.95; g.add(sh); for (let k = 0; k < 10; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 6, 14), screwM); t.rotation.x = Math.PI / 2; t.position.y = -.15 - .17 * k; g.add(t); }
  g.userData = { c: HOLEP[i].clone().add(V3(0, .0, 0)) }; g.visible = false; scene.add(g); return g; });
// ======================= tools: reduction clamp, micro drill, screwdriver =======================
const steel = new THREE.MeshStandardMaterial({ color: 0xBFC9D2, metalness: 1, roughness: .25, envMapIntensity: 1.6 });
const clamp3 = new THREE.Group(); scene.add(clamp3); const cArm = [rodMesh(.2, steel, clamp3), rodMesh(.2, steel, clamp3)], cH = [rodMesh(.2, steel, clamp3), rodMesh(.2, steel, clamp3)], cTip = [new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 10), steel), new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 10), steel)];
cTip.forEach(t => clamp3.add(t)); const cRing = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(.9, .16, 8, 20), new THREE.MeshStandardMaterial({ color: 0x2D8FE0, roughness: .4 })); clamp3.add(r); return r; }); const cPiv = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 8), steel); clamp3.add(cPiv);
const drill = new THREE.Group(); scene.add(drill);
{ const bit = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.2, 8), steel); bit.position.y = 1.1; drill.add(bit); drill.userData.bit = bit; const ch = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1, 14), steel); ch.position.y = 2.7; drill.add(ch);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.75, .62, 6.4, 22), new THREE.MeshStandardMaterial({ color: 0xE8702A, roughness: .45 })); body.position.y = 6.4; drill.add(body); const bnd = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .5, 22), new THREE.MeshStandardMaterial({ color: 0x222a33 })); bnd.position.y = 4.6; drill.add(bnd); }
const driver = new THREE.Group(); scene.add(driver);
{ const hm = new THREE.MeshStandardMaterial({ color: 0x2D8FE0, roughness: .4 }), shaft = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 4.4, 12), steel); shaft.position.y = 2.2; driver.add(shaft); const tip = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .07), steel); tip.position.y = .05; driver.add(tip);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .9, 20), steel); fer.position.y = 4.5; driver.add(fer); const han = new THREE.Mesh(new THREE.CylinderGeometry(.95, .8, 6.2, 24), hm); han.position.y = 8.0; driver.add(han); }
// ======================= gloved hands =======================
const glove = new THREE.MeshStandardMaterial({ color: 0x3B6EF0, roughness: .34, emissive: 0x1a2a7a, emissiveIntensity: .35 }), gloveD = new THREE.MeshStandardMaterial({ color: 0x8FB2FF, roughness: .4 });
function makeHand() { const H = new THREE.Group(); H.userData.f = [];
  H.add(new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.7, 5.2), glove));
  [-1.8, -.6, .6, 1.8].forEach((x, i) => { const g1 = new THREE.Group(); g1.position.set(x, 0, 2.6); H.add(g1); const l1 = [2.7, 3.0, 2.9, 2.4][i], l2 = l1 * .75, l3 = l1 * .55, r = .62;
    capsule(r, V3(0, 0, 0), V3(0, 0, l1), glove, g1); const g2 = new THREE.Group(); g2.position.z = l1; g1.add(g2); capsule(r * .95, V3(0, 0, 0), V3(0, 0, l2), glove, g2); const g3 = new THREE.Group(); g3.position.z = l2; g2.add(g3); capsule(r * .88, V3(0, 0, 0), V3(0, 0, l3), glove, g3); H.userData.f.push([g1, g2, g3]); });
  const t1 = new THREE.Group(); t1.position.set(2.7, -.2, .6); t1.rotation.y = -.7; H.add(t1); capsule(.78, V3(0, 0, 0), V3(0, 0, 2.6), glove, t1); const t2 = new THREE.Group(); t2.position.z = 2.6; t1.add(t2); capsule(.7, V3(0, 0, 0), V3(0, 0, 2.2), glove, t2); H.userData.th = [t1, t2];
  capsule(1.55, V3(0, 0, -2.6), V3(0, 0, -5.4), glove, H); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.5, 24), gloveD); cuff.rotation.x = Math.PI / 2; cuff.position.z = -5.2; H.add(cuff);
  capsule(1.7, V3(0, 0, -5.8), V3(0, 0, -30), glove, H); H.scale.setScalar(.55); scene.add(H); return H; }
function curl(H, c) { H.userData.f.forEach((f, i) => { const k = c[i]; f[0].rotation.x = k[0]; f[1].rotation.x = k[1]; f[2].rotation.x = k[2]; }); const [t1, t2] = H.userData.th; t1.rotation.x = c[4][0]; t2.rotation.x = c[4][1]; }
const handC = makeHand(), handP = makeHand(), handD = makeHand();
const CURL_PINCH = [[.3, .5, .4], [.35, .5, .4], [1.3, 1.4, 1.0], [1.4, 1.4, 1.0], [.6, .5]], CURL_GRIP = [[1.1, 1.3, 1.05], [1.15, 1.35, 1.05], [1.15, 1.35, 1.05], [1.05, 1.25, 1.0], [.2, .2]];
curl(handC, CURL_GRIP); curl(handP, CURL_PINCH); curl(handD, CURL_GRIP);
function basis(o, X, Y, Z) { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }
// ======================= effects: callus, rings, crack flash, chips/mist =======================
const callusM = new THREE.MeshPhysicalMaterial({ color: 0xF6D48E, roughness: .45, emissive: 0xB5791F, emissiveIntensity: .8, transparent: true, opacity: 0, bumpMap: bumpBone, bumpScale: .8 });
const callus = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), callusM); { const T = CLtan(.5); callus.position.copy(Fp); callus.quaternion.setFromUnitVectors(V3(1, 0, 0), T); callus.scale.set(.01, .01, .01); } scene.add(callus);
const ringM = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0xBDE6FF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.renderOrder = 8; m.rotation.x = -Math.PI / 2; scene.add(m); ringM.push(m); }
const flashG = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(120,200,255,.7)'); q.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); flashG.renderOrder = 9; scene.add(flashG);
const chipP = mkPts(160, 0xEFE8D6, false), mistP = mkPts(140, 0xB6E6FF, true), cellP = mkPts(160, 0xF3E3B0, false), glowP = mkPts(80, 0xFFD98A, true);

// ======================= timeline model =======================
const dispF = t => t < .7 ? 1 : t < 2.4 ? 1 - seg(t, .7, 2.4) : t < 7.1 ? 0 : t < 7.7 ? seg(t, 7.1, 7.7, e2o) : t < 10.5 ? 1 : t < 11.6 ? 1 - seg(t, 10.5, 11.6) : 0;
const Lp = t => t < 1.7 ? 1 : t < 3.2 ? 1 - seg(t, 1.7, 3.2) : t < 11.3 ? 0 : t < 12.4 ? 1 - seg(t, 11.3, 12.4) : 0;
const plateVis = t => t < 5.9 || t >= 11.3;
const TD0 = 12.5, TDD = .5, TS0 = 15.65, TSD = .55;
const SEATS = [2.4, 3.25, 6.55, 7.1, 11.6, 12.45, ...[0, 1, 2, 3, 4, 5].map(k => TS0 + TSD * k + .45)];
let curT = 0, driverTip = V3(), drvSm = null, toolTip = V3();
const labelEx = {};

// ======================= labels =======================
const LABELS = [
  { t: [.9, 2.5], title: 'BONE REDUCTION CLAMP', sub: 'pulls the fragments together', anchor: () => labelEx.clamp.clone() },
  { t: [2.7, 5.3], title: 'TITANIUM CLAVICLE PLATE', sub: 'S-curved · 6 locking holes', anchor: () => plateG.localToWorld(CL(.5).add(V3(0, CR + .3, 0))) },
  { t: [6.2, 9.9], title: 'DISPLACED CLAVICLE FRACTURE', sub: 'mid-shaft break · shoulder drops', anchor: () => latP.localToWorld(CL(.508)) },
  { t: [13.6, 15.5], title: 'CORTICAL BONE', sub: 'hard outer layer · guide holes', anchor: () => toolTip.clone().add(V3(0, -1.2, 0)) },
  { t: [15.7, 19.0], title: 'LOCKING TITANIUM SCREWS', sub: '6 screws · compress the fracture', anchor: () => driverTip.clone() },
  { t: [19.9, 21.6], title: 'NEW BONE BRIDGE', sub: 'callus · fracture heals', anchor: () => Fp.clone() },
  { t: [21.8, 24.0], title: 'FULL SHOULDER STABILITY', sub: 'arm carries full load', anchor: () => armG.localToWorld(V3(0, -3, 0)) },
];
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


// ======================= camera =======================
const CAM = [[0, -8.5, -20, -3.5, 105, .3, .1], [.4, -8.5, -20, -3.5, 98, .3, .1], [1.9, 0, 0, 0, 38, .5, .75], [3.0, 0, 0, 0, 34, .9, .6],
  [3.1, 0, 0, 0, 40, -.5, .5], [4.85, 0, 0, 0, 36, -.2, .45], [5.9, 4, -5, 0, 62, .15, .2], [8.0, 4, -5, 0, 52, .3, .25],
  [8.4, 1, -1, 0, 36, .9, .5], [10.0, 0, 0, 0, 30, .9, .5], [10.1, 0, 0, 0, 34, .5, .7], [11.9, 0, 0, 0, 30, .6, .7],
  [11.95, 0, 0, 0, 27, -.6, .85], [14.3, 0, 0, 0, 25, -.5, .85], [14.35, 0, 0, 0, 25, .7, .9], [15.5, 0, 0, 0, 24, .6, .9],
  [15.55, 0, 0, 0, 24, -.3, .8], [17.5, 0, 0, 0, 23, -.2, .8], [17.55, 0, 0, 0, 26, 1.0, .6], [19.7, 0, 0, 0, 26, .9, .6],
  [19.8, 0, 0, 0, 26, .4, .5], [21.7, 0, 0, 0, 24, .45, .5], [21.8, 3, -6, 0, 68, .25, .15], [24.2, 3, -6, 0, 78, .3, .12]];
const CUTS = [3.1, 5.9, 8.4, 10.1, 11.95, 14.35, 15.55, 17.55, 19.8, 21.8];
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(56,189,248,0) 0%,rgba(160,220,255,.5) 50%,rgba(56,189,248,0) 100%)'; document.body.appendChild(wipe);
const UP = V3(0, 1, 0), _a = V3(), _b = V3();
function placeRod(o, a, b) { const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, d.clone().normalize()); o.scale.set(1, Math.max(.01, d.length()), 1); }

window.renderAt = function (t) {
  curT = t; const dsp = dispF(t);
  // ---- displaced lateral fragment + shoulder (drops with the fracture) ----
  { const a = -.3 * dsp, q = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), a); latP.quaternion.copy(q); latP.position.copy(Fp).sub(Fp.clone().applyQuaternion(q)).add(V3(-1.5 * dsp, -.5 * dsp, 1.0 * dsp)); }
  armG.rotation.z = seg(t, 21.9, 23.4) * 1.05; armG.userData.db.visible = t >= 21.4; shoulderG.position.y = 0;
  scene.updateMatrixWorld(true);
  // ---- plate ----
  const L = Lp(t); plateG.visible = plateVis(t); plateG.position.set(0, L * 7, 0);
  // ---- clamp ----
  { const vis = (t >= .2 && t < 3.95) || (t >= 9.7 && t < 13.3); clamp3.visible = handC.visible = vis;
    const ent = (t < 5 ? 1 - seg(t, .2, .75) : 1 - seg(t, 9.7, 10.25)), ret = (t < 5 ? seg(t, 3.3, 3.95) : seg(t, 12.6, 13.25)), off = Math.max(ent, ret);
    const tM = CL(.43).add(V3(0, .3, CR * .95)), tL = latP.localToWorld(CL(.57).add(V3(0, .3, CR * .95))); const P = Fp.clone().add(V3(0, 4.2, 3.6)).add(V3(0, 18 * off, 14 * off)); tM.addScaledVector(V3(0, 1, 1).normalize(), 0); const tM2 = tM.clone().add(V3(0, 18 * off, 14 * off)), tL2 = tL.clone().add(V3(0, 18 * off, 14 * off));
    const H1 = P.clone().add(P.clone().sub(tM2).multiplyScalar(1.5)), H2 = P.clone().add(P.clone().sub(tL2).multiplyScalar(1.5));
    placeRod(cArm[0], tM2, P); placeRod(cArm[1], tL2, P); placeRod(cH[0], P, H1); placeRod(cH[1], P, H2); cPiv.position.copy(P);
    cTip.forEach((c, i) => { const tp = i ? tL2 : tM2; c.position.copy(tp); c.quaternion.setFromUnitVectors(UP, V3(0, -1, -.15).normalize()); }); cRing[0].position.copy(H1); cRing[1].position.copy(H2); cRing.forEach(r => r.lookAt(r.position.clone().add(V3(1, 0, 0))));
    labelEx.clamp = tM2.clone().add(tL2).multiplyScalar(.5);
    const mid = tM2.clone().add(tL2).multiplyScalar(.5), Z = mid.clone().sub(P).normalize(), Y0 = V3(1, 0, 0).addScaledVector(Z, -Z.x).normalize(), X = Y0.clone().cross(Z).normalize(); basis(handC, X, Y0, Z); handC.position.copy(P).addScaledVector(Z, -1.2).addScaledVector(Y0, 0); }
  // ---- plate hand (pinch) ----
  { const vis = (t >= 1.3 && t < 3.95) || (t >= 11.0 && t < 13.05); handP.visible = vis && plateG.visible; const ret = t < 6 ? seg(t, 3.3, 3.95) : seg(t, 12.45, 13.05), ent = t < 6 ? 1 - seg(t, 1.3, 1.9) : 1 - seg(t, 11.0, 11.5);
    const R0 = plateG.localToWorld(CL(.8).add(V3(0, CR + .3, 0))), Z = V3(-.45, -.85, -.25).normalize(), Y = UP.clone().addScaledVector(Z, -Z.y).normalize(), X = Y.clone().cross(Z).normalize(); basis(handP, X, Y, Z);
    handP.position.copy(R0).addScaledVector(Z, -6.6).add(V3(10 * Math.max(ret, ent), 12 * Math.max(ret, ent), 0)); }
  // ---- drill ----
  { const act = t >= 12.05 && t < 15.95; drill.visible = act; let kk = clamp(Math.floor((t - TD0) / TDD), 0, 5), u = (t - TD0 - kk * TDD) / TDD; if (t < TD0) { kk = 0; u = 0; }
    const hov = Math.max(1 - seg(u, 0, .2), seg(u, .8, 1)), depth = seg(u, .2, .55) * (1 - seg(u, .6, .8)), p = HOLEP[kk].clone().add(V3(0, 2.0 * hov - 1.4 * depth, 0));
    if (kk < 5 && u > .8) { const q = HOLEP[kk + 1].clone(); const m = seg(u, .8, 1); p.x = lerp(p.x, q.x, m); p.z = lerp(p.z, q.z, m); p.y = lerp(p.y, q.y + 2.0, m); }
    if (t < TD0) { p.copy(HOLEP[0]).add(V3(0, 2.0 + 14 * (1 - seg(t, 12.05, 12.5)), 0)); } if (t > TD0 + 6 * TDD) p.add(V3(0, 14 * seg(t, 15.5, 15.95), 0));
    drill.position.copy(p); drill.userData.bit.rotation.y = t * 90; toolTip.copy(p); }
  // ---- screws + driver ----
  { const act = t >= 15.4 && t < 19.65; driver.visible = act; let kk = clamp(Math.floor((t - TS0) / TSD), 0, 5), u = (t - TS0 - kk * TSD) / TSD; if (t < TS0) { kk = 0; u = 0; }
    const hh = 1.8 * (1 - seg(u, .1, .8)), p = HOLEP[kk].clone().add(V3(0, hh + .22, 0));
    if (kk < 5 && u > .8) { const q = HOLEP[kk + 1].clone().add(V3(0, 2.0, 0)), m = seg(u, .8, 1); p.lerp(q, m); }
    if (t < TS0) p.copy(HOLEP[0]).add(V3(0, 2.0 + 14 * (1 - seg(t, 15.4, 15.65)), 0)); if (t > TS0 + 6 * TSD) p.add(V3(0, 16 * seg(t, 18.95, 19.6), 0));
    driver.position.copy(p); driver.rotation.y = 6 * Math.PI * seg(u, .1, .8) * (t >= TS0 ? 1 : 0); driverTip.copy(p).add(V3(0, -.22, 0));
    screws.forEach((g, i) => { const tS = TS0 + TSD * i, uu = (t - tS) / TSD; g.visible = t >= tS - .1 && t < 30; const h = t < tS + .1 * TSD ? 1.8 : lerp(1.8, 0, seg(uu, .1, .8)); g.position.copy(g.userData.c).add(V3(0, h, 0)); g.rotation.y = 6 * Math.PI * seg(uu, .1, .8); if (t < tS + .1 * TSD && i === kk) g.position.copy(p).add(V3(0, -.22, 0)); }); }
  // ---- one gloved hand holds the active tool ----
  { const drl = t < 15.7, vis = t >= 12.05 && t < 19.65; handD.visible = vis; const tip = drl ? drill.position : driver.position, gy = drl ? 6.0 : 8.0, Xh = UP, Yo = V3(0, 0, -1), Zh = Xh.clone().cross(Yo).normalize(); basis(handD, Xh, Yo, Zh); handD.position.copy(tip).addScaledVector(Xh, gy).addScaledVector(Yo, 1.7 * .55 + .2).addScaledVector(Zh, -2.6 * .55); }
  // ---- callus + bone cells ----
  { const g = seg(t, 19.9, 21.7); callus.scale.set(2.6 * g + .01, 1.35 * g + .01, 1.35 * g + .01); callusM.opacity = .9 * seg(t, 19.9, 20.5); callus.visible = g > 0; }
  cellP.begin(); glowP.begin(); if (t > 19.8 && t < 22) for (let i = 0; i < 140; i++) { const side = i % 2 ? 1 : -1, t0 = 19.9 + 1.2 * H(i * 1.7), p = seg(t, t0, t0 + 1.2), a = CL(.5 + side * (.12 + .06 * H(i * 2.3))).add(V3((H(i) - .5) * .5, CR * (H(i * 3.1) - .3), (H(i * 4.3) - .5) * 1.0)), b = Fp.clone().add(V3((H(i * 5.1) - .5) * 1.6, (H(i * 6.3) - .5) * 1.0, (H(i * 7.7) - .5) * 1.0)), q = a.lerp(b, p); cellP.add(q.x, q.y, q.z, .3, .9 * seg(t, 19.85, 20.1) * (1 - seg(t, 21.3, 21.8))); if (p >= 1 && i % 2 === 0) glowP.add(q.x, q.y, q.z, .7, .5 * (1 - seg(t, 21.2, 21.8))); }
  cellP.end(); glowP.end();
  // ---- rings, impact flash, chips, mist ----
  SEATS.forEach((e, i) => { const m = ringM[i], a = t - e; m.material.opacity = 0; if (a < 0 || a > .5) return; const k = a / .5, p = i < 6 ? (i === 2 ? V3(16.4, 1.2, 3.0).add(V3(0, 0, 0)) : Fp.clone().add(V3(0, CR + .2, 0))) : screws[i - 6].userData.c; m.position.copy(p).add(V3(0, .15, 0)); m.scale.setScalar((i < 6 ? 2.2 : .6) * (.35 + e2o(k))); m.material.opacity = .85 * (1 - k); });
  { const a = t - 7.1; flashG.material.opacity = a > 0 && a < .45 ? (1 - a / .45) : 0; flashG.position.copy(Fp).add(V3(0, .3, .5)); flashG.scale.setScalar(5 + 9 * clamp(a / .45)); const b = t - 6.55; if (b > 0 && b < .5) flashG.material.opacity = Math.max(flashG.material.opacity, .7 * (1 - b / .5)), flashG.position.set(17, .6, 1), flashG.scale.setScalar(5 + 6 * b / .5); }
  chipP.begin(); mistP.begin();
  { const a = t - 7.1; if (a > 0 && a < .9) for (let i = 0; i < 40; i++) { const v = V3(H(i * 2.1) - .5, H(i * 3.3) * .8, H(i * 4.7) - .5).multiplyScalar(5 + 3 * H(i)), p = Fp.clone().addScaledVector(v, a).add(V3(0, -4 * a * a, 0)); chipP.add(p.x, p.y, p.z, .08, 1 - a / .9); } }
  if (t >= TD0 && t < TD0 + 6 * TDD) { const kk = clamp(Math.floor((t - TD0) / TDD), 0, 5), u = (t - TD0 - kk * TDD) / TDD; if (u > .2 && u < .8) for (let i = 0; i < 40; i++) { const ph = fract(t * 3 + i / 40), tg = V3(H(i * 2.1 + kk) - .5, 0, H(i * 3.3 + kk) - .5).normalize(), c = HOLEP[kk].clone().add(V3(0, .15, 0)); if (i < 20) { const p = c.clone().addScaledVector(tg, 1.8 * ph).add(V3(0, 1.4 * ph - 2.8 * ph * ph, 0)); chipP.add(p.x, p.y, p.z, .09, (1 - ph) * .9); } else { const p = c.clone().add(V3(0, .2 + 1.0 * ph, 0)).addScaledVector(tg, .7 * ph); mistP.add(p.x, p.y, p.z, .24 + .3 * ph, (1 - ph) * .6); } } }
  for (let kk = 0; kk < 6; kk++) { const tS = TS0 + TSD * kk, uu = (t - tS) / TSD; if (uu > .45 && uu < .8) for (let i = 0; i < 10; i++) { const ph = fract(t * 2.5 + i / 10), tg = V3(H(i * 2.1 + kk) - .5, 0, H(i * 3.3 + kk) - .5).normalize(), p = HOLEP[kk].clone().addScaledVector(tg, 1.0 * ph).add(V3(0, .9 * ph - 1.8 * ph * ph + .2, 0)); chipP.add(p.x, p.y, p.z, .07, (1 - ph) * .8); } }
  chipP.end(); mistP.end();
  // ---- camera ----
  let [ox, oy, oz, d, az, el] = track(t, CAM); let tx = Fp.x + ox, ty = Fp.y + oy, tz = Fp.z + oz;
  { const wf = seg(t, 12.2, 12.9) * (1 - seg(t, 19.0, 19.5)); const tgt = (t < 15.6 ? toolTip : driverTip); if (wf > 0) { if (!drvSm) drvSm = tgt.clone(); drvSm.lerp(tgt, .3); tx = lerp(tx, drvSm.x, wf); ty = lerp(ty, drvSm.y, wf); tz = lerp(tz, drvSm.z, wf); } drvSm = tgt.clone(); }
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  const kf = lerp(.12, 1, seg(d, 30, 80, x => x)); fadeMats.forEach(([m, o]) => { if (!noFade.has(m)) m.opacity = o * kf; }); glassM.uniforms.uFade.value = lerp(.1, 1, seg(d, 30, 80, x => x));
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 8}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = 3.1; for (const c of CUTS) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .85; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(Lb => drawLabel(Lb, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
