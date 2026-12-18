// ======================= arrest timeline (single source of truth) =======================
const V0 = 67, DEC = 33.5, GEAR_DZ = 7.5, SLOW_T0 = 8.0, SLOW_LEN = 9.3, STOP_T = SLOW_T0 + SLOW_LEN;   // stop at 17.3 s
const T_CONTACT = [0.30, 4.0, 8.0];       // hook meets wire (beat 1 hook shot, beat 2 runway view, beat 3 re-hook)
const T_RETRACT0 = 19.5, T_HOOKUP = 19.1;
// beat-1 time warp: real-time approach -> slow-mo on the catch -> fast finish   [t, tau]
const WARP1 = [[0, -.3], [.3, 0], [1.9, .7], [2.9, 2.0], [3.0, 2.0]];
function warp(t) { for (let i = 0; i < WARP1.length - 1; i++) { const A = WARP1[i], B = WARP1[i + 1]; if (t <= B[0]) return lerp(A[1], B[1], (t - A[0]) / (B[0] - A[0])); } return 2; }
function tauAt(t) {
  if (t < 3.0) return warp(t);
  if (t < 7.0) return t - 4.0;
  if (t < SLOW_T0) return t - 8.0;
  if (t < STOP_T) return (t - SLOW_T0) / SLOW_LEN * 2;
  return 2.0;
}
const dist = tau => { const u = clamp(tau, 0, 2); return V0 * u - .5 * DEC * u * u; };
const hookZof = tau => tau < 0 ? V0 * tau : dist(tau);
const LEG0 = Math.hypot(SLOTX, 0), legLen = z => Math.hypot(SLOTX, Math.max(0, z)) - SLOTX, LMAX = legLen(dist(2));
// wire apex z (retraction after release)
function apexZ(t) { const hz = hookZof(tauAt(t)); if (t < T_RETRACT0) return Math.max(0, hz); const k = seg(t, T_RETRACT0, T_RETRACT0 + .75, k => k * k * (3 - 2 * k)); return lerp(dist(2), 0, k); }
// fraction of the arrest stroke (0..1) used by the underdeck machine
const strokeF = t => clamp(legLen(apexZ(t)) / LMAX);
const speedAt = t => { const d = .04; return (strokeF(t) - strokeF(t - d)) / d; };

