
// ======================= helpers =======================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), dummy = new THREE.Object3D(), tmpV = new THREE.Vector3();
const qAxis = (x, y, z, a) => new THREE.Quaternion().setFromAxisAngle(V3(x, y, z).normalize(), a);
const Q_ID = new THREE.Quaternion(), lieQ = (dx, dz) => { const l = Math.hypot(dx, dz); return qAxis(dz / l, 0, -dx / l, Math.PI / 2); }, QX = lieQ(1, 0);
const steel = mat(0xC9D0D8, { metalness: 1, roughness: .26 }), dark = mat(0x2d323a, { metalness: .9, roughness: .4 }), brass = mat(0xD9A441, { metalness: 1, roughness: .3 }),
  orange = mat(0xF59E0B, { metalness: .45, roughness: .38 }), rubber = mat(0x15171b, { roughness: .85 }), blueM = mat(0x2D7DD2, { metalness: .5, roughness: .35 });
const box = (w, h, d, m, x, y, z, par = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); par.add(o); return o; };
const cyl = (r, h, m, x, y, z, ax = 'y', par = scene, seg = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; par.add(o); return o; };
const rod = (a, b, r, m, par = scene) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), m); par.add(o); o.userData = { a, b }; return o; };
const setRod = (o, a, b) => { tmpV.copy(b).sub(a); const L = tmpV.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), tmpV.normalize()); o.scale.set(1, L, 1); };

