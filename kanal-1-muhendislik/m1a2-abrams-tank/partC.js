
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
