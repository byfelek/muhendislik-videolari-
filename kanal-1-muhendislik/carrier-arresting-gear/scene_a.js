// ======================= helpers =======================
const DUR = 22.6;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const e2io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const e3io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const e2o = k => 1 - (1 - k) * (1 - k);
const lin = k => k;
const seg = (t, a, b, ease = e2io) => ease(clamp((t - a) / (b - a)));
const fract = x => x - Math.floor(x);
const H = n => fract(Math.sin(n * 12.9898 + 4.1414) * 43758.5453);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; if ('colorSpace' in tx) tx.colorSpace = THREE.SRGBColorSpace;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); } return tx; }

// ======================= renderer / scene =======================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xC3D3E0, 170, 760);
const camera = new THREE.PerspectiveCamera(36, 1080 / 1920, 0.05, 2500);
let PSCALE = 1920 / (2 * Math.tan(36 * Math.PI / 360));
{ const env = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7fa9d8'); gr.addColorStop(.46, '#eef2f4'); gr.addColorStop(.52, '#7d8b98'); gr.addColorStop(1, '#2c3440'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,248,225,1)'; g.beginPath(); g.arc(w * .7, h * .2, 34, 0, 7); g.fill(); });
  env.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(env).texture; }
const hemi = new THREE.HemisphereLight(0xd6e6ff, 0x6b7480, .75); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xfff0d8, 2.6); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
Object.assign(sunL.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = .04;
scene.add(sunL, sunL.target);
const rimL = new THREE.DirectionalLight(0x9cc8ff, .9); rimL.position.set(-20, 12, -10); scene.add(rimL);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6, metalness: .1, envMapIntensity: .7 }, o));
const steel = (c, o = {}) => mat(c, Object.assign({ roughness: .32, metalness: .9, envMapIntensity: .45 }, o));

// ======================= sky backdrop (2D, horizon follows camera pitch) =======================
const HORIZON_Y = 1500;   // canvas row of the horizon line
{ const c = document.getElementById('bg'), g = c.getContext('2d'), W = c.width, Hh = c.height;
  const sky = g.createLinearGradient(0, 0, 0, HORIZON_Y); sky.addColorStop(0, '#2F6DB5'); sky.addColorStop(.45, '#6FA3D6'); sky.addColorStop(.85, '#BCD3E6'); sky.addColorStop(1, '#D7E2EA');
  g.fillStyle = sky; g.fillRect(0, 0, W, HORIZON_Y);
  const sea = g.createLinearGradient(0, HORIZON_Y, 0, Hh); sea.addColorStop(0, '#9DB8CC'); sea.addColorStop(1, '#3E6A8C'); g.fillStyle = sea; g.fillRect(0, HORIZON_Y, W, Hh - HORIZON_Y);
  const sun = g.createRadialGradient(W * .74, HORIZON_Y - 640, 0, W * .74, HORIZON_Y - 640, 520); sun.addColorStop(0, 'rgba(255,250,225,.95)'); sun.addColorStop(.12, 'rgba(255,240,200,.5)'); sun.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = sun; g.fillRect(0, 0, W, HORIZON_Y);
  const r = mulberry32(5);
  for (let i = 0; i < 16; i++) { const cx = r() * W, cy = HORIZON_Y * (.25 + .6 * r()), s = 110 + 200 * r(); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, s);
    gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(cx, cy); g.scale(1.9, .7); g.translate(-cx, -cy); g.fillStyle = gr; g.fillRect(cx - s, cy - s, 2 * s, 2 * s); g.restore(); } }

// ======================= world dimensions =======================
const DX = 34, ZMIN = -60, ZMAX = 90, ZC = (ZMIN + ZMAX) / 2, DLEN = ZMAX - ZMIN;   // deck: x ±34, z -60..90, top at y=0
const SLOTX = 12, WIREY = .14, FOUL_Z = 84.2;
const bayFloor = -9;

