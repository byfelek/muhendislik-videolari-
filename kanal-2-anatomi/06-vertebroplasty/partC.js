
// ======================= render =======================
const ringM = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0x9FF3E6, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); ringM.push(m); }
const RING_T = [.2, .85, 8.5], CHIP_T = [.12, .4, .75], ENTRY = new THREE.Vector3(1.0, .52, -.5);
const cB = [.34, .42, .4], cC = [1.0, .95, .8], cH = [.78, .94, 1.25], tc = new THREE.Color();
window.renderAt = function (t) {
  const R = RF(t), hardK = seg(t, TL.hard[0], TL.hard[1], x => x), Rh = hardK * 1.75, frac = clamp((R - .08) / 1.12);
  // ---- needle / syringe rig (gloved hand pushes, injects, then retracts out of frame) ----
  rig.position.copy(CC).addScaledVector(DIR, retractRig(t)); rig.position.y += .003 * Math.sin(t * 40) * (t < TL.wd[0] ? 1 : 0); rig.updateMatrixWorld(true);
  const head = 2.40 - .45 * frac; plunger.position.x = head; syrFill.position.x = (1.78 + head) / 2; syrFill.scale.y = Math.max(.02, head - 1.78);
  thumb.userData.bx = thumb.userData.bx ?? thumb.position.x; thumb.position.x = thumb.userData.bx + (head - 2.4);
  const tip = rig.localToWorld(new THREE.Vector3(0, 0, 0)), inj = t >= TL.inj0 && t < TL.wd[0];
  // ---- cement blobs ----
  const Lx = Math.max(-.97, CC.x - R), Rx = Math.min(.93, CC.x + R), xm = (Lx + Rx) / 2, sx = Math.max(.02, (Rx - Lx) / 2), sy = Math.max(.02, Math.min(R, hAt(true, xm) * .93)), sz = Math.max(.02, Math.min(R, .47));
  for (const b of [blobF, blobH]) { b.position.set(xm, 0, -.5); b.scale.set(sx, sy, sz); }
  fluidM.opacity = .42 * (1 - hardK * .75); hardM.opacity = .8 * hardK; hardM.emissiveIntensity = .5 + 1.2 * Math.sin(Math.PI * clamp(hardK * 1.05)); blobF.visible = t > .25; blobH.visible = hardK > 0;
  // ---- trabecular lattice of the crushed vertebra: cement colours / thickens the web ----
  VC.rods.forEach((q, i) => { const dx = (q.m.x - CC.x) * .9, dy = (q.m.y - CC.y) * 1.1, dz = q.m.z - CC.z, d = Math.hypot(dx, dy, dz) + q.n * .3;
    let cov = clamp((R * 1.05 - d) / .14); if (q.m.x > .95) cov = 0; const hd = clamp((Rh - d) / .25) * cov;
    const r0 = lerp(lerp(cB[0], cC[0], cov), cH[0], hd), g0 = lerp(lerp(cB[1], cC[1], cov), cH[1], hd), b0 = lerp(lerp(cB[2], cC[2], cov), cH[2], hd);
    dummy.position.copy(q.m); dummy.quaternion.copy(q.quat); const rr = .011 + .03 * cov; dummy.scale.set(rr, q.L, rr); dummy.updateMatrix(); VC.im.setMatrixAt(i, dummy.matrix); VC.im.setColorAt(i, tc.setRGB(r0, g0, b0)); });
  VC.im.instanceMatrix.needsUpdate = true; VC.im.instanceColor.needsUpdate = true;
  // ---- fracture cracks: pulse under load, calm once cement fills ----
  updCracks(seg(t, 0, .6, x => x), t >= 3.4 && t < 8.3 ? .5 + .5 * Math.sin(t * 10) : .2, (t >= 5.5 && t < 8.3 ? 1.4 : 1) * (1 - seg(R, .7, 1.1) * .75) * (1 - hardK));
  // ---- shield at the posterior wall ----
  shield.material.opacity = seg(t, 12.6, 13.6) * (1 - seg(t, 16.3, 17.2)) * (.28 + .16 * Math.sin(t * 7)); shield.scale.set(1, .6 + .4 * seg(t, 12.6, 13.6), 1);
  // ---- particles ----
  jetP.begin(); lumenP.begin(); if (inj) { const k = 1 - .7 * seg(R, .45, 1);
    for (let i = 0; i < 100; i++) { const u = fract(t * 2.6 + i / 100), a = H(i * 2.7) * 6.283, e = H(i * 5.1) * .9; jetP.add(tip.x + Math.cos(a) * Math.cos(e) * u * .45 * (1 + R * .3), tip.y + Math.sin(e) * u * .35, tip.z + Math.sin(a) * Math.cos(e) * u * .3, .045 + .05 * u, .75 * (1 - u) * k); }
    for (let i = 0; i < 40; i++) { const u = fract(t * 2.2 + i / 40); const p = rig.localToWorld(new THREE.Vector3(1.55 * (1 - u), (H(i) - .5) * .03, (H(i + 3) - .5) * .03)); lumenP.add(p.x, p.y, p.z, .05, .9); } }
  jetP.end(); lumenP.end();
  chipP.begin(); CHIP_T.forEach((bt, bi) => { const a = t - bt; if (a < 0 || a > 1) return; for (let j = 0; j < 8; j++) { const r1 = H(bi * 31 + j), r2 = H(bi * 17 + j + 2), r3 = H(bi * 13 + j + 5); chipP.add(ENTRY.x + (r1 - .3) * .9 * a, ENTRY.y + (1.4 + 1.6 * r2) * a - 3.2 * a * a, ENTRY.z + (r3 - .5) * .4 * a, .04, 1 - a); } }); chipP.end();
  ringM.forEach((r, i) => { r.material.opacity = 0; const a = t - RING_T[i]; if (a < 0 || a > .45) return; const k = a / .45; r.position.copy(tip).add(new THREE.Vector3(0, 0, .3)); r.scale.setScalar(.12 + .55 * e2o(k)); r.material.opacity = .85 * (1 - k); });
  sparkP.begin(); if (hardK > 0 && hardK < 1.2) for (let i = 0; i < 220; i++) { const a = H(i * 1.9) * 6.283, e = (H(i * 2.9) - .5) * 2, rr = Rh * (.8 + .35 * H(i * 4.3)); const px = clamp(CC.x + Math.cos(a) * Math.sqrt(1 - e * e) * rr * .95, -.95, .92), py = clamp(e * rr * .6, -.5, .5), pz = clamp(-.5 + Math.sin(a) * Math.sqrt(1 - e * e) * rr * .5, -1.0, -.05);
    sparkP.add(px, py, pz, .045, (.5 + .5 * Math.sin(t * 18 + i * 3)) * .9 * Math.sin(Math.PI * clamp(hardK))); } sparkP.end();
  pulseP.begin(); for (let i = 0; i < 40; i++) { const u = fract(t * .6 + i / 40); pulseP.add(1.5, lerp(-3.6, 3.6, u), -.05, .09, .75 * Math.sin(Math.PI * u)); } pulseP.end();
  loadA.begin(); { const act = seg(t, 3.0, 3.6) * (1 - seg(t, 16.4, 17.4)); if (act > 0) for (let i = 0; i < 150; i++) { const x0 = -.95 + 1.9 * H(i * 3.3), z = -.5 + (H(i * 7.1) - .5) * .7, u = fract(t * .45 + H(i)), y = 3.4 - u * 6.8, conv = Math.exp(-(y * y) / .2);
      loadA.add(lerp(x0, .1 + (H(i * 5) - .5) * .3, conv * .8) + (H(i + 9) - .5) * .12 * conv * Math.sin(t * 40 + i), y, z, .06, act * .85 * (.35 + .65 * conv)); } } loadA.end();
  loadG.begin(); { const act = seg(t, 20.6, 21.2); if (act > 0) for (let i = 0; i < 150; i++) { const x0 = -.95 + 1.9 * H(i * 3.3), z = -.5 + (H(i * 7.1) - .5) * .7, u = fract(t * .55 + H(i)), y = 3.4 - u * 6.8; loadG.add(x0, y, z, .06, act * .85); } } loadG.end();
  arrows.forEach(({ g, m }, i) => { const vis = seg(t, 3.0, 3.5), k = seg(t, 18, 20.7); m.color.setRGB(lerp(1, .17, k), lerp(.7, .83, k), lerp(.28, .75, k)); m.opacity = vis * .9; g.visible = vis > 0;
    g.position.y = 3.05 + .1 * Math.sin(t * (t < 18 ? 9 : 3) + i) - (t < 18 ? .1 * (.5 + .5 * Math.sin(t * 9 + i)) : 0); });
  // ---- camera ----
  const [tx, ty, tz, d, az, el] = track(t, CAM);
  camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
  renderer.render(scene, camera);
  document.getElementById('bg').style.transform = `translate(${-az * 70}px, ${-ty * 12}px)`;
  const hk = document.getElementById('hook'); hk.style.opacity = seg(t, .05, .3) * (1 - seg(t, 2.6, 3.0)); hk.style.transform = `translateY(${16 * (1 - seg(t, .05, .4, e2o))}px)`;
  document.getElementById('note').style.opacity = seg(t, DUR - 1.5, DUR - 1.2);
  LABELS.forEach(L => drawLabel(L, t)); drawCaptions(t); };
window.DUR = DUR;
renderAt(+(new URLSearchParams(location.search).get('t') || 0));
window.ready = true;
