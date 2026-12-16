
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

