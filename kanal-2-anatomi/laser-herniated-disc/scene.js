// Laser treatment of a herniated disc — deterministic 2D-canvas scene. render(t) draws one frame (seconds).
(function () {
  const TL = window.TL, CAPS = window.CAPS;
  const W = 1080, H = 1920;
  const cv = document.getElementById("c"); let ctx = cv.getContext("2d");
  const lay = document.createElement("canvas"); lay.width = W; lay.height = H; const lctx = lay.getContext("2d");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeO = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const segL = (t, a, b) => clamp((t - a) / (b - a));
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function poly(pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
  function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; }
  function rg(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; }
  function glow(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function line(x0, y0, x1, y1, w, style, cap = "round") { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineCap = cap; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  function cr(pts, n) { const out = [], N = pts.length; const get = (i) => pts[Math.max(0, Math.min(N - 1, i))]; for (let i = 0; i < N - 1; i++) { const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } out.push(pts[N - 1].slice()); return out; }
  class Path { constructor(p) { this.p = p; this.c = [0]; for (let i = 1; i < p.length; i++) this.c.push(this.c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.c[this.c.length - 1]; }
    at(s) { s = clamp(s, 0, this.L); let lo = 1, hi = this.p.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (this.c[m] < s) lo = m + 1; else hi = m; } const a = this.p[lo - 1], b = this.p[lo]; const l = this.c[lo] - this.c[lo - 1] || 1; const k = (s - this.c[lo - 1]) / l; return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l }; } }

  // ---------- palettes ----------
  const IVORY = [[0, "#f4ead2"], [0.5, "#e2d2ad"], [1, "#b9a57c"]];
  const CORAL = [[0, "#e8664f"], [0.5, "#c93f35"], [1, "#8d2220"]];

  // ---------- textures (seeded, built once) ----------
  const skinTex = (() => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const g = c.getContext("2d"); const r = rng(77);
    for (let i = 0; i < 14000; i++) { const x = r() * 1080, y = r() * 1920, a = r() * 0.1; g.fillStyle = r() < 0.5 ? `rgba(120,60,40,${a})` : `rgba(255,225,200,${a * 0.8})`; g.beginPath(); g.arc(x, y, 0.8 + r() * 1.6, 0, 7); g.fill(); }
    for (let i = 0; i < 60; i++) { const x = r() * 1080, y = r() * 1920; g.fillStyle = rg0(g, x, y, 40 + r() * 80); g.fillRect(x - 130, y - 130, 260, 260); }
    function rg0(g, x, y, rad) { const gr = g.createRadialGradient(x, y, 0, x, y, rad); const warm = r() < 0.5; gr.addColorStop(0, warm ? "rgba(200,110,80,0.07)" : "rgba(255,230,205,0.06)"); gr.addColorStop(1, "rgba(0,0,0,0)"); return gr; }
    return c; })();
  const fiberTex = (() => { const c = document.createElement("canvas"); c.width = 600; c.height = 600; const g = c.getContext("2d"); const r = rng(9);
    for (let i = 0; i < 260; i++) { const x = r() * 600, y0 = r() * 600; g.strokeStyle = r() < 0.5 ? `rgba(70,10,15,${0.12 + r() * 0.2})` : `rgba(255,170,140,${0.06 + r() * 0.12})`; g.lineWidth = 1 + r() * 2.2; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + 8, y0 + 60, x - 8, y0 + 120, x + 3, y0 + 190 + r() * 80); g.stroke(); }
    return c; })();
  const fiberPat = ctx.createPattern(fiberTex, "repeat");

  // =====================================================================
  // SCENE 1 — exterior back view with the cut-away window (0–2.9 s)
  // =====================================================================
  const BX = 540;
  function torsoPath() { // back silhouette
    ctx.beginPath(); ctx.moveTo(BX - 400, 330);
    ctx.bezierCurveTo(BX - 330, 250, BX - 150, 235, BX, 240); ctx.bezierCurveTo(BX + 150, 235, BX + 330, 250, BX + 400, 330);
    ctx.bezierCurveTo(BX + 420, 480, BX + 330, 640, BX + 250, 780); ctx.bezierCurveTo(BX + 215, 900, BX + 225, 980, BX + 290, 1120);
    ctx.bezierCurveTo(BX + 345, 1240, BX + 360, 1380, BX + 340, 1560); ctx.lineTo(BX - 340, 1560);
    ctx.bezierCurveTo(BX - 360, 1380, BX - 345, 1240, BX - 290, 1120); ctx.bezierCurveTo(BX - 225, 980, BX - 215, 900, BX - 250, 780);
    ctx.bezierCurveTo(BX - 330, 640, BX - 420, 480, BX - 400, 330); ctx.closePath();
  }
  function backView(t) {
    ctx.fillStyle = lg(0, 0, 0, H, [[0, "#04070b"], [0.5, "#0b121a"], [1, "#04060a"]]); ctx.fillRect(0, 0, W, H);
    glow(BX - 220, 520, 600, "255,170,110", 0.13);
    ctx.save(); torsoPath(); ctx.clip();
    // layered warm skin: base, lateral falloff (volume), top light
    ctx.fillStyle = lg(BX - 420, 0, BX + 420, 0, [[0, "#8a4a35"], [0.18, "#c98563"], [0.45, "#e7b08c"], [0.55, "#eebb97"], [0.82, "#c48160"], [1, "#7c4030"]]); ctx.fillRect(0, 200, W, 1400);
    ctx.fillStyle = rg(BX - 110, 560, 20, 700, [[0, "rgba(255,236,210,0.40)"], [0.5, "rgba(255,210,170,0.12)"], [1, "rgba(0,0,0,0)"]]); ctx.fillRect(0, 200, W, 1400);
    ctx.fillStyle = lg(0, 200, 0, 1560, [[0, "rgba(40,15,10,0.35)"], [0.25, "rgba(0,0,0,0)"], [0.8, "rgba(0,0,0,0)"], [1, "rgba(10,3,3,0.7)"]]); ctx.fillRect(0, 200, W, 1400);
    // musculature hints: scapulae, trapezius, erector ridges
    [-1, 1].forEach((s) => { ctx.save(); ctx.translate(BX + s * 205, 470); ctx.rotate(s * 0.28); ctx.fillStyle = rg(0, 0, 10, 150, [[0, "rgba(255,225,195,0.22)"], [1, "rgba(0,0,0,0)"]]); ctx.beginPath(); ctx.ellipse(0, 0, 105, 165, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(90,40,25,0.30)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, -120); ctx.quadraticCurveTo(-10, -60, 85, -20); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = "rgba(90,40,25,0.20)"; ctx.lineWidth = 38; ctx.beginPath(); ctx.moveTo(BX + s * 62, 760); ctx.bezierCurveTo(BX + s * 80, 900, BX + s * 74, 1080, BX + s * 56, 1220); ctx.stroke();
      ctx.strokeStyle = "rgba(255,225,195,0.13)"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(BX + s * 84, 770); ctx.bezierCurveTo(BX + s * 104, 900, BX + s * 96, 1080, BX + s * 74, 1220); ctx.stroke(); });
    ctx.strokeStyle = "rgba(90,35,22,0.55)"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(BX, 262); ctx.bezierCurveTo(BX - 4, 600, BX + 3, 900, BX, 1290); ctx.stroke();
    ctx.strokeStyle = "rgba(255,225,200,0.15)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(BX + 8, 262); ctx.bezierCurveTo(BX + 4, 600, BX + 11, 900, BX + 8, 1290); ctx.stroke();
    [-1, 1].forEach((s) => { ctx.fillStyle = "rgba(90,35,22,0.35)"; ctx.beginPath(); ctx.ellipse(BX + s * 70, 1262, 15, 9, 0, 0, 7); ctx.fill(); });
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.9; ctx.drawImage(skinTex, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    // specular sheen
    ctx.fillStyle = rg(BX - 120, 640, 10, 420, [[0, "rgba(255,245,225,0.22)"], [1, "rgba(255,245,225,0)"]]); ctx.fillRect(0, 200, W, 1400);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,210,170,0.35)"; ctx.lineWidth = 2; torsoPath(); ctx.stroke();
    // window: lumbar level
    const o = easeO(clamp((t - 0.15) / 0.9)); const wx = BX, wy = 940, ww = 300 * o, wh = 360 * o; if (o > 0.01) {
      glow(wx, wy, 380, "230,60,50", 0.20 * o * (0.7 + 0.3 * Math.sin(t * 7)));
      const th = 34 * o;
      rr(wx - ww / 2 - th, wy - wh / 2 - th, ww + 2 * th, wh + 2 * th, 40); ctx.fillStyle = "#6e3a2a"; ctx.fill(); // skin cut edge (dermis shadow)
      rr(wx - ww / 2 - th * 0.78, wy - wh / 2 - th * 0.78, ww + 1.56 * th, wh + 1.56 * th, 36); ctx.fillStyle = "#f1cfa5"; ctx.fill(); // dermis
      rr(wx - ww / 2 - th * 0.52, wy - wh / 2 - th * 0.52, ww + 1.04 * th, wh + 1.04 * th, 33); ctx.fillStyle = "#f3d86b"; ctx.fill(); // fat
      rr(wx - ww / 2 - th * 0.22, wy - wh / 2 - th * 0.22, ww + 0.44 * th, wh + 0.44 * th, 30); ctx.fillStyle = "#c9443a"; ctx.fill(); // muscle edge
      ctx.save(); rr(wx - ww / 2, wy - wh / 2, ww, wh, 28); ctx.clip();
      ctx.fillStyle = lg(0, wy - wh / 2, 0, wy + wh / 2, [[0, "#e2644e"], [1, "#8b2321"]]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
      ctx.globalAlpha = 0.9; ctx.fillStyle = fiberPat; ctx.save(); ctx.translate(wx - ww / 2, wy - wh / 2); ctx.fillRect(0, 0, ww, wh); ctx.restore(); ctx.globalAlpha = 1;
      // spinous processes + laminae (ivory), nerve glow
      [-1, 0, 1].forEach((k) => { const yy = wy + k * 112; ctx.fillStyle = lg(0, yy - 40, 0, yy + 40, IVORY); rr(wx - 28, yy - 44, 56, 88, 22); ctx.fill(); ctx.strokeStyle = "rgba(80,60,30,0.6)"; ctx.lineWidth = 2; ctx.stroke(); line(wx - 28, yy, wx - 105, yy - 6, 14, "#d8c8a0"); line(wx + 28, yy, wx + 105, yy - 6, 14, "#d8c8a0"); });
      ctx.fillStyle = "rgba(255,210,80,0.9)"; [-1, 1].forEach((s) => { ctx.fillRect(wx + s * 128, wy + 36, 5, 120); });
      glow(wx + 128, wy + 100, 60, "255,200,60", 0.5); glow(wx - 128, wy + 100, 60, "255,200,60", 0.5);
      ctx.fillStyle = rg(wx, wy, 60, 260, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.5)"]]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; rr(wx - ww / 2, wy - wh / 2, ww, wh, 28); ctx.stroke();
    }
    vignette();
    return { wx, wy };
  }
  function vignette() { const g = ctx.createRadialGradient(540, 940, 480, 540, 960, 1300); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.62)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

  // =====================================================================
  // SCENE 2 — lateral cross-section of the lumbar spine
  // =====================================================================
  // anatomy constants (world px). anterior = left, posterior = right.
  const VB = [{ y0: 410, y1: 610 }, { y0: 670, y1: 870 }, { y0: 930, y1: 1130 }, null]; // L3, L4, L5
  const DISC_Y = [640, 900, 1160]; const VX0 = 280, VX1 = 490;
  const SKIN_X = 840;
  const CONTACT = [548, 902];
  const nervePath = new Path(cr([[522, -300], [524, 420], [526, 700], [531, 810], [540, 872], [549, 905], [585, 950], [630, 1010], [662, 1100], [684, 1260], [700, 1500], [708, 1900]], 12));
  const sComp = (() => { let best = 0, bd = 1e9; nervePath.p.forEach((p, i) => { const d = Math.hypot(p[0] - CONTACT[0], p[1] - CONTACT[1]); if (d < bd) { bd = d; best = nervePath.c[i]; } }); return best; })();
  const needleDir = (() => { const dx = -0.96, dy = -0.28; return [dx, dy]; })();
  const TF = [392, 905]; const NL = 520;
  const T0 = [TF[0] - needleDir[0] * 560, TF[1] - needleDir[1] * 560];
  const bulgeAt = (t) => 96 + 3 * Math.sin(t * 5) - 22 * seg(t, 14.0, 16.5) - 74 * seg(t, TL.bulge[0], TL.bulge[1]) + 0;
  const painAt = (t) => 1 - seg(t, 16.3, 18.5);
  const pressureAt = (t) => 1 - 0.65 * seg(t, 13.9, 16.8);

  function vertebra(v, topBone, botBone) {
    const { y0, y1 } = v; const x0 = VX0, x1 = VX1;
    // body
    ctx.beginPath(); ctx.moveTo(x0 + 26, y0); ctx.lineTo(x1 - 22, y0 - 2); ctx.quadraticCurveTo(x1 + 4, y0 + 2, x1 + 2, y0 + 30); ctx.lineTo(x1 - 2, y1 - 30); ctx.quadraticCurveTo(x1 + 2, y1 + 2, x1 - 22, y1 + 2); ctx.lineTo(x0 + 26, y1);
    ctx.quadraticCurveTo(x0 - 4, y1 - 4, x0 + 6, (y0 + y1) / 2 + 40); ctx.quadraticCurveTo(x0 - 6, (y0 + y1) / 2, x0 + 6, (y0 + y1) / 2 - 40); ctx.quadraticCurveTo(x0 - 4, y0 + 4, x0 + 26, y0); ctx.closePath();
    ctx.fillStyle = lg(x0, 0, x1, 0, [[0, "#f6ecd5"], [0.55, "#e6d6b0"], [1, "#b8a47a"]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#fff6e0"; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(90,70,30,0.55)"; ctx.stroke();
    // trabecular texture
    ctx.save(); ctx.clip(); const r = rng(y0); ctx.strokeStyle = "rgba(120,100,60,0.18)"; ctx.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const x = x0 + r() * 220, y = y0 + 10 + r() * 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 40, y + 10 + r() * 22); ctx.stroke(); } ctx.restore();
    // pedicle + arch + spinous process + facets
    const py = y0 + 30; ctx.fillStyle = lg(0, py, 0, py + 50, IVORY);
    rr(x1 - 6, py - 4, 92, 46, 18); ctx.fill(); ctx.strokeStyle = "rgba(90,70,30,0.6)"; ctx.lineWidth = 2; ctx.stroke();
    poly([[x1 + 70, y0 + 24], [x1 + 108, y0 + 30], [x1 + 118, y0 + 128], [x1 + 70, y0 + 148], [x1 + 66, y0 + 80]]); ctx.fill(); ctx.stroke();
    poly([[x1 + 100, y0 + 66], [x1 + 240, y0 + 112], [x1 + 252, y0 + 138], [x1 + 104, y0 + 138]]); ctx.fillStyle = lg(0, y0 + 66, 0, y0 + 140, IVORY); ctx.fill(); ctx.stroke();
    rr(x1 + 56, y1 - 38, 60, 40, 14); ctx.fillStyle = lg(0, y1 - 38, 0, y1, IVORY); ctx.fill(); ctx.stroke(); // inferior facet
    rr(x1 + 56, y0 - 20, 60, 36, 14); ctx.fill(); ctx.stroke(); // superior facet
  }
  function discBody(cy, hern, t, stress) {
    const x0 = VX0 + 4, x1 = VX1 - 2, hh = 30;
    // annulus
    ctx.beginPath(); ctx.moveTo(x0 + 8, cy - hh); ctx.lineTo(x1 - 6, cy - hh); ctx.quadraticCurveTo(x1 + 4 + hern * 0.28, cy - hh + 6, x1 + hern * 0.55 + 6, cy - 12);
    ctx.quadraticCurveTo(x1 + hern + 8, cy, x1 + hern * 0.55 + 6, cy + 12); ctx.quadraticCurveTo(x1 + 4 + hern * 0.28, cy + hh - 6, x1 - 6, cy + hh); ctx.lineTo(x0 + 8, cy + hh); ctx.quadraticCurveTo(x0 - 8, cy + 6, x0 - 4, cy); ctx.quadraticCurveTo(x0 - 8, cy - 6, x0 + 8, cy - hh); ctx.closePath();
    const hot = stress; ctx.fillStyle = lg(0, cy - hh, 0, cy + hh, [[0, hot > 0 ? `rgb(${Math.round(210 + 30 * hot)},${Math.round(150 - 60 * hot)},${Math.round(120 - 50 * hot)})` : "#d29a7a"], [1, `rgb(${Math.round(170 + 40 * hot)},${Math.round(95 - 30 * hot)},${Math.round(85 - 30 * hot)})`]]); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(80,30,20,0.8)"; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(255,215,190,0.22)"; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const yy = cy - hh + k * 11; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.bezierCurveTo(x0 + 70, yy + 9, x1 - 60, yy - 9, x1 + hern, yy + 2); ctx.stroke(); }
    // gel nucleus
    ctx.fillStyle = rg((x0 + x1) / 2 + hern * 0.3, cy, 4, 90 + hern * 0.4, [[0, "rgba(255,236,175,0.95)"], [0.6, "rgba(245,196,110,0.7)"], [1, "rgba(220,150,90,0)"]]); ctx.beginPath(); ctx.ellipse((x0 + x1) / 2 + hern * 0.3, cy, 88 + hern * 0.55, 20, 0, 0, 7); ctx.fill();
    ctx.restore();
    // glossy herniated bulge highlight
    if (hern > 6) { ctx.fillStyle = `rgba(255,240,215,${0.35 * clamp(hern / 60)})`; ctx.beginPath(); ctx.ellipse(x1 + hern * 0.45, cy - 5, hern * 0.28, 7, 0, 0, 7); ctx.fill(); }
  }
  function muscleBlock(x0, y0, x1, y1, tint) { ctx.fillStyle = lg(x0, 0, x1, 0, tint); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.globalAlpha = 0.85; ctx.fillStyle = fiberPat; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); }

  function drawNerve(t, pain) {
    const pts = nervePath.p; const sMax = nervePath.L;
    for (let pass = 0; pass < 3; pass++) {
      for (let s = 0; s < sMax - 6; s += 7) {
        const a = nervePath.at(s), b = nervePath.at(s + 7.5); const d = Math.abs(s - sComp);
        const squeeze = 1 - 0.62 * pain * Math.exp(-Math.pow(d / 34, 2)); const base = s < 800 ? 10 : 13; const w = base * squeeze * (pass === 0 ? 2.1 : pass === 1 ? 1 : 0.38);
        let col; if (pass === 0) col = `rgba(255,190,50,${0.18 + 0.06 * Math.sin(t * 4)})`; else if (pass === 1) { const h = pain * Math.exp(-Math.pow(d / 90, 2)); col = `rgb(${Math.round(240 + 15 * h)},${Math.round(180 - 90 * h)},${Math.round(40 - 10 * h)})`; } else col = "rgba(255,246,190,0.95)";
        line(a.x, a.y, b.x, b.y, w, col, "butt");
      }
    }
  }
  function signals(t, pain) {
    const rr_ = rng(31); const N = 70; const free = seg(t, TL.free, TL.free + 0.8);
    for (let i = 0; i < N; i++) {
      const base = (t * (140 + 90 * free) + i * (nervePath.L / N)) % nervePath.L; let s = base; const pre = sComp - 40;
      if (pain > 0.5 && s > pre && s < sComp + 220) { if (rr_() < 0.8) continue; s = pre + (s - pre) * 0.1; } // blocked: pile up before the squeeze
      const p = nervePath.at(s); const jitter = pain > 0.3 ? (rr_() - 0.5) * 6 : 0; const col = s > sComp + 20 ? (pain > 0.5 ? "120,70,30" : "255,226,120") : (pain > 0.5 ? "255,120,70" : "255,226,120");
      const a = (s > sComp + 20 && pain > 0.5) ? 0.25 : 0.95; glow(p.x + jitter, p.y, 18 + 8 * free, col, a * 0.85); ctx.fillStyle = `rgba(255,252,225,${a})`; ctx.beginPath(); ctx.arc(p.x + jitter, p.y, 3.2, 0, 7); ctx.fill();
    }
  }
  function painWaves(t, pain) {
    if (pain <= 0.02) return;
    glow(CONTACT[0], CONTACT[1], 120, "255,40,40", 0.5 * pain * (0.75 + 0.25 * Math.sin(t * 12)));
    for (let k = 0; k < 4; k++) { const u = ((t * 1.3 + k / 4) % 1); const r = 20 + u * 190; ctx.strokeStyle = `rgba(255,50,50,${(1 - u) * 0.8 * pain})`; ctx.lineWidth = 5 * (1 - u) + 1; ctx.beginPath(); ctx.arc(CONTACT[0], CONTACT[1], r, 0, 7); ctx.stroke(); }
    // zig-zag stress sparks
    ctx.strokeStyle = `rgba(255,230,200,${0.8 * pain})`; ctx.lineWidth = 3; const r2 = rng(Math.floor(t * 14)); for (let k = 0; k < 5; k++) { const a = r2() * 6.28; ctx.beginPath(); ctx.moveTo(CONTACT[0] + Math.cos(a) * 14, CONTACT[1] + Math.sin(a) * 14); ctx.lineTo(CONTACT[0] + Math.cos(a + 0.2) * 34, CONTACT[1] + Math.sin(a + 0.2) * 34); ctx.lineTo(CONTACT[0] + Math.cos(a - 0.1) * 54, CONTACT[1] + Math.sin(a - 0.1) * 54); ctx.stroke(); }
  }

  function hand(gx, gy, ang, push) {
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(1.12, 1.12);
    const BLUE = lg(0, -60, 0, 60, [[0, "#6fb7ff"], [0.4, "#2f7fd6"], [1, "#144a96"]]); const stroke = "#0b2a55";
    const fing = (pts, w) => { ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = stroke; ctx.lineWidth = w + 5; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = "#2f7fd6"; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = "rgba(180,225,255,0.65)"; ctx.lineWidth = w * 0.25; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] - w * 0.28) : ctx.moveTo(p[0], p[1] - w * 0.28))); ctx.stroke(); pts.slice(1, -1).forEach((p) => { ctx.fillStyle = "rgba(10,40,90,0.35)"; ctx.beginPath(); ctx.arc(p[0], p[1], w * 0.28, 0, 7); ctx.fill(); }); };
    // gown sleeve + cuff
    ctx.fillStyle = lg(0, -80, 0, 80, [[0, "#5d7d6a"], [1, "#2e463a"]]); poly([[250, -66], [900, -110], [900, 130], [250, 70]]); ctx.fill(); ctx.strokeStyle = "#16241c"; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 4; i++) line(330 + i * 120, -62 - i * 6, 340 + i * 120, 70 + i * 8, 2, "rgba(0,0,0,0.25)");
    ctx.fillStyle = lg(0, -62, 0, 66, [[0, "#9fd0ff"], [1, "#3b82cf"]]); rr(224, -64, 60, 134, 14); ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke();
    // back of hand
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(60, -50); ctx.quadraticCurveTo(150, -76, 232, -58); ctx.lineTo(232, 66); ctx.quadraticCurveTo(150, 80, 62, 52); ctx.quadraticCurveTo(40, 0, 60, -50); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = stroke; ctx.stroke();
    ctx.fillStyle = "rgba(190,230,255,0.35)"; ctx.beginPath(); ctx.ellipse(150, -38, 70, 12, -0.05, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = "rgba(10,40,90,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(70 + i * 6, -34 + i * 24); ctx.quadraticCurveTo(120, -30 + i * 24, 188, -34 + i * 24); ctx.stroke(); }
    // needle hub (translucent) in the grip
    ctx.fillStyle = "rgba(210,235,255,0.85)"; poly([[-6, -8], [58, -17], [58, 17], [-6, 8]]); ctx.fill(); ctx.strokeStyle = "#0b2a55"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = "#e8b923"; ctx.fillRect(40, -15, 8, 30);
    // fingers: curled ring/little under, middle, index + thumb pinching the hub
    fing([[78, 40], [118, 70], [86, 90], [52, 74]], 30); fing([[64, 18], [112, 40], [88, 56], [48, 44]], 30);
    fing([[96, -28], [62, -22], [38, -12], [14, -9]], 30);   // index
    fing([[118, 34], [74, 38], [40, 22], [10, 11]], 33);     // thumb
    ctx.restore();
  }

  function needleDraw(T, G, t, glowK) {
    const d = needleDir;
    // shaft
    const nx = -d[1], ny = d[0];
    line(G[0], G[1], T[0], T[1], 14, "#0b0f14"); line(G[0], G[1], T[0], T[1], 10, "#aab7c4"); line(G[0] + nx * 2, G[1] + ny * 2, T[0] + nx * 2, T[1] + ny * 2, 3, "#ffffff"); line(G[0] - nx * 3, G[1] - ny * 3, T[0] - nx * 3, T[1] - ny * 3, 2.5, "#5d6b79");
    // beveled tip
    ctx.fillStyle = "#e9f1f8"; poly([[T[0] + nx * 5, T[1] + ny * 5], [T[0] - nx * 5, T[1] - ny * 5], [T[0] + d[0] * -16 + nx * 2, T[1] + d[1] * -16 + ny * 2]]); ctx.fill();
    // hollow lumen highlight
    line(T[0] - d[0] * 20, T[1] - d[1] * 20, T[0] - d[0] * 260, T[1] - d[1] * 260, 2.5, "rgba(10,20,30,0.55)");
  }

  function sideScene(t, cam) {
    // background: soft dark gradient
    ctx.fillStyle = lg(0, 0, 0, H, [[0, "#05080c"], [0.5, "#0c1218"], [1, "#04060a"]]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(500, 800); ctx.scale(cam.z, cam.z); ctx.translate(-cam.cx, -cam.cy);
    const hern = Math.max(0, bulgeAt(t)); const pain = painAt(t);
    // ---- anterior (left) tissues
    muscleBlock(-120, -400, 250, 2300, [[0, "#7a1f20"], [0.6, "#b53631"], [1, "#d85544"]]);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(-120, -400, 120, 2700);
    // anterior skin + fat strip
    ctx.fillStyle = lg(-300, 0, -120, 0, [[0, "#c98563"], [1, "#eebb97"]]); ctx.fillRect(-300, -400, 90, 2700); ctx.fillStyle = "#f3d86b"; ctx.fillRect(-210, -400, 40, 2700); ctx.fillStyle = "#f1cfa5"; ctx.fillRect(-170, -400, 30, 2700);
    // psoas
    muscleBlock(215, -300, 285, 2300, [[0, "#d85544"], [1, "#a82a28"]]);
    // great vessels: aorta (ruby) + vena cava (sapphire)
    const vessel = (x, w, c1, c2, alpha) => { ctx.fillStyle = lg(x - w / 2, 0, x + w / 2, 0, [[0, c1], [0.45, c2], [1, c1]]); rr(x - w / 2, -400, w, 2700, w / 2); ctx.globalAlpha = alpha; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 3; ctx.stroke(); };
    vessel(150, 70, "#6e1020", "#e0243a", 1); vessel(80, 56, "#0f2a66", "#3a6fe0", 0.95);
    ctx.fillStyle = `rgba(255,255,255,0.3)`; ctx.fillRect(138, -400, 5, 2700);
    // ---- posterior (right) muscles: erector spinae
    muscleBlock(600, -400, 790, 2300, [[0, "#9a2a27"], [0.5, "#d65441"], [1, "#e87a5e"]]);
    ctx.strokeStyle = "rgba(255,200,170,0.30)"; ctx.lineWidth = 3; [700, 740].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x + 20, 2300); ctx.stroke(); });
    // fat + dermis + skin (cut edge of the surgical window)
    ctx.fillStyle = "#f3d86b"; ctx.fillRect(790, -400, 20, 2700); ctx.fillStyle = "#f1cfa5"; ctx.fillRect(810, -400, 14, 2700);
    ctx.fillStyle = lg(824, 0, 860, 0, [[0, "#e8b08a"], [1, "#b67857"]]); ctx.fillRect(824, -400, 36, 2700);
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.7; ctx.drawImage(skinTex, 0, 0, 1080, 1920, 824, -400, 36, 2700); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    // spinal canal: dura sac + cauda equina fibres
    ctx.fillStyle = lg(495, 0, 565, 0, [[0, "rgba(235,215,205,0.55)"], [0.5, "rgba(255,240,230,0.7)"], [1, "rgba(225,205,195,0.5)"]]); ctx.fillRect(492, -400, 76, 1650);
    ctx.strokeStyle = "rgba(255,196,60,0.65)"; ctx.lineWidth = 2.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let y = -300; y < 1300; y += 20) { const x = 512 + i * 9 + 3 * Math.sin(y * 0.03 + i * 2); y === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(500, -400, 6, 1650);
    // sacrum (below L5)
    ctx.beginPath(); ctx.moveTo(VX0 - 8, 1190); ctx.lineTo(VX1 + 20, 1190); ctx.quadraticCurveTo(VX1 + 60, 1210, VX1 + 90, 1330); ctx.quadraticCurveTo(VX1 + 140, 1520, VX1 + 210, 1760); ctx.lineTo(VX1 + 110, 1760); ctx.quadraticCurveTo(VX0 + 90, 1500, VX0 + 20, 1340); ctx.quadraticCurveTo(VX0 - 14, 1250, VX0 - 8, 1190); ctx.closePath(); ctx.fillStyle = lg(VX0, 0, VX1 + 150, 0, IVORY); ctx.fill(); ctx.strokeStyle = "rgba(90,70,30,0.7)"; ctx.lineWidth = 3; ctx.stroke();
    // other vertebrae first (behind), then discs, then root + compressed disc
    VB.filter(Boolean).forEach((v) => vertebra(v));
    discBody(DISC_Y[0], 0, t, 0); discBody(DISC_Y[2], 0, t, 0);
    // nerve root behind the bulge? root passes posterior to disc: draw nerve then disc bulge in front
    drawNerve(t, pain);
    discBody(DISC_Y[1], hern, t, pain);
    // thin neighbouring roots for context
    ctx.strokeStyle = "rgba(255,200,70,0.8)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(528, 600); ctx.quadraticCurveTo(560, 640, 590, 700); ctx.quadraticCurveTo(630, 780, 660, 900); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(530, 1060); ctx.quadraticCurveTo(570, 1140, 610, 1200); ctx.stroke();
    // ligament over canal
    ctx.strokeStyle = "rgba(240,225,190,0.7)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(570, -200); ctx.lineTo(570, 1300); ctx.stroke();
    signals(t, pain); painWaves(t, pain);
    // ---- needle + hand + laser
    let tipInfo = null;
    if (t > TL.needle[0] - 1.2 && t < 19.35) {
      const adv = seg(t, TL.needle[0], TL.needle[1]); const out = seg(t, 18.2, 19.6);
      const k = Math.max(0, adv - out * 1.0); const T = [lerp(T0[0], TF[0], k) , lerp(T0[1], TF[1], k)];
      // slight tremor-free straight advance; fade hand in from the right
      const G = [T[0] - needleDir[0] * NL, T[1] - needleDir[1] * NL];
      needleDraw(T, G, t, 0); tipInfo = { T, G };
      // laser fiber + vaporisation
      const lz = TL.laser; const on = t > lz[0] && t < lz[1] + 0.2;
      if (on) { const ext = 16 + 24 * seg(t, lz[0], lz[0] + 0.5); const fx = T[0] + needleDir[0] * ext, fy = T[1] + needleDir[1] * ext; const flick = 0.75 + 0.25 * Math.sin(t * 60);
        line(T[0], T[1], fx, fy, 3.5, "rgba(255,255,255,0.95)"); line(T[0], T[1], fx, fy, 9, "rgba(255,110,60,0.45)");
        ctx.globalCompositeOperation = "lighter"; glow(fx, fy, 95 * flick, "255,120,60", 0.85); glow(fx, fy, 38, "255,245,225", 0.95 * flick); ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(fx, fy, 5.5, 0, 7); ctx.fill();
        // micro-bubbles
        const R = rng(404); for (let i = 0; i < 130; i++) { const ts = lz[0] + 0.55 + i * 0.0155 + R() * 0.02; const u = (t - ts) / 1.25; const ox = (R() - 0.5) * 90, oy = (R() - 0.5) * 32, vx = (R() - 0.5) * 60, vy = -(14 + R() * 40), rad = 2 + R() * 6; if (u < 0 || u > 1) continue; const bx = fx + ox * 0.6 + vx * u, by = fy + oy + vy * u; ctx.strokeStyle = `rgba(255,240,215,${0.9 * (1 - u)})`; ctx.lineWidth = 1.6; ctx.fillStyle = `rgba(255,190,140,${0.35 * (1 - u)})`; ctx.beginPath(); ctx.arc(bx, by, rad * (0.6 + 0.6 * u), 0, 7); ctx.fill(); ctx.stroke(); }
        tipInfo.fiber = [fx, fy];
      }
      hand(G[0], G[1], Math.atan2(needleDir[1], needleDir[0]) + Math.PI, 0);
    }
    ctx.restore();
    return { tipInfo, tf: (x, y) => [500 + (x - cam.cx) * cam.z, 800 + (y - cam.cy) * cam.z] };
  }
  function camAt(t) {
    // keyframes: [t, z, cx, cy]
    const K = [[2.5, 1.25, 540, 905], [7.8, 1.32, 560, 920], [9.0, 1.12, 700, 950], [12.2, 1.12, 700, 950], [13.2, 1.38, 640, 935], [15.4, 1.38, 640, 935], [16.9, 1.2, 640, 970], [18.3, 1.1, 650, 1040], [20.2, 1.0, 660, 1140], [22.0, 0.98, 660, 1170]];
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; const k = ease(segL(t, a[0], b[0]));
    return { z: lerp(a[1], b[1], k), cx: lerp(a[2], b[2], k), cy: lerp(a[3], b[3], k) };
  }

  // ---------- overlays ----------
  const clipAlpha = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * clamp((b - t) / fo);
  function label(t, a, b, title, sub, bx, by, anchor, w = 410) {
    const al = clipAlpha(t, a, b); if (al <= 0) return; const sp = anchor(); const draw = easeO(clamp((t - a) / 0.35));
    ctx.save(); ctx.globalAlpha = al; const hh = 92; const ex = bx + (sp[0] > bx + w / 2 ? w : 0), ey = by + hh / 2; const lx = lerp(ex, sp[0], draw), ly = lerp(ey, sp[1], draw);
    ctx.strokeStyle = "rgba(56,189,248,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(lx, ly); ctx.stroke();
    if (draw > 0.95) { ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(sp[0], sp[1], 6, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.6)"; ctx.beginPath(); ctx.arc(sp[0], sp[1], 13 + 3 * Math.sin(t * 6), 0, 7); ctx.stroke(); }
    const slide = (1 - easeO(clamp((t - a) / 0.4))) * 20; rr(bx - slide, by, w, hh, 10); ctx.fillStyle = "rgba(5,11,24,0.8)"; ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.95)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 36px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.fillText(title, bx - slide + 22, by + 42);
    ctx.fillStyle = "#7fd8ff"; ctx.font = "600 24px 'DejaVu Sans Mono', monospace"; ctx.fillText(sub, bx - slide + 22, by + 76); ctx.restore();
  }
  function pillText(txt, cx, cy, size, weight, fill) { ctx.font = `${weight} ${size}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3; ctx.fillStyle = fill; ctx.fillText(txt, cx, cy); ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
  function gauge(t) {
    const a = clipAlpha(t, 12.7, 20.2, 0.3, 0.4); if (a <= 0) return; const p = pressureAt(t); const x = 60, y = 300, w = 330, h = 30;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(5,11,24,0.8)"; rr(x - 14, y - 44, w + 28, h + 70, 10); ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.9)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 26px Inter, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText("DISC PRESSURE", x, y - 12);
    rr(x, y, w, h, 8); ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fill(); const c = p > 0.7 ? "#ff4d4d" : p > 0.5 ? "#ffa13d" : "#5ef08a"; rr(x, y, Math.max(12, w * p), h, 8); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = "#7fd8ff"; ctx.font = "600 22px 'DejaVu Sans Mono', monospace"; ctx.fillText(Math.round(p * 100) + " %", x + w - 74, y + h + 28); ctx.restore();
  }
  function band(a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = lg(0, 140, 0, 620, [[0, "rgba(0,0,0,0.78)"], [0.7, "rgba(0,0,0,0.55)"], [1, "rgba(0,0,0,0)"]]); ctx.fillRect(0, 140, W, 480); ctx.restore(); }
  function drawHooks(t) {
    if (t < 3.0) { const a = clamp((t - 0.1) / 0.3) * clamp((3.0 - t) / 0.3); const pop = 1 + 0.06 * (1 - easeO((t - 0.1) / 0.35)); band(a * 0.8); ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 360); ctx.scale(pop, pop);
      pillText("YOUR BACK PAIN MAY BE", 0, -100, 36, 800, "#7fd8ff"); pillText("A NERVE BEING", 0, -20, 100, 900, "#fff"); pillText("CRUSHED", 0, 86, 112, 900, "#ff4d4d"); ctx.restore(); }
    if (t > TL.punch && t < 9.95) { const a = clamp((t - TL.punch) / 0.2) * clamp((9.95 - t) / 0.3); band(a * 0.85); ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 330);
      pillText("BUT HOW DO YOU SHRINK", 0, -34, 60, 900, "#fff"); pillText("A DISC FROM INSIDE?", 0, 40, 66, 900, "#ff8a5a"); ctx.restore(); }
  }
  function drawCaptions(t) {
    const g = CAPS.find((c) => t >= c.start && t < c.end); if (!g) return; const a = clamp((t - g.start) / 0.1) * clamp((g.end - t) / 0.08 + 0.001);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.font = "900 68px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const sp = 20, words = g.words.map((w) => ({ ...w, w: ctx.measureText(w.t).width })); let lines = [words], total = words.reduce((s, w) => s + w.w, 0) + sp * (words.length - 1);
    if (total > 830) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h), words.slice(h)]; }
    const lh = 86, cx = 470, cy = 1385; const lw = lines.map((l) => l.reduce((s, w) => s + w.w, 0) + sp * (l.length - 1)); const bw = Math.max(...lw) + 56, bh = lines.length * lh + 22;
    const pop = 1 + 0.05 * (1 - clamp((t - g.start) / 0.15)); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.translate(-cx, -cy); rr(cx - bw / 2, cy - bh / 2, bw, bh, 22); ctx.fillStyle = "rgba(0,0,0,0.58)"; ctx.fill();
    lines.forEach((l, li) => { let x = cx - lw[li] / 2; const y = cy - bh / 2 + 11 + lh * li + 66; l.forEach((w) => { const gi = g.words.findIndex((q) => q.s === w.s); const nextStart = gi + 1 < g.words.length ? g.words[gi + 1].s : g.end; const active = t >= w.s && t < nextStart;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2; ctx.translate(x + w.w / 2, y - 24); const sc = active ? 1.08 : 1; ctx.scale(sc, sc); ctx.fillStyle = active ? "#38BDF8" : "#fff"; ctx.textAlign = "center"; ctx.fillText(w.t, 0, 24); ctx.restore(); x += w.w + sp; }); });
    ctx.restore();
  }
  function drawSubtitle(t) { const [a] = TL.legal; if (t < a) return; const al = clamp((t - a) / 0.3); ctx.save(); ctx.globalAlpha = al; const txt = "Educational 3D animation — not medical advice."; ctx.font = "600 34px Inter, sans-serif"; const w = ctx.measureText(txt).width + 50;
    rr(470 - w / 2, 1500, w, 62, 16); ctx.fillStyle = "rgba(0,0,0,0.62)"; ctx.fill(); ctx.fillStyle = "#e8f4ff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 470, 1532); ctx.restore(); }

  // ---------- compose ----------
  function frame(t, wantBack) {
    if (wantBack) return backView(t);
    const cam = camAt(t); const info = sideScene(t, cam); vignette(); return { cam, info };
  }
  window.render = function (t) {
    ctx = cv.getContext("2d"); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const d0 = TL.dive[0], d1 = TL.dive[1]; let cam = camAt(Math.max(t, 2.5)), info = null;
    if (t < d1) {
      // exterior with dive-in zoom towards the window
      const k = ease(segL(t, d0, d1)); const z = lerp(1, 4.2, k); ctx.save(); ctx.translate(540, 940); ctx.scale(z, z); ctx.translate(-540, -940); backView(t); ctx.restore();
      if (t > d1 - 0.5) { // cross-dissolve into the lateral cross-section
        ctx = lctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); const c2 = camAt(2.5); sideScene(2.5, c2); vignette(); ctx = cv.getContext("2d");
        ctx.save(); ctx.globalAlpha = easeO((t - (d1 - 0.5)) / 0.5); ctx.drawImage(lay, 0, 0); ctx.restore(); }
    } else { info = sideScene(t, cam); vignette(); }
    // labels (side scene only)
    const tf = (x, y) => [500 + (x - cam.cx) * cam.z, 800 + (y - cam.cy) * cam.z];
    if (t >= d1) {
      label(t, 3.0, 4.6, "HERNIATED DISC", "GEL BULGES BACKWARD", 60, 430, () => tf(VX1 + 48, 900), 440);
      label(t, 4.6, 7.0, "SCIATIC NERVE ROOT", "COMPRESSED · PAIN SIGNAL", 60, 560, () => tf(CONTACT[0] + 4, CONTACT[1] + 2), 500);
      label(t, 9.5, 11.8, "HOLLOW NEEDLE", "GUIDED INTO THE DISC", 60, 470, () => { const k = info && info.tipInfo ? info.tipInfo.T : TF; return tf(k[0] - needleDir[0] * 150, k[1] - needleDir[1] * 150); }, 440);
      label(t, 12.8, 14.8, "LASER FIBER", "THIN · HOLMIUM TIP", 60, 470, () => { const f = info && info.tipInfo ? (info.tipInfo.fiber || info.tipInfo.T) : TF; return tf(f[0], f[1]); }, 400);
      label(t, 14.9, 16.4, "GEL VAPORIZED", "MICRO-BUBBLES", 60, 470, () => tf(TF[0] + 30, TF[1] - 20), 400);
      label(t, 17.0, 18.6, "BULGE RETRACTS", "NO MORE PRESSURE", 60, 470, () => tf(VX1 + 20, 900), 420);
      label(t, 18.8, 20.4, "NERVE FREE", "SIGNAL FLOWS TO THE LEG", 60, 470, () => tf(CONTACT[0] + 40, CONTACT[1] + 60), 480);
    } else { /* exterior hook text only */ }
    gauge(t); drawHooks(t); drawCaptions(t); drawSubtitle(t);
  };
  window.__ready = true;
})();
