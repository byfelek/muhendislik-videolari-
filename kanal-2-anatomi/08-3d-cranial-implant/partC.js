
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
