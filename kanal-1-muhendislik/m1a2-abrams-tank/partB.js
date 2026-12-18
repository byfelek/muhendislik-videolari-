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