// ======================= alley environment: lanes, floor, masking wall, ceiling lights =======================
const laneTex = canvasTex(512, 2048, (g, w, h) => { const r = mulberry32(5); for (let i = 0; i < 39; i++) { const x = i * w / 39; g.fillStyle = `hsl(${32 + 6 * r()},${58 + 10 * r()}%,${58 + 8 * r()}%)`; g.fillRect(x, 0, w / 39 + 1, h); g.fillStyle = 'rgba(80,45,15,.35)'; g.fillRect(x, 0, 1.5, h); }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,70,25,${.05 + .1 * r()})`; g.fillRect(r() * w, r() * h, 1 + 2 * r(), 18 + 50 * r()); }
  g.fillStyle = 'rgba(60,30,10,.75)'; for (let i = 0; i < 7; i++) { const x = w * (.5 + (i - 3) * .125), y = h * (.33 + .05 * (1 - Math.abs(i - 3) / 3)); g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x - 9, y + 14); g.lineTo(x + 9, y + 14); g.fill(); }
  g.fillStyle = 'rgba(60,30,10,.7)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * (.5 + (i - 2) * .16), h * .06, 5, 0, 7); g.fill(); } });
const laneM = new THREE.MeshPhysicalMaterial({ map: laneTex, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, color: 0xFFE9CF });
for (const cx of [0, -1.78, 1.78]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 12), laneM); l.rotation.x = -Math.PI / 2; l.position.set(cx, 0, 5); scene.add(l);
  for (const sd of [-1, 1]) box(.26, .03, 12, mat(0x1a1d26, { roughness: .5 }), cx + sd * .655, -.02, 5); }
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0x150f24, { roughness: .22, metalness: .3 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -.42, 0); scene.add(fl); }
// ceiling light bars + neon
for (let i = 0; i < 8; i++) box(5, .05, .12, new THREE.MeshBasicMaterial({ color: 0xBFD8FF }), 0, 3.4, 3.5 - i * 1.6);
for (const [c, x] of [[0xE040FB, -3.2], [0x38BDF8, 3.2]]) box(.06, 1.8, .06, new THREE.MeshBasicMaterial({ color: c }), x, 1.6, -.9);

// pit (floor + low side walls), neighbouring (opaque) pinsetters and wall sections
const PITY = -.32;
box(1.5, .04, 1.2, dark, 0, PITY - .02, -1.6); box(.04, .32, 1.2, dark, -.75, PITY + .16, -1.6); box(.04, .32, 1.2, dark, .75, PITY + .16, -1.6);
for (const sd of [-1, 1]) { box(2.8, 3.0, 1.9, mat(0x232a38, { metalness: .6, roughness: .45 }), sd * 2.65, 1.1, -1.85); box(2.8, 2.6, .08, mat(0x1b1f33, { metalness: .4, roughness: .5 }), sd * 2.65, 1.5, -.94); }
const signTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#10122a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#38BDF8'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#9ED8FF'; g.font = '800 72px Arial'; g.textAlign = 'center'; g.fillText('LANE 12', w / 2, 92); });

// ======================= outer sheet-metal shell of the pinsetter bay (turns into x-ray glass) =======================
const shellMats = [], shellEdges = [];
const shellPanel = (w, h, d, x, y, z, color) => { const m = new THREE.MeshStandardMaterial({ color, metalness: .65, roughness: .38, transparent: true, opacity: 1, envMapIntensity: .9 }); shellMats.push(m);
  const geo = new THREE.BoxGeometry(w, h, d), o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.renderOrder = 8; scene.add(o);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0 })); o.add(e); shellEdges.push(e); return o; };
const wallC = shellPanel(2.5, 1.9, .06, 0, 1.45, -1.0, 0x3a4460);                       // masking wall (centre bay)
{ const sg = new THREE.Mesh(new THREE.PlaneGeometry(.9, .225), new THREE.MeshBasicMaterial({ map: signTex, transparent: true })); sg.position.set(0, 0, .035); wallC.add(sg); shellMats.push(sg.material); }
shellPanel(2.5, 1.35, .1, 0, 1.65, .5, 0x4a5578);                                       // hood front fascia
shellPanel(2.5, .06, 3.3, 0, 2.3, -1.15, 0x4a5578);                                     // roof
shellPanel(.05, 2.7, 3.3, -1.25, .95, -1.15, 0x3a4460); shellPanel(.05, 2.7, 3.3, 1.25, .95, -1.15, 0x3a4460);   // side panels
shellPanel(2.5, 2.7, .05, 0, .95, -2.72, 0x3a4460);                                     // back panel
{ const hz = box(2.5, .09, .02, new THREE.MeshBasicMaterial({ color: 0xF59E0B }), 0, 1.0, .56); }   // hazard stripe on hood lip

// ======================= drive train: motor, shaft, spur gears (mesh), crank wheels =======================
function gearGeo(N, rp, thick) { const s = new THREE.Shape(), ro = rp + .02, rr = rp - .025, step = Math.PI * 2 / N; const pts = [];
  for (let i = 0; i < N; i++) { const a = i * step; for (const [da, r] of [[-.30, rr], [-.17, ro], [.17, ro], [.30, rr]]) pts.push([a + da * step * 1.0, r]); }
  pts.forEach(([a, r], i) => i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)));
  const hole = new THREE.Path(); hole.absarc(0, 0, rp * .22, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -thick / 2); return g; }
const NA = 12, NB = 36, RPA = .12, RPB = .36, DC = RPA + RPB, GX = .95, GY_B = 1.55, GZ = -.4;
const gears = [];
for (const sd of [-1, 1]) { const gB = new THREE.Mesh(gearGeo(NB, RPB, .06), brass), gA = new THREE.Mesh(gearGeo(NA, RPA, .06), steel); const grpB = new THREE.Group(), grpA = new THREE.Group();
  grpB.add(gB); grpA.add(gA); grpB.position.set(sd * GX, GY_B, GZ); grpA.position.set(sd * GX, GY_B - DC, GZ); grpB.rotation.y = Math.PI / 2; grpA.rotation.y = Math.PI / 2; scene.add(grpB, grpA);
  const pin = cyl(.03, .12, orange, sd * (GX + .0), GY_B, GZ, 'x'); pin.userData.sd = sd; scene.add(pin); gears.push({ gB, gA, sd, pin, grpB, grpA }); }
cyl(.05, 2.3, steel, 0, GY_B - DC, GZ, 'x'); { const mo = cyl(.19, .38, blueM, 1.13, GY_B - DC, GZ, 'x'); for (let i = 0; i < 6; i++) cyl(.2, .015, dark, 1.0 + i * .06, GY_B - DC, GZ, 'x'); }
const CR = .275, CL = .95, YB = GY_B;        // crank radius, link length
const crankY = ph => YB - CR * Math.cos(ph) - Math.sqrt(CL * CL - Math.pow(CR * Math.sin(ph), 2));
const tableYof = s => crankY(Math.acos(1 - 2 * s)) - crankY(0);
const links = [-1, 1].map(sd => rod(V3(), V3(), .03, steel));

// ======================= pin table (10 grip cells), guide rods =======================
const PIN = { 1: [0, 0], 2: [-.1524, -.264], 3: [.1524, -.264], 4: [-.3048, -.528], 5: [0, -.528], 6: [.3048, -.528], 7: [-.4572, -.792], 8: [-.1524, -.792], 9: [.1524, -.792], 10: [.4572, -.792] };
const table = new THREE.Group(); scene.add(table); const jaws = {};
for (const n in PIN) { const [x, z] = PIN[n]; const ring = new THREE.Mesh(new THREE.TorusGeometry(.078, .014, 8, 28), dark); ring.rotation.x = Math.PI / 2; ring.position.set(x, .254, z); table.add(ring);
  box(.13, .1, .13, dark, x, .36, z, table); cyl(.025, .16, steel, x, .46, z, 'y', table); jaws[n] = [-1, 1].map(sd => box(.025, .07, .06, brass, x + sd * .09, .254, z, table)); }
for (const z of [0, -.264, -.528, -.792]) box(1.3, .03, .04, dark, 0, .33, z, table);
for (const sd of [-1, 1]) { box(.04, .03, .96, dark, sd * .62, .33, -.4, table); cyl(.03, 1.7, steel, sd * .62, 1.15, -.4, 'y', table); }
const guides = [-1, 1].map(sd => cyl(.05, .45, dark, sd * .62, 1.95, -.4));

// ======================= sweep bar + actuator arms =======================
const sweep = new THREE.Group(); scene.add(sweep); box(1.1, .1, .05, orange, 0, 0, 0, sweep); box(1.1, .03, .06, rubber, 0, -.045, 0, sweep);
const SPV = [-1, 1].map(sd => V3(sd * 1.1, 1.7, .3)), sArms = [-1, 1].map(() => [rod(V3(), V3(), .04, orange), rod(V3(), V3(), .024, steel)]);
for (const p of SPV) { box(.16, .16, .16, dark, p.x, p.y, p.z); cyl(.07, .14, steel, p.x, p.y, p.z, 'x'); }

// ======================= elevator wheel, belts, distributor conveyor =======================
const WC = V3(0, 1.28, -2.3), WR = .65, wheel = new THREE.Group(); wheel.position.copy(WC); scene.add(wheel);
for (const sx of [-.24, .24]) { const tr = new THREE.Mesh(new THREE.TorusGeometry(WR, .035, 10, 64), steel); tr.rotation.y = Math.PI / 2; tr.position.x = sx; wheel.add(tr); }
cyl(.09, .6, brass, 0, 0, 0, 'x', wheel);
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, ry = -Math.cos(a), rz = -Math.sin(a), rot = a + Math.PI;
  for (const sx of [-.24, .24]) box(.03, WR, .03, dark, sx, ry * WR / 2, rz * WR / 2, wheel).rotation.x = rot;
  box(.46, .02, .09, orange, 0, ry * (WR + .015), rz * (WR + .015), wheel).rotation.x = rot;
  for (const sx of [-.23, .23]) box(.02, .08, .09, orange, sx, ry * (WR + .05), rz * (WR + .05), wheel).rotation.x = rot; }
cyl(.06, .75, steel, 0, WC.y, WC.z, 'x');
// pit belt (flat + incline) with cleats
const BP = [V3(0, PITY + .02, -1.0), V3(0, PITY + .02, -1.9), V3(0, WC.y - WR, WC.z)]; const beltLen = [BP[0].distanceTo(BP[1]), BP[1].distanceTo(BP[2])];
box(.7, .03, beltLen[0], rubber, 0, PITY + .005, -1.45); { const inc = box(.7, .03, beltLen[1], rubber, 0, 0, 0); inc.position.copy(BP[1]).add(BP[2]).multiplyScalar(.5); inc.lookAt(BP[2]); }
const cleatN = 16, cleats = new THREE.InstancedMesh(new THREE.BoxGeometry(.66, .035, .04), orange, cleatN); scene.add(cleats);
const beltPoint = (s, out) => { const L0 = beltLen[0], L1 = beltLen[1], u = s % (L0 + L1); if (u < L0) out.copy(BP[0]).lerp(BP[1], u / L0); else out.copy(BP[1]).lerp(BP[2], (u - L0) / L1); return out; };
// distributor conveyor over the table
const CBY = 1.87, CBZ0 = -2.3, CBZ1 = .12;
box(.44, .03, CBZ1 - CBZ0, rubber, 0, CBY - .02, (CBZ0 + CBZ1) / 2); for (const sx of [-.25, .25]) box(.03, .09, CBZ1 - CBZ0, dark, sx, CBY + .02, (CBZ0 + CBZ1) / 2);
cyl(.05, .46, steel, 0, CBY - .03, CBZ0, 'x'); cyl(.05, .46, steel, 0, CBY - .03, CBZ1, 'x');
const cCl = new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .02, .03), steel, 22); scene.add(cCl);
const pusher = new THREE.Group(); scene.add(pusher); box(.06, .08, .14, orange, 0, 0, 0, pusher); box(.02, .02, .3, steel, 0, 0, .2, pusher);
for (const sx of [-.5, .5]) box(.04, .05, 2.5, dark, sx * .0 + (sx < 0 ? -.55 : .55), CBY + .17, -1.1);   // rails the pusher runs on

// chain drive: sprocket on the cross shaft -> sprocket on wheel axle
const SPA = V3(-1.05, GY_B - DC, GZ), SPB = V3(-1.05, WC.y, WC.z); cyl(.1, .04, steel, SPA.x, SPA.y, SPA.z, 'x'); cyl(.22, .04, steel, SPB.x, SPB.y, SPB.z, 'x'); cyl(.03, 1.0, steel, -.6, WC.y, WC.z, 'x');
const chainN = 90, chain = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .05, .05), dark, chainN); scene.add(chain);
const chainPt = (s, out) => { const dz = SPB.z - SPA.z, dy = SPB.y - SPA.y, L = Math.hypot(dz, dy), tz = dz / L, ty = dy / L, nz = -ty, ny = tz, r1 = .1, r2 = .22;   // (z,y) plane
  const L1 = Math.hypot(L, r2 - r1), tot = 2 * L1 + Math.PI * (r1 + r2); let u = ((s % tot) + tot) % tot, z, y;
  if (u < L1) { const k = u / L1; z = lerp(SPA.z + nz * r1, SPB.z + nz * r2, k); y = lerp(SPA.y + ny * r1, SPB.y + ny * r2, k); }
  else if ((u -= L1) < Math.PI * r2) { const a0 = Math.atan2(ny, nz), a = a0 - u / r2; z = SPB.z + r2 * Math.cos(a); y = SPB.y + r2 * Math.sin(a); }
  else if ((u -= Math.PI * r2) < L1) { const k = u / L1; z = lerp(SPB.z - nz * r2, SPA.z - nz * r1, k); y = lerp(SPB.y - ny * r2, SPA.y - ny * r1, k); }
  else { u -= L1; const a0 = Math.atan2(-ny, -nz), a = a0 - u / r1; z = SPA.z + r1 * Math.cos(a); y = SPA.y + r1 * Math.sin(a); }
  out.set(SPA.x, y, z); return tot; };
const chainTot = chainPt(0, V3());

// ball lift ramp + ball return track (outside the bay)
const BLR = [V3(.55, PITY + .12, -1.7), V3(.8, .6, -2.5), V3(1.4, .52, -2.5)], RET = [V3(1.4, .52, -2.5), V3(1.4, .2, 4.2)];
for (const o of [-.05, .05]) { const a = rod(V3(), V3(), .02, steel); setRod(a, BLR[0].clone().add(V3(o, 0, 0)), BLR[1].clone().add(V3(o, 0, 0))); const b = rod(V3(), V3(), .02, steel); setRod(b, BLR[1].clone().add(V3(0, 0, o)), BLR[2].clone().add(V3(0, 0, o)));
  const c = rod(V3(), V3(), .02, steel); setRod(c, RET[0].clone().add(V3(o, 0, 0)), RET[1].clone().add(V3(o, 0, 0))); }
for (let i = 0; i < 6; i++) { const z = -2.3 + i * 1.1; box(.16, .03, .05, dark, 1.4, lerp(.5, .18, (z + 2.5) / 6.7), z); box(.03, .3 + i * -.03, .03, dark, 1.4, .2, z); }

// ======================= bowling ball and ten pins =======================
const BALLR = .108, ballTex = canvasTex(256, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1d4ed8'); q.addColorStop(.5, '#6d28d9'); q.addColorStop(1, '#1e3a8a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(180,200,255,.5)'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, h * i / 7); g.bezierCurveTo(w * .3, h * (i / 7 + .25), w * .7, h * (i / 7 - .25), w, h * i / 7); g.stroke(); } });
const ball = new THREE.Mesh(new THREE.SphereGeometry(BALLR, 40, 28), new THREE.MeshPhysicalMaterial({ map: ballTex, roughness: .12, clearcoat: 1, metalness: .1 })); scene.add(ball);
const pinTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#F4F4F0'; g.fillRect(0, 0, w, h); g.fillStyle = '#D42B2B'; g.fillRect(0, h * .56, w, h * .055); g.fillRect(0, h * .65, w, h * .055); });
const pinProf = [[0, 0], [.0285, 0], [.032, .012], [.048, .06], [.0605, .114], [.0545, .17], [.0415, .22], [.0228, .254], [.028, .29], [.0318, .33], [.0275, .365], [0, .381]];
const pinGeo = new THREE.LatheGeometry(pinProf.map(p => new THREE.Vector2(p[0], p[1])), 32); const pinM = new THREE.MeshPhysicalMaterial({ map: pinTex, roughness: .18, clearcoat: 1, color: 0xffffff });
const pinMesh = {}; for (const n in PIN) { const m = new THREE.Mesh(pinGeo, pinM); m.frustumCulled = false; scene.add(m); pinMesh[n] = m; }
