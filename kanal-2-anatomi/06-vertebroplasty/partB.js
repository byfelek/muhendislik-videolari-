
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
const cord = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, 9, 24), new THREE.MeshStandardMaterial({ color: 0xF4F59A, emissive: 0xE6F26A, emissiveIntensity: .9, roughness: .4, clippingPlanes: [clipZ], side: THREE.DoubleSide })); cord.position.set(1.5, 0, 0); spine.add(cord);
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
const hand = new THREE.Group(); rig.add(hand);                      // nitrile glove (blue/purple), stylised
const cap = (r, len, m, a, b, par = hand) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), m); o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = 1; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length() / (len + 2 * r), 1); par.add(o); return o; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
R_(new THREE.BoxGeometry(.55, .36, .55), glove, 3.15, -.3, 0, hand).rotation.z = -.05;
for (let k = 0; k < 4; k++) { const z = -.2 + .13 * k; cap(.062, .2, glove, V3(2.9, -.22, z), V3(2.52, -.14, z)); cap(.055, .12, glove, V3(2.52, -.14, z), V3(2.42, .06, z)); }
const thumb = cap(.075, .25, glove, V3(3.4, -.2, .12), V3(3.0, .1, .1));
cap(.17, 1.6, glove, V3(3.45, -.35, 0), V3(5.2, -1.3, 0)); cap(.19, .2, gloveD, V3(3.5, -.4, 0), V3(3.75, -.53, 0));
const needleLen = { tip: new THREE.Vector3() };
const retractRig = t => 6 * seg(t, TL.wd[0], TL.wd[1]) + .3 * (1 - seg(t, 0, .85));
const RF = t => t < TL.wd[0] ? .08 + 1.12 * (1 - Math.exp(-(Math.max(t, TL.inj0) - TL.inj0) / 6)) : .08 + 1.12 * (1 - Math.exp(-(TL.wd[0] - TL.inj0) / 6));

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
  [0, 1.0, .55, -.4, 7.4, -.22, .06], [2.8, .8, .45, -.4, 6.6, -.12, .06], [3.05, .3, .3, -.4, 9.5, .18, .1], [5.45, .15, .1, -.4, 5.2, .32, .08],
  [8.4, 1.3, .8, -.4, 6.8, -.2, .05], [10.2, .9, .85, -.3, 5.4, -.35, .12], [11.95, -.1, 0, -.5, 4.4, .3, .18], [14.35, .9, 0, -.3, 5.2, .72, .1],
  [16.4, 1.4, .8, -.4, 6.8, .05, .08], [18.0, 0, 0, -.4, 4.7, -.25, .05], [19.8, 0, 0, -.4, 6.4, .3, .12], [20.7, 0, .1, -.4, 14, .35, .1], [22.5, 0, .2, -.4, 11.5, -.2, .08], [DUR, 0, .2, -.4, 11, -.1, .08],
];
