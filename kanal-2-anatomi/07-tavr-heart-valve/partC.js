
// ======================= render =======================
const ringM = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); ringM.push(m); }
const wipe = document.createElement('div'); wipe.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:4;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(45,212,191,0) 0%,rgba(125,234,217,.55) 50%,rgba(45,212,191,0) 100%)'; document.body.appendChild(wipe);
const insetEl = document.getElementById('inset'), insetFr = document.getElementById('insetFrame');
const CAM = [[0, 0, .3, -.2, 5.4, .35, .1], [1.5, 0, .2, -.2, 4.6, -.2, .15], [2.94, 0, .3, -.2, 5.0, -.35, .12], [3.06, 0, .1, -.2, 6.0, 0, .05], [5.0, 0, .1, -.2, 4.0, .25, .12], [6.9, 0, .3, -.2, 5.5, 0, .05],
  [7.0, -2.8, -3.5, 0, 9.0, 0, 0], [8.2, -2.8, 1.2, 0, 8.0, 0, 0], [9.2, -1.5, 3.7, 0, 8.0, 0, .05], [10.3, -.3, 1.8, 0, 6.5, 0, .05], [10.9, 0, .2, -.1, 4.4, .2, .1], [12.0, 0, .2, -.1, 3.9, -.2, .1], [12.8, 0, .3, -.1, 4.4, 0, .08],
  [13.5, 0, .4, -.1, 5.5, 0, .05], [13.95, 0, .4, -.1, 3.9, -.3, .1], [15.2, 0, .4, -.1, 3.6, .25, .15], [16.3, 0, .5, -.1, 4.6, 0, .08], [16.7, -1.2, 1.0, 0, 13, 0, .05], [18.5, -1.0, 1.5, 0, 12, -.25, .1],
  [19.5, 0, .3, -.2, 6.5, .3, .1], [21.6, 0, .9, 0, 5.2, -.1, .1], [22.8, -1.2, 1.0, 0, 13.5, 0, 0], [24.6, -1.2, 1.0, 0, 12.6, .08, 0]];
CAM.forEach(k => { if (k[4] < 7) k[4] *= 1.45; });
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
  shaftMesh.visible = e1 > .002; if (e1 > .002) tubeUpdate(shaftMesh, pathC, 0, Math.max(.02, uc - .5 / LC), .075);
  balloon.visible = e1 > .002; if (e1 > .002) { place(balloon, uc); const rb = lerp(.11, .78, infl); balloon.scale.set(rb, .95, rb); }
  // --- delivery capsule + frame ---
  const e2 = seg(s, 13.2, 13.8) * (1 - seg(s, 16.3, 17.3)), un = e2 * uNose0, prog = seg(s, 13.95, 16.2, x => x), capBottom = -.85 + 2.2 * prog, shift = Math.max(0, capBottom + .85);
  const vis2 = e2 > .002; capsule.visible = nose.visible = shaft2Mesh.visible = vis2;
  if (vis2) { place(nose, un, .275); place(capsule, un, .55 + 1.0 + shift); const uBack = un - (.55 + 2.0 + shift) / LC; tubeUpdate(shaft2Mesh, pathC, 0, Math.max(.02, uBack), .075); }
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
  // --- inset (gloved hand outside the body) ---
  const iv = Math.max(seg(t, 0, .25) * (1 - seg(t, 2.7, 2.95)), seg(t, 6.9, 7.2) * (1 - seg(t, 16.0, 16.3)));
  insetEl.style.opacity = iv; insetFr.style.opacity = iv;
  const ex = ext(s), tipU = lerp(uEnt, .99, ex), uh = lerp(.04, uEnt - .1, ex);
  tubeUpdate(iShaft, iCurve, uh, Math.max(uh + .02, tipU), .075);
  { const Ph = iCurve.getPointAt(uh), Th = iCurve.getTangentAt(uh), ang = Math.atan2(Th.y, Th.x); iHand.position.copy(Ph); iHand.rotation.z = ang; handle.position.copy(Ph); handle.rotation.z = ang; knob.rotation.x = 7 * Math.PI * seg(s, 13.95, 16.2) + 6 * seg(s, 10.95, 12.0); }
  // --- camera + render ---
  const [tx, ty, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  inset.visible = false; renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080, 1920); renderer.clear(); renderer.render(scene, camera);
  if (iv > .01) { inset.visible = true; const keep = []; scene.traverse(o => { if (o.isMesh || o.isPoints) { if (!(o.parent === inset || inset.children.includes(o) || isInInset(o))) { keep.push([o, o.visible]); o.visible = false; } } });
    renderer.setScissorTest(true); renderer.setViewport(640, 1260, 320, 320); renderer.setScissor(640, 1260, 320, 320); renderer.clear(); renderer.render(scene, insetCam); renderer.setScissorTest(false); renderer.setViewport(0, 0, 1080, 1920); keep.forEach(([o, v]) => o.visible = v); inset.visible = false; }
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  wipe.style.opacity = Math.max(0, 1 - Math.abs(t - 3.0) / .14) * .9; wipe.style.top = (1920 * (.5 - (t - 3.0) * 3.5) - 960) + 'px';
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
function isInInset(o) { while (o) { if (o === inset) return true; o = o.parent; } return false; }
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