// ---- deck texture ----
const deckTex = canvasTex(1024, 2048, (g, w, h) => {
  const px = x => (x + DX) / (2 * DX) * w, pz = z => (z - ZMIN) / DLEN * h, r = mulberry32(11);
  g.fillStyle = '#4b4f55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90000; i++) { const v = 60 + r() * 40; g.fillStyle = `rgba(${v},${v},${v + 4},.18)`; g.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(20,20,22,${.05 + r() * .08})`; g.beginPath(); g.ellipse(r() * w, r() * h, 14 + r() * 40, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }
  // tyre / hook scuffs near the wires
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(15,15,16,${.15 + r() * .15})`; g.fillRect(px(-1.8 + r() * 3.6) , pz(-4 + r() * 80), 3 + r() * 6, 10 + r() * 40); }
  const line = (x0, z0, x1, z1, wd, col, dash) => { g.strokeStyle = col; g.lineWidth = wd * w / (2 * DX); g.setLineDash(dash ? dash.map(d => d * h / DLEN) : []); g.beginPath(); g.moveTo(px(x0), pz(z0)); g.lineTo(px(x1), pz(z1)); g.stroke(); g.setLineDash([]); };
  line(0, ZMIN, 0, FOUL_Z - 2, .42, '#E8C547', [3.2, 3.2]);                       // yellow dashed centreline
  line(-31.6, ZMIN, -31.6, ZMAX, .7, '#E9EEF2'); line(31.6, ZMIN, 31.6, ZMAX, .7, '#E9EEF2');   // deck edge lines
  line(-5.2, -30, -5.2, FOUL_Z - 2, .3, '#CBD2D8'); line(5.2, -30, 5.2, FOUL_Z - 2, .3, '#CBD2D8');   // landing-area edge lines
  for (const wz of [0, -9, 9, 18]) { line(-SLOTX - 1, wz, SLOTX + 1, wz, .08, 'rgba(255,255,255,.18)'); }
  // foul line (red / white hazard band)
  const fz0 = pz(FOUL_Z - .45), fz1 = pz(FOUL_Z + .45); g.fillStyle = '#E8EEF3'; g.fillRect(px(-31), fz0, px(31) - px(-31), fz1 - fz0);
  g.fillStyle = '#C8262B'; for (let x = -31; x < 31; x += 1.6) g.fillRect(px(x), fz0, px(x + .8) - px(x), fz1 - fz0);
  // arrows & deck number
  g.fillStyle = 'rgba(230,236,240,.85)'; g.font = `900 ${Math.round(5.5 * h / DLEN)}px Arial`; g.textAlign = 'center';
  g.save(); g.translate(px(-17), pz(40)); g.rotate(-Math.PI / 2); g.fillText('74', 0, 0); g.restore();
  g.save(); g.translate(px(17), pz(40)); g.rotate(-Math.PI / 2); g.fillText('CVN', 0, 0); g.restore();
  for (const az of [-20, 10, 55]) { g.fillStyle = 'rgba(232,197,71,.8)'; g.beginPath(); g.moveTo(px(0), pz(az + 3)); g.lineTo(px(1.2), pz(az)); g.lineTo(px(.35), pz(az)); g.lineTo(px(.35), pz(az - 3)); g.lineTo(px(-.35), pz(az - 3)); g.lineTo(px(-.35), pz(az)); g.lineTo(px(-1.2), pz(az)); g.fill(); }
});
const deckTopMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: .78, metalness: .15, envMapIntensity: .35, transparent: true });
const deckTop = new THREE.Mesh(new THREE.PlaneGeometry(2 * DX, DLEN), deckTopMat); deckTop.rotation.x = -Math.PI / 2; deckTop.position.set(0, 0, ZC); deckTop.receiveShadow = true; scene.add(deckTop);
const slabMat = new THREE.MeshStandardMaterial({ color: 0x555b62, roughness: .7, metalness: .35, transparent: true });
const slab = new THREE.Mesh(new THREE.BoxGeometry(2 * DX, 1.2, DLEN), slabMat); slab.position.set(0, -.61, ZC); scene.add(slab);
// x-ray structure: ribs under the deck + slab outline
const xrayLines = []; { const pts = [];
  for (let z = ZMIN; z <= ZMAX; z += 6) pts.push(-DX, -.6, z, DX, -.6, z);
  for (let x = -DX; x <= DX; x += 8.5) pts.push(x, -.6, ZMIN, x, -.6, ZMAX);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.LineBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0 }); const ls = new THREE.LineSegments(g, m); scene.add(ls); xrayLines.push(ls);
  const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * DX, 1.2, DLEN)); const m2 = new THREE.LineBasicMaterial({ color: 0x9BE0FF, transparent: true, opacity: 0 });
  const ed = new THREE.LineSegments(eg, m2); ed.position.copy(slab.position); scene.add(ed); xrayLines.push(ed); }
// slots where the wire dives into the deck
for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, .12, 1.7), mat(0x14161a, { roughness: .9 })); m.position.set(s * (SLOTX + .2), .03, 0); scene.add(m); }

// ---- sea, hull, island ----
const seaTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#14486E'; g.fillRect(0, 0, w, h); const r = mulberry32(3);
  for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, l = 20 + r() * 80; g.strokeStyle = `rgba(${150 + r() * 80},${200 + r() * 40},255,${.04 + r() * .09})`; g.lineWidth = 1 + r() * 2.5;
    for (const ox of [-w, 0, w]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y - 6 - r() * 6, x + ox + l, y); g.stroke(); } } }, [14, 14]);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshStandardMaterial({ map: seaTex, roughness: .28, metalness: .2, envMapIntensity: .9, color: 0xC8DDF0 }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -20; scene.add(sea);
const wakeTex = canvasTex(256, 1024, (g, w, h) => { const r = mulberry32(8); g.clearRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${r() * .35})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 8, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.globalAlpha = .55; g.fillRect(0, 0, w, h); });
const wakes = [];
for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 320), new THREE.MeshBasicMaterial({ map: wakeTex, transparent: true, depthWrite: false, opacity: .8 }));
  m.rotation.x = -Math.PI / 2; m.position.set(s * (DX + 4), -19.9, ZC - 80); if (s < 0) m.rotation.z = Math.PI; scene.add(m); wakes.push(m); }
const hullTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#5E6770'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3); const r = mulberry32(2);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${r() * .12})`; g.fillRect(r() * w, r() * h, 6 + r() * 24, 2); } g.fillStyle = '#7A2A2A'; g.fillRect(0, h - 40, w, 40); }, [14, 1]);
const hull = new THREE.Mesh(new THREE.BoxGeometry(2 * DX - .2, 19, DLEN - .2), [mat(0x5E6770), mat(0x5E6770), mat(0x4a525a), mat(0x4a525a), mat(0x5E6770), mat(0x5E6770)]);
hull.material.forEach(m => { m.map = hullTex; m.roughness = .7; m.metalness = .25; }); hull.position.set(0, -1.2 - 9.5 + .05, ZC); scene.add(hull);
const island = new THREE.Group(); { const b = mat(0x7C858F, { roughness: .6, metalness: .3 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(9, 14, 30), b); a.position.set(0, 7, 0); const c = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 14), b); c.position.set(-.5, 16.5, 0);
  const d = new THREE.Mesh(new THREE.BoxGeometry(4, 12, 4), mat(0x6A737C)); d.position.set(0, 22, 4);
  const win = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.2, 12), mat(0x1c2c3c, { emissive: 0x335577, emissiveIntensity: .3 })); win.position.set(-.5, 17.2, 0);
  island.add(a, c, d, win); for (const m of island.children) { m.castShadow = true; } island.position.set(DX - 6, 0, 30); scene.add(island); }
