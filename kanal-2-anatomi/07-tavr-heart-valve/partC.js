
// ======================= render =======================
const ringM = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); ringM.push(m); }
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(45,212,191,0) 0%,rgba(125,234,217,.55) 50%,rgba(45,212,191,0) 100%)'; document.body.appendChild(wipe);
const CAM = [[0, -3, -13, 0, 84, -.05, .04], [.5, -3, -13, 0, 80, -.03, .04], [1.75, 0, .2, -.2, 7.5, .3, .1], [2.94, 0, .2, -.2, 7.0, -.3, .12],
  [3.06, 0, .1, -.2, 8.7, 0, .05], [5.0, 0, .1, -.2, 6.0, .25, .12], [6.9, 0, .3, -.2, 8, 0, .05],
  [7.0, -7, -39, 3, 30, .6, .15], [7.9, -6.5, -37, 2, 28, .5, .15], [9.4, 0, 0, 0, 17, 0, .05], [10.3, 0, .6, -.1, 11, .1, .08], [10.9, 0, .2, -.1, 6.4, .2, .1], [12.0, 0, .2, -.1, 5.7, -.2, .1], [12.9, 0, .3, -.1, 6.4, 0, .08],
  [12.97, -7, -39, 3, 28, .6, .15], [14.0, -7, -38.5, 3, 24, .5, .15], [14.07, 0, .4, -.1, 5.2, -.3, .1], [15.2, 0, .4, -.1, 4.9, .25, .15], [16.3, 0, .5, -.1, 6.3, 0, .08],
  [16.7, -1.2, 1.0, 0, 14, 0, .05], [18.5, -1.0, 1.5, 0, 12.5, -.25, .1], [19.5, 0, .3, -.2, 8.5, .3, .1], [21.6, 0, .9, 0, 7.5, -.1, .1], [22.8, 0, .5, 0, 14, 0, .03], [24.6, -2, -8, 0, 62, .1, .03]];
