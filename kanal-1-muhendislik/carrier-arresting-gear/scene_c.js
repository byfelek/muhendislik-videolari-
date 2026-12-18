// ======================= camera =======================
// keys: [t, px,py,pz, tx,ty,tz, fov]
const CAMK = [
  [3.0, -26, 142, -78, 0, 0, 33, 36], [5.0, -21, 124, -46, 0, 0, 38, 36], [6.99, -15, 104, -8, 0, 0, 46, 36],
  [7.0, 14, 3.0, -20, 0, 1.2, -3, 34], [7.8, 12, 2.0, -11, 0, .8, -.5, 32], [8.0, 11.8, 1.8, -10, 0, .6, 0, 32],
  [8.55, 12.5, .2, -4, 0, -2.6, -6, 38], [9.3, 12, -1.2, 13, 1, -4.6, -12, 40],
  [11.0, 7, -1.6, -2, 0, -4.6, -26, 42], [12.9, 5, -2.4, -8, 0, -4.6, -28, 42],
  [13.2, 2.6, -2.6, -8.0, 6.3, -4.6, -17.4, 40], [15.0, 1.4, -2.3, -9.6, 6.6, -4.6, -17.6, 40],
  [15.4, -3.5, -1.8, 7, 2, -4.6, -20, 44], [17.3, -2, -1.6, 9, 3, -4.6, -21, 46],
  [18.6, 9, 1.9, 44, 0, 1.5, 66, 36], [20.3, 13, 2.2, 68, 0, 1.5, 74, 34], [22.6, 5.5, .8, 89, -.5, 1.5, 82, 38]];
function trackCam(t) { const K = CAMK; if (t <= K[0][0]) return K[0].slice(1);
  for (let i = 0; i < K.length - 1; i++) { const A = K[i], B = K[i + 1]; if (t <= B[0]) { const k = B[0] - A[0] < .05 ? 1 : e3io((t - A[0]) / (B[0] - A[0])); return A.slice(1).map((v, j) => lerp(v, B[j + 1], k)); } }
  return K[K.length - 1].slice(1); }
function cam1(t) { const hz = hookZof(tauAt(t)), fol = Math.max(hz, 0), w = seg(t, .3, 1.3);
  return [lerp(9.0, 7.2, w), lerp(.8, 1.6, w), -5.5 + .62 * fol, 0, lerp(.7, 1.2, w), hz + lerp(1.2, 4.5, w), lerp(28, 34, seg(t, 1, 3))]; }
const SHAKES = [[.19, .06], [.30, .10], [3.89, .06], [4.0, .08], [7.89, .1], [8.0, .5], [17.3, .35], [19.1, .05]];
let curFov = 36;