// deck edge catwalk / nets
{ const m = mat(0x30363c, { roughness: .8 }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.4, .25, DLEN), m); w.position.set(s * (DX + .7), -.3, ZC); scene.add(w); } }

// ---- bay (inside the hull) ----
const gridTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#0a1626'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(56,189,248,.85)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  g.strokeStyle = 'rgba(56,189,248,.28)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } });
const bayMat = (rx, ry) => { const t = gridTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0x2a6a9a, emissiveIntensity: .55, roughness: .85, metalness: .2, side: THREE.DoubleSide, color: 0x9fb8cc }); };
const bay = new THREE.Group(); {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * DX, DLEN), bayMat(2 * DX / 6, DLEN / 6)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, bayFloor, ZC); fl.receiveShadow = true;
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(2 * DX, -bayFloor - 1.2), bayMat(2 * DX / 6, 1.3)); bw.position.set(0, (bayFloor - 1.2) / 2, ZMIN + .1);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(DLEN, -bayFloor - 1.2), bayMat(DLEN / 6, 1.3)); sw.rotation.y = Math.PI / 2; sw.position.set(s * (DX - .1), (bayFloor - 1.2) / 2, ZC); bay.add(sw); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(2 * DX, -bayFloor - 1.2), bayMat(2 * DX / 6, 1.3)); fw.position.set(0, (bayFloor - 1.2) / 2, ZMAX - .1);
  // support columns
  const colM = steel(0x6b7a8a, { roughness: .5 }); for (const z of [-50, -30, -10, 10, 30, 50, 70]) for (const x of [-30, -16, 16, 30]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1, -bayFloor - 1.2, 1), colM); c.position.set(x, (bayFloor - 1.2) / 2, z); bay.add(c); }
  bay.add(fl, bw, fw); scene.add(bay); }
