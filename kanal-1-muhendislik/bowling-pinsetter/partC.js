
// ======================= timeline model =======================
const tl = TL, omega = (Math.PI / 4) / tl.cad, SURV = [6, 7, 10], CELLS = [9, 8, 5, 4, 3, 2, 1], NORD = [8, 9, 5, 1, 2, 3, 4];
const tA = k => tl.t0w + tl.cad * k, Ttop = k => tA(k) + Math.PI / omega, cz = n => PIN[n][1], Td = k => Ttop(k) + (cz(CELLS[k]) - tl.zTop) / tl.vb, seatT = k => Td(k) + .5, sK = k => tA(k) - 2.4;
const WRP = .59, BELT_Y = WC.y + WRP;
function tblS(t) { const d = tl.tblDown, u = tl.tblUp, l = tl.tblLow, r = tl.tblRise; if (t < d[0]) return 1; if (t < d[1]) return 1 - seg(t, d[0], d[1]); if (t < u[0]) return 0; if (t < u[1]) return seg(t, u[0], u[1]); if (t < l[0]) return 1; if (t < l[1]) return 1 - seg(t, l[0], l[1]); if (t < r[0]) return 0; return seg(t, r[0], r[1]); }
const tY = t => tableYof(tblS(t));
const zBar = t => t < tl.swRun[0] ? .5 : lerp(.5, -1.0, seg(t, tl.swRun[0], tl.swRun[1]));
const yBar = t => t < tl.swUp[0] ? lerp(.95, .06, seg(t, tl.swDown[0], tl.swDown[1])) : lerp(.06, .95, seg(t, tl.swUp[0], tl.swUp[1]));
const lin = x => x;
const BALLK = [[0, 0, .108, 2.2], [.34, .03, .108, .12], [.62, .05, .108, -.85], [.78, .06, .0, -1.15], [.92, .08, PITY + BALLR, -1.3], [1.0, .1, PITY + BALLR, -1.45], [1.55, .55, PITY + BALLR, -1.7], [1.8, .55, PITY + .23, -1.7], [2.9, .8, .71, -2.5], [3.25, 1.4, .63, -2.5], [7.0, 1.4, .31, 4.2]];
// fallen pins: rest poses in the pit, deck rest poses, launch parameters
const PITREST = { 8: [-.28, -1.28, .2], 9: [.22, -1.36, -.3], 5: [.02, -1.52, .1], 1: [-.15, -1.34, .4], 2: [.12, -1.48, -.2], 3: [-.3, -1.5, .15], 4: [.3, -1.28, -.35] };
const pitC = n => V3(PITREST[n][0], PITY + .06, PITREST[n][1]), pitQ = n => qAxis(0, 1, 0, PITREST[n][2]).multiply(QX);
const DECK = { 1: [.05, -.40, .25, -1, .34], 2: [-.33, -.35, -1, -.3, .42], 3: [.30, -.50, .8, -.6, .44], 4: [-.50, -.30, -.5, .8, .52] }, FLY = { 8: [.60, .5], 9: [.62, .52], 5: [.47, .58] };
const isFall = n => !SURV.includes(n), qSlerp = (a, b, k) => a.clone().slerp(b, k), rq = (seed) => qAxis(H(seed), H(seed + 1) - .5, H(seed + 2) - .5, 2.4 + 2 * H(seed + 3));
function keyPose(keys, t, C, q) { if (t <= keys[0][0]) { C.copy(keys[0][1]); q.copy(keys[0][2]); return; } for (let i = 0; i < keys.length - 1; i++) { const A = keys[i], B = keys[i + 1]; if (t <= B[0]) { const u = (t - A[0]) / (B[0] - A[0]), k = e2io(u); C.copy(A[1]).lerp(B[1], k); q.copy(A[2]).slerp(B[2], k); C.y += (B[3] || 0) * 4 * u * (1 - u); return; } } const L = keys[keys.length - 1]; C.copy(L[1]); q.copy(L[2]); }
const PINK = {};
for (const n of [8, 9, 5]) { const [l, T] = FLY[n], c0 = V3(PIN[n][0], .19, PIN[n][1]), rc = pitC(n); PINK[n] = [[l, c0, Q_ID], [l + .2 * T, c0.clone().lerp(rc, .3).add(V3(0, .4, 0)), rq(n * 7)], [l + T, rc, pitQ(n)]]; }
for (const n of [1, 2, 3, 4]) { const [rx, rz, dx, dz, l] = DECK[n], c0 = V3(PIN[n][0], .19, PIN[n][1]), rc = V3(rx, .06, rz), lq = lieQ(dx, dz); PINK[n] = [[l, c0, Q_ID], [l + .2, c0.clone().lerp(rc, .35).add(V3(0, .25, 0)), qSlerp(Q_ID, lq, .55)], [l + .55, rc, lq]]; }
const _a = V3(), _b = V3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), UPV = V3(0, 1, 0);
function pinPose(n, t, C, q) {
  if (SURV.includes(n)) { C.set(PIN[n][0], .19, PIN[n][1]); q.copy(Q_ID); if (t >= 1.3 && t < tl.jawOpen[0]) C.y = tY(t) + .19; return; }
  const k = NORD.indexOf(n), cell = CELLS[k], xc = PIN[cell][0], zc = PIN[cell][1];
  if (t < sK(k)) {     // knock-over, sweep, fall into pit
    if (FLY[n]) { keyPose(PINK[n], t, C, q); return; }
    keyPose(PINK[n], Math.min(t, DECK[n][4] + .55), C, q);
    if (t > tl.swRun[0]) { const zp = zBar(t) - .21; if (zp < C.z) C.z = zp; const lip = clamp((-1.0 - C.z) / .28); C.y = .06 - lip * lip * .3;
      if (t > tl.swRun[1]) { const u = seg(t, tl.swRun[1], tl.swRun[1] + .45), z0 = zBar(tl.swRun[1]) - .21, rc = pitC(n); C.set(lerp(C.x, rc.x, u), lerp(.06 - .22, rc.y, u * u), lerp(z0, rc.z, u)); q.copy(qSlerp(lieQ(DECK[n][2], DECK[n][3]), pitQ(n), u)); } else q.copy(lieQ(DECK[n][2], DECK[n][3])); }
    return; }
  const s0 = sK(k), rc = (() => { const c = pitC(n); return c; })(), qrest = pitQ(n);
  if (t < s0 + .45) { const u = seg(t, s0, s0 + .45); C.set(lerp(rc.x, 0, u), rc.y, lerp(rc.z, rc.z - .05, u)); q.copy(qSlerp(qrest, QX, u)); return; }
  if (t < s0 + 1.3) { const u = (t - s0 - .45) / .85; C.set(0, rc.y, lerp(rc.z - .05, -1.9, u)); q.copy(QX); return; }
  if (t < tA(k)) { const u = (t - s0 - 1.3) / (tA(k) - s0 - 1.3); C.set(0, lerp(PITY + .06, BELT_Y, u), lerp(-1.9, WC.z, u)); q.copy(QX); return; }
  if (t < Ttop(k)) { const a = omega * (t - tA(k)); C.set(0, WC.y - WRP * Math.cos(a), WC.z - WRP * Math.sin(a)); q.copy(QX); return; }
  if (t < Td(k)) { C.set(0, BELT_Y, tl.zTop + tl.vb * (t - Ttop(k))); q.copy(QX); return; }
  const d = t - Td(k);
  if (d < .18) { const u = e2io(d / .18); C.set(lerp(0, xc, u), BELT_Y, zc); q.copy(qSlerp(QX, Q_ID, u)); return; }
  if (d < .5) { const u = (d - .18) / .32; C.set(xc, lerp(BELT_Y, tY(t) + .19, u * u), zc); q.copy(Q_ID); return; }
  C.set(xc, t < tl.jawOpen[0] ? tY(t) + .19 : .19, zc); q.copy(Q_ID);
}
// pusher (distributor arm) keys
const PUSHK = []; { for (let k = 0; k < 7; k++) { const xc = PIN[CELLS[k]][0], sg = xc >= 0 ? 1 : -1, z = cz(CELLS[k]); PUSHK.push([Td(k) - .12, -sg * .27, z], [Td(k), -sg * .27, z], [Td(k) + .18, xc - sg * .2, z], [Td(k) + .3, -sg * .27, z]); } }
// contact events for pressure rings: [t, x, y, z, size, tableAttached]
const EVT = [[tl.hit, 0, .02, 0, .5, 0], [1.3, PIN[6][0], .254, PIN[6][1], .13, 0], [1.34, PIN[7][0], .254, PIN[7][1], .13, 0], [1.38, PIN[10][0], .254, PIN[10][1], .13, 0], [.95, .15, PITY + .03, -1.6, .35, 0]];
for (let k = 0; k < 7; k++) EVT.push([seatT(k), PIN[CELLS[k]][0], .02, PIN[CELLS[k]][1], .13, 1]); EVT.push([tl.jawOpen[0], 0, .02, -.4, .6, 0]);
const ringM = EVT.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
const dustP = mkPts(160, 0xFFE9C4, true), swarfP = mkPts(120, 0xFFD27A, true);