// ======================= particles =======================
class PB {
  constructor(n, color, additive = true) { this.n = n; this.i = 0; this.pos = new Float32Array(n * 3); this.sz = new Float32Array(n); this.al = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.sz, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(this.al, 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { col: { value: new THREE.Color(color) }, sc: { value: PSCALE } },
      vertexShader: 'attribute float size; attribute float alpha; varying float vA; uniform float sc; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = clamp(size*sc/(-mv.z), 1.0, 220.0); vA = alpha; gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'varying float vA; uniform vec3 col; void main(){ float r = length(gl_PointCoord-0.5)*2.0; float a = smoothstep(1.0,0.0,r); gl_FragColor = vec4(col*(0.6+0.8*a), a*vA); }' });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; scene.add(this.pts); }
  begin() { this.i = 0; }
  add(x, y, z, s, a) { if (this.i >= this.n) return; const k = this.i++; this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z; this.sz[k] = s; this.al[k] = a; }
  end() { for (let k = this.i; k < this.n; k++) this.al[k] = 0; const g = this.pts.geometry; g.attributes.position.needsUpdate = g.attributes.size.needsUpdate = g.attributes.alpha.needsUpdate = true; }
}
const sparkP = new PB(1400, 0xFFC25A), oilP = new PB(420, 0xFF7B22), glintP = new PB(260, 0xFFE9B0);
const smokeSp = []; for (let i = 0; i < 44; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xE6E8EA, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); smokeSp.push(s); }
const ringShock = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 64), new THREE.MeshBasicMaterial({ color: 0xBFE8FF, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
ringShock.rotation.x = -Math.PI / 2; ringShock.position.y = .1; scene.add(ringShock);
const flashSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xFFE2A8, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); scene.add(flashSp);

const hookPosAt = t => new THREE.Vector3(0, .12, hookZof(tauAt(t)) * (t >= T_RETRACT0 ? 0 : 1) + (t >= T_RETRACT0 ? 0 : 0));
// spark groups: emitted at the hook tip while it drags on the deck
const SPARKG = [{ t0: .38, t1: 2.9, rate: 460, life: .65, v: 1 }, { t0: 4.04, t1: 5.95, rate: 170, life: .6, v: 1 }, { t0: 8.0, t1: 9.0, rate: 150, life: 1.1, v: .55 }, { t0: 9.0, t1: 17.2, rate: 22, life: 1.4, v: .3 }];
const hzNow = t => hookZof(tauAt(t));
function sparksFX(t) {
  sparkP.begin(); glintP.begin();
  SPARKG.forEach((G, gi) => { if (t < G.t0) return; const kmin = Math.max(0, Math.ceil((t - G.life - G.t0) * G.rate)), kmax = Math.min(Math.floor((G.t1 - G.t0) * G.rate), Math.floor((t - G.t0) * G.rate));
    for (let k = kmin; k <= kmax; k++) { const ti = G.t0 + k / G.rate, a = t - ti; if (a < 0 || a > G.life) continue; const r1 = H(k * 7.1 + gi * 101), r2 = H(k * 3.3 + gi * 57), r3 = H(k * 5.9 + gi * 29), r4 = H(k * 1.7 + gi * 13);
      const hz = hzNow(ti), vz = (-3 - 9 * r1) * G.v + (hz < 70 ? 0 : 0), vx = (r2 - .5) * 15 * G.v, vy = (1.5 + 7 * r3) * G.v, ag = 9.8 * G.v * G.v + 1.5; const al = a / G.life; const age = a;
      let y = .14 + vy * age - .5 * ag * age * age; let bounce = 0; if (y < .03) { y = .03 + Math.abs(y) * .25; bounce = 1; }
      const x = (r4 - .5) * .3 + vx * age, z = hz + vz * age + 4 * age * (1 - G.v) * 0;
      sparkP.add(x, y, z, .06 + .1 * r4, (1 - al) * (1 - al) * .95); if (r1 > .55) glintP.add(x, y, z, .18, (1 - al) * .5); } });
  sparkP.end(); glintP.end(); }

function smokeFX(t) {
  let n = 0; smokeSp.forEach(s => s.visible = false);
  [.19, 3.89, 7.89].forEach((td, ei) => { const a = t - td; if (a < 0 || a > 2.0) return; for (const s of [-1, 1]) for (let j = 0; j < 7 && n < smokeSp.length; j++) { const r1 = H(ei * 50 + j * 7 + (s > 0 ? 3 : 9)), r2 = H(ei * 31 + j * 5 + 1), sp = smokeSp[n++], k = a / 2.0;
    sp.visible = true; sp.position.set(s * 1.7 + (r1 - .5) * 1.2 + (r1 - .5) * 3 * a, .35 + 1.8 * a * (.5 + r2) * (1 - .3 * a), (r2 - .5) * 2 + 14 * a * (.4 + r1 * .2) * (1 - k));
    sp.scale.setScalar(1.4 + 6 * k * (.6 + r2)); sp.material.opacity = .5 * Math.pow(1 - k, 1.6) * clamp(a / .05); sp.material.rotation = r1 * 6 + a * .3; } }); }

function shockFX(t) {
  let best = 0, bd = 9; T_CONTACT.forEach((tc, i) => { const a = t - tc; if (a >= 0 && a < .9) { bd = a; best = i + 1; } });
  const big = best === 3 ? 1 : best ? .55 : 0; if (!best) { ringShock.material.opacity = 0; flashSp.material.opacity = 0; return; }
  const k = bd / (best === 3 ? .8 : .55); ringShock.scale.setScalar(.5 + (best === 3 ? 26 : 10) * e2o(clamp(k))); ringShock.position.z = hzNow(T_CONTACT[best - 1]) * 0; ringShock.material.opacity = big * .9 * (1 - clamp(k));
  flashSp.position.set(0, .6, 0); flashSp.scale.setScalar((best === 3 ? 7 : 3.5) * (.6 + e2o(clamp(bd / .3)))); flashSp.material.opacity = big * Math.max(0, 1 - bd / .25); }

// ======================= underdeck machine =======================
const machine = new THREE.Group(); scene.add(machine);
const CYL = { x: 0, y: -4.6, z0: -40, z1: -16, R: 2.2 }, SHEAVE = { cx: 10.4, cy: -3.0, R: 1.6 }, CROSS0 = -14, CROSS1 = -4, ROD = 24;
const mSteel = steel(0x8d9aa8, { roughness: .35 }), mChrome = steel(0xe3e8ee, { roughness: .12, metalness: 1 }), mIron = steel(0x59636e, { roughness: .5 });
const mGlassC = new THREE.MeshPhysicalMaterial({ color: 0xa8d0ff, transparent: true, opacity: .16, roughness: .05, metalness: 0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2 });
const mOil = new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff5a00, emissiveIntensity: .7, transparent: true, opacity: .55, roughness: .3, depthWrite: false });
const mOilRear = new THREE.MeshStandardMaterial({ color: 0xc66a14, emissive: 0x7a2c00, emissiveIntensity: .35, transparent: true, opacity: .3, roughness: .3, depthWrite: false });
const zaxis = (m) => { m.rotation.x = Math.PI / 2; return m; };
// hydraulic cylinder
const cylMid = (CYL.z0 + CYL.z1) / 2, cylLen = CYL.z1 - CYL.z0;
{ const shell = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R, CYL.R, cylLen, 56, 1, true), mGlassC)); shell.position.set(CYL.x, CYL.y, cylMid); machine.add(shell);
  const capF = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R + .35, CYL.R + .35, 1.2, 48), mIron)); capF.position.set(0, CYL.y, CYL.z1 + .6); machine.add(capF);
  const capR = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R + .35, CYL.R + .35, 1.4, 48), mIron)); capR.position.set(0, CYL.y, CYL.z0 - .7); machine.add(capR);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(CYL.R + .12, .13, 10, 48), mSteel); r.position.set(0, CYL.y, CYL.z0 + 2 + i * 4.1); machine.add(r); }
  for (const a of [0, 1, 2, 3]) { const tb = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, cylLen + 2.6, 10), mChrome)); tb.position.set(Math.cos(a * 1.571 + .785) * (CYL.R + .75), CYL.y + Math.sin(a * 1.571 + .785) * (CYL.R + .75), cylMid + .3); machine.add(tb); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, .6, cylLen + 4), mIron); base.position.set(0, bayFloor + .3, cylMid); machine.add(base);
  for (const z of [-38, -28, -18]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 2.2), mIron); sp.position.set(0, bayFloor + 1.6, z); machine.add(sp); } }