const bayLights = []; { for (const [x, z] of [[-6, -6], [6, -22], [-6, -34], [8, 4]]) { const p = new THREE.PointLight(0xbfe0ff, 0, 40, 2); p.position.set(x, -2.2, z); scene.add(p); bayLights.push(p); }
  const warm = new THREE.PointLight(0xff7a2a, 0, 22, 2); warm.position.set(0, -4.6, -17.5); scene.add(warm); bayLights.warm = warm;
  const hemiBay = new THREE.HemisphereLight(0x6fa8e0, 0x182030, 0); scene.add(hemiBay); bayLights.hemi = hemiBay; }

// ======================= soft sprite texture =======================
const glowTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const smokeTex = canvasTex(128, 128, (g, w, h) => { const r = mulberry32(21); for (let i = 0; i < 26; i++) { const x = 64 + (r() - .5) * 50, y = 64 + (r() - .5) * 50, s = 18 + r() * 24; const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });

// ======================= fighter jet (origin = hook tip on the deck, +Z = forward) =======================
const jet = new THREE.Group(); scene.add(jet);
const jetBody = new THREE.Group(); jet.add(jetBody);
const mGray = mat(0x9AA5B0, { roughness: .42, metalness: .55, envMapIntensity: .9 }), mDark = mat(0x4a525c, { roughness: .5, metalness: .6 }), mTail = mat(0x8C98A4, { roughness: .42, metalness: .5 }),
      mGlass = mat(0x0b1620, { roughness: .08, metalness: .95, envMapIntensity: 1.6 }), mNoz = mat(0x2a2d33, { roughness: .4, metalness: .9, emissive: 0x000000, emissiveIntensity: 0 }), mAcc = mat(0xE86A1F, { roughness: .55, metalness: .3 });
const add = (o, parent = jetBody) => { o.castShadow = true; parent.add(o); return o; };
{ const prof = [[.0, -.9], [.62, -.9], [.8, .2], [.95, 2], [1.05, 4.5], [1.12, 8], [1.05, 11], [.82, 13], [.42, 15.2], [.05, 16.6]].map(p => new THREE.Vector2(p[0], p[1]));
  const fg = new THREE.LatheGeometry(prof, 40); fg.rotateX(Math.PI / 2); fg.scale(.92, .8, 1); const f = add(new THREE.Mesh(fg, mGray)); f.position.y = 2.15;
  const wingShape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); return s; };
  const ext = (shape, depth) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, 0, 0); return g; };   // y: 0..depth
  for (const s of [-1, 1]) {
    const wg = ext(wingShape([[.8, 11.6], [6.9, 8.0], [6.9, 6.4], [.8, 3.4]]), .16); const w = add(new THREE.Mesh(wg, mGray)); w.scale.x = s; w.position.set(0, 1.95, 0);
    const sg = ext(wingShape([[.8, 3.4], [3.8, 1.6], [3.8, .3], [.8, -.3]]), .14); const st = add(new THREE.Mesh(sg, mGray)); st.scale.x = s; st.position.set(0, 1.85, 0);
    const ig = new THREE.BoxGeometry(.8, .95, 3.6); const it = add(new THREE.Mesh(ig, mDark)); it.position.set(s * 1.08, 1.75, 9.7);
    const tg = new THREE.Shape(); tg.moveTo(-3.8, 0); tg.lineTo(-2.9, 3.4); tg.lineTo(-1.3, 3.4); tg.lineTo(-.3, 0); const tgeo = new THREE.ExtrudeGeometry(tg, { depth: .12, bevelEnabled: false }); tgeo.rotateY(Math.PI / 2); tgeo.translate(-.06, 0, 0);
    const tailGrp = new THREE.Group(); tailGrp.position.set(s * .95, 2.6, 0); tailGrp.rotation.z = -s * .3; const tm = add(new THREE.Mesh(tgeo, mTail), tailGrp); tailGrp.add(tm); jetBody.add(tailGrp);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(.14, .5, 1.1), mAcc); stripe.position.set(0, 2.5, 2.1); tailGrp.add(stripe);
    const nz = add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .66, 1.8, 24, 1, true), mNoz)); nz.rotation.x = Math.PI / 2; nz.position.set(s * .56, 2.05, -.2); nz.material.side = THREE.DoubleSide; const nd = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), new THREE.MeshBasicMaterial({ color: 0xFF6A1A, transparent: true, opacity: 0 })); nd.rotation.y = Math.PI; nd.position.set(s * .56, 2.05, -.75); jetBody.add(nd); (jet.userData.nd = jet.userData.nd || []).push(nd);
    // main gear
    const strut = add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, 1.5, 10), steel(0xc9d0d6))); strut.position.set(s * 1.7, 1.1, 7.6);
    const wh = add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .42, 24), mat(0x16181b, { roughness: .9 }))); wh.rotation.z = Math.PI / 2; wh.position.set(s * 1.7, .5, 7.6);
  }
  const cano = add(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), mGlass)); cano.scale.set(.58, .5, 1.75); cano.position.set(0, 2.78, 12.5);
  const ns = add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 1.2, 8), steel(0xc9d0d6))); ns.position.set(0, 1.2, 14.2);
  const nw = add(new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .3, 20), mat(0x16181b, { roughness: .9 }))); nw.rotation.z = Math.PI / 2; nw.position.set(0, .38, 14.2);
  const pitot = add(new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, 1.2, 6), mDark)); pitot.rotation.x = Math.PI / 2; pitot.position.set(0, 2.15, 17.0); }