// ======================= labels =======================
let curT = 0, ballPos = V3();
const fixed = (x, y, z) => () => V3(x, y, z);
const LABELS = [
  { t: [.95, 1.95], x: 60, y: 330, w: 500, title: 'MECHANICAL GRIPPERS', sub: 'pin-neck clamps · 10 cells', side: 'r', anchor: () => V3(PIN[10][0], tY(curT) + .254, PIN[10][1]) },
  { t: [2.05, 3.0], x: 60, y: 330, w: 500, title: 'SWEEP BAR', sub: 'rake arm · clears the deck', side: 'r', anchor: () => V3(0, yBar(curT), zBar(curT)) },
  { t: [3.35, 5.55], x: 60, y: 330, w: 500, title: 'BALL RETURN TRACK', sub: 'lift ramp → return rails', side: 'r', anchor: () => ballPos.clone() },
  { t: [8.35, 10.7], x: 60, y: 330, w: 500, title: 'PIN ELEVATOR WHEEL', sub: 'cup carrier · 8 cups', side: 'r', anchor: fixed(0, 1.28, -2.3) },
  { t: [11.0, 13.8], x: 60, y: 330, w: 500, title: 'DISTRIBUTOR CONVEYOR', sub: 'belt + pusher arm → 10 cells', side: 'r', anchor: fixed(0, 1.85, -1.3) },
  { t: [14.15, 17.2], x: 60, y: 330, w: 500, title: '10-PIN SETTER DECK', sub: 'triangle · 12 in pin spacing', side: 'r', anchor: () => V3(0, tY(curT) + .33, -.4) },
  { t: [18.5, 24.2], x: 60, y: 330, w: 520, title: 'RESET IN ABOUT 8 SECONDS', sub: 'real cycle · shown in slow motion', side: 'r', anchor: fixed(0, .03, -.4) },
];
LABELS.forEach((L, i) => { if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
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
const CAM = [[0, 0, .8, -1.0, 8.6, .55, .12], [.55, 0, .8, -1.0, 8.2, .52, .12], [1.7, 0, .55, -.55, 2.7, .25, .17], [3.0, 0, .5, -.6, 2.4, -.25, .15],
  [3.06, .9, .65, -2.1, 3.6, -.7, .12], [5.6, 1.1, .5, -1.5, 3.9, -.9, .12], [5.66, 0, .2, -1.9, 3.3, .45, .38], [8.4, 0, .35, -2.0, 3.0, .4, .3],
  [8.46, 0, 1.25, -2.3, 3.4, -.35, .12], [10.7, 0, 1.4, -2.0, 3.4, -.3, .12], [10.76, 0, 1.8, -1.1, 3.6, .55, .22], [13.0, 0, 1.8, -.9, 3.3, -.5, .2], [13.9, 0, 1.4, -.5, 3.8, -.5, .2],
  [13.97, 0, .9, -.4, 3.3, .35, .2], [14.8, 0, .8, -.4, 3.1, .3, .2], [14.9, 0, .45, -.4, 2.3, -.25, .16], [16.3, 0, .4, -.4, 2.5, .3, .16], [17.5, 0, .45, -.4, 3.0, .35, .15],
  [17.6, 0, .8, -1.0, 6.0, -.4, .13], [20.5, 0, .7, -.9, 7.5, .1, .12], [24.6, 0, .8, -1.0, 9.2, .4, .1]];
const CUTS = [3.06, 5.66, 8.46, 10.76, 13.97];
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(56,189,248,0) 0%,rgba(160,220,255,.5) 50%,rgba(56,189,248,0) 100%)'; document.body.appendChild(wipe);
const _C = V3(), _q = new THREE.Quaternion(), _ax = V3(), _bt = V3(), _bt2 = V3();
window.renderAt = function (t) {
  curT = t; const hitT = tl.hit;
  // ---- x-ray shell ----
  const op = lerp(1, .09, seg(t, .35, 1.35)) + .5 * seg(t, 19.0, 22.0) * (1 - 0), sh = clamp(op, 0, 1);
  shellMats.forEach(m => { m.opacity = sh; m.depthWrite = sh > .95; m.transparent = true; }); shellEdges.forEach(e => e.material.opacity = (1 - sh) * .85);
  // ---- table, gears, links ----
  const s = tblS(t), phi = Math.acos(1 - 2 * s), ty = tableYof(s); table.position.y = ty;
  gears.forEach(g => { g.gB.rotation.z = -Math.PI / 2 + phi; g.gA.rotation.z = Math.PI / 2 + Math.PI / NA - phi * NB / NA; g.pin.position.set(g.sd * (GX + .0), YB - CR * Math.cos(phi), GZ - CR * Math.sin(phi)); });
  links.forEach((l, i) => { const sd = i ? 1 : -1; setRod(l, V3(sd * GX, YB - CR * Math.cos(phi), GZ - CR * Math.sin(phi)), V3(sd * .62, ty + .325, GZ)); });
  for (const n in jaws) { let g; const k = NORD.indexOf(+n) < 0 ? -1 : CELLS.indexOf(+n); if (SURV.includes(+n)) g = seg(t, tl.jawGrab[0], tl.jawGrab[1]) * (1 - seg(t, tl.jawOpen[0], tl.jawOpen[1])); else { const kk = CELLS.indexOf(+n); g = seg(t, seatT(kk) - .02, seatT(kk) + .2) * (1 - seg(t, tl.jawOpen[0], tl.jawOpen[1])); }
    const off = lerp(.095, .03, g), [x] = PIN[n]; jaws[n][0].position.x = x - off; jaws[n][1].position.x = x + off; }
  // ---- sweep bar + arms ----
  const yb = yBar(t), zb = zBar(t); sweep.position.set(0, yb, zb);
  sArms.forEach(([o, i], k) => { const sd = k ? 1 : -1, P = SPV[k], E = V3(sd * .56, yb, zb), M = P.clone().lerp(E, .45), M2 = P.clone().lerp(E, .4); setRod(o, P, M); setRod(i, M2, E); });
  // ---- elevator wheel, chain, belts ----
  const wt = Math.min(t, 14.2), psi = t < 5.8 ? omega * (5.8 - tl.t0w) : omega * (wt - tl.t0w); wheel.rotation.x = psi;
  for (let i = 0; i < chainN; i++) { chainPt(i * chainTot / chainN + (t < 5.8 ? 0 : (wt - 5.8)) * .22 * omega * 1.0, _bt); chainPt(i * chainTot / chainN + (t < 5.8 ? 0 : (wt - 5.8)) * .22 * omega * 1.0 + .01, _bt2);
    dummy.position.copy(_bt); dummy.quaternion.setFromUnitVectors(V3(0, 0, 1), _bt2.clone().sub(_bt).normalize()); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); chain.setMatrixAt(i, dummy.matrix); } chain.instanceMatrix.needsUpdate = true;
  { const tot = beltLen[0] + beltLen[1], off = .5 * (clamp(t, tl.belt0, 10.8) - tl.belt0); for (let i = 0; i < cleatN; i++) { beltPoint(i * tot / cleatN + off, _bt); dummy.position.copy(_bt).add(V3(0, .03, 0)); dummy.lookAt(dummy.position.clone().add(i * tot / cleatN + off < 99 ? V3(0, 0, 1) : V3(0, 0, 1))); const u = ((i * tot / cleatN + off) % tot); dummy.rotation.set(u < beltLen[0] ? 0 : -Math.atan2(BP[2].y - BP[1].y, Math.abs(BP[2].z - BP[1].z)) * 1 + 0, 0, 0); if (u >= beltLen[0]) dummy.rotation.x = Math.atan2(BP[2].y - BP[1].y, BP[1].z - BP[2].z) * 1 - Math.PI / 2 * 0; dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cleats.setMatrixAt(i, dummy.matrix); } cleats.instanceMatrix.needsUpdate = true; }
  { const len = CBZ1 - CBZ0, off = tl.vb * (clamp(t, 9.5, 14.6) - 9.5); for (let i = 0; i < 22; i++) { dummy.position.set(0, CBY - .003, CBZ0 + (i * .11 + off) % len); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cCl.setMatrixAt(i, dummy.matrix); } cCl.instanceMatrix.needsUpdate = true; }
  { const [, px, pz] = [0].concat(track(t, PUSHK.map(k => [k[0], k[1], k[2]]), e2io)); pusher.position.set(px, CBY + .06, pz); }
  // ---- ball ----
  { const [bx, by, bz] = track(t, BALLK, lin); ball.position.set(bx, by, bz); ballPos.set(bx, by, bz); ball.rotation.x = -bz / BALLR * .9 - bx / BALLR * 0; ball.rotation.z = bx / BALLR * .5; }
  // ---- pins ----
  for (const n in PIN) { pinPose(+n, t, _C, _q); _ax.copy(UPV).applyQuaternion(_q); pinMesh[n].quaternion.copy(_q); pinMesh[n].position.copy(_C).addScaledVector(_ax, -.19); }
  // ---- pressure rings ----
  EVT.forEach((e, i) => { const m = ringM[i], a = t - e[0]; m.material.opacity = 0; if (a < 0 || a > .45) return; const k = a / .45; m.position.set(e[1], e[2] + (e[5] ? tY(t) : 0), e[3]); m.scale.setScalar(.03 + e[4] * e2o(k)); m.material.opacity = .85 * (1 - k); });
  dustP.begin(); { const a = t - hitT; if (a > 0 && a < 1.2) for (let i = 0; i < 90; i++) { const r1 = H(i * 2.3), r2 = H(i * 3.9), r3 = H(i * 5.7), u = Math.min(a * (.6 + r1), 1.2); dustP.add((r2 - .5) * 1.0 * u, .03 + .25 * r3 * Math.min(1, a * 3) - .1 * u * u, -.1 - r1 * 1.0 * u, .03 + .03 * r2, .5 * (1 - a / 1.2)); } } dustP.end();
  swarfP.begin(); if (t > tl.swRun[0] && t < tl.swRun[1] + .3) for (let i = 0; i < 60; i++) { const u = fract(t * 3 + i / 60), r = H(i * 1.7); swarfP.add((r - .5) * 1.0, .05 + .1 * u, zb + .1 - u * .3, .02, (1 - u) * .7); } swarfP.end();
  // ---- camera ----
  const [tx, ty2, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty2 + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty2, tz); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 60}px, ${-ty2 * 10}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = CUTS[0]; for (const c of CUTS) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .85; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
