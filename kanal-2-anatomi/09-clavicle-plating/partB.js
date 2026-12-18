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