const tipV = new THREE.Vector3(), qT = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
const ext = s => Math.max(seg(s, 7.0, 10.6) * (1 - seg(s, 12.6, 13.3)), seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)));
function place(o, u, back = 0) { const p = pathC.getPointAt(clamp(u - back / LC, .001, .999)); o.position.copy(p); tanQ(clamp(u - back / LC, .001, .999), o.quaternion); }
window.renderAt = function (t) {
  const s = S(t), sys = sysF(t), op = openF(t);
  // --- anatomy pulses with the beat ---
  const pul = 1 - .045 * sys; lvMesh.scale.set(pul, 1, pul);
  // --- old calcified leaflets: stiff -> forced open by balloon -> pushed aside by frame ---
  let phi = .06 + .12 * op; phi = Math.max(phi, .9 * seg(s, 10.95, 11.7) * (1 - seg(s, 12.0, 12.6)), .3 * seg(s, 12.4, 12.9), seg(s, 14.3, 15.6));
  oldL.forEach(L => L.update(phi));
  const nO = seg(s, 15.2, 15.9); newM.opacity = nO; const nph = s >= 16 ? op : 0; newL.forEach(L => { L.update(nph); L.mesh.visible = nO > 0; });
  // --- balloon catheter ---
  const e1 = seg(s, 7.0, 10.6) * (1 - seg(s, 12.6, 13.3)), uc = e1 * uB, infl = seg(s, 10.95, 12.0) * (1 - seg(s, 12.0, 12.6));
  shaftMesh.visible = e1 > .002; if (e1 > .002) tubeUpdate(shaftMesh, pathC, 0, Math.max(.02, uc - .5 / LC), .095);
  balloon.visible = e1 > .002; if (e1 > .002) { place(balloon, uc); const rb = lerp(.11, .78, infl); balloon.scale.set(rb, .95, rb); }
  // --- delivery capsule + frame ---
  const e2 = seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)), un = e2 * uNose0, prog = seg(s, 13.95, 16.2, x => x), capBottom = -.85 + 2.2 * prog, shift = Math.max(0, capBottom + .85);
  const vis2 = e2 > .002; capsule.visible = nose.visible = shaft2Mesh.visible = vis2;
  if (vis2) { place(nose, un, .275); place(capsule, un, .55 + 1.0 + shift); const uBack = un - (.55 + 2.0 + shift) / LC; tubeUpdate(shaft2Mesh, pathC, 0, Math.max(.02, uBack), .095); }
  updFrame(capBottom, seg(s, 13.75, 13.95));
  // --- pressure ring when the frame locks into the wall ---
  ringM.forEach((r, i) => { const a = s - (16.1 + i * .22); r.material.opacity = 0; if (a < 0 || a > .5) return; const k = a / .5; r.position.set(0, .35 + .5 * i, 0); r.scale.setScalar(.6 + .55 * e2o(k)); r.material.opacity = .8 * (1 - k); });
  // --- blood cells along the flow path ---
  const n = Math.floor((t - TL.B0) / TL.TB), tau = beatTau(t), Dd = .045 * (n + seg(tau, 0, .32)) + .006 * t;
  const flowAmp = s < 13.2 ? .55 : 1, sq = s < 14.0 ? .6 : (s < 15.6 ? .35 : .08), NC = 280;
  cellP.begin(); sparkP.begin();
  for (let i = 0; i < NC; i++) { const u = fract(i / NC + Dd), p = flowCurve.getPointAt(u), T = flowCurve.getTangentAt(u), rr = (H(i * 3.7) * 2 - 1) * .8, z0 = -H(i * 5.3) * .6;
    const sqz = 1 - sq * Math.exp(-(p.y * p.y) / .12); const rad = (p.y < -.4 ? .95 : .6) * sqz;
    cellP.add(p.x - T.y * rr * rad, p.y + T.x * rr * rad, z0 * rad, .085, flowAmp * (.8 + .2 * H(i)) * seg(t, 0, .2) * (s > 7 && s < 13.2 && (p.y < 3.5 && p.x > -2.5 && p.y > -2.4 ? 1 : 1)) * (1 - .6 * (s > 7 && s < 13.2 && p.y < -.6 ? 1 : 0) * 0)); }
  if (s > 11.2 && s < 12.0) for (let i = 0; i < 40; i++) { const a = fract(s * 1.3 + H(i) ) ; const ang = H(i * 2.1) * 6.283; sparkP.add(Math.cos(ang) * (.7 + .3 * a), .2 + .8 * a * (H(i + 4) - .3), -Math.abs(Math.sin(ang)) * .8, .05, (1 - a) * .9); }
  if (s > 16 && s < 16.7) for (let i = 0; i < 60; i++) { const a = (s - 16) / .7, ang = H(i * 2.9) * 6.283; sparkP.add(Math.cos(ang) * (.75 + .1 * a), (H(i * 1.3)) * 1.4 - .1, -Math.abs(Math.sin(ang)) * .75, .05, (1 - a) * .8 * (.5 + .5 * Math.sin(i * 7 + t * 30))); }
  cellP.end(); sparkP.end();
  // --- gloved hand grips the catheter at the femoral access (main 3D scene) ---
  poseHand(.55 * Math.sin(t * 7.5) * (e1 > .005 && e1 < .99 ? 1 : 0) + 1.2 * ext(s));
  knob.rotation.x = 3 * Math.PI * seg(s, 13.0, 13.9) + 5 * Math.PI * seg(s, 13.9, 16.2) + 6 * seg(s, 10.95, 12.0);
  // --- camera + render ---
  let [tx, ty, tz, d, az, el] = track(t, CAM);
  { const w1 = seg(t, 7.6, 8.4) * (1 - seg(t, 10.0, 10.9)); if (w1 > 0) { const tp = pathC.getPointAt(clamp(uc, .001, .999)); tx = lerp(tx, tp.x, w1); ty = lerp(ty, tp.y, w1); tz = lerp(tz, tp.z, w1); } }
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  clipZ.constant = 40 * seg(d, 16, 34, x => x);
  const kf = lerp(.12, 1, seg(d, 10, 45, x => x)); fadeMats.forEach(([m, o]) => m.opacity = o * kf); glassM.uniforms.uFade.value = lerp(.35, 1, seg(d, 8, 30, x => x));
  heartGlow.material.opacity = .85 * seg(d, 22, 60, x => x);
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  { let wv = 0, tc0 = 3.0; for (const c of [3.0, 12.97, 14.04]) { const q = Math.max(0, 1 - Math.abs(t - c) / .14); if (q > wv) { wv = q; tc0 = c; } } wipe.style.opacity = wv * .9; wipe.style.top = (1920 * (.5 - (t - tc0) * 3.5) - 960) + 'px'; }
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
