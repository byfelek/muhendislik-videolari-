// DVT clot removal — Three.js (WebGL) scene. Pure function of time: renderAt(t). Seeded randomness only.
(function () {
  const TL = window.TL;
  const W = 1080, H = 1920;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeO = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  const canvas = document.getElementById("stage-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; // tone mapping done in the post pass
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04070b);
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 80);

  // ---------- procedural textures (seeded) ----------
  function canvasTex(size, draw, opts = {}) {
    const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); draw(g, size);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    if (opts.srgb) t.colorSpace = THREE.SRGBColorSpace; if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]); return t;
  }
  function blobs(g, size, r, n, rmin, rmax, color, alpha) { for (let i = 0; i < n; i++) { const x = r() * size, y = r() * size, rad = rmin + r() * (rmax - rmin); const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, color.replace("A", alpha * (0.4 + 0.6 * r()))); gr.addColorStop(1, color.replace("A", 0)); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); } }
  const skinRep = [0.95, 0.95];
  const skinAlbedo = canvasTex(1024, (g, s) => { const r = rng(1); g.fillStyle = "#d8a07f"; g.fillRect(0, 0, s, s); blobs(g, s, r, 260, 30, 120, "rgba(196,120,96,A)", 0.16); blobs(g, s, r, 220, 20, 90, "rgba(236,190,160,A)", 0.14); blobs(g, s, r, 90, 3, 9, "rgba(130,80,60,A)", 0.35); for (let i = 0; i < 24; i++) { g.strokeStyle = "rgba(186,110,100,0.10)"; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * s, y = r() * s; g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 60, x - 30, y + 120, x + 20, y + 200); g.stroke(); } }, { srgb: true, repeat: skinRep });
  const skinBump = canvasTex(1024, (g, s) => { const r = rng(2); g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); for (let i = 0; i < 5200; i++) { const x = r() * s, y = r() * s, rad = 1.2 + r() * 2.2; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(20,20,20,0.85)"); gr.addColorStop(1, "rgba(128,128,128,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    g.strokeStyle = "rgba(60,60,60,0.35)"; g.lineWidth = 1; for (let i = 0; i < 420; i++) { const x = r() * s, y = r() * s, a = r() * 6.283, l = 12 + r() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, { repeat: skinRep });
  const skinRough = canvasTex(512, (g, s) => { const r = rng(3); g.fillStyle = "#9a9a9a"; g.fillRect(0, 0, s, s); blobs(g, s, r, 160, 20, 80, "rgba(230,230,230,A)", 0.25); blobs(g, s, r, 160, 20, 80, "rgba(60,60,60,A)", 0.2); }, { repeat: skinRep });
  const muscleAlb = canvasTex(512, (g, s) => { const r = rng(4); g.fillStyle = "#cf4a3c"; g.fillRect(0, 0, s, s); for (let i = 0; i < 700; i++) { const x = r() * s; g.strokeStyle = r() < 0.5 ? `rgba(240,120,100,${0.10 + 0.14 * r()})` : `rgba(110,20,22,${0.10 + 0.16 * r()})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 30, s * 0.33, x + (r() - 0.5) * 30, s * 0.66, x + (r() - 0.5) * 14, s); g.stroke(); } blobs(g, s, r, 60, 20, 70, "rgba(255,200,170,A)", 0.12); }, { srgb: true, repeat: [1.4, 1.4] });
  const muscleBump = canvasTex(512, (g, s) => { const r = rng(5); g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { const x = r() * s; g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.28)"; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 24, s * 0.33, x + (r() - 0.5) * 24, s * 0.66, x + (r() - 0.5) * 10, s); g.stroke(); } }, { repeat: [1.4, 1.4] });
  const fatAlb = canvasTex(256, (g, s) => { const r = rng(6); g.fillStyle = "#e9c46a"; g.fillRect(0, 0, s, s); blobs(g, s, r, 140, 6, 22, "rgba(255,236,160,A)", 0.5); blobs(g, s, r, 100, 4, 14, "rgba(200,150,60,A)", 0.3); }, { srgb: true, repeat: [3, 3] });
  const boneAlb = canvasTex(256, (g, s) => { const r = rng(7); g.fillStyle = "#e6d8b8"; g.fillRect(0, 0, s, s); blobs(g, s, r, 120, 8, 40, "rgba(200,180,140,A)", 0.3); blobs(g, s, r, 120, 8, 40, "rgba(250,244,226,A)", 0.3); }, { srgb: true, repeat: [1, 3] });
  const boneBump = canvasTex(256, (g, s) => { const r = rng(8); g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); blobs(g, s, r, 220, 3, 14, "rgba(40,40,40,A)", 0.5); blobs(g, s, r, 220, 3, 14, "rgba(220,220,220,A)", 0.4); }, { repeat: [1, 3] });
  const gloveBump = canvasTex(256, (g, s) => { const r = rng(9); g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.2)"; g.fillRect(r() * s, r() * s, 2, 2); } }, { repeat: [3, 3] });
  const clotBump = canvasTex(256, (g, s) => { const r = rng(10); g.fillStyle = "#808080"; g.fillRect(0, 0, s, s); blobs(g, s, r, 160, 6, 30, "rgba(255,255,255,A)", 0.35); blobs(g, s, r, 160, 6, 30, "rgba(0,0,0,A)", 0.4); }, { repeat: [2, 2] });

  // environment (soft studio strips) for glossy materials
  (function () {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#1c1814"); gr.addColorStop(0.5, "#0a0907"); gr.addColorStop(1, "#050403"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#fff4e6"; g.fillRect(60, 40, 90, 46); g.fillRect(330, 52, 120, 36); g.fillStyle = "#cfe4ff"; g.fillRect(200, 96, 40, 90); g.fillStyle = "#ffd9c0"; g.fillRect(430, 110, 50, 70);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; scene.environmentIntensity = 0.55; pm.dispose();
  })();

  // ---------- leg profile ----------
  const anch = [[0.7, 0.0, 0.31], [1.2, 0.03, 0.33], [2.5, 0.08, 0.5], [3.5, 0.12, 0.66], [4.2, 0.05, 0.6], [4.7, 0, 0.62], [5.0, 0, 0.72], [7.0, 0, 0.92], [9.0, 0, 1.0]];
  const profTab = new THREE.CatmullRomCurve3(anch.map((a) => V3(a[0], a[1], a[2])), false, "centripetal").getSpacedPoints(900);
  function prof(y) { let lo = 0, hi = profTab.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (profTab[m].x < y) lo = m + 1; else hi = m; } const a = profTab[Math.max(0, lo - 1)], b = profTab[lo]; const k = b.x === a.x ? 0 : clamp((y - a.x) / (b.x - a.x)); return [lerp(a.y, b.y, k), lerp(a.z, b.z, k)]; }
  const ZF = 0.95;
  function skinPos(th, y, s = 1) { const [cx, R] = prof(y); return V3(cx + s * R * Math.sin(th), y, s * R * ZF * Math.cos(th)); }

  // ---------- skin shell with surgical window ----------
  const WIN = { y: 3.72, bx: 0.5, by: 0.92, r: 0.2, k: 0.66 }; // window (θ*k, y) space half sizes
  const uni = { uOpen: { value: 0 }, uFlush: { value: 0 }, uTime: { value: 0 } };
  const NY = 280, NT = 200, Y0 = 0.7, Y1 = 9.0;
  const legGeo = (() => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= NY; i++) { const y = lerp(Y0, Y1, i / NY); for (let j = 0; j <= NT; j++) { const th = lerp(-Math.PI, Math.PI, j / NT); const p = skinPos(th, y); pos.push(p.x, p.y, p.z); uv.push(th, y); } }
    for (let i = 0; i < NY; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + 1, c = a + NT + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  function skinMaterial(extra) {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: skinAlbedo, bumpMap: skinBump, bumpScale: 2.2, roughnessMap: skinRough, roughness: 0.62, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color(0xffa890), sheenRoughness: 0.5, side: THREE.FrontSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uOpen = uni.uOpen; sh.uniforms.uFlush = uni.uFlush;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vWin;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvWin = uv;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vWin;\nuniform float uOpen; uniform float uFlush;`)
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        { vec2 wp = vec2(vWin.x * ${WIN.k.toFixed(3)}, vWin.y - ${WIN.y.toFixed(3)}); vec2 bb = vec2(${WIN.bx.toFixed(3)}, ${WIN.by.toFixed(3)}) * uOpen; float rr = min(${WIN.r.toFixed(3)} * uOpen, min(bb.x, bb.y));
          vec2 q = abs(wp) - bb + rr; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rr; if (uOpen > 0.002 && sd < 0.0) discard; }`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        { float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.6);
          totalEmissiveRadiance += vec3(0.62, 0.17, 0.10) * fres * 0.55; }`)
        .replace("#include <color_fragment>", `#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(1.0, 0.985, 0.99), vec3(1.06, 0.97, 0.94), uFlush);`);
    };
    return m;
  }
  const skin = new THREE.Mesh(legGeo, skinMaterial()); scene.add(skin);

  // foot (same skin look, solid)
  (function () {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: skinAlbedo, bumpMap: skinBump, bumpScale: 2.0, roughness: 0.64, sheen: 0.5, sheenColor: new THREE.Color(0xffa890) });
    const add = (g, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); scene.add(m); };
    const sp = new THREE.SphereGeometry(1, 48, 32);
    add(sp, 0.1, 0.62, 0, 0.34, 0.5, 0.33); add(sp, 0.12, 0.34, 0, 0.36, 0.34, 0.3); add(sp, -0.7, 0.3, 0, 1.15, 0.28, 0.4); add(sp, -1.55, 0.22, 0, 0.55, 0.2, 0.42);
    for (let k = 0; k < 5; k++) add(sp, -2.0 - Math.abs(k - 2) * 0.01, 0.15, -0.25 + k * 0.125, 0.2, 0.11, 0.075);
  })();

  // window walls (layered cut edge) — rebuilt from the open factor
  const WALL_S = [1.0, 0.99, 0.965, 0.88, 0.70, 0.5];
  const wallMats = [0xd9a98a, 0xe8a79a, 0xf0c46a, 0xd8503f, 0xa83232].map((c, i) => new THREE.MeshStandardMaterial({ color: c, roughness: i === 2 ? 0.45 : 0.6, side: THREE.DoubleSide, vertexColors: true, map: i >= 3 ? muscleAlb : i === 2 ? fatAlb : null, bumpMap: i >= 3 ? muscleBump : null, bumpScale: 1.5 }));
  const NW = 260;
  function rrPoints(bx, by, r, n) {
    const pts = []; const per = 2 * (2 * (bx - r) + 2 * (by - r)) / 2 + 2 * Math.PI * r; let accL = 0; const segs = [];
    const cx = bx - r, cy = by - r; // arcs centered at corners
    const L1 = 2 * cy, L2 = 2 * cx, La = Math.PI * r / 2; const total = 2 * L1 + 2 * L2 + 4 * La;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * total; let p;
      if (d < L1) p = [bx, -cy + d, 1, 0]; else if ((d -= L1) < La) { const a = d / r; p = [cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } else if ((d -= La) < L2) p = [cx - d, by, 0, 1];
      else if ((d -= L2) < La) { const a = Math.PI / 2 + d / r; p = [-cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } else if ((d -= La) < L1) p = [-bx, cy - d, -1, 0];
      else if ((d -= L1) < La) { const a = Math.PI + d / r; p = [-cx + r * Math.cos(a), -cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } else if ((d -= La) < L2) p = [-cx + d, -by, 0, -1];
      else { d -= L2; const a = 1.5 * Math.PI + d / r; p = [cx + r * Math.cos(a), -cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]; }
      pts.push(p);
    }
    return pts;
  }
  const wallMeshes = [];
  for (let k = 0; k < 5; k++) {
    const g = new THREE.BufferGeometry(); const n = (NW + 1) * 2;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const uv = new Float32Array(n * 2); for (let i = 0; i <= NW; i++) { uv[i * 4] = i / NW * 6; uv[i * 4 + 1] = 0; uv[i * 4 + 2] = i / NW * 6; uv[i * 4 + 3] = 1; } g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const col = new Float32Array(n * 3); for (let i = 0; i <= NW; i++) { const a = k === 0 ? 1 : 1, b = 0.55 + 0.1 * k * 0; col.set([a, a, a], i * 6); col.set([0.55, 0.5, 0.5], i * 6 + 3); } g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const idx = []; for (let i = 0; i < NW; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, c, b, d); } g.setIndex(idx);
    const m = new THREE.Mesh(g, wallMats[k]); m.frustumCulled = false; scene.add(m); wallMeshes.push(m);
  }
  function updateWalls(open) {
    if (open < 0.004) { wallMeshes.forEach((m) => (m.visible = false)); return; }
    const bx = WIN.bx * open, by = WIN.by * open, r = Math.min(WIN.r * open, bx, by); const pts = rrPoints(bx, by, r, NW);
    pts.push(pts[0]);
    for (let k = 0; k < 5; k++) {
      const m = wallMeshes[k]; m.visible = true; const P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array;
      for (let i = 0; i <= NW; i++) {
        const p = pts[i]; const th = p[0] / WIN.k, y = WIN.y + p[1]; const wob = 0.012 * Math.sin(i * 0.37 + k) * (k > 1 ? 1 : 0);
        const a = skinPos(th, y, WALL_S[k] + wob), b = skinPos(th, y, WALL_S[k + 1] + wob);
        P.set([a.x, a.y, a.z], i * 6); P.set([b.x, b.y, b.z], i * 6 + 3);
        const nx = -p[2], ny = -p[3]; N.set([nx, ny, 0.15], i * 6); N.set([nx, ny, 0.15], i * 6 + 3);
      }
      m.geometry.attributes.position.needsUpdate = true; m.geometry.attributes.normal.needsUpdate = true;
    }
  }
  // window floor (deep muscle) with baked occlusion
  const floorMesh = (function () {
    const NYF = 90, NTF = 70, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= NYF; i++) { const y = lerp(2.35, 5.1, i / NYF); for (let j = 0; j <= NTF; j++) { const th = lerp(-0.95, 0.95, j / NTF); const p = skinPos(th, y, WALL_S[5]); pos.push(p.x, p.y, p.z); uv.push(th * 1.2, y * 1.2);
      const px = th * WIN.k / WIN.bx, py = (y - WIN.y) / WIN.by; const d = Math.max(Math.abs(px), Math.abs(py)); const ao = 0.35 + 0.65 * sstep(1.0, 0.55, d); col.push(ao, ao * 0.95, ao * 0.95); } }
    for (let i = 0; i < NYF; i++) for (let j = 0; j < NTF; j++) { const a = i * (NTF + 1) + j, b = a + 1, c = a + NTF + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, map: muscleAlb, bumpMap: muscleBump, bumpScale: 2.5, roughness: 0.5, vertexColors: true, side: THREE.DoubleSide })); scene.add(m); return m;
  })();
  // tibia (ivory) at the window's anterior edge
  const bone = (function () {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 3.6, 28, 1), new THREE.MeshStandardMaterial({ color: 0xd9c9a6, map: boneAlb, bumpMap: boneBump, bumpScale: 2, roughness: 0.7 }));
    const p = skinPos(-0.84, 3.8, 0.5); m.position.copy(p); m.position.z += 0.0; scene.add(m); return m;
  })();

  // ---------- access path (hand -> puncture -> vein) ----------
  const veinC = (y, off = 0.095) => skinPos(0.02, y, WALL_S[5]).add(V3(0, 0, off));
  const Q = skinPos(0.02, 2.25, 1.0);
  const dirOut = V3(0.82, -0.16, 0.55).normalize();
  const E1 = Q.clone().addScaledVector(dirOut, 1.0), E0 = Q.clone().addScaledVector(dirOut, 2.7);
  const vinPts = [2.75, 3.1, 3.7, 4.4, 5.2, 5.7].map((y) => veinC(y));
  const mid = Q.clone().lerp(vinPts[0], 0.42).add(V3(0, 0, -0.07));
  const acc = new THREE.CatmullRomCurve3([E0, E1, Q, mid, ...vinPts], false, "centripetal");
  const LACC = acc.getLength(); const accTab = acc.getSpacedPoints(1400); // arc-length spaced
  const sOfPoint = (p) => { let b = 0, bd = 1e9; accTab.forEach((q, i) => { const d = q.distanceToSquared(p); if (d < bd) { bd = d; b = i; } }); return (b / 1400) * LACC; };
  const sQ = sOfPoint(Q);
  const sOfY = (y) => { for (let i = 1; i <= 1400; i++) { if (accTab[i].y >= y && (i / 1400) * LACC > sQ + 0.2) { return (i / 1400) * LACC; } } return LACC; };
  const at = (s) => acc.getPointAt(clamp(s / LACC)); const tangAt = (s) => acc.getTangentAt(clamp(s / LACC));

  // ---------- vessels ----------
  function frameFor(T) { let N = V3(1, 0, 0); if (Math.abs(T.dot(N)) > 0.9) N = V3(0, 0, 1); N = N.sub(T.clone().multiplyScalar(T.dot(N))).normalize(); return [N, T.clone().cross(N)]; }
  function tubeInto(geo, pts, radii, radial) {
    const n = pts.length; let pos = geo.attributes.position ? geo.attributes.position.array : null; const need = n * (radial + 1) * 3;
    if (!pos || pos.length !== need) { pos = new Float32Array(need); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(need), 3)); const idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + 1, c = a + radial + 1, d = c + 1; idx.push(a, c, b, b, c, d); } geo.setIndex(idx); }
    const nor = geo.attributes.normal.array;
    for (let i = 0; i < n; i++) {
      const T = (i < n - 1 ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize(); const [N, B] = frameFor(T);
      for (let j = 0; j <= radial; j++) { const a = (j / radial) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); const nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s; const o = (i * (radial + 1) + j) * 3; pos[o] = pts[i].x + nx * radii[i]; pos[o + 1] = pts[i].y + ny * radii[i]; pos[o + 2] = pts[i].z + nz * radii[i]; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; }
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere();
  }
  const VY0 = 2.55, VY1 = 5.5, NV = 120;
  const veinWall = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial({ color: 0x2a55d8, transparent: true, opacity: 0.34, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })); veinWall.renderOrder = 3; scene.add(veinWall);
  const bloodMat = new THREE.MeshStandardMaterial({ color: 0x0a1a66, emissive: 0x0a2a9a, emissiveIntensity: 0.5, roughness: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 0.3, depthWrite: false });
  const blood = new THREE.Mesh(new THREE.BufferGeometry(), bloodMat); blood.renderOrder = 2; scene.add(blood);
  const artMat = new THREE.MeshPhysicalMaterial({ color: 0xc4103e, emissive: 0x6a0420, emissiveIntensity: 0.4, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const artery = new THREE.Mesh(new THREE.BufferGeometry(), artMat); scene.add(artery);
  const nerveMat = new THREE.MeshStandardMaterial({ color: 0xf2b53a, emissive: 0x8a5a08, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.3 });
  const nerve = new THREE.Mesh(new THREE.BufferGeometry(), nerveMat); scene.add(nerve);
  const side = (th, off, y) => { const p = skinPos(th, y, WALL_S[5]); const nrm = V3(Math.sin(th), 0, Math.cos(th)); return p.addScaledVector(nrm, off); };
  const artPts = [], nervePts = [], artR = [], nerveR = []; for (let i = 0; i < 60; i++) { const y = lerp(2.4, 5.2, i / 59); artPts.push(side(0.62, 0.05, y).add(V3(0.015 * Math.sin(y * 9), 0, 0))); nervePts.push(side(-0.5, 0.02, y)); artR.push(0.052); nerveR.push(0.02); }
  tubeInto(artery.geometry, artPts, artR, 14); tubeInto(nerve.geometry, nervePts, nerveR, 8);
  // tributary veins (sapphire)
  const tribMat = new THREE.MeshPhysicalMaterial({ color: 0x2146c8, roughness: 0.2, clearcoat: 1, emissive: 0x0a1c70, emissiveIntensity: 0.35 });
  [[3.15, -0.2, 0.30], [4.55, 0.25, -0.22], [3.95, -0.34, 0.12]].forEach(([y, thEnd, dy]) => { const g = new THREE.BufferGeometry(); const pts = [], rr = []; for (let i = 0; i < 20; i++) { const k = i / 19; const th = lerp(0.02, thEnd, k * k); const y2 = y + dy * k; pts.push(skinPos(th, y2, WALL_S[5]).add(V3(0, 0, lerp(0.095, 0.03, k)))); rr.push(lerp(0.05, 0.022, k)); } tubeInto(g, pts, rr, 10); const m = new THREE.Mesh(g, tribMat); scene.add(m); });

  // ---------- timeline of the instruments ----------
  const CLOT_Y = 3.75, CLOT_HL = 0.31, CLOT_R = 0.092, MESH_L = 0.9, YTOP = 4.32, YBOT = 3.42;
  const sClot0 = sOfY(CLOT_Y), sTop0 = sOfY(YTOP), sBot0 = sOfY(YBOT), sApproach = sOfY(3.28), sStart = sOfY(2.55);
  const sFinalClot = sQ - 0.6;
  const pullDist = sClot0 - sFinalClot;
  const pullK = (t) => seg(t, TL.pull[0], TL.pull[1]);
  const shift = (t) => pullK(t) * pullDist;
  function sheathEnd(t) {
    if (t < TL.tipAdv[0]) return sStart;
    if (t < TL.tipAdv[1]) return lerp(sStart, sApproach, seg(t, TL.tipAdv[0], TL.tipAdv[1]));
    if (t < TL.thru[0]) return sApproach + 0.012 * Math.sin(t * 2.1);
    if (t < TL.thru[1]) return lerp(sApproach, sTop0, seg(t, TL.thru[0], TL.thru[1]));
    if (t < TL.deploy[0]) return sTop0;
    if (t < TL.deploy[1]) return lerp(sTop0, sBot0, seg(t, TL.deploy[0], TL.deploy[1]));
    return sBot0 - shift(t);
  }
  const deployK = (t) => seg(t, TL.deploy[0], TL.deploy[1]);
  const gripK = (t) => seg(t, TL.grip[0], TL.grip[1]);
  const meshDistal = (t) => sTop0 - shift(t);
  const clotS = (t) => sClot0 - shift(t);

  // catheter (draw range along the access curve)
  const catGeo = new THREE.TubeGeometry(acc, 900, 0.034, 12, false);
  const catMat = new THREE.MeshPhysicalMaterial({ color: 0xece4d6, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const catheter = new THREE.Mesh(catGeo, catMat); scene.add(catheter);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.32, 20), new THREE.MeshPhysicalMaterial({ color: 0x2f6ee0, roughness: 0.3, clearcoat: 0.6 })); scene.add(hub);
  { const T = tangAt(0.01); hub.position.copy(E0).addScaledVector(T, -0.1); hub.quaternion.setFromUnitVectors(V3(0, 1, 0), T.clone().negate()); }
  const sheathMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.2, 18), new THREE.MeshPhysicalMaterial({ color: 0xf7f7f7, roughness: 0.25, clearcoat: 0.8 })); scene.add(sheathMesh);
  { const T = tangAt(sQ - 0.1); sheathMesh.position.copy(at(sQ - 0.12)); sheathMesh.quaternion.setFromUnitVectors(V3(0, 1, 0), T); }
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.007, 8, 18), new THREE.MeshStandardMaterial({ color: 0xc9b24a, metalness: 0.8, roughness: 0.25 })); scene.add(marker);
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xcfd3da, metalness: 0.9, roughness: 0.25 }); const core = new THREE.Mesh(new THREE.BufferGeometry(), coreMat); core.frustumCulled = false; scene.add(core);

  // clot
  const clot = (function () {
    const g = new THREE.SphereGeometry(1, 96, 64); const p = g.attributes.position; const r = rng(21);
    const ph = Array.from({ length: 9 }, () => r() * 6.28);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 0.7 * Math.sin(x * 6 + ph[0]) * Math.sin(y * 5 + ph[1]) + 0.5 * Math.sin(z * 9 + ph[2] + x * 4) + 0.35 * Math.sin((x + y + z) * 14 + ph[3]) + 0.2 * Math.sin((x - y) * 23 + ph[4]); const taper = 1 - 0.18 * Math.pow(Math.abs(y), 3);
      p.setXYZ(i, x * CLOT_R * (1 + 0.2 * n) * taper, y * CLOT_HL * (1 + 0.07 * n), z * CLOT_R * (1 + 0.2 * n) * taper); }
    g.computeVertexNormals(); { const nn = g.attributes.normal, key = (i) => Math.round(p.getX(i) * 4000) + "," + Math.round(p.getY(i) * 4000) + "," + Math.round(p.getZ(i) * 4000); const acc = new Map(); for (let i = 0; i < p.count; i++) { const k = key(i); const a = acc.get(k) || [0, 0, 0]; a[0] += nn.getX(i); a[1] += nn.getY(i); a[2] += nn.getZ(i); acc.set(k, a); } for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)); const l = Math.hypot(a[0], a[1], a[2]) || 1; nn.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } }
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x4a0710, emissive: 0x220306, emissiveIntensity: 0.7, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45, bumpMap: clotBump, bumpScale: 4 })); scene.add(m); return m;
  })();

  // mesh cage (stent retriever): braided nitinol wires built per frame
  const meshWires = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xf2e8cc, emissive: 0x4a3c1c, emissiveIntensity: 0.6, metalness: 0.55, roughness: 0.3, envMapIntensity: 1.6 })); meshWires.frustumCulled = false; scene.add(meshWires);
  const NWIRE = 7, NSEG = 36, WRAD = 0.0065, WRADIAL = 6;
  function buildMesh(t) {
    const dk = deployK(t); if (t < TL.deploy[0] - 0.05 && t < TL.thru[0]) { meshWires.visible = false; core.visible = false; return; }
    const sd = meshDistal(t); const sE = sheathEnd(t); const rev = t < TL.deploy[0] ? 0 : clamp(sd - sE, 0, MESH_L); const gk = gripK(t);
    const T0 = t < TL.deploy[0] ? 1 : 0; // before deploy the collapsed mesh rides inside the sheath: only the core wire shows
    // core wire from sheath end to distal tip bead
    const cpts = [], cr = []; for (let i = 0; i <= 20; i++) { const s = lerp(sE - 0.02, sd + 0.02, i / 20); cpts.push(at(s)); cr.push(0.011); } tubeInto(core.geometry, cpts, cr, 6); core.visible = true;
    if (rev < 0.03) { meshWires.visible = false; return; }
    meshWires.visible = true;
    const Rfull = lerp(0.086, 0.108, gk);
    const all = [], allR = []; const geoPos = [], geoNor = [], geoIdx = []; let base = 0;
    for (let dir = 0; dir < 2; dir++) for (let w = 0; w < NWIRE; w++) {
      const pts = [], rad = [];
      for (let i = 0; i <= NSEG; i++) {
        const k = i / NSEG; const s = sd - rev * k; const T = tangAt(s); const [N, B] = frameFor(T);
        const edge = sstep(0, 0.18, k) * (1 - 0.0); const open = sstep(0.0, 0.2, rev / MESH_L - 0.0 * k);
        const taperEnd = 0.35 + 0.65 * sstep(0.0, 0.10, k) * sstep(0.0, 0.10, 1 - k + 0.0);
        const R = Rfull * (0.18 + 0.82 * edge) * (0.45 + 0.55 * clamp(rev / 0.5)) * taperEnd; const ang = (w / NWIRE) * 6.283 + (dir ? -1 : 1) * k * 7.2 + 0.4 * dir;
        const c = at(s); pts.push(c.clone().addScaledVector(N, Math.cos(ang) * R).addScaledVector(B, Math.sin(ang) * R)); rad.push(WRAD);
      }
      for (let i = 0; i <= NSEG; i++) { const Tn = (i < NSEG ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize(); const [N, B] = frameFor(Tn);
        for (let j = 0; j <= WRADIAL; j++) { const a = (j / WRADIAL) * 6.283, c = Math.cos(a), s2 = Math.sin(a); const nx = N.x * c + B.x * s2, ny = N.y * c + B.y * s2, nz = N.z * c + B.z * s2; geoPos.push(pts[i].x + nx * WRAD, pts[i].y + ny * WRAD, pts[i].z + nz * WRAD); geoNor.push(nx, ny, nz); } }
      for (let i = 0; i < NSEG; i++) for (let j = 0; j < WRADIAL; j++) { const a = base + i * (WRADIAL + 1) + j, b = a + 1, c = a + WRADIAL + 1, d = c + 1; geoIdx.push(a, c, b, b, c, d); }
      base += (NSEG + 1) * (WRADIAL + 1);
    }
    const g = meshWires.geometry; g.setAttribute("position", new THREE.Float32BufferAttribute(geoPos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(geoNor, 3)); g.setIndex(geoIdx); g.computeBoundingSphere();
  }

  // blood flow particles
  const NP = 150; const partGeo = new THREE.BufferGeometry(); const partPos = new Float32Array(NP * 3); partGeo.setAttribute("position", new THREE.BufferAttribute(partPos, 3));
  const pr = rng(33); const pseed = Array.from({ length: NP }, () => [pr(), pr() * 6.283, pr()]);
  const partMat = new THREE.PointsMaterial({ color: 0x78a8ff, size: 0.022, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }); const parts = new THREE.Points(partGeo, partMat); parts.frustumCulled = false; scene.add(parts);
  const cum = []; { let a = 0; for (let i = 0; i <= 2300; i++) { const t = i * 0.01; cum.push(a); a += 0.01 * flowSpeed(t); } }
  function flowSpeed(t) { return 0.025 + 0.34 * sstep(TL.flow[0], TL.flow[1], t); }
  const phaseAt = (t) => cum[Math.min(2299, Math.floor(t * 100))];

  // ---------- surgeon hand (blue nitrile, anatomical) ----------
  const gloveMat = new THREE.MeshPhysicalMaterial({ color: 0x2c70ea, roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color(0x8fc0ff), bumpMap: gloveBump, bumpScale: 0.8 });
  const hand = new THREE.Group(); scene.add(hand);
  const cap = (r, l) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 16), gloveMat);
  function finger(x, lens, r, curls, spread = 0) {
    const root = new THREE.Group(); root.position.set(x, 0.0, 0.26); root.rotation.set(0, spread, 0); let parent = root;
    lens.forEach((L, i) => { const j = new THREE.Group(); j.rotation.x = curls[i]; parent.add(j); const c = cap(r * (1 - i * 0.03), L); c.rotation.x = Math.PI / 2; c.position.z = L / 2 + r * 0.55; j.add(c); const nxt = new THREE.Group(); nxt.position.z = L + r * 0.9; j.add(nxt); parent = nxt; });
    hand.add(root); return root;
  }
  { const sg = new THREE.SphereGeometry(1, 40, 28); const el = (x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(sg, gloveMat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); hand.add(m); return m; };
    el(0, 0, 0.02, 0.25, 0.07, 0.27); el(0, 0.025, -0.04, 0.23, 0.055, 0.22); el(-0.02, -0.02, -0.2, 0.2, 0.07, 0.15);
    [-0.165, -0.055, 0.055, 0.165].forEach((x) => el(x, 0.0, 0.27, 0.05, 0.046, 0.05)); }
  finger(-0.165, [0.2, 0.12, 0.09], 0.043, [0.55, 0.75, 0.45], 0.05); // index (pinch)
  finger(-0.055, [0.21, 0.13, 0.095], 0.045, [1.25, 1.6, 1.0], 0.0);
  finger(0.055, [0.2, 0.12, 0.09], 0.043, [1.3, 1.65, 1.0], -0.03);
  finger(0.165, [0.16, 0.1, 0.07], 0.039, [1.3, 1.6, 1.0], -0.07);
  { const th = new THREE.Group(); th.position.set(-0.28, -0.03, 0.08); th.rotation.set(0.35, -0.55, 0); hand.add(th); const a = cap(0.05, 0.17); a.rotation.x = Math.PI / 2; a.position.z = 0.12; th.add(a); const j2 = new THREE.Group(); j2.position.z = 0.27; j2.rotation.set(0.25, -0.35, 0); th.add(j2); const b = cap(0.043, 0.13); b.rotation.x = Math.PI / 2; b.position.z = 0.1; j2.add(b); }
  { const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 28), gloveMat); wr.rotation.x = Math.PI / 2; wr.position.z = -0.42; hand.add(wr); const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.05, 12, 32), new THREE.MeshPhysicalMaterial({ color: 0x4a86ee, roughness: 0.3, clearcoat: 0.5 })); cuff.position.z = -0.62; hand.add(cuff);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 1.2, 28), new THREE.MeshStandardMaterial({ color: 0x35504a, roughness: 0.85 })); sl.rotation.x = Math.PI / 2; sl.position.z = -1.3; hand.add(sl); }
  hand.scale.setScalar(1.15);
  function placeHand(t) {
    const sh = sQ - 0.85 - 0.3 * seg(t, TL.pull[0], TL.pull[1]) + 0.18 * Math.sin(t * 1.3) * (t < TL.thru[0] ? 1 : 0.4) + 0.3 * (1 - seg(t, 0.2, 3.0)) * 0 ;
    const P = at(sh), T = tangAt(sh);
    const up = V3(0, 1, 0.35).normalize(); const Zd = T.clone(); const Xd = up.clone().cross(Zd).normalize(); const Yd = Zd.clone().cross(Xd);
    const m = new THREE.Matrix4().makeBasis(Xd, Yd, Zd); hand.quaternion.setFromRotationMatrix(m);
    // pinch point (between thumb and index tips) lies ≈ (−0.2, −0.02, 0.62) in hand space
    const pinch = V3(-0.2, -0.12, 0.62).multiplyScalar(1.15).applyQuaternion(hand.quaternion); hand.position.copy(P).sub(pinch);
  }

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xffe8dc, 0x1a0e0a, 0.38));
  const key = new THREE.SpotLight(0xfff0e2, 520, 40, 0.34, 0.6, 1.6); key.position.set(4.2, 8.5, 8.5); key.target.position.set(0.3, 3.6, 0.2); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xd8e6ff, 1.5); rim.position.set(-6, 5, -7); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffc9a8, 0.55); fill.position.set(-5, 2, 6); scene.add(fill);
  const practical = new THREE.PointLight(0xfff2e0, 0, 6, 1.6); scene.add(practical);

  // ---------- post: depth of field + grade ----------
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 2, depthTexture: new THREE.DepthTexture(W, H), minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType });
  const postScene = new THREE.Scene(); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dofMat = new THREE.ShaderMaterial({
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, uNear: { value: camera.near }, uFar: { value: camera.far }, uFocus: { value: 6 }, uAp: { value: 1 }, uMax: { value: 6 }, uRes: { value: new THREE.Vector2(W, H) }, uTop: { value: 0 }, uTime: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tC; uniform sampler2D tD; uniform float uNear, uFar, uFocus, uAp, uMax, uTop, uTime; uniform vec2 uRes;
      float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
      float coc(vec2 uv){ float d = lin(texture2D(tD, uv).x); return clamp(abs(d - uFocus) / max(d, 0.05) * uAp, 0.0, uMax); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      void main(){
        float c0 = 0.0; vec3 acc = texture2D(tC, vUv).rgb; float wsum = 1.0;
        if (false && c0 > 0.35) { for (int i = 0; i < 28; i++) { float fi = float(i) + 0.5; float r = sqrt(fi / 28.0); float a = fi * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r * c0 / uRes; vec2 uv = vUv + o; float c1 = coc(uv); float w = smoothstep(0.0, 1.5, c1 + 0.5 * c0 - r * c0 * 0.5 + 0.2); acc += texture2D(tC, uv).rgb * w; wsum += w; } acc /= wsum; }
        vec3 col = acc * 1.0;
        vec3 hi = max(col - 1.05, 0.0); col += hi * 0.25;
        col = aces(col * 1.12);
        float vg = smoothstep(1.05, 0.35, length((vUv - 0.5) * vec2(1.0, 1.25))); col *= mix(0.55, 1.0, vg);
        col *= 1.0 - uTop * smoothstep(0.55, 0.96, vUv.y) ; col *= 1.0 - uTop * 0.7 * smoothstep(0.12, 0.0, vUv.y);
        col = pow(col, vec3(1.0 / 2.2 * 2.2)); gl_FragColor = vec4(col, 1.0);
      }`, depthTest: false, depthWrite: false });
  dofMat.toneMapped = false; postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dofMat));

  // ---------- camera rig ----------
  const clotWorld = (t) => at(clotS(t));
  const K = (px, py, pz, tx, ty, tz, fov = 30) => () => ({ p: V3(px, py, pz), t: V3(tx, ty, tz), fov });
  const macroF = (ox, oy, oz, fov, yFrom) => (t) => { const c = clotWorld(t); const ty = lerp(3.75, c.y, yFrom); return { p: V3(0.42 + ox, ty + oy, 2.2 + oz), t: V3(0.30, ty, 0.42), fov }; };
  const camSegs = [
    [0.0, 3.0, K(0.9, 4.7, 15.8, 0.3, 4.55, 0), K(1.7, 3.3, 6.8, 0.72, 3.2, 0.3)],
    [3.0, 7.9, K(1.7, 3.3, 6.8, 0.72, 3.2, 0.3), K(1.0, 3.55, 5.0, 0.4, 3.45, 0.35)],
    [7.9, 8.9, K(1.0, 3.55, 5.0, 0.4, 3.45, 0.35), (t) => ({ p: V3(0.45, 3.8, 2.5), t: V3(0.14, 3.76, 0.42), fov: 27 })],
    [8.9, 18.0, (t) => ({ p: V3(lerp(0.45, 0.3, seg(t, 8.9, 18)), 3.8 + 0.06 * Math.sin(t * 0.7), lerp(2.5, 2.35, seg(t, 8.9, 18))), t: V3(0.14, lerp(3.76, 3.7, seg(t, 14, 18)), 0.42), fov: 27 }), (t) => ({ p: V3(0.3, 3.78, 2.35), t: V3(0.14, 3.7, 0.42), fov: 27 })],
    [18.0, 19.8, (t) => ({ p: V3(0.3, 3.78, 2.35), t: V3(0.14, 3.7, 0.42), fov: 27 }), K(1.5, 3.0, 7.0, 0.42, 2.95, 0.4, 30)],
    [19.8, 22.01, K(1.5, 3.0, 7.0, 0.42, 2.95, 0.4, 30), K(1.25, 3.05, 7.6, 0.42, 3.0, 0.4, 30)],
  ];
  function camAt(t) { let s = camSegs[camSegs.length - 1]; for (const g of camSegs) if (t < g[1]) { s = g; break; } const k = ease((t - s[0]) / (s[1] - s[0])); const a = s[2](t), b = s[3](t); return { p: a.p.clone().lerp(b.p, k), t: a.t.clone().lerp(b.t, k), fov: lerp(a.fov, b.fov, k) }; }

  // ---------- UI labels (DOM in this composition) ----------
  const labels = Array.from(document.querySelectorAll("#stage-ui .lb")).map((el) => ({ el, a: +el.dataset.a, b: +el.dataset.b, anchor: el.dataset.anchor, line: document.getElementById(el.id + "-ln"), dot: document.getElementById(el.id + "-dot") }));
  const anchors = {
    clot: (t) => clotWorld(t).add(V3(0.06, 0, 0.09)), vein: () => veinC(4.75, 0.1).add(V3(0.0, 0, 0.12)), cath: (t) => at(sheathEnd(t) - 0.05).add(V3(0, 0, 0.05)), mesh: (t) => at(meshDistal(t) - 0.45), flow: () => veinC(4.4, 0.1), artery: () => artPts[40], nerve: () => nervePts[34], puncture: () => Q.clone(), clotOut: (t) => clotWorld(t),
  };
  function updateLabels(t) {
    const v = V3();
    labels.forEach((L) => {
      const al = clamp((t - L.a) / 0.3) * clamp((L.b - t) / 0.3); L.el.style.opacity = al.toFixed(3);
      if (al <= 0) return; const p = anchors[L.anchor](t).clone().project(camera); const sx = (p.x * 0.5 + 0.5) * W, sy = (-p.y * 0.5 + 0.5) * H;
      const r = L.el.getBoundingClientRect ? { l: +L.el.dataset.x, t: +L.el.dataset.y, w: +L.el.dataset.w, h: 96 } : null; const ex = sx > r.l + r.w / 2 ? r.l + r.w : r.l, ey = r.t + r.h / 2; const k = easeO((t - L.a) / 0.4);
      L.line.setAttribute("x1", ex); L.line.setAttribute("y1", ey); L.line.setAttribute("x2", lerp(ex, sx, k)); L.line.setAttribute("y2", lerp(ey, sy, k)); L.dot.setAttribute("cx", sx); L.dot.setAttribute("cy", sy); L.dot.setAttribute("r", 7 + 2 * Math.sin(t * 6));
    });
  }

  // ---------- frame ----------
  function renderAt(t) {
    uni.uTime.value = t; const open = seg(t, TL.open[0], TL.open[1]); uni.uOpen.value = open; updateWalls(open);
    const flushK = sstep(TL.flow[0], TL.flow[1] + 1.5, t); uni.uFlush.value = flushK;
    // camera
    const c = window.__dbg ? window.__dbg(t) : camAt(t); camera.position.copy(c.p); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.t);
    const sh = t > 7.9 && t < 8.6 ? Math.sin((t - 7.9) / 0.7 * Math.PI) * 0.006 : 0; camera.position.x += sh * Math.sin(t * 91); camera.position.y += sh * Math.cos(t * 77);
    const macro = sstep(7.9, 8.9, t) * (1 - sstep(18.0, 19.6, t));
    const fp = clotWorld(t).lerp(c.t, 1 - macro); dofMat.uniforms.uFocus.value = camera.position.distanceTo(fp); dofMat.uniforms.uAp.value = lerp(0.25, 1.15, macro); dofMat.uniforms.uMax.value = lerp(5, 11, macro);
    dofMat.uniforms.uTop.value = 1 - sstep(8, 15, camera.position.distanceTo(c.t));
    // vessels: vein distension around the clot, relaxes after removal
    const removed = sstep(TL.pull[0] + 0.5, TL.flow[1] + 0.5, t); const swell = 1 - removed;
    const vp = [], vr = [], br = []; for (let i = 0; i < NV; i++) { const y = lerp(VY0, VY1, i / (NV - 1)); const dist = sstep(3.55, 2.9, y) * 0.5 + sstep(3.9, 4.6, y) * 0.0; const bump = 1 + (0.34 * Math.exp(-Math.pow((y - 3.1) / 0.45, 2)) + 0.08 * Math.exp(-Math.pow((y - 3.75) / 0.3, 2))) * swell; vp.push(veinC(y, 0.095)); vr.push(0.118 * bump); br.push(0.1 * bump); }
    tubeInto(veinWall.geometry, vp, vr, 22); tubeInto(blood.geometry, vp, br, 20);
    bloodMat.emissiveIntensity = lerp(0.18, 0.95, sstep(TL.flow[0], TL.flow[1], t)); bloodMat.color.setHex(removed > 0.5 ? 0x123a9e : 0x0a1a66); bloodMat.emissive.setRGB(lerp(0.02, 0.06, removed), lerp(0.05, 0.2, removed), lerp(0.28, 0.75, removed));
    const hb = (Math.sin(t * 2 * Math.PI * (1.25 - 0.15 * removed)) + 1) * 0.5; artMat.emissiveIntensity = 0.35 + 0.5 * Math.pow(hb, 6); nerveMat.emissiveIntensity = 0.45 + 0.25 * Math.sin(t * 3);
    // particles
    const ph = phaseAt(t); for (let i = 0; i < NP; i++) { const [a, ang, rr] = pseed[i]; const f = ((a + ph) % 1 + 1) % 1; const y = lerp(2.65, 5.4, f); const inClot = removed < 0.3 && y > 3.42 && y < 4.1 ? 1 : 0; const p = veinC(y, 0.095); const R = 0.075 * rr; partPos[i * 3] = p.x + Math.cos(ang) * R; partPos[i * 3 + 1] = inClot ? -50 : y; partPos[i * 3 + 2] = p.z + Math.sin(ang) * R; }
    partGeo.attributes.position.needsUpdate = true; partMat.size = lerp(0.016, 0.026, removed);
    // instruments
    const sE = sheathEnd(t); catGeo.setDrawRange(0, Math.max(0, Math.floor((sE / LACC) * 900)) * 12 * 6);
    marker.position.copy(at(sE - 0.02)); marker.quaternion.setFromUnitVectors(V3(0, 0, 1), tangAt(sE));
    buildMesh(t);
    const cs = clotS(t); const T = tangAt(cs); clot.position.copy(at(cs)); clot.quaternion.setFromUnitVectors(V3(0, 1, 0), T);
    const gk = gripK(t); const jig = t > TL.thru[0] && t < TL.thru[1] ? 0.012 * Math.sin(t * 38) : 0; clot.scale.set(lerp(1, 0.9, gk) + jig, lerp(1, 1.05, gk), lerp(1, 0.9, gk) + jig);
    placeHand(t);
    practical.position.copy(at(sE + 0.12)).add(V3(0, 0, 0.1)); practical.intensity = sstep(7.8, 9.0, t) * 0.5 * (1 - sstep(18.4, 19.4, t));
    key.intensity = 520 + 120 * sstep(7.8, 8.8, t) * (1 - sstep(18.4, 19.4, t));
    // render
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(postScene, postCam);
    updateLabels(t);
  }
  window.__renderAt = renderAt;
  window.addEventListener("hf-seek", (ev) => renderAt(ev.detail.time));
  renderAt(0);
  const tl = gsap.timeline({ paused: true }); const clk = { t: 0 }; tl.to(clk, { t: TL.dur, duration: TL.dur, ease: "none" }, 0); window.__timelines["stage"] = tl;
})();
