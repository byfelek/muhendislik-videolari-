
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