// tailhook
const hookPivot = new THREE.Group(); hookPivot.position.set(0, 1.6, 2.3); jetBody.add(hookPivot);
const hookVec = new THREE.Vector3(0, .1 - 1.6, 0 - 2.3), hookLen = hookVec.length();
{ const arm = new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, hookLen, 10), steel(0xd5dbe0, { roughness: .25 })); arm.position.copy(hookVec).multiplyScalar(.5);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hookVec.clone().normalize()); arm.castShadow = true; hookPivot.add(arm);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(.22, .14, .5), mat(0xF4C20D, { roughness: .4, metalness: .6, emissive: 0x442200, emissiveIntensity: .4 })); tip.position.copy(hookVec).add(new THREE.Vector3(0, .0, -.12)); hookPivot.add(tip);
  const tipHot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xFFB04A, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); tipHot.scale.setScalar(1.6); tipHot.position.copy(hookVec); hookPivot.add(tipHot); jet.userData.tipHot = tipHot; }
const hookTipObj = new THREE.Object3D(); hookTipObj.position.set(0, .12, 0); jetBody.add(hookTipObj);
const noseObj = new THREE.Object3D(); noseObj.position.set(0, 2.15, 16.6); jetBody.add(noseObj);

// ======================= deck wire (above deck) =======================
const wireMat = steel(0xdfe4e8, { roughness: .28 }); wireMat.emissive = new THREE.Color(0xff8a2a); wireMat.emissiveIntensity = 0;
const wireLegs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1, 10), wireMat); m.castShadow = true; scene.add(m); return m; });
const apexBall = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), wireMat); scene.add(apexBall);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
function placeCyl(m, a, b) { _b.copy(b).sub(a); const L = _b.length(); m.position.copy(a).addScaledVector(_b, .5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(_y, _b.normalize()); }

// ======================= deck crew (appear after the stop) =======================
const crew = new THREE.Group(); scene.add(crew); const crewFig = [];
function makeFigure(jersey) { const g = new THREE.Group(), skin = mat(0xcaa07a, { roughness: .8 }), jm = mat(jersey, { roughness: .8 }), pm = mat(0x2a2f38, { roughness: .8 });
  const legs = [-1, 1].map(s => { const l = new THREE.Mesh(new THREE.BoxGeometry(.2, .85, .24), pm); l.position.set(s * .12, .43, 0); l.castShadow = true; g.add(l); return l; });
  const torso = new THREE.Group(); torso.position.set(0, .85, 0); g.add(torso);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(.5, .62, .28), jm); tb.position.y = .31; tb.castShadow = true; torso.add(tb);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.15, 14, 10), skin); hd.position.y = .76; torso.add(hd);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(.175, 14, 10, 0, 6.3, 0, 1.45), mat(jersey, { roughness: .5 })); hm.position.y = .78; torso.add(hm);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .31, .56, 0); const am = new THREE.Mesh(new THREE.BoxGeometry(.14, .56, .16), jm); am.position.y = -.26; am.castShadow = true; a.add(am); torso.add(a); return a; });
  g.userData = { torso, arms, legs }; crew.add(g); crewFig.push(g); return g; }
{ const cols = [0xE5C318, 0x2E9E45, 0xD6342B, 0xF2F2F2, 0xE5C318]; const spots = [[1.0, 66.6, -1.2], [-2.6, 69, 1.4], [2.6, 71, -2.2], [-3.4, 62.5, .8], [3.4, 63.5, -.5]];
  spots.forEach((s, i) => { const f = makeFigure(cols[i]); f.position.set(s[0], 0, s[1]); f.rotation.y = s[2]; f.scale.setScalar(1.05); }); }
crew.visible = false;
