// Endoscopic sharp-object removal — deterministic side cross-section scene. render(t) draws one frame (seconds).
(function () {
  const TL = window.TL, CAPS = window.CAPS;
  const W = 1080, H = 1920, SCX = 540, SCY = 820;
  const cv = document.getElementById("c"); const ctx = cv.getContext("2d");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeO = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const segL = (t, a, b) => clamp((t - a) / (b - a));
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- geometry ----------
  function cr(pts, n, closed) {
    const out = [], N = pts.length;
    const get = (i) => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    const segs = closed ? N : N - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    if (!closed) out.push(pts[N - 1].slice());
    return out;
  }
  class Path {
    constructor(p) { this.p = p; this.c = [0]; for (let i = 1; i < p.length; i++) this.c.push(this.c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.c[this.c.length - 1]; }
    at(s) {
      const p = this.p, c = this.c; let i;
      if (s <= 0) { i = 1; } else if (s >= this.L) { i = p.length - 1; } else { let lo = 1, hi = p.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < s) lo = m + 1; else hi = m; } i = lo; }
      const a = p[i - 1], b = p[i]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      const base = c[i - 1]; const d = s - base; // linear extrapolation outside
      return { x: a[0] + tx * d, y: a[1] + ty * d, tx, ty, nx: -ty, ny: tx };
    }
    slice(s0, s1, step = 6) { const o = []; for (let s = s0; s < s1; s += step) { const q = this.at(s); o.push([q.x, q.y]); } const q = this.at(s1); o.push([q.x, q.y]); return o; }
    sOf(pt) { let best = 0, bd = 1e18; for (let i = 0; i < this.p.length; i++) { const d = Math.hypot(this.p[i][0] - pt[0], this.p[i][1] - pt[1]); if (d < bd) { bd = d; best = this.c[i]; } } return best; }
  }

  // key positions
  const PIN_L = 100, HOOD = 52, DEPTH = 18;
  const T0 = [762, 1392];
  const th2 = (62 * Math.PI) / 180, D2 = [Math.cos(th2), Math.sin(th2)];
  const A2 = [T0[0] - 80 * D2[0], T0[1] - 80 * D2[1]];
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const dg = Math.PI / 180;
  const after = [
    [A2[0] + 40 * D2[0], A2[1] + 40 * D2[1]],
    (() => { const r = rot(D2, 18 * dg); return [A2[0] + 85 * r[0], A2[1] + 85 * r[1]]; })(),
    (() => { const r = rot(D2, 40 * dg); return [A2[0] + 85 * D2[0] + 60 * r[0], A2[1] + 85 * D2[1] + 60 * r[1]]; })(),
  ];
  const ctrl = [[-420, 240], [-200, 280], [60, 322], [200, 336], [312, 345], [400, 366], [447, 430], [452, 560], [448, 800], [455, 980], [470, 1100], [500, 1160],
    [560, 1200], [A2[0] - 90 * D2[0], A2[1] - 90 * D2[1]], [A2[0] - 45 * D2[0], A2[1] - 45 * D2[1]], A2, after[0], after[1], after[2]];
  const path = new Path(cr(ctrl, 16, false));
  const sM = path.sOf([312, 345]), sGE = path.sOf([500, 1160]), sA2 = path.sOf(A2);
  const sPause = sA2 - 95, sOut = sM - 150, sIn0 = sM - 60;

  const stCtrl = [[478, 1150], [540, 1125], [620, 1140], [690, 1190], [742, 1262], [772, 1370], [772, 1460], [715, 1535], [610, 1578], [525, 1572], [455, 1520], [420, 1440], [425, 1350], [445, 1265], [462, 1200]];
  const stPts = cr(stCtrl, 14, true);
  function polyOffset(pts, off) {
    const n = pts.length; let cx = 0, cy = 0; pts.forEach((p) => { cx += p[0]; cy += p[1]; }); cx /= n; cy /= n;
    return pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; let nx = ty / l, ny = -tx / l;
      if ((p[0] - cx) * nx + (p[1] - cy) * ny < 0) { nx = -nx; ny = -ny; } return [p[0] + nx * off, p[1] + ny * off]; });
  }
  const tractS0 = sM - 10, tractS1 = sGE + 22;
  const tractPts = path.slice(tractS0, tractS1, 6);
  function tractOffset(off) { const o = []; for (let s = tractS0; s <= tractS1; s += 6) { const q = path.at(s); o.push([q.x + q.nx * off, q.y + q.ny * off]); } return o; }

  // ---------- scope timeline ----------
  function sTip(t) {
    const [a0, a1] = TL.approach, [r0, r1] = TL.retract;
    if (t < 2.6) return lerp(sIn0, sPause, seg(t, 0.15, 2.6));
    if (t < a0) return sPause + 3 * Math.sin((t - 2.6) * 1.7);
    if (t < a1) return lerp(sPause, sA2, seg(t, a0, a1));
    if (t < r0) return sA2;
    return lerp(sA2, sOut, seg(t, r0, r1));
  }
  const tipPos = (t) => path.at(sTip(t));

  // pull progress k, snare phases
  const kPull = (t) => seg(t, TL.pull[0], TL.pull[1]);
  const D2ang = Math.atan2(D2[1], D2[0]);
  const phi0 = 8 * dg;

  // ---------- camera ----------
  let CAM = { cx: 0, cy: 0, z: 1, rot: 0 };
  const FOC = [A2[0] + 62 * D2[0], A2[1] + 62 * D2[1]];
  const K = (cx, cy, z, r = 0) => () => [cx, cy, z, r];
  const trackF = (z, off) => (t) => { const q = path.at(sTip(t) + off); return [q.x, q.y, z, 0]; };
  const camSegs = [
    [0.0, 1.3, K(430, 680, 0.92), K(470, 990, 1.04)],
    [1.3, 2.7, K(470, 990, 1.04), K(655, 1290, 2.05)],
    [2.7, 3.0, K(655, 1290, 2.05), K(655, 1295, 2.1)],
    [3.0, 4.0, K(655, 1295, 2.1), K(500, 930, 1.3)],
    [4.0, 7.9, K(500, 930, 1.3), K(492, 1010, 1.4)],
    [7.9, 8.9, K(492, 1010, 1.4), (t) => [FOC[0], FOC[1], 4.6, -62 * dg]],
    [8.9, 15.8, (t) => [FOC[0], FOC[1], 4.6, -62 * dg], (t) => [FOC[0], FOC[1], 4.95, -62 * dg]],
    [15.8, 17.8, (t) => [FOC[0], FOC[1], 4.95, -62 * dg], trackF(1.7, 40)],
    [17.8, 20.2, trackF(1.7, 40), trackF(1.05, 60)],
    [20.2, 22.01, trackF(1.05, 60), K(300, 560, 0.95)],
  ];
  function camAt(t) {
    let s = camSegs[camSegs.length - 1];
    for (const g of camSegs) if (t < g[1]) { s = g; break; }
    const k = ease((t - s[0]) / (s[1] - s[0])); const a = s[2](t), b = s[3](t);
    return { cx: lerp(a[0], b[0], k), cy: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), rot: lerp(a[3], b[3], k) };
  }
  const w2s = (x, y) => { const c = Math.cos(CAM.rot), s = Math.sin(CAM.rot); const dx = x - CAM.cx, dy = y - CAM.cy; return [SCX + CAM.z * (c * dx - s * dy), SCY + CAM.z * (s * dx + c * dy)]; };

  // ---------- drawing helpers ----------
  function line(pts, w, style, cap = "round") {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.lineWidth = w; ctx.strokeStyle = style; ctx.lineCap = cap; ctx.lineJoin = "round"; ctx.stroke();
  }
  function closedPath(pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
  function glow(x, y, r, color, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color.replace("A", a)); g.addColorStop(1, color.replace("A", 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function gem(pts, w, base, light) { line(pts, w + 3, "rgba(0,0,0,0.35)"); line(pts, w, base); line(pts, Math.max(1.5, w * 0.34), light); }
  function gold(pts, w, t, seed) {
    line(pts, w + 6, "rgba(255,190,60,0.16)"); line(pts, w, "#e8a826"); line(pts, w * 0.4, "#fff0b0");
    // travelling pulses
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const n = pts.length; for (let k = 0; k < 4; k++) { const f = (t * 0.22 + k / 4 + seed) % 1; const p = pts[Math.floor(f * (n - 1))]; glow(p[0], p[1], 14, "rgba(255,225,120,A)", 0.9); }
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- background ----------
  function drawBackground(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050B18"); g.addColorStop(0.55, "#0A1424"); g.addColorStop(1, "#050B18");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // faint blueprint grid (parallax with camera)
    ctx.save(); ctx.strokeStyle = "rgba(56,189,248,0.07)"; ctx.lineWidth = 1;
    const gs = 90 * Math.max(0.8, CAM.z * 0.35), ox = (-CAM.cx * CAM.z * 0.3) % gs, oy = (-CAM.cy * CAM.z * 0.3) % gs;
    ctx.beginPath(); for (let x = ox; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = oy; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); ctx.restore();
    glow(540, 900, 900, "rgba(40,110,190,A)", 0.22);
  }
  function drawVignette() { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.62)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

  // ---------- anatomy ----------
  const headPts = cr([[560, 330], [545, 220], [470, 135], [390, 140], [340, 195], [312, 262], [296, 292], [318, 305], [308, 330], [318, 345], [306, 362], [318, 392], [330, 430], [372, 470], [392, 525]], 8, false);
  const torsoPts = cr([[392, 525], [330, 590], [280, 720], [258, 900], [264, 1100], [290, 1300], [335, 1480], [410, 1640], [440, 1760], [700, 1760], [730, 1560], [772, 1300], [770, 1000], [740, 760], [660, 610], [570, 520]], 10, false);
  function drawBody(t) {
    // torso
    ctx.save();
    closedPath(torsoPts); let g = ctx.createLinearGradient(250, 0, 780, 0); g.addColorStop(0, "rgba(55,95,150,0.42)"); g.addColorStop(0.5, "rgba(26,52,92,0.40)"); g.addColorStop(1, "rgba(18,34,64,0.50)");
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(120,205,255,0.55)"; ctx.stroke();
    ctx.restore();
    // head
    ctx.save(); closedPath(headPts); g = ctx.createLinearGradient(300, 140, 560, 520); g.addColorStop(0, "rgba(70,120,175,0.5)"); g.addColorStop(1, "rgba(28,55,100,0.46)");
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(130,210,255,0.6)"; ctx.stroke(); ctx.restore();
    // skull / cranial hint
    ctx.save(); ctx.strokeStyle = "rgba(200,225,250,0.20)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(450, 245, 100, 92, -0.1, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
    ctx.fillStyle = "rgba(255,150,170,0.10)"; ctx.beginPath(); ctx.ellipse(455, 255, 75, 60, 0, 0, 7); ctx.fill(); ctx.restore();
    // spine
    for (let i = 0; i < 26; i++) {
      const y = 545 + i * 44, x = 610 + 22 * Math.sin(i * 0.19) + (y > 1200 ? (y - 1200) * 0.05 : 0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.05 * Math.sin(i * 0.19));
      roundRect(-30, -17, 60, 34, 12); let gg = ctx.createLinearGradient(-30, 0, 30, 0); gg.addColorStop(0, "rgba(205,220,240,0.55)"); gg.addColorStop(1, "rgba(100,125,160,0.5)");
      ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = "rgba(210,235,255,0.55)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    // trachea with rings
    const trach = []; for (let y = 440; y <= 940; y += 12) trach.push([398 - (y - 440) * 0.012, y]);
    line(trach, 54, "rgba(120,200,255,0.20)"); line(trach, 46, "rgba(10,25,45,0.55)");
    ctx.save(); ctx.strokeStyle = "rgba(160,225,255,0.45)"; ctx.lineWidth = 3; for (let y = 450; y < 940; y += 17) { const x = 398 - (y - 440) * 0.012; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x + 24, y); ctx.stroke(); } ctx.restore();
    // lungs
    ctx.save(); ctx.fillStyle = "rgba(120,185,235,0.10)"; ctx.strokeStyle = "rgba(160,215,255,0.28)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(360, 610); ctx.bezierCurveTo(300, 700, 290, 960, 345, 1090); ctx.lineTo(410, 1090); ctx.bezierCurveTo(395, 900, 420, 740, 392, 600); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(520, 640); ctx.bezierCurveTo(600, 700, 690, 880, 670, 1090); ctx.lineTo(500, 1080); ctx.bezierCurveTo(525, 900, 520, 780, 505, 650); ctx.closePath(); ctx.fill(); ctx.stroke();
    // diaphragm
    ctx.strokeStyle = "rgba(255,150,130,0.30)"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(272, 1125); ctx.quadraticCurveTo(470, 1070, 740, 1105); ctx.stroke(); ctx.restore();
    // bottom cut-away fade
    const f = ctx.createLinearGradient(0, 1640, 0, 1780); f.addColorStop(0, "rgba(5,11,24,0)"); f.addColorStop(1, "rgba(5,11,24,0.95)"); ctx.fillStyle = f; ctx.fillRect(200, 1640, 650, 160);
  }

  // tract wall + stomach wall
  function drawTractAndStomach(t) {
    // pharynx widening
    ctx.save(); ctx.fillStyle = "rgba(120,30,40,0.55)"; ctx.beginPath(); ctx.ellipse(410, 390, 78, 48, 0.5, 0, 7); ctx.fill(); ctx.restore();
    // outer vessels/nerves (ruby right / sapphire left / gold)
    const rub = tractOffset(62), sap = tractOffset(-66), au1 = tractOffset(-54), au2 = tractOffset(56);
    gem(rub, 8, "#e0115f", "#ffb3cd"); gem(sap, 8, "#1f6bff", "#c4dcff"); gold(au1, 4, t, 0.0); gold(au2, 4, t, 0.5);
    // walls
    line(tractPts, 128, "#4a1018"); line(tractPts, 106, "#8d2230"); line(tractPts, 88, "#e0564c");
    line(stPts.concat([stPts[0]]), 128, "#4a1018"); line(stPts.concat([stPts[0]]), 106, "#8d2230"); line(stPts.concat([stPts[0]]), 88, "#e0564c");
    // vessels / nerves in the stomach wall
    const sRub = polyOffset(stPts, 32), sSap = polyOffset(stPts, 42), sAu = polyOffset(stPts, 24);
    const cl = (a) => a.concat([a[0], a[1]]);
    gem(cl(sRub), 7, "#e0115f", "#ffb3cd"); gem(cl(sSap), 7, "#1f6bff", "#c4dcff"); gold(cl(sAu), 3.6, t, 0.25);
    // branches near the pin contact zone (wall at right)
    const br = [[[780, 1330], [800, 1352], [818, 1372]], [[776, 1400], [800, 1410], [822, 1432]], [[772, 1440], [790, 1462], [796, 1490]]];
    br.forEach((b, i) => { const p = cr(b, 8, false); if (i === 1) gem(p, 5, "#1f6bff", "#c4dcff"); else gem(p, 5, "#e0115f", "#ffb3cd"); });
    gold(cr([[790, 1300], [812, 1340], [826, 1388]], 8, false), 3, t, 0.6);
    // lumen
    const lg = ctx.createRadialGradient(600, 1350, 20, 600, 1350, 320); lg.addColorStop(0, "#3a1220"); lg.addColorStop(1, "#1a0710");
    closedPath(stPts); ctx.fillStyle = lg; ctx.fill();
    line(tractPts, 44, "#220a12");
    // junction cap
    ctx.fillStyle = "#220a12"; ctx.beginPath(); ctx.ellipse(488, 1172, 26, 34, 0.4, 0, 7); ctx.fill();
    // mucosal folds (rugae) just inside the wall
    const rug = polyOffset(stPts, -12).map((p, i) => [p[0] + 5 * Math.sin(i * 0.9), p[1] + 5 * Math.cos(i * 0.7)]);
    ctx.save(); ctx.globalAlpha = 0.55; line(cl(rug), 9, "rgba(255,150,130,0.5)"); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.3; line(cl(polyOffset(stPts, -30)), 5, "rgba(255,120,100,0.5)"); ctx.restore();
    // tract mucosa highlight
    ctx.save(); ctx.globalAlpha = 0.35; line(tractOffset(-17), 3, "rgba(255,170,150,0.7)"); line(tractOffset(17), 3, "rgba(255,170,150,0.7)"); ctx.restore();
    // floating particles in stomach
    const r = rng(11); ctx.save(); for (let i = 0; i < 38; i++) { const bx = 450 + r() * 300, by = 1170 + r() * 380, ph = r() * 6; const x = bx + 12 * Math.sin(t * 0.6 + ph), y = by + 10 * Math.cos(t * 0.5 + ph * 1.3); ctx.fillStyle = `rgba(255,190,170,${0.12 + 0.1 * r()})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * r(), 0, 7); ctx.fill(); } ctx.restore();
  }

  // ---------- pin ----------
  // mapper (u along pin from tip to tail, v lateral) -> world
  function pinMapper(mode) { // mode: {free:{T,tipDir}} or {path:{s}}
    if (mode.free) { const T = mode.free.T, a = mode.free.ang; const td = [-Math.cos(a), -Math.sin(a)]; const nn = [-td[1], td[0]]; return (u, v) => [T[0] + td[0] * u + nn[0] * v, T[1] + td[1] * u + nn[1] * v]; }
    const s = mode.path.s; return (u, v) => { const q = path.at(s + u); return [q.x + q.nx * v, q.y + q.ny * v]; };
  }
  function drawPin(map, style) {
    const st = style || {}; const alpha = st.alpha == null ? 1 : st.alpha;
    const L = PIN_L; ctx.save(); ctx.globalAlpha = alpha;
    const pts = (u0, u1, v, n = 12) => { const o = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n); o.push(map(u, typeof v === "function" ? v(u) : v)); } return o; };
    const arm1 = pts(10, L - 12, 0);
    const arm2 = pts(30, L - 14, (u) => lerp(34, 12, (u - 30) / (L - 44)));
    const dark = st.dark || "#4d5d71", mid = st.mid || "#b9c7d8", hi = st.hi || "#ffffff";
    if (st.glow) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const tp = map(0, 0); glow(tp[0], tp[1], st.glowR || 38, st.glow, st.glowA == null ? 0.7 : st.glowA); ctx.restore(); }
    [arm1, arm2].forEach((a) => { line(a, 6, dark); line(a, 4, mid); line(map(0, 0) ? a.map((p) => p) : a, 1.2, "rgba(255,255,255,0.0)"); });
    // sharp tip taper
    const tipPoly = [map(0, 0), map(14, 2.6), map(14, -2.6)]; ctx.beginPath(); ctx.moveTo(tipPoly[0][0], tipPoly[0][1]); ctx.lineTo(tipPoly[1][0], tipPoly[1][1]); ctx.lineTo(tipPoly[2][0], tipPoly[2][1]); ctx.closePath(); ctx.fillStyle = hi; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.stroke();
    // coil
    const cc = map(L - 8, 6); ctx.beginPath(); ctx.arc(cc[0], cc[1], 8, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = dark; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = mid; ctx.stroke();
    // clasp hook of the open arm
    const h0 = map(30, 34), h1 = map(22, 38); line([h0, h1], 6, dark); line([h0, h1], 4, mid);
    // highlights
    line(pts(14, L - 16, -1.1), 1.2, "rgba(255,255,255,0.85)");
    ctx.restore();
  }

  function pinState(t) {
    const k = kPull(t); const tT = [lerp(T0[0], 0, 0), 0];
    const Tin = [A2[0] + DEPTH * D2[0], A2[1] + DEPTH * D2[1]];
    if (t < TL.pull[1]) {
      const e = k; const T = [lerp(T0[0], Tin[0], e), lerp(T0[1], Tin[1], e)];
      // rotate from phi0 (tail->tip) to pointing up the scope axis (angle of -D2)
      const target = D2ang + Math.PI - 2 * Math.PI; // -118 deg
      let a = lerp(phi0, target, e);
      let tx = 0, ty = 0; if (t < TL.approach[0]) { tx = 1.0 * Math.sin(t * 9); ty = 0.8 * Math.cos(t * 7); }
      return { mode: { free: { T: [T[0] + tx, T[1] + ty], ang: a } }, k };
    }
    return { mode: { path: { s: sTip(t) + DEPTH } }, k: 1 };
  }

  // ---------- scope ----------
  function drawScope(t) {
    const s = sTip(t); const tq = path.at(s);
    const body = path.slice(0, s, 8);
    // hand-held outside section + insertion
    line(body, 32, "#05080d"); line(body, 28, "#232c38"); line(body, 22, "#2f3a49");
    // highlight streak
    const hl = []; for (let ss = 0; ss <= s; ss += 8) { const q = path.at(ss); hl.push([q.x + q.nx * -7, q.y + q.ny * -7]); } line(hl, 3, "rgba(150,200,255,0.35)");
    // bending section teal with ring marks
    const bs = path.slice(Math.max(0, s - 74), s, 4); line(bs, 29, "#0c3b44"); line(bs, 23, "#12747f"); line(bs, 5, "rgba(190,255,250,0.5)");
    for (let ss = s - 70; ss < s; ss += 12) { const q = path.at(ss); ctx.beginPath(); ctx.moveTo(q.x + q.nx * -13, q.y + q.ny * -13); ctx.lineTo(q.x + q.nx * 13, q.y + q.ny * 13); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(5,40,48,0.85)"; ctx.stroke(); }
    // distal face
    ctx.save(); ctx.translate(tq.x, tq.y); ctx.rotate(Math.atan2(tq.ty, tq.tx));
    roundRect(-2, -15, 9, 30, 3); ctx.fillStyle = "#1d2733"; ctx.fill(); ctx.strokeStyle = "#7ed3ff"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#e6faff"; ctx.beginPath(); ctx.arc(5, -8, 2.4, 0, 7); ctx.arc(5, 8, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = "#06121c"; ctx.beginPath(); ctx.arc(5, 0, 3.4, 0, 7); ctx.fill(); ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    return tq;
  }
  function drawHood(tq, shielded) {
    ctx.save(); ctx.translate(tq.x, tq.y); ctx.rotate(Math.atan2(tq.ty, tq.tx));
    // translucent silicone body
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(HOOD - 5, -19.5); ctx.quadraticCurveTo(HOOD + 1, -19.5, HOOD + 1, -15); ctx.lineTo(HOOD + 1, 15); ctx.quadraticCurveTo(HOOD + 1, 19.5, HOOD - 5, 19.5); ctx.lineTo(0, 17); ctx.closePath();
    const g = ctx.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, "rgba(190,240,255,0.42)"); g.addColorStop(0.5, "rgba(110,205,240,0.16)"); g.addColorStop(1, "rgba(190,240,255,0.36)");
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(170,235,255,0.85)"; ctx.stroke();
    // mouth rim
    ctx.beginPath(); ctx.moveTo(HOOD + 1, -17); ctx.lineTo(HOOD + 1, 17); ctx.lineWidth = 4.5; ctx.strokeStyle = "rgba(235,252,255,0.95)"; ctx.stroke();
    // specular streaks
    ctx.beginPath(); ctx.moveTo(6, -13); ctx.lineTo(HOOD - 8, -13); ctx.lineWidth = 2.4; ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(HOOD - 14, 12); ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.stroke();
    if (shielded > 0) { ctx.globalCompositeOperation = "lighter"; glow(DEPTH + 4, 0, 34, "rgba(80,255,170,A)", 0.45 * shielded); }
    ctx.restore();
  }
  function drawLight(tq, t) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const fx = tq.x + tq.tx * (HOOD + 30), fy = tq.y + tq.ty * (HOOD + 30); glow(fx, fy, 120, "rgba(210,238,255,A)", 0.20 + 0.04 * Math.sin(t * 5)); ctx.restore();
  }

  // snare
  function drawSnare(t, tq, ps) {
    const [o0, o1] = TL.snare_open, [c0, c1] = TL.cinch;
    const open = seg(t, o0, o1);
    const A = [tq.x, tq.y];
    if (t < o0 - 0.01 || t > TL.retract[0] + 9) { return; }
    const axis = [tq.tx, tq.ty];
    let center, a, b, tipPt;
    if (t < TL.pull[0]) {
      const d = lerp(HOOD, 74, open);
      let hunt = t > TL.hunt[0] ? Math.sin((t - TL.hunt[0]) * 5) * 2.2 : 0;
      const cinch = seg(t, c0, c1);
      a = lerp(0.1, 22, open) * lerp(1, 0.25, cinch); b = lerp(0.1, 15, open) * lerp(1, 0.12, cinch) + (t > TL.hunt[0] && t < c0 ? 1.2 * Math.sin((t - TL.hunt[0]) * 9) : 0);
      center = [A[0] + axis[0] * d - axis[1] * hunt, A[1] + axis[1] * d + axis[0] * hunt];
    } else {
      // closed loop rides the sharp tip into the hood
      const f = ps.mode.free ? ps.mode.free.T : (() => { const q = path.at(sTip(t) + DEPTH); return [q.x, q.y]; })();
      center = [f[0], f[1]]; a = 5; b = 1.6;
      // pull the loop slightly behind the very tip
      const toA = [A[0] - center[0], A[1] - center[1]]; const l = Math.hypot(toA[0], toA[1]) || 1; center = [center[0] + (toA[0] / l) * 3, center[1] + (toA[1] / l) * 3];
    }
    const ax = [center[0] - A[0], center[1] - A[1]]; const al = Math.hypot(ax[0], ax[1]) || 1; const u = [ax[0] / al, ax[1] / al]; const nn = [-u[1], u[0]];
    // wire from channel to loop
    const back = [center[0] - u[0] * a, center[1] - u[1] * a];
    line([A, back], 3.2, "rgba(230,245,255,0.95)"); line([A, back], 1.2, "rgba(255,255,255,1)");
    // loop (ellipse)
    ctx.save(); ctx.translate(center[0], center[1]); ctx.rotate(Math.atan2(u[1], u[0]));
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(a, 0.5), Math.max(b, 0.5), 0, 0, Math.PI * 2); ctx.lineWidth = 3.4; ctx.strokeStyle = "#5fd8ff"; ctx.stroke(); ctx.lineWidth = 1.3; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.globalCompositeOperation = "lighter"; glow(0, 0, 30, "rgba(95,216,255,A)", 0.25); ctx.restore();
    return center;
  }

  // ---------- hand ----------
  function drawHand(t) {
    const sh = sM - 235 + 14 * Math.sin(t * 2.3) * (t < 2.8 ? 1 : 0.25) + (t < 2.6 ? 90 * seg(t, 0.15, 2.6) * 0 : 0);
    const q = path.at(sh); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.ty, q.tx));
    // sleeve + cuff
    const sg = ctx.createLinearGradient(0, -40, 0, 40); sg.addColorStop(0, "#27414f"); sg.addColorStop(1, "#142631");
    ctx.save(); ctx.rotate(-0.0); roundRect(-420, -44, 380, 88, 30); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = "rgba(120,200,240,0.4)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    roundRect(-70, -40, 38, 80, 12); ctx.fillStyle = "#dfe9f3"; ctx.fill();
    // glove (blue nitrile)
    const gg = ctx.createLinearGradient(0, -36, 0, 36); gg.addColorStop(0, "#58a0ff"); gg.addColorStop(0.5, "#2d6fe6"); gg.addColorStop(1, "#173f9a");
    roundRect(-40, -36, 96, 72, 26); ctx.fillStyle = gg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(190,225,255,0.7)"; ctx.stroke();
    for (let i = 0; i < 4; i++) { const fx = -6 + i * 15; roundRect(fx - 7, -38, 15, 76, 7); ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = "rgba(10,40,110,0.8)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx - 3, -30); ctx.lineTo(fx - 3, -12); ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.save(); ctx.rotate(0.55); roundRect(-52, -52, 54, 20, 10); ctx.fillStyle = "#3d82f2"; ctx.fill(); ctx.strokeStyle = "rgba(200,230,255,0.7)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    ctx.restore();
  }

  // ---------- FX ----------
  function ghostFx(t) {
    const [g0, g1] = TL.ghost; if (t < g0 - 0.2 || t > 7.95) return;
    const fade = t > 7.5 ? 1 - segL(t, 7.5, 7.95) : 1; const appear = segL(t, g0 - 0.2, g0);
    const prog = seg(t, g0, g1); const sg = lerp(sGE + 18, sGE - 470, prog);
    ctx.save(); ctx.globalAlpha = fade * appear;
    // scraped wall
    const r = rng(77); const scr = []; for (let s = sGE + 10; s > sg; s -= 7) { const q = path.at(s); scr.push([q.x + q.nx * (-30 + 4 * (r() - 0.5)), q.y + q.ny * (-30 + 4 * (r() - 0.5))]); }
    if (scr.length > 1) { line(scr, 9, "rgba(255,40,50,0.30)"); line(scr, 3, "rgba(255,90,90,0.95)"); }
    // ghost pin tip-first
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const q = path.at(sg); glow(q.x, q.y, 70, "rgba(255,50,60,A)", 0.7); ctx.restore();
    const gm = pinMapper({ path: { s: sg } }); drawPin((u, v) => gm(u * 1.5, v * 1.9), { dark: "#7a1c24", mid: "#ff8a8a", alpha: 0.9, glow: "rgba(255,60,70,A)", glowR: 30 });
    // tear burst
    if (t >= TL.tear) {
      const tt = t - TL.tear; const qa = path.at(sGE - 470); const ex = easeO(tt / 0.5);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(qa.x, qa.y, 40 + 150 * ex, "rgba(255,40,50,A)", 0.55 * (1 - clamp(tt / 1.2))); ctx.restore();
      const rr = rng(5); ctx.strokeStyle = "rgba(255,80,80,0.95)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let i = 0; i < 9; i++) { const ang = (i / 9) * 6.283 + rr(); let x = qa.x, y = qa.y; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 1; j <= 4; j++) { const L2 = (14 + 40 * ex) * (j / 4); ctx.lineTo(qa.x + Math.cos(ang) * L2 + (rr() - 0.5) * 8, qa.y + Math.sin(ang) * L2 + (rr() - 0.5) * 8); } ctx.stroke(); }
      for (let i = 0; i < 26; i++) { const ang = rr() * 6.283, sp = 40 + rr() * 150, tau = clamp(tt, 0, 1.5); const x = qa.x + Math.cos(ang) * sp * tau, y = qa.y + Math.sin(ang) * sp * tau + 120 * tau * tau; ctx.fillStyle = `rgba(200,15,40,${0.9 * (1 - tau / 1.5)})`; ctx.beginPath(); ctx.arc(x, y, 2 + 3 * rr(), 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  function dangerRing(t, ps) { // warning pulse at the sharp tip until it is shielded
    const safe = seg(t, TL.pull[1] - 0.4, TL.pull[1] + 0.2); const tip = ps.mode.free ? ps.mode.free.T : (() => { const q = path.at(sTip(t) + DEPTH); return [q.x, q.y]; })();
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    if (safe < 1 && t > 0.1 && t < TL.pull[1] + 0.3) { const a = (1 - safe) * (t < 0.5 ? segL(t, 0.1, 0.5) : 1); const k = 1 / Math.sqrt(CAM.z); glow(tip[0], tip[1], (40 + 12 * pulse) * k, "rgba(255,50,50,A)", 0.6 * a); ctx.strokeStyle = `rgba(255,70,70,${0.85 * a})`; ctx.lineWidth = 2.2 * k; ctx.beginPath(); ctx.arc(tip[0], tip[1], (24 + 10 * pulse) * k, 0, 7); ctx.stroke(); }
    if (safe > 0) { glow(tip[0], tip[1], 54, "rgba(70,255,160,A)", 0.45 * safe * (1 - 0.3 * pulse)); }
    ctx.restore();
    // glint on pin when lit
    if (t > 2.4 && t < 3.4) { const a = Math.sin(clamp((t - 2.4) / 1.0) * Math.PI); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 2; const p = tip; ctx.beginPath(); ctx.moveTo(p[0] - 22, p[1]); ctx.lineTo(p[0] + 22, p[1]); ctx.moveTo(p[0], p[1] - 22); ctx.lineTo(p[0], p[1] + 22); ctx.stroke(); ctx.restore(); }
  }

  // ---------- UI: labels, captions ----------
  function clipAlpha(t, a, b, fi = 0.25, fo = 0.25) { return clamp((t - a) / fi) * clamp((b - t) / fo); }
  function label(t, a, b, title, sub, bx, by, anchor, w = 410) {
    const al = clipAlpha(t, a, b); if (al <= 0) return; const p = anchor(); const sp = w2s(p[0], p[1]);
    const draw = easeO(clamp((t - a) / 0.35));
    ctx.save(); ctx.globalAlpha = al;
    const hh = 92; const ex = bx + (sp[0] > bx + w / 2 ? w : 0), ey = by + hh / 2;
    const lx = lerp(ex, sp[0], draw), ly = lerp(ey, sp[1], draw);
    ctx.strokeStyle = "rgba(56,189,248,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(lx, ly); ctx.stroke();
    if (draw > 0.95) { ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(sp[0], sp[1], 6, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sp[0], sp[1], 13 + 3 * Math.sin(t * 6), 0, 7); ctx.stroke(); }
    const slide = (1 - easeO(clamp((t - a) / 0.4))) * 20;
    roundRect(bx - slide, by, w, hh, 10); ctx.fillStyle = "rgba(5,11,24,0.78)"; ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.95)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "800 36px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.fillText(title, bx - slide + 22, by + 42);
    ctx.fillStyle = "#7fd8ff"; ctx.font = "600 24px 'DejaVu Sans Mono', monospace"; ctx.fillText(sub, bx - slide + 22, by + 76);
    ctx.restore();
  }
  const tipA = (off = 0) => () => { const q = path.at(sTip(window.__t) + off); return [q.x, q.y]; };

  function drawLabels(t) {
    window.__t = t;
    label(t, 2.9, 4.0, "SAFETY PIN", "OPEN · SHARP TIP", 70, 520, () => T0, 390);
    label(t, 4.5, 6.4, "STRAIGHT PULL", "TIP DRAGS THE WALL", 70, 330 + 220, () => { const q = path.at(lerp(sGE + 18, sGE - 470, seg(t, TL.ghost[0], TL.ghost[1]))); return [q.x, q.y]; }, 420);
    label(t, 6.7, 7.85, "TEAR RISK", "NEAR MAJOR VESSELS", 70, 520, () => { const q = path.at(sGE - 470); return [q.x, q.y]; }, 410);
    label(t, 8.95, 10.3, "ENDOSCOPE TIP", "CAMERA · LIGHT · CHANNEL", 60, 560, () => [A2[0], A2[1]], 450);
    label(t, 10.3, 13.35, "WIRE SNARE", "MICRO LOOP · 0.3 mm", 60, 560, () => { const q = tipPos(t); return [q.x + q.tx * 74, q.y + q.ty * 74]; }, 430);
    label(t, 11.2, 15.0, "PROTECTOR HOOD", "SOFT SILICONE CAP", 60, 1010, () => { const q = tipPos(t); return [q.x + q.tx * 40 + q.nx * 19, q.y + q.ty * 40 + q.ny * 19]; }, 440);
    label(t, 15.0, 16.6, "TIP SHIELDED", "NO TISSUE CONTACT", 60, 560, () => { const q = tipPos(t); return [q.x + q.tx * 20, q.y + q.ty * 20]; }, 410);
    label(t, 15.5, 17.0, "VESSELS & NERVES", "RUBY · SAPPHIRE · GOLD — INTACT", 60, 1010, () => [790, 1380], 540);
    label(t, 17.5, 19.6, "SAFE EXTRACTION", "SHARP END HIDDEN IN HOOD", 60, 340, () => { const q = path.at(sTip(t) + 4); return [q.x + q.tx * 30, q.y + q.ty * 30]; }, 470);
  }

  function pillText(txt, cx, cy, size, weight, fill, opts = {}) {
    ctx.font = `${weight} ${size}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (opts.shadow) { ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3; }
    ctx.fillStyle = fill; ctx.fillText(txt, cx, cy); ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  }
  function drawHooks(t) {
    // 0–3 s hook (visual stakes, no voice yet)
    if (t < 3.0) {
      const a = clamp((t - 0.15) / 0.3) * clamp((3.0 - t) / 0.3); const pop = 1 + 0.06 * (1 - easeO((t - 0.15) / 0.35));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 380); ctx.scale(pop, pop);
      pillText("SWALLOWED A SAFETY PIN", 0, -100, 34, 800, "#7fd8ff", { shadow: true });
      pillText("DON'T PULL", 0, -20, 112, 900, "#ffffff", { shadow: true });
      pillText("IT OUT", 0, 86, 112, 900, "#ff4d4d", { shadow: true });
      ctx.restore();
    }
    // 8 s re-hook
    if (t > 7.95 && t < 9.9) {
      const a = clamp((t - 7.95) / 0.2) * clamp((9.9 - t) / 0.3); ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 330);
      pillText("HOW DO YOU HIDE", 0, -40, 72, 900, "#ffffff", { shadow: true }); pillText("A NEEDLE-SHARP TIP?", 0, 40, 72, 900, "#ff6a5a", { shadow: true }); ctx.restore();
    }
  }

  function drawCaptions(t) {
    const g = CAPS.find((c) => t >= c.start && t < c.end); if (!g) return;
    const a = clamp((t - g.start) / 0.1) * clamp((g.end - t) / 0.08 + 0.001);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.font = "900 68px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const sp = 20, words = g.words.map((w) => ({ ...w, w: ctx.measureText(w.t).width }));
    let lines = [words], total = words.reduce((s, w) => s + w.w, 0) + sp * (words.length - 1);
    if (total > 830) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h), words.slice(h)]; }
    const lh = 86, cx = 470, cy = 1385; const lw = lines.map((l) => l.reduce((s, w) => s + w.w, 0) + sp * (l.length - 1)); const bw = Math.max(...lw) + 56, bh = lines.length * lh + 22;
    const pop = 1 + 0.05 * (1 - clamp((t - g.start) / 0.15));
    ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.translate(-cx, -cy);
    roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 22); ctx.fillStyle = "rgba(0,0,0,0.58)"; ctx.fill();
    lines.forEach((l, li) => {
      let x = cx - lw[li] / 2; const y = cy - bh / 2 + 11 + lh * li + 66;
      l.forEach((w, wi) => {
        const nxt = wi + 1 < l.length ? l[wi + 1].s : li + 1 < lines.length ? lines[li + 1][0].s : null; const gi = g.words.indexOf(g.words.find((q) => q.s === w.s));
        const nextStart = gi + 1 < g.words.length ? g.words[gi + 1].s : g.end; const active = t >= w.s && t < nextStart;
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2; ctx.translate(x + w.w / 2, y - 24); const sc = active ? 1.08 : 1; ctx.scale(sc, sc);
        ctx.fillStyle = active ? "#38BDF8" : "#ffffff"; ctx.textAlign = "center"; ctx.fillText(w.t, 0, 24); ctx.restore(); x += w.w + sp;
      });
    });
    ctx.restore();
  }
  function drawSubtitle(t) {
    const [a, b] = TL.subtitle; if (t < a) return; const al = clamp((t - a) / 0.3);
    ctx.save(); ctx.globalAlpha = al; const txt = "Educational 3D animation — not medical advice."; ctx.font = "600 34px Inter, sans-serif"; const w = ctx.measureText(txt).width + 50;
    roundRect(470 - w / 2, 1500, w, 62, 16); ctx.fillStyle = "rgba(0,0,0,0.62)"; ctx.fill(); ctx.fillStyle = "#e8f4ff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 470, 1532); ctx.restore();
  }

  // ---------- main ----------
  window.render = function (t) {
    CAM = camAt(t);
    // tiny handheld shake at the punch-in
    let sx = 0, sy = 0; if (t > 7.9 && t < 8.6) { const a = Math.sin((t - 7.9) / 0.7 * Math.PI); sx = 7 * a * Math.sin(t * 90); sy = 6 * a * Math.cos(t * 77); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    drawBackground(t);
    ctx.save(); ctx.translate(SCX + sx, SCY + sy); ctx.rotate(CAM.rot); ctx.scale(CAM.z, CAM.z); ctx.translate(-CAM.cx, -CAM.cy);
    drawBody(t); drawTractAndStomach(t);
    const ps = pinState(t);
    const safe = seg(t, TL.pull[1] - 0.3, TL.pull[1] + 0.3);
    const tq = drawScope(t); drawLight(tq, t);
    drawPin(pinMapper(ps.mode), { glow: safe > 0.5 ? null : null });
    drawSnare(t, tq, ps);
    drawHood(tq, safe);
    dangerRing(t, ps);
    ghostFx(t);
    drawHand(t);
    ctx.restore();
    drawVignette();
    CAM.cx -= 0; // (labels use CAM without shake — fine)
    drawLabels(t); drawHooks(t); drawCaptions(t); drawSubtitle(t);
  };
  window.__ready = true;
})();
