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