const oilFront = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R - .08, CYL.R - .08, 1, 40), mOil)); machine.add(oilFront);
const oilRear = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R - .08, CYL.R - .08, 1, 40), mOilRear)); machine.add(oilRear);
const pistonHead = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(CYL.R - .05, CYL.R - .05, .9, 48), mSteel)); machine.add(pistonHead);
const pistonSeal = new THREE.Mesh(new THREE.TorusGeometry(CYL.R - .06, .1, 10, 48), new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff6a00, emissiveIntensity: .9 })); machine.add(pistonSeal);
const rodM = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1, 28), mChrome)); machine.add(rodM);
// crosshead + moving sheaves
const cross = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 1.6), mSteel); cross.add(b);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .5, 28), mIron); w.rotation.x = Math.PI / 2; w.position.set(s * 1.2, 0, 0); cross.add(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .7, 12), mChrome); hub.rotation.x = Math.PI / 2; hub.position.set(s * 1.2, 0, 0); cross.add(hub); }
  machine.add(cross); }
// fixed deck sheaves
const sheaves = [-1, 1].map(s => { const g = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(SHEAVE.R, .24, 14, 40), mSteel); g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .8, 16), mChrome); hub.rotation.x = Math.PI / 2; g.add(hub);
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(SHEAVE.R * 2 - .3, .16, .22), mIron); sp.rotation.z = i * Math.PI / 6; g.add(sp); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(SHEAVE.R, 32), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: .07, side: THREE.DoubleSide })); g.add(disc);
  g.position.set(s * SHEAVE.cx, SHEAVE.cy, 0); machine.add(g);
  const brk = new THREE.Mesh(new THREE.BoxGeometry(.5, 3.4, 1.3), mIron); brk.position.set(s * SHEAVE.cx, SHEAVE.cy + 1.7 - .3, -.9); machine.add(brk);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 1.9, 10), mChrome); axle.rotation.x = Math.PI / 2; axle.position.set(s * SHEAVE.cx, SHEAVE.cy, 0); machine.add(axle);
  return g; });