// ======================= labels =======================
const _v = new THREE.Vector3();
const wpos = o => () => { o.getWorldPosition(_v); return _v.clone(); };
const LABELS = [
  { t: [.45, 1.75], x: 60, y: 470, w: 470, title: 'TAILHOOK', sub: 'steel hook · catches the wire', side: 'r', anchor: wpos(hookTipObj) },
  { t: [1.8, 2.95], x: 590, y: 470, w: 430, title: 'ARRESTING WIRE', sub: 'steel cable · stretched across deck', side: 'l', anchor: () => new THREE.Vector3(2.6, WIREY, .78 * apexZ(curT)) },
  { t: [3.35, 6.95], x: 60, y: 520, w: 560, title: '300-FOOT RUNWAY', sub: 'an airport runway is 10× longer or more', side: 'r', anchor: () => new THREE.Vector3(-31.2, .3, 39.7) },
  { t: [9.5, 12.9], x: 60, y: 430, w: 500, title: 'HYDRAULIC PISTON', sub: 'wire hauls the ram · oil resists', side: 'r', anchor: () => new THREE.Vector3(0, CYL.y, lerp(CROSS0, CROSS1, strokeF(11)) - ROD) },
  { t: [13.3, 17.2], x: 520, y: 430, w: 500, title: 'ENERGY ABSORPTION', sub: 'motion → heat in the oil', side: 'l', anchor: () => valve[1].neck.clone() },
  { t: [20.5, 22.6], x: 60, y: 520, w: 520, title: 'ZERO TO FULL STOP', sub: 'nose stops at the foul line', side: 'r', anchor: wpos(noseObj) },
];
LABELS.forEach((L, i) => { if (i + 1 < LABELS.length) L.t[1] = Math.min(L.t[1], LABELS[i + 1].t[0] - .35); });
const labelsEl = document.getElementById('labels'), linesEl = document.getElementById('lines'), NS = 'http://www.w3.org/2000/svg';
for (const L of LABELS) {
  const d = document.createElement('div'); d.className = 'lbl'; d.style.left = L.x + 'px'; d.style.top = L.y + 'px'; d.style.width = L.w + 'px'; d.innerHTML = `<b>${L.title}</b><i>${L.sub}</i>`; labelsEl.appendChild(d); L.el = d;
  L.ln = document.createElementNS(NS, 'line'); L.ln.setAttribute('stroke', '#38BDF8'); L.ln.setAttribute('stroke-width', '3'); linesEl.appendChild(L.ln);
  L.dot = document.createElementNS(NS, 'circle'); L.dot.setAttribute('r', '8'); L.dot.setAttribute('fill', '#38BDF8'); linesEl.appendChild(L.dot);
  L.halo = document.createElementNS(NS, 'circle'); L.halo.setAttribute('fill', 'none'); L.halo.setAttribute('stroke', '#38BDF8'); L.halo.setAttribute('stroke-width', '2'); linesEl.appendChild(L.halo); }
function project(v) { v.project(camera); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; }
function drawLabel(L, t) {
  const [a, b] = L.t, show = t >= a && t < b + .35;
  for (const e of [L.ln, L.dot, L.halo]) e.setAttribute('opacity', 0);
  if (!show) { L.el.style.opacity = 0; return; }
  const out = 1 - seg(t, b, b + .35, e2o), kLine = seg(t, a, a + .35, e2o), kBox = seg(t, a + .15, a + .55, e2o);
  const [ax, ay] = project(L.anchor()); const h = L.el.offsetHeight, bx = L.side === 'r' ? L.x + L.w : L.x, by = L.y + h / 2;
  L.ln.setAttribute('x1', ax); L.ln.setAttribute('y1', ay); L.ln.setAttribute('x2', lerp(ax, bx, kLine * out)); L.ln.setAttribute('y2', lerp(ay, by, kLine * out)); L.ln.setAttribute('opacity', out * (kLine > 0 ? .95 : 0));
  L.dot.setAttribute('cx', ax); L.dot.setAttribute('cy', ay); L.dot.setAttribute('opacity', out * clamp(kLine * 3));
  const ph = ((t - a) % 1.2) / 1.2; L.halo.setAttribute('cx', ax); L.halo.setAttribute('cy', ay); L.halo.setAttribute('r', 10 + 22 * ph); L.halo.setAttribute('opacity', out * (1 - ph) * .8);
  L.el.style.opacity = out * kBox; L.el.style.transform = `translateX(${(L.side === 'r' ? -1 : 1) * 30 * (1 - kBox)}px)`; }

// ======================= captions =======================
const capEl = document.getElementById('cap'); let capIdx = -2;
function drawCaptions(t) {
  const G = window.CAPS; let gi = -1;
  for (let i = 0; i < G.length; i++) { const s = G[i][0].s - .08, e = i + 1 < G.length ? Math.min(G[i + 1][0].s - .08, G[i][G[i].length - 1].e + .5) : G[i][G[i].length - 1].e + .5; if (t >= s && t < e) { gi = i; break; } }
  if (gi !== capIdx) { capIdx = gi; capEl.innerHTML = gi < 0 ? '' : '<span class="strip">' + G[gi].map((w, j) => `<span class="w" id="w${j}">${w.t}</span>`).join(' ') + '</span>'; }
  if (gi < 0) return; const g = G[gi];
  g.forEach((w, j) => { const nx = j + 1 < g.length ? g[j + 1].s : w.e + .3; document.getElementById('w' + j).className = 'w' + (t >= w.s && t < Math.max(nx, w.e) ? ' on' : ''); });
  const k = seg(t, g[0].s - .08, g[0].s + .06, e2o), st = capEl.firstChild; st.style.transform = `scale(${.92 + .08 * k})`; st.style.opacity = k; }

