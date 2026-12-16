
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