// purchase-cable legs (rebuilt per frame)
const legMesh = [null, null]; const cableMat = steel(0xe9edf0, { roughness: .25 }); cableMat.emissive = new THREE.Color(0xff6a1a); cableMat.emissiveIntensity = 0;
function legPath(s, zc) { const cp = new THREE.CurvePath(); const pts = [new THREE.Vector3(s * (SHEAVE.cx + SHEAVE.R), WIREY, 0), new THREE.Vector3(s * (SHEAVE.cx + SHEAVE.R), SHEAVE.cy, 0)];
  for (let i = 1; i <= 8; i++) { const ph = -i / 8 * Math.PI / 2; pts.push(new THREE.Vector3(s * (SHEAVE.cx + SHEAVE.R * Math.cos(ph)), SHEAVE.cy + SHEAVE.R * Math.sin(ph), 0)); }
  pts.push(new THREE.Vector3(s * 1.2, SHEAVE.cy - SHEAVE.R, zc)); for (let i = 0; i < pts.length - 1; i++) cp.add(new THREE.LineCurve3(pts[i], pts[i + 1])); return cp; }
// valves, pipes, accumulators (mirrored)
const valve = []; const OILPATH = [];
{ for (const s of [-1, 1]) { const g = new THREE.Group(); const vz = -17.4, vy = CYL.y;
    const port = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1.6, 20), mIron); port.rotation.z = Math.PI / 2; port.position.set(s * 2.9, vy, vz); g.add(port);
    const hous = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6.2, 36, 1, true), mGlassC); hous.rotation.z = Math.PI / 2; hous.position.set(s * 6.3, vy, vz); g.add(hous);
    for (const x of [3.2, 9.4]) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .5, 30), mIron); fl.rotation.z = Math.PI / 2; fl.position.set(s * x, vy, vz); g.add(fl); }
    const pr = [[.12, -2.8], [.55, -1.9], [.95, -.7], [.95, .7], [.55, 1.9], [.12, 2.8]].map(p => new THREE.Vector2(p[0], p[1])); const pg = new THREE.LatheGeometry(pr, 28); pg.rotateZ(Math.PI / 2);
    const pin = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0x7a6252, metalness: .8, roughness: .35, emissive: 0xff3a00, emissiveIntensity: 0 })); pin.position.set(s * 6.3, vy, vz); g.add(pin);
    const vOil = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 6.0, 30), mOil); vOil.rotation.z = Math.PI / 2; vOil.position.set(s * 6.3, vy, vz); g.add(vOil);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.8, 20), mIron); pipe.rotation.z = Math.PI / 2; pipe.position.set(s * 10.6, vy, vz); g.add(pipe);
    const elb = new THREE.Mesh(new THREE.SphereGeometry(.62, 16, 12), mIron); elb.position.set(s * 12, vy, vz); g.add(elb);
    const pipe2 = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 3.6, 20), mIron)); pipe2.position.set(s * 12, vy, vz - 1.8); g.add(pipe2);
    // accumulator
    const acc = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 13, 40, 1, true), mGlassC)); acc.position.set(s * 12, vy, -27.5); g.add(acc);
    for (const z of [-21, -34]) { const cap = zaxis(new THREE.Mesh(new THREE.SphereGeometry(1.95, 24, 14, 0, 6.3, 0, Math.PI / 2), mIron)); cap.position.set(s * 12, vy, z); cap.rotation.x = z > -25 ? -Math.PI / 2 : Math.PI / 2; g.add(cap); }
    const accOil = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1, 32), mOil.clone())); g.add(accOil);
    const accGas = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1, 32), new THREE.MeshStandardMaterial({ color: 0x66b8ff, transparent: true, opacity: .22, emissive: 0x2a6aa8, emissiveIntensity: .4, depthWrite: false }))); g.add(accGas);
    const flt = zaxis(new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.82, .5, 32), mChrome)); g.add(flt);
    const lbl = new THREE.Mesh(new THREE.BoxGeometry(.4, 1.4, 4), mSteel); lbl.position.set(s * 12, bayFloor + .7, -27.5); g.add(lbl); machine.add(g);
    valve.push({ s, pin, accOil, accGas, flt, neck: new THREE.Vector3(s * 6.3, vy, vz) });
    OILPATH.push([new THREE.Vector3(s * 2.0, vy, vz), new THREE.Vector3(s * 9.4, vy, vz), new THREE.Vector3(s * 12, vy, vz), new THREE.Vector3(s * 12, vy, -23.5)]); } }