// ======================= runway bracket (300 ft = 91.4 m) =======================
const bracket = new THREE.Group(); scene.add(bracket); {
  const mk = (a, b) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, 1), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .95, depthWrite: false })); placeCyl(m, new THREE.Vector3(...a), new THREE.Vector3(...b)); m.scale.x = 1; m.scale.z = 1; return m; };
  const BZ0 = FOUL_Z - 91.44, BX = -24; const bar = new THREE.Mesh(new THREE.BoxGeometry(.7, .1, 91.44), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .95, depthWrite: false })); bar.position.set(BX, .16, BZ0 + 45.72);
  const t0 = new THREE.Mesh(new THREE.BoxGeometry(5, .1, .7), bar.material), t1 = t0.clone(); t0.position.set(BX + 2.2, .16, BZ0); t1.position.set(BX + 2.2, .16, FOUL_Z);
  bracket.add(bar, t0, t1); bracket.userData.bar = bar; }
// glowing ground sheet along the bracket
{ const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4, 91.44), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide })); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-24 + 2, .12, FOUL_Z - 45.72); bracket.add(sheet); }

// ======================= render =======================
const _t = new THREE.Vector3(), _p = new THREE.Vector3(), _w = new THREE.Vector3();
let lastFov = 0, curT = 0;
window.renderAt = function (t) {
  curT = t; const tau = tauAt(t), hz = hookZof(tau);
  // ---- jet ----
  const air = hz < -GEAR_DZ; jet.position.set(0, air ? Math.min(6, (-hz - GEAR_DZ) * .0612) : 0, hz);
  jetBody.rotation.x = -.1 * clamp((-hz - GEAR_DZ) / 5);
  const burn = (1 - seg(tau, .9, 2.0)) * .9 + .0; jet.userData.nd.forEach(n => n.material.opacity = (t < 3 || t > 7 && t < 17.5) ? burn * .85 : 0);
  const hu = seg(t, T_HOOKUP, T_HOOKUP + .45); hookPivot.rotation.x = .75 * hu;
  const drag = tau > 0 && tau < 2.0 && t < T_HOOKUP ? 1 : 0; jet.userData.tipHot.material.opacity = drag * (.9 - .35 * tau / 2) + (t > 17 && t < T_HOOKUP ? .0 : 0);
  jet.visible = true;
  // ---- wire ----
  const az = apexZ(t); const apex = _a.set(0, WIREY, az);
  placeCyl(wireLegs[0], new THREE.Vector3(-SLOTX, WIREY, 0), apex.clone()); placeCyl(wireLegs[1], new THREE.Vector3(SLOTX, WIREY, 0), apex.clone()); apexBall.position.copy(apex);
  wireMat.emissiveIntensity = .12 * drag * Math.min(1, .3 + 3 * clamp(speedAt(t) / .11)) * (t > 8.0 ? .5 : 1);
  // ---- crew ----
  crew.visible = t >= 17.2; if (crew.visible) { const run = crewFig[0]; const bend = seg(t, 18.7, 19.15) * (1 - seg(t, 19.55, 20.0)); run.userData.torso.rotation.x = .85 * bend; run.position.z = lerp(66.0, 66.35, seg(t, 18.4, 18.8));
    crewFig.slice(1).forEach((f, i) => { const w = Math.sin(t * 5 + i * 1.7) * .5; f.userData.arms[1].rotation.x = (t > 17.6 ? -2.5 : 0) + w * .4; f.userData.arms[0].rotation.x = (i % 2 ? -2.2 : 0) + w * .2; f.userData.arms[1].rotation.z = -.15; }); }
  // ---- x-ray state ----
  const xr = seg(t, 8.05, 8.75) * (1 - seg(t, 17.75, 18.4));
  deckTopMat.opacity = lerp(1, .17, xr); slabMat.opacity = lerp(1, .1, xr); slabMat.color.setRGB(lerp(.33, .12, xr), lerp(.36, .38, xr), lerp(.38, .62, xr)); deckTopMat.depthWrite = slabMat.depthWrite = false; deckTop.renderOrder = 3; slab.renderOrder = 2;
  xrayLines[0].material.opacity = xr * .55; xrayLines[1].material.opacity = xr * .95; hull.visible = xr < .03; bay.visible = xr > .02; sea.visible = xr < .9 || true;
  hemi.intensity = lerp(.75, .5, xr); sunL.intensity = lerp(2.6, 1.5, xr); bayLights.hemi.intensity = 1.2 * xr; bayLights.forEach(p => p.intensity = 650 * xr);
  machineFX(t, xr);
  // ---- fx ----
  sparksFX(t); smokeFX(t); shockFX(t);
  bracket.visible = t >= 3.0 && t < 7.0; const bk = seg(t, 3.0, 3.5, e2o) * (1 - seg(t, 6.9, 7.0)); bracket.children.forEach(c => { if (c.material) c.material.opacity = (c === bracket.children[3] ? .22 : .95) * bk; });
  // sea / wake motion
  seaTex.offset.set(t * .0012, t * .0035); wakeTex.offset.y = -t * .18;
  // ---- camera ----
  let c; if (window.camOv) c = window.camOv; else if (t < 3.0) c = cam1(t); else c = trackCam(t);
  _p.set(c[0], c[1], c[2]); _t.set(c[3], c[4], c[5]); let fov = c[6];
  let sx = 0, sy = 0; SHAKES.forEach(([ts, am]) => { const a = t - ts; if (a >= 0 && a < 1) { const e = am * Math.exp(-a * 9); sx += e * Math.sin(t * 131 + ts * 7); sy += e * Math.cos(t * 97 + ts * 3); } });
  const dd = _p.distanceTo(_t), shk = clamp(dd / 12, .5, 4); _p.x += sx * shk * .5; _p.y += sy * shk * .5;
  camera.position.copy(_p); camera.lookAt(_t); if (Math.abs(fov - lastFov) > 1e-4) { camera.fov = fov; camera.updateProjectionMatrix(); lastFov = fov; PSCALE = 1920 / (2 * Math.tan(fov * Math.PI / 360)); [sparkP, oilP, glintP].forEach(p => p.mat.uniforms.sc.value = PSCALE); }
  camera.updateMatrixWorld();
  // sun follows the action
  const fx = _t.x, fz = _t.z, fy = Math.max(0, _t.y); sunL.target.position.set(fx, 0, fz); sunL.position.set(fx + 22, 36, fz + 16); sunL.target.updateMatrixWorld();
  const ext = clamp(dd * .5, 18, 70); Object.assign(sunL.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sunL.shadow.camera.far = 140; sunL.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  // sky horizon follows pitch
  const dir = _w.copy(_t).sub(_p), pitch = Math.atan2(-dir.y, Math.hypot(dir.x, dir.z)); const yh = 960 - Math.tan(pitch) * PSCALE; const ty = clamp(yh + 80 - HORIZON_Y, -640, 420);
  const bgEl = document.getElementById('bg'); bgEl.style.transform = `translateY(${ty}px)`; bgEl.style.filter = `brightness(${lerp(1, .38, xr)}) saturate(${lerp(1, .7, xr)})`;
  // ---- overlays ----
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .04, .25) * (1 - seg(t, 2.85, 3.15)); hk.style.transform = `translateY(${16 * (1 - seg(t, .04, .35, e2o))}px)`;
  document.getElementById('chip').style.opacity = seg(t, 8.6, 9.0) * (1 - seg(t, 16.9, 17.25));
  document.getElementById('note').style.opacity = seg(t, DUR - 1.6, DUR - 1.3);
  const fl = Math.max(seg(t, 6.9, 7.0, lin) * (1 - seg(t, 7.0, 7.32, lin)) * .95, (t > 7.99 && t < 8.2 ? (1 - seg(t, 8.0, 8.2, lin)) * .4 : 0)); document.getElementById('flash').style.opacity = fl;
  document.getElementById('vignette').style.opacity = lerp(1, 1.15, xr);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