// pressure rings (pistons front chamber -> valves)
const pRings = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(CYL.R - .15, .12, 10, 56), new THREE.MeshBasicMaterial({ color: 0xFF6A1E, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); machine.add(m); pRings.push(m); }
const nRings = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 8, 36), new THREE.MeshBasicMaterial({ color: 0xFF7A28, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.y = Math.PI / 2; machine.add(m); nRings.push({ m, s, i }); }
const neckGlow = valve.map(v => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xFF7A1A, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); sp.position.copy(v.neck); machine.add(sp); return sp; });
const pistonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xFF9A3A, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); machine.add(pistonGlow);

function machineFX(t, xr) {
  machine.visible = xr > .02; if (!machine.visible) { oilP.begin(); oilP.end(); return; }
  const f = strokeF(t), vel = clamp(speedAt(t) / .11), heat = Math.pow(f, .7) * (t < T_RETRACT0 ? 1 : 0) * .85 + (t >= SLOW_T0 ? .15 : 0);
  const zc = lerp(CROSS0, CROSS1, f), zp = zc - ROD, legL = legLen(apexZ(t));
  cross.position.set(0, SHEAVE.cy - SHEAVE.R, zc);
  [-1, 1].forEach((s, i) => { if (legMesh[i]) { machine.remove(legMesh[i]); legMesh[i].geometry.dispose(); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(legPath(s, zc), 90, .1, 7, false), cableMat); m.castShadow = false; machine.add(m); legMesh[i] = m; });
  cableMat.emissiveIntensity = .5 * heat * vel;
  sheaves.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * legL / SHEAVE.R * .5 * (i ? 1 : -1) * -1; });
  pistonHead.position.set(0, CYL.y, zp); pistonSeal.position.set(0, CYL.y, zp + .45); const rl = zc - (zp + .45); rodM.scale.y = rl; rodM.position.set(0, CYL.y, (zc + zp + .45) / 2);
  const fz0 = zp + .45, fz1 = CYL.z1 - .02, fl = fz1 - fz0; oilFront.scale.y = Math.max(.01, fl); oilFront.position.set(0, CYL.y, (fz0 + fz1) / 2);
  const rz0 = CYL.z0 + .02, rz1 = zp - .45; oilRear.scale.y = Math.max(.01, rz1 - rz0); oilRear.position.set(0, CYL.y, (rz0 + rz1) / 2);
  mOil.color.setRGB(1, lerp(.62, .3, heat), lerp(.18, .06, heat)); mOil.emissive.setRGB(1, lerp(.36, .1, heat), 0); mOil.emissiveIntensity = lerp(.55, 1.5, heat) * (1 + .25 * vel); mOil.opacity = lerp(.45, .72, heat);
  pistonGlow.position.set(0, CYL.y, zp + 1.2); pistonGlow.scale.setScalar(5 + 5 * vel); pistonGlow.material.opacity = (.25 + .5 * vel) * Math.min(1, xr);
  // pressure waves from the piston face toward the valves
  const zf0 = zp + .55, zf1 = CYL.z1 - .4;
  pRings.forEach((m, j) => { const ph = fract(f * 22 + j / pRings.length), z = lerp(zf0, zf1, ph); m.position.set(0, CYL.y, z); const sc = 1 + .05 * Math.sin(ph * 9); m.scale.set(sc, sc, 1);
    m.material.opacity = vel * (1 - ph) * Math.min(1, ph * 10) * .95 * Math.min(1, xr); m.material.color.setRGB(1, lerp(.5, .26, heat), lerp(.16, .05, heat)); });
  nRings.forEach(({ m, s, i }) => { const ph = fract(f * 16 + i / 4); m.position.set(s * (6.3 + (ph - .5) * 5.4), CYL.y, -17.4); const rr = .5 + 1.05 * (1 - Math.abs(ph - .5) * 2); m.scale.set(rr, rr, rr); m.material.opacity = vel * Math.sin(ph * Math.PI) * .9 * Math.min(1, xr); });
  valve.forEach((v, i) => { v.pin.material.emissiveIntensity = (.1 + .9 * heat) * (.5 + .5 * vel); neckGlow[i].scale.setScalar(2.4 + 2.4 * vel + 1.5 * heat); neckGlow[i].material.opacity = (.1 + .4 * vel) * Math.min(1, xr) * (.5 + .5 * heat);
    const fz = lerp(-23.2, -31.2, f); v.flt.position.set(v.s * 12, CYL.y, fz); const o0 = -21.2, o1 = fz + .3; v.accOil.scale.y = Math.max(.01, o0 - o1); v.accOil.position.set(v.s * 12, CYL.y, (o0 + o1) / 2);
    const g0 = fz - .3, g1 = -33.7; v.accGas.scale.y = Math.max(.01, g0 - g1); v.accGas.position.set(v.s * 12, CYL.y, (g0 + g1) / 2); v.accOil.material.color.copy(mOil.color); v.accOil.material.emissive.copy(mOil.emissive); v.accOil.material.emissiveIntensity = mOil.emissiveIntensity * .8; });
  // oil flow particles
  oilP.begin(); const PN = 100;
  OILPATH.forEach((P, pi) => { const L = [P[0].distanceTo(P[1]), P[1].distanceTo(P[2]), P[2].distanceTo(P[3])], T = L[0] + L[1] + L[2];
    for (let k = 0; k < PN; k++) { let u = fract(H(k * 1.3 + pi * 17) + f * 14) * T, seg = 0; while (seg < 2 && u > L[seg]) { u -= L[seg]; seg++; } const a = P[seg], b = P[seg + 1], w = u / L[seg];
      const neck = Math.exp(-Math.pow((lerp(a.x, b.x, w) - (pi ? -6.3 : 6.3)) / 1.4, 2)) * (seg === 1 ? 1 : 0); const jit = (1 - neck * .8) * .55;
      oilP.add(lerp(a.x, b.x, w) + (H(k * 3.1) - .5) * jit * (seg === 1 ? 0 : 1), a.y + (H(k * 5.7 + pi) - .5) * jit, lerp(a.z, b.z, w) + (H(k * 2.3 + pi) - .5) * jit * (seg === 1 ? 1 : 0), .16 + .22 * neck, (.35 + .65 * neck) * vel * Math.min(1, xr)); } });
  oilP.end();
  bayLights.warm.position.set(0, CYL.y, -17.5); bayLights.warm.intensity = (80 + 1100 * heat * (.4 + .6 * vel)) * xr;
}
