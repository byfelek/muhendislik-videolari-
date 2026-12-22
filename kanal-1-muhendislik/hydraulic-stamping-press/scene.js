// Hydraulic stamping press - deterministic pseudo-3D on Canvas 2D. render(t) draws one frame.
const cv = document.getElementById("c"), W = 1080, H = 1920; let g = cv.getContext("2d");
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, exp = Math.exp;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const rnd = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const keys = (K, t, e = io) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb, f] = K[i]; return lerp(va, vb, (f || e)((t - a) / (b - a))); } return K[K.length - 1][1]; };
const FONT = "Inter, Arial, sans-serif", MONO = "'DejaVu Sans Mono', monospace", BLUE = "#38BDF8";
const mix = (c, d, k) => c.map((v, i) => lerp(v, d[i], k)), rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// ---------- camera ----------
let C = {};
const CAM = [ // t, tx, ty, tz, yaw, pitch, px per metre
  [0, .3, 4.95, 0, -9, 12, 104], [1.25, 0, 4.7, 0, -6, 12, 112], [1.9, 0, 4.1, 0, -4, 13, 126], [2.4, 0, 4.0, 0, -4, 13, 128],
  [3.45, 0, 2.75, 0, -13, 35, 262], [5.6, 0, 2.7, 0, 9, 34, 288], [7.6, 0, 2.7, 0, 3, 34, 278], [8.45, 0, 3.8, 0, 0, 7, 138],
  [9.7, 0, 3.3, 0, 0, 6, 160], [10.9, 0, 8.2, 0, 0, 4, 176], [12.6, 0, 8.0, 0, 0, 4, 184], [13.7, 0, 2.75, 0, 0, 5, 192],
  [14.95, 0, 2.15, 0, 0, 5, 214], [15.5, 0, 2.2, 0, 0, 5, 212], [16.8, 0, 3.7, 0, -3, 10, 128], [18.2, -1.1, 4.3, 0, -7, 11, 128],
  [19.1, -1.3, 4.5, 1, -5, 10, 160], [20.1, -1.3, 4.4, 1, -3, 10, 164], [21.3, .2, 4.9, 0, -8, 12, 107], [22, .3, 4.95, 0, -9, 12, 104]];
function setCam(a) { const [, x, y, z, yw, pt, zm] = a; C = { x, y, z, cy: cos(yw * PI / 180), sy: sin(yw * PI / 180), cp: cos(pt * PI / 180), sp: sin(pt * PI / 180), zm, ox: 540, oy: 760, D: 18 }; }
function camAt(t) { let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++; const a = CAM[i - 1], b = CAM[i], k = io((t - a[0]) / (b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], k)); }
const vrot = (x, y, z) => { const x1 = x * C.cy + z * C.sy, z1 = -x * C.sy + z * C.cy; return [x1, y * C.cp - z1 * C.sp, y * C.sp + z1 * C.cp]; };
function P(x, y, z = 0) { const v = vrot(x - C.x, y - C.y, z - C.z), s = C.zm * C.D / max(1.5, C.D - v[2]); return [C.ox + v[0] * s, C.oy - v[1] * s, s]; }
const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
const poly = (pts, fill, stroke, lw = 1) => { path(pts); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
function lin(a, b, stops) { const G = g.createLinearGradient(a[0], a[1], b[0], b[1]); stops.forEach(([o, c]) => G.addColorStop(o, c)); return G; }
function rrect(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// ---------- boxes ----------
function box(x0, x1, y0, y1, z0, z1, col, o = {}) {
  const v = (x, y, z) => P(x, y, z), a = o.a ?? 1;
  const F = [
    [[v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1)], 1.45, "t"], [[v(x0, y1, z0), v(x0, y1, z1), v(x0, y0, z1), v(x0, y0, z0)], .62, "l"],
    [[v(x1, y1, z1), v(x1, y1, z0), v(x1, y0, z0), v(x1, y0, z1)], .5, "r"], [[v(x0, y0, z1), v(x1, y0, z1), v(x1, y0, z0), v(x0, y0, z0)], .35, "b"],
    [[v(x0, y1, z1), v(x1, y1, z1), v(x1, y0, z1), v(x0, y0, z1)], 1, "f"]];
  for (const [q, k, n] of F) {
    let A = 0; for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; A += p[0] * r[1] - r[0] * p[1]; }
    if (A <= 0.5) continue;
    const c = m => rgb(col.map(u => min(255, u * k * m)), a);
    if (o.x) { poly(q, `rgba(56,150,210,${.05 * o.x})`, `rgba(110,205,255,${.42 * o.x})`, 1.6); continue; }
    poly(q, n === "f" || n === "l" || n === "r" ? lin(q[0], q[3], [[0, c(1.22)], [.25, c(1)], [1, c(.55)]]) : c(1), null);
    g.strokeStyle = rgb(col.map(u => min(255, u * k * 1.7 + 12)), .5 * a); g.lineWidth = 1.5; path([q[0], q[1]]); g.stroke();
  }
}
function panel(x0, x1, y0, y1, z, fill, stroke, lw) { poly([P(x0, y1, z), P(x1, y1, z), P(x1, y0, z), P(x0, y0, z)], fill, stroke, lw); }
function hazard(x0, x1, y0, y1, z) {
  g.save(); path([P(x0, y1, z), P(x1, y1, z), P(x1, y0, z), P(x0, y0, z)]); g.clip(); panel(x0, x1, y0, y1, z, "#d9a514"); const h = y1 - y0;
  for (let x = x0 - h; x < x1; x += h * 1.5) poly([P(x, y0, z), P(x + h * .75, y0, z), P(x + h * 1.75, y1, z), P(x + h, y1, z)], "#14171b"); g.restore();
}
function text3(s, x, y, z, size, col, sp = 0) { const p = P(x, y, z), q = P(x + 1, y, z); g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); g.font = `900 ${size * p[2]}px ${FONT}`; g.letterSpacing = sp + "px"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); g.letterSpacing = "0px"; }

// ---------- door shape ----------
const OUT = [[-1.18, -.08], [-.42, -.98], [.98, -.98], [1.16, -.1], [1.2, .5], [1.08, .93], [-1.02, .93], [-1.2, .5]];
const WIN = [[-.92, -.16], [-.32, -.84], [.86, -.84], [.98, -.16]];
function roundPoly(p, r, n = 7) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length]; const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]); const s = [b[0] + (a[0] - b[0]) * r / d1, b[1] + (a[1] - b[1]) * r / d1], e = [b[0] + (c[0] - b[0]) * r / d2, b[1] + (c[1] - b[1]) * r / d2]; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); } } const q = []; o.forEach((a, i) => { const b = o[(i + 1) % o.length], n = max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .06)); for (let k = 0; k < n; k++) q.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }); return q; }
const OUTR = roundPoly(OUT, .13), WINR = roundPoly(WIN, .1);
function sd(p, x, y) { let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1], k = cl((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2); const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * Math.sqrt(d); }
function hDoor(x, z) {
  let h = ss(.03, -.2, sd(OUTR, x, z)) * (.32 + .13 * (1 - (x / 1.3) ** 2) * (1 - (z - .2) ** 2 * .7));
  h -= .1 * ss(.05, -.05, sd(WINR, x, z)); h -= .055 * ss(.0, .1, z - .3) * ss(.03, -.25, sd(OUTR, x, z)); // character line
  h += .035 * exp(-(((z - .66) / .07) ** 2)) * ss(1.05, .8, abs(x));
  h -= .1 * exp(-((((x - .82) / .15) ** 2 + ((z - .1) / .055) ** 2) ** 2)); return max(0, h) * .62;
}
const NX = 144, NZ = 104, SX = 1.62, SZ = 1.15, HG = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) HG.push(hDoor(lerp(-SX, SX, i / NX), lerp(-SZ, SZ, j / NZ)));
function steel(nx, ny, nz, u, v) { // studio-reflection lookup in view space
  const ry = 2 * nz * ny + v * .28, rx = 2 * nz * nx + u * .3;
  let b = .3 + .32 * ss(-.7, .9, ry) + .42 * exp(-(((ry - .62 + .12 * rx) / .12) ** 2)) + .3 * exp(-(((rx - .52) / .16) ** 2)) + .22 * exp(-(((rx + .6) / .2) ** 2)) - .2 * exp(-(((ry - .28) / .1) ** 2));
  return cl(b, .05, 1.05);
}
// pose: {x,y,z,rx}; f forming; wr wrinkles; trim 0..1; tear 0..1; red tint
function sheet(ps, o = {}) {
  const f = o.f ?? 0, wr = o.wr ?? 0, cr = cos(ps.rx || 0), sr = sin(ps.rx || 0), w = NX + 1, st = o.lo ? 2 : 1;
  const wy = (x, z, h) => h * f + (wr ? wr * (.055 * sin(x * 13 + z * 4) + .03 * sin(z * 14 - x * 6)) * ss(-.3, .12, sd4(x, z)) + wr * .02 * sin(x * 9 + z * 11) : 0);
  const T = (x, y, z) => P(ps.x + x, ps.y + y * cr - z * sr, ps.z + z * cr + y * sr);
  const Y = [], Q = []; for (let j = 0; j <= NZ; j += st) for (let i = 0; i <= NX; i += st) { const x = lerp(-SX, SX, i / NX), z = lerp(-SZ, SZ, j / NZ), y = wy(x, z, HG[j * w + i]); Y[j * w + i] = y; Q[j * w + i] = T(x, y, z); }
  const dx = 2 * SX / NX * st, dz = 2 * SZ / NZ * st, out = OUTR.map(p => T(p[0], wy(p[0], p[1], .02), p[1]));
  const mesh = (al) => { for (let j = 0; j < NZ; j += st) for (let i = 0; i < NX; i += st) {
    const k = j * w + i, i0 = max(0, i - st), i1 = min(NX, i + 2 * st), j0 = max(0, j - st), j1 = min(NZ, j + 2 * st), sx = -(Y[j * w + i1] - Y[j * w + i0] + Y[(j + st) * w + i1] - Y[(j + st) * w + i0]) / (2 * (i1 - i0) * dx / st), sz = -(Y[j1 * w + i] - Y[j0 * w + i] + Y[j1 * w + i + st] - Y[j0 * w + i + st]) / (2 * (j1 - j0) * dz / st), L = 1 / Math.hypot(sx, 1, sz), nx = sx * L, ny = L, nz = sz * L;
    const n = vrot(nx, ny * cr - nz * sr, nz * cr + ny * sr), u = i / NX * 2 - 1, v = 1 - j / NZ * 2; let s = steel(n[0], n[1], n[2], u + (o.gl ?? 0), v) * (o.dim ?? 1);
    const col = o.red ? [lerp(30 + 220 * s, 70 + 185 * s, o.red), lerp(38 + 212 * s, 20 + 130 * s, o.red), lerp(48 + 207 * s, 24 + 128 * s, o.red)] : [26 + 222 * s, 36 + 216 * s, 50 + 205 * s];
    const p = Q[k], q = Q[k + st], r = Q[k + w * st + st], t = Q[k + w * st]; g.fillStyle = g.strokeStyle = rgb(col, al); g.lineWidth = .9; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.lineTo(t[0], t[1]); g.closePath(); g.fill(); if (al === 1) g.stroke(); } };
  const e = .035, trim = o.trim ?? 0;
  if (trim < 1) { g.globalAlpha = 1 - trim; const E = [[-SX, SZ], [SX, SZ]].map(p => [T(p[0], wy(p[0], p[1], 0), p[1]), T(p[0], wy(p[0], p[1], 0) - e, p[1])]); mesh(1); poly([E[0][0], E[1][0], E[1][1], E[0][1]], "#7f8fa0"); g.globalAlpha = 1; }
  if (trim > 0) { const th = OUTR.map(p => T(p[0], wy(p[0], p[1], .02) - .07, p[1])); g.globalAlpha = trim; poly(th, "#39434e"); g.globalAlpha = 1; g.save(); path(out); g.closePath(); g.clip(); mesh(1); g.restore(); poly(out, null, `rgba(215,232,246,${.4 * trim})`, 2); }
  if (f > .02) { if (trim < 1) poly(out, null, `rgba(8,14,22,${.42 * f * (1 - trim)})`, 3);
    const win = WINR.map(p => T(p[0], wy(p[0], p[1], .3), p[1])), wi2 = WINR.map(p => T(p[0], wy(p[0], p[1], .3) - .09, p[1])); g.save(); path(win); g.closePath(); g.clip(); poly(win, rgb([84, 98, 112], ss(.3, .9, f))); poly(wi2, rgb([9, 14, 21], ss(.3, .9, f))); g.restore(); poly(win, null, `rgba(235,245,255,${.75 * f})`, 2); }
  if (f > .5) { const hy = hDoor(.82, .02), pl = (x0, x1, z0, z1, d, c) => poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => T(p[0], hy * f + d, p[1])), c); g.globalAlpha = ss(.5, 1, f); pl(.62, .98, .06, .17, .0, 'rgba(18,28,38,.75)'); pl(.6, 1.0, .085, .12, .035, '#e6eff6'); g.globalAlpha = 1; }
  if (o.trace > 0 && o.trace < 1) { const n = Math.floor(out.length * o.trace); g.save(); g.shadowColor = BLUE; g.shadowBlur = 26; g.strokeStyle = "#dff4ff"; g.lineWidth = 6; path(out.slice(max(0, n - 60), n + 2)); g.stroke(); g.restore(); }
  if (o.tear > 0) { const pts = [[-.86, .3], [-.62, .24], [-.45, .42], [-.2, .3], [0, .5], [.22, .38], [.42, .58], [.62, .5], [.84, .66]], n = pts.length, up = [], dn = []; pts.forEach((p, i) => { const k = sin(PI * i / (n - 1)) * o.tear * .12, h = hDoor(p[0], p[1]); up.push(T(p[0], wy(p[0], p[1], h) + .02, p[1] - k * (1 + .5 * rnd(i)))); dn.push(T(p[0] + .03, wy(p[0], p[1], h) + .02, p[1] + k * (1 + .5 * rnd(i + 9)))); }); g.save(); g.shadowColor = "#ff3b30"; g.shadowBlur = 24; poly([...up, ...dn.reverse()], "#0a0507", "#ff6a55", 4); g.restore(); }
}
const sd4 = (x, z) => max(abs(x) - 1.15, abs(z) - .95);

// ---------- motion ----------
const HIT = 1.9, R0 = 2.75, R1 = 2.3, UP = 4.7;
const Dkeys = [[0, UP], [1.18, UP], [HIT, R1, x => Math.pow(x, 2.3)], [2.35, R1], [3.25, UP], [8.12, UP], [8.42, 2.53, x => x * x], [9.55, 2.53], [10.25, UP], [12.55, UP], [13.55, R0, x => x < 1 ? 1 - Math.pow(1 - x, 1.3) : 1], [14.95, R1, x => x * (1.6 - .6 * x)], [15.2, R1], [16.75, UP]];
const dieY = t => keys(Dkeys, t), ringY = t => min(R0, dieY(t));
const formF = r => (R0 - r) / (R0 - R1);
const prof = x => { const a = abs(x); return ss(1.2, .92, a) * (.33 + .12 * (1 - (x / 1.15) ** 2)) - .09 * exp(-(((x + .45) / .16) ** 2)) - .05 * ss(.3, .42, x) * ss(1.2, .9, x); };

// ---------- background ----------
let BG;
function buildBG() {
  BG = new OffscreenCanvas(1800, 1500); const b = BG.getContext("2d"); let G = b.createLinearGradient(0, 0, 0, 1500); G.addColorStop(0, "#05080d"); G.addColorStop(.55, "#0d1722"); G.addColorStop(1, "#1a2836"); b.fillStyle = G; b.fillRect(0, 0, 1800, 1500);
  b.filter = "blur(3px)"; b.strokeStyle = "#16222e"; b.lineWidth = 12; for (let y of [330, 470]) { b.beginPath(); b.moveTo(0, y); b.lineTo(1800, y); b.stroke(); } b.lineWidth = 6; for (let x = 0; x < 1800; x += 140) { b.beginPath(); b.moveTo(x, 330); b.lineTo(x + 70, 470); b.lineTo(x + 140, 330); b.stroke(); }
  for (let i = 0; i < 7; i++) { const x = 60 + i * 280; b.fillStyle = "#101a25"; b.fillRect(x, 330, 34, 1170); }
  b.filter = "blur(6px)"; for (const [x, s] of [[110, 1], [1330, 1.05], [1640, .8], [-150, .8]]) { b.fillStyle = "#1a2a39"; b.fillRect(x, 1500 - 760 * s, 330 * s, 220 * s); b.fillRect(x, 1500 - 760 * s, 50 * s, 760 * s); b.fillRect(x + 280 * s, 1500 - 760 * s, 50 * s, 760 * s); b.fillRect(x + 40, 1500 - 470 * s, 250 * s, 110 * s); b.fillRect(x, 1500 - 200 * s, 330 * s, 200 * s); b.fillStyle = "rgba(255,170,70,.55)"; b.fillRect(x + 20 * s, 1500 - 700 * s, 60 * s, 10); b.fillStyle = "rgba(90,200,255,.4)"; b.fillRect(x + 200 * s, 1500 - 160 * s, 50 * s, 26); }
  b.filter = "blur(26px)"; for (let i = 0; i < 6; i++) { const x = 170 + i * 300; b.fillStyle = i % 2 ? "rgba(255,190,110,.55)" : "rgba(150,210,255,.55)"; b.beginPath(); b.ellipse(x, 480, 62, 15, 0, 0, 7); b.fill(); G = b.createLinearGradient(0, 480, 0, 1450); G.addColorStop(0, i % 2 ? "rgba(255,185,110,.17)" : "rgba(130,200,255,.17)"); G.addColorStop(1, "rgba(0,0,0,0)"); b.fillStyle = G; b.beginPath(); b.moveTo(x - 50, 480); b.lineTo(x + 50, 480); b.lineTo(x + 330, 1450); b.lineTo(x - 330, 1450); b.fill(); }
  b.filter = "none";
}
function backdrop(xr) {
  const hz = P(C.x * .4, 0, -14), sc = C.zm / 104 * .5 + .5;
  if (xr) { g.fillStyle = lin([0, 0], [0, H], [[0, "#04101d"], [.5, "#081a2c"], [1, "#030912"]]); g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(70,150,210,.10)"; g.lineWidth = 1; const st = 60, ox = (C.x * -30) % st, oy = (C.y * C.zm * .35) % st; g.beginPath(); for (let x = ox - st; x < W + st; x += st) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = oy - st; y < H + st; y += st) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); const r = g.createRadialGradient(540, 760, 60, 540, 760, 800); r.addColorStop(0, "rgba(40,140,210,.22)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H); return; }
  g.fillStyle = "#070b11"; g.fillRect(0, 0, W, H); const w = 1800 * sc, h = 1500 * sc; g.drawImage(BG, 540 - w / 2 - C.x * 40 - C.sy * 500, hz[1] - h, w, h);
  g.fillStyle = lin([0, hz[1]], [0, max(hz[1] + 200, H)], [[0, "#1c2a37"], [.3, "#141d27"], [1, "#080c12"]]); g.fillRect(0, hz[1], W, H);
  g.strokeStyle = "rgba(120,160,190,.09)"; g.lineWidth = 2; g.beginPath(); for (let x = -16; x <= 16; x += 2) { const a = P(x, 0, -14), b = P(x, 0, 9); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } for (let z = -12; z <= 9; z += 2) { const a = P(-18, 0, z), b = P(18, 0, z); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke();
  const L = P(0, 0, 1), rr = g.createRadialGradient(0, 0, 10, 0, 0, 5.2 * L[2]); rr.addColorStop(0, "rgba(120,190,235,.22)"); rr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.translate(L[0], L[1]); g.scale(1, .32); g.fillStyle = rr; g.fillRect(-1200, -1500, 2400, 3000); g.restore();
  // painted safety line round the machine
  const S = [[-3.5, 2.5], [3.5, 2.5], [3.5, -2.5], [-3.5, -2.5]].map(p => P(p[0], .01, p[1])); poly(S, null, "rgba(226,172,30,.55)", .09 * C.zm);
}

// ---------- robots ----------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), len = a => Math.hypot(...a);
function limb(a, b, r0, r1, col) { const p = P(...a), q = P(...b), R = r0 * p[2], S = r1 * q[2], an = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -sin(an), ny = cos(an); const sh = lin([p[0] - nx * R, p[1] - ny * R], [p[0] + nx * R, p[1] + ny * R], ny > 0 ? [[0, rgb(mix(col, [255, 255, 255], .35))], [.3, rgb(col)], [1, rgb(mix(col, [0, 0, 0], .62))]] : [[0, rgb(mix(col, [0, 0, 0], .62))], [.7, rgb(col)], [1, rgb(mix(col, [255, 255, 255], .35))]]); g.beginPath(); g.arc(p[0], p[1], R, an + PI / 2, an - PI / 2); g.arc(q[0], q[1], S, an - PI / 2, an + PI / 2); g.closePath(); g.fillStyle = sh; g.fill(); g.strokeStyle = "rgba(10,8,6,.55)"; g.lineWidth = 2; g.stroke(); }
function joint(a, r) { const p = P(...a), R = r * p[2]; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fillStyle = "#20262d"; g.fill(); g.strokeStyle = "#6c7885"; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.arc(p[0], p[1], R * .45, 0, 7); g.fillStyle = "#8d9aa8"; g.fill(); }
const ORG = [238, 116, 26];
function robotBase(S) { box(S[0] - .5, S[0] + .5, 0, .35, S[2] - .5, S[2] + .5, [54, 62, 72]); limb([S[0], .35, S[2]], [S[0], S[1], S[2]], .42, .36, ORG); }
function gripper(w, rx) { const cr = cos(rx), sr = sin(rx), T = (x, y, z) => [w[0] + x, w[1] + y * cr - z * sr, w[2] + z * cr + y * sr]; for (const z of [-.62, .62]) { limb(T(-1.1, .3, z), T(1.1, .3, z), .045, .045, [120, 134, 148]); for (const x of [-1, -.36, .36, 1]) { limb(T(x, .3, z), T(x, .1, z), .03, .03, [170, 182, 194]); limb(T(x, .1, z), T(x, .05, z), .09, .1, [28, 32, 38]); } } limb(T(0, .32, -.62), T(0, .32, .62), .07, .07, [120, 134, 148]); }
function arm(S, w, rx) { const wrist = add(w, [0, .42 * cos(rx) + .3, .42 * sin(rx)]), d = sub(wrist, S), L = min(len(d), 5.35), L1 = 2.75, L2 = 2.65, u = [d[0] / len(d), d[1] / len(d), d[2] / len(d)], a = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(max(0, L1 * L1 - a * a)); let n = sub([0, 1, 0], [u[0] * u[1], u[1] * u[1], u[2] * u[1]]); const nl = len(n); n = n.map(v => v / nl); const e = add(add(S, u, a), n, h), W2 = add(S, u, L);
  limb(S, e, .3, .22, ORG); limb(e, W2, .22, .13, ORG); joint(S, .27); joint(e, .2); limb(W2, add(w, [0, .32 * cos(rx), .32 * sin(rx)]), .12, .1, [70, 80, 92]); joint(W2, .12); }
const SR_ = [4.75, 1.5, -.3], SL_ = [-4.75, 1.5, -.3];
// loader (right): returns gripper position + whether it carries
function loader(t) { if (t < 1.6) { const x = keys([[0, 2.3], [.62, 0, x => 1 - (1 - x) ** 2]], t), y = keys([[0, 3.35], [.5, 3.3], [.8, R0 + .02]], t); if (t < .84) return { w: [x, y, 0], c: 1 }; return { w: [keys([[.88, 0], [1.42, 4.3, x => x * x * (2.2 - 1.2 * x)]], t), keys([[.84, R0 + .02], [1.0, 3.3], [1.4, 3.6]], t), 0], c: 0 }; } if (t > 20.9) return { w: [keys([[20.9, 6.2], [22, 2.3, x => 1 - Math.pow(1 - x, 1.35) * (1)]], t), 3.35 + .25 * (1 - ss(20.9, 21.7, t)), 0], c: 1 }; return { w: [4.4, 3.7, 0], c: 0 }; }
// unloader (left)
const DROP = 20.75, CZ = 4.7, CY = .92, SPC = 3.2, VEL = 2 * SPC / 22;
function unloader(t) { const y0 = R0; const K = (a, e) => keys(a, t, e);
  if (t < 16.4 || t > 21.6) return { w: [-4.6, 3.8, 0], rx: 0, c: 0 };
  const x = K([[16.4, -4.6], [17.05, 0], [17.35, 0], [18.05, -3.7, x => x * x * (3 - 2 * x)], [18.85, -1.75], [20.0, -1.45, x => x], [DROP, -1.6], [20.9, -1.6], [21.6, -4.6]]);
  const y = K([[16.4, 3.8], [16.95, 3.5], [17.2, y0], [17.5, 3.5], [18.1, 3.7], [18.9, 4.35], [20.0, 4.4], [DROP, CY], [20.9, CY + .2], [21.6, 3.8]]);
  const z = K([[17.6, 0], [18.8, 3.0], [20.0, 3.1], [DROP, CZ], [20.9, CZ], [21.6, 0]]), rx = K([[17.9, 0], [18.8, .98], [20.0, .9], [20.6, 0]]);
  return { w: [x, y, z], rx, c: t > 17.2 && t < DROP ? 1 : 0 }; }

// ---------- machine ----------
const PAINT = [46, 92, 118], DARK = [40, 48, 57], STEEL = [118, 132, 146];
function cyl3(x, y0, y1, z, r, c0, c1) { const a = P(x, y1, z), b = P(x, y0, z), R = r * a[2]; g.fillStyle = lin([a[0] - R, 0], [a[0] + R, 0], [[0, rgb(mix(c0, [0, 0, 0], .5))], [.3, rgb(c1)], [.5, rgb(c0)], [1, rgb(mix(c0, [0, 0, 0], .65))]]); g.beginPath(); g.rect(a[0] - R, a[1], 2 * R, b[1] - a[1]); g.fill(); g.beginPath(); g.ellipse(b[0], b[1], R, R * max(.04, C.sp), 0, 0, PI); g.fill(); }
function pressBack(t) { for (const s of [-1, 1]) box(s < 0 ? -2.7 : 2.15, s < 0 ? -2.15 : 2.7, 1.5, 7.5, -1.7, -1.15, mix(PAINT, [0, 0, 0], .45)); }
function bed() { box(-2.8, 2.8, 0, 1.6, -1.8, 1.8, PAINT); for (const x of [-1.9, 0, 1.9]) panel(x - .75, x + .75, .3, 1.25, 1.81, "rgba(8,18,26,.38)", "rgba(150,200,225,.22)", 2); hazard(-2.8, 2.8, 1.42, 1.6, 1.81); }
function lowerDie(t) { box(-2.0, 2.0, 1.6, 1.95, -1.4, 1.4, DARK); const r = ringY(t); box(-1.2, 1.2, 1.95, 2.35, -.95, .95, STEEL); box(-1.8, 1.8, r - .3, r, -1.28, 1.28, [104, 84, 44]);
  const T = (p, y) => P(p[0], y, p[1]), O = [[-1.4, -1.06], [1.4, -1.06], [1.4, 1.06], [-1.4, 1.06]].map(p => T(p, r)); poly(O, "#070c12", "rgba(255,210,120,.6)", 2); g.save(); path(O); g.closePath(); g.clip(); const q = OUTR.map(p => T(p, r - .1)), hi = OUTR.map(p => T([p[0] * .93, p[1] * .93], r - .02)); poly(q, "#39454f"); poly(hi, lin(hi[0], [hi[0][0] + 500, hi[0][1] + 200], [[0, "#8fa0ae"], [.5, "#5d6c79"], [1, "#8b9caa"]]), "rgba(220,235,245,.5)", 2); poly(WINR.map(p => T(p, r - .03)), "#27313a"); g.restore(); }
function slide(t) { const D = dieY(t); for (const x of [-1.35, 0, 1.35]) cyl3(x, D + 1.95, 7.5, 0, .3, [150, 164, 178], [246, 250, 255]);
  box(-1.9, 1.9, D, D + .7, -1.32, 1.32, STEEL); for (const x of [-1.5, -.5, .5, 1.5]) panel(x - .2, x + .2, D + .2, D + .5, 1.33, "rgba(10,16,22,.45)");
  box(-2.12, 2.12, D + .7, D + 2, -1.45, 1.45, mix(PAINT, [90, 150, 180], .25)); hazard(-2.12, 2.12, D + .7, D + .92, 1.46); text3("6,000 TON", 0, D + 1.45, 1.46, .5, "rgba(235,246,252,.92)", 2); }
function pressFront() { for (const s of [-1, 1]) { const a = s < 0 ? -2.75 : 2.15, b = s < 0 ? -2.15 : 2.75; box(a, b, 1.55, 7.5, 1.2, 1.75, PAINT); for (let y = 2.2; y < 7.3; y += .85) { const p = P((a + b) / 2, y, 1.76); g.beginPath(); g.arc(p[0], p[1], .06 * p[2], 0, 7); g.fillStyle = "rgba(8,16,22,.6)"; g.fill(); } }
  box(-2.95, 2.95, 7.4, 10.5, -1.95, 1.95, PAINT); for (const x of [-1.9, 0, 1.9]) panel(x - .8, x + .8, 7.9, 9.9, 1.96, "rgba(8,18,26,.30)", "rgba(150,200,225,.22)", 2); hazard(-2.95, 2.95, 7.4, 7.62, 1.96); for (const x of [-1.35, 0, 1.35]) box(x - .4, x + .4, 10.5, 10.95, -.4, .4, DARK); }
function person(x, z, h = 1.8) { const p = P(x, 0, z), s = p[2] * h / 1.8; g.save(); g.translate(p[0], p[1]); g.scale(s, s); g.fillStyle = "#0a1017"; g.beginPath(); g.roundRect(-.2, -.88, .17, .88, .06); g.roundRect(.03, -.88, .17, .88, .06); g.fill(); g.fillStyle = "#e5b416"; g.beginPath(); g.roundRect(-.24, -1.47, .48, .66, .12); g.fill(); g.fillStyle = "#e9f1f6"; g.fillRect(-.24, -1.15, .48, .07); g.fillStyle = "#c79a7a"; g.beginPath(); g.arc(0, -1.6, .12, 0, 7); g.fill(); g.fillStyle = "#f3f6f8"; g.beginPath(); g.arc(0, -1.64, .15, PI, 0); g.fill(); g.restore(); }
function conveyor(t) {
  box(-11, 11, .25, .84, CZ - 1.25, CZ + 1.25, [44, 53, 63]); panel(-11, 11, .7, .78, CZ + 1.26, "rgba(56,189,248,.45)");
  for (let i = -5; i < 7; i++) { const c = -1.6 - VEL * DROP, x = c + VEL * t + i * SPC; if (x < -7 || x > 7) continue; if (i === 0 && t < DROP) continue; sheet({ x, y: CY, z: CZ }, { f: 1, trim: 1, lo: 1, dim: .72 }); }
}
function world(t) {
  backdrop(false); person(-3.7, -3, 1.8); pressBack(t); bed(); lowerDie(t); const D = dieY(t), L = loader(t), U = unloader(t);
  if (t < 20.7) robotBase(SR_), robotBase(SL_); else robotBase(SL_), robotBase(SR_);
  const fmax = t < 2.35 ? formF(ringY(t)) : 1, pin = { x: 0, y: ringY(t), z: 0 };
  if (t >= .84 && t < 17.2) sheet(pin, { f: fmax, wr: keys([[5.75, 0], [6.35, 1], [8.9, 1], [8.91, 0]], t), tear: keys([[6.75, 0], [7.0, 1, x => 1 - (1 - x) ** 3], [8.9, 1.15], [8.91, 0]], t), red: ss(5.6, 5.95, t) * (t < 8.9 ? 1 : 0) * .75, gl: t < 6 ? (t - 4.3) * 1.1 : 0 });
  if (L.c) sheet({ x: L.w[0], y: L.w[1], z: 0 }, { f: 0, gl: L.w[0] * .4 }); if (t < 1.6 || t > 20.8) { gripper(L.w, 0); arm(SR_, L.w, 0); }
  const uo = { f: 1, trim: ss(18.25, 18.6, t), trace: (t - 17.95) / .75, gl: (t - 19.4) * .9 }, ud = () => { if (U.c) { sheet({ x: U.w[0], y: U.w[1], z: U.w[2], rx: U.rx }, uo); } if (t > 16.4 && t < 21.6) { arm(SL_, U.w, U.rx); } };
  const gr = () => { if (t > 16.4 && t < 21.6) gripper(U.w, U.rx); };
  if (U.w[2] < 1.9) { ud(); gr(); }
  if (abs(t - HIT) < .5 && t > HIT) flashSide(t); slide(t); pressFront();
  if (t < 1.6 || t > 20.8) { } else { arm(SR_, [5.4, 3.9, 0], 0); } if (t < 16.4 || t > 21.6) arm(SL_, [-5.4, 3.9, 0], 0);
  person(3.55, 2.3); impact(t);
  if (U.w[2] >= 1.9) { if (t > 20) conveyor(t); if (U.rx > .3) gr(), arm(SL_, U.w, U.rx), U.c && sheet({ x: U.w[0], y: U.w[1], z: U.w[2], rx: U.rx }, uo); else { ud(); gr(); } if (t <= 20) conveyor(t); } else conveyor(t);
}
function flashSide(t) { const k = exp(-(t - HIT) * 9), p = P(0, R1, 1.3); g.save(); g.globalCompositeOperation = "lighter"; const r = g.createRadialGradient(0, 0, 0, 0, 0, 3 * p[2]); r.addColorStop(0, `rgba(255,214,150,${.9 * k})`); r.addColorStop(1, "rgba(255,120,30,0)"); g.translate(p[0], p[1]); g.scale(1, .22); g.fillStyle = r; g.fillRect(-900, -900, 1800, 1800); g.restore(); }
function impact(t) { const d = t - HIT; if (d < 0 || d > 1.3) return; g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) { const s = rnd(i) > .5 ? 1 : -1, v = 2.5 + 6 * rnd(i + 200), x = (rnd(i + 50) * 2 - 1) * 1.8, vx = s * v * .7, vy = 1 + 3.5 * rnd(i + 300), L = .35 + .55 * rnd(i + 400); if (d > L) continue; const q = u => P(x + vx * u * .5, R1 + vy * u - 5 * u * u, 1.35 + v * .25 * u), a = q(d), b = q(max(0, d - .035)); g.strokeStyle = `rgba(255,${170 + 70 * rnd(i) | 0},90,${1 - d / L})`; g.lineWidth = 3.2; path([a, b]); g.stroke(); } g.restore();
  for (let i = 0; i < 26; i++) { const x = (i / 25 * 2 - 1) * 3.4, p = P(x * (1 + d * .5), .15 + d * .5 * rnd(i), 2 + d * 1.2), R = (.25 + d * 1.1) * p[2] * (.6 + rnd(i + 7)), r = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], R); r.addColorStop(0, `rgba(170,190,205,${.2 * (1 - d / 1.3)})`); r.addColorStop(1, "rgba(170,190,205,0)"); g.fillStyle = r; g.fillRect(p[0] - R, p[1] - R, 2 * R, 2 * R); } }

// ---------- X-ray section (plane z = 0) ----------
const q2 = (x0, x1, y0, y1) => [P(x0, y1), P(x1, y1), P(x1, y0), P(x0, y0)];
function hatch(pts, base, line, edge, lw = 2.5) { g.save(); path(pts); g.closePath(); g.fillStyle = base; g.fill(); g.clip(); g.strokeStyle = line; g.lineWidth = 2; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); } const o = P(0, 0)[1] % 18; g.beginPath(); for (let x = x0 - (y1 - y0) - 18 + ((-o) % 18); x < x1; x += 18) { g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); } g.stroke(); g.restore(); poly(pts, null, edge, lw); }
function arrow(x, y, dir, L, col, a = 1, w = .11) { const p = (u, v) => P(x + u, y + v * dir); g.save(); g.globalAlpha *= a; g.shadowColor = col; g.shadowBlur = 16; poly([p(-w / 2, 0), p(-w / 2, L * .6), p(-w * 1.3, L * .6), p(0, L), p(w * 1.3, L * .6), p(w / 2, L * .6), p(w / 2, 0)], col); g.restore(); }
function section(t, s) { // s: {D, f, ring, oil, bad, arrows}
  const { D, ring: r, f } = s, press = s.press ?? 0, X = []; for (let x = -1.2; x <= 1.201; x += .04) X.push(x);
  // frame ghosts
  for (const a of [-2.7, 2.15]) { hatch(q2(a, a + .55, 1.6, 7.5), "rgba(40,120,175,.13)", "rgba(110,200,255,.10)", "rgba(125,212,255,.55)"); }
  hatch([P(-2.8, 1.6), P(-2.8, 0), P(2.8, 0), P(2.8, 1.6), P(2.45, 1.6), P(2.45, .22), P(-2.45, .22), P(-2.45, 1.6)], "rgba(50,125,175,.3)", "rgba(120,205,255,.16)", "rgba(125,212,255,.7)");
  hatch(q2(-2.95, 2.95, 7.4, 7.62), "rgba(50,125,175,.3)", "rgba(120,205,255,.16)", "rgba(125,212,255,.7)"); poly(q2(-2.95, 2.95, 7.4, 10.55), "rgba(40,120,175,.08)", "rgba(125,212,255,.6)", 2.5);
  // hydraulic cylinders
  for (const [n, x] of [-1.75, 0, 1.75].entries()) { const R = .56, y0 = 7.62, y1 = 10.4, pb = 7.7 + (D - R1), pt = pb + .27;
    poly(q2(x - R, x + R, y0, y1), "rgba(4,14,24,.8)"); const oil = q2(x - R, x + R, pt, y1), k = .55 + .45 * press; g.save(); path(oil); g.closePath(); g.clip(); g.fillStyle = lin([P(x - R, 0)[0], 0], [P(x + R, 0)[0], 0], [[0, `rgba(176,84,8,${k})`], [.35, `rgba(255,176,46,${k})`], [1, `rgba(150,66,4,${k})`]]); g.fill();
    for (let i = 0; i < 26; i++) { const u = (rnd(i + n * 40) + (s.flow ?? 0) * (.6 + .6 * rnd(i + 5))) % 1, p = P(x + (rnd(i + 70) * 2 - 1) * R * .85, lerp(y1, pt, u)); g.fillStyle = `rgba(255,238,170,${.75 * sin(PI * u)})`; g.beginPath(); g.ellipse(p[0], p[1], 3.2, 3.2 + 9 * press, 0, 0, 7); g.fill(); } g.restore();
    for (const m of [-1, 1]) hatch(q2(x + m * R - (m < 0 ? .1 : 0), x + m * R + (m < 0 ? 0 : .1), y0, y1), "#38546a", "rgba(200,230,255,.25)", "#a9d8f2", 2);
    hatch(q2(x - R - .1, x - .14, y1, y1 + .13), "#38546a", "rgba(200,230,255,.25)", "#a9d8f2", 2); hatch(q2(x + .14, x + R + .1, y1, y1 + .13), "#38546a", "rgba(200,230,255,.25)", "#a9d8f2", 2);
    poly(q2(x - .13, x + .13, y1, 11.4), `rgba(255,170,40,${k})`, "#a9d8f2", 2);
    const met = (a, b) => lin([P(a, 0)[0], 0], [P(b, 0)[0], 0], [[0, "#4b5c6b"], [.3, "#f2f8fc"], [.55, "#a9b8c5"], [1, "#414f5c"]]);
    poly(q2(x - .33, x + .33, D + 1.85, pb), met(x - .33, x + .33)); poly(q2(x - R + .015, x + R - .015, pb, pt), met(x - R, x + R), "#14202a", 2);
    if (press > .05 && s.arrows !== 0) for (const m of [-.27, .27]) arrow(x + m, pt + .75 - .08 * sin(t * 9), -1, .62, "#fff3c4", press, .1); }
  poly(q2(-3.0, 3.0, 11.4, 11.7), "rgba(255,170,40,.8)", "#a9d8f2", 2);
  // slide + upper die
  poly(q2(-2.1, 2.1, D + .7, D + 2), "rgba(60,150,205,.17)", "rgba(140,218,255,.85)", 3); g.strokeStyle = "rgba(125,212,255,.35)"; g.lineWidth = 3; for (const x of [-1.4, -.7, 0, .7, 1.4]) { path([P(x, D + .7), P(x, D + 2)]); g.stroke(); }
  // lower die
  hatch(q2(-2.0, 2.0, 1.6, 1.84), "#27394a", "rgba(150,205,240,.2)", "#8fc4e2"); for (const x of [-1.55, 1.55]) poly(q2(x - .16, x + .16, 1.6, 1.84), "#07121d");
  hatch([P(-1.14, 1.84), ...X.filter(x => abs(x) <= 1.14).map(x => P(x, R1 - .03 + prof(x))), P(1.14, 1.84)], "#30475b", "rgba(160,215,250,.24)", "#9fd4f2", 3);
  // nitrogen cushions
  for (const x of [-1.55, 1.55]) { const R = .3, y0 = .34, y1 = 1.46, py = 1.18 + (r - R0), c = formF(r); poly(q2(x - R, x + R, y0, y1), "rgba(4,14,24,.85)"); g.save(); g.shadowColor = "#5cf2b0"; g.shadowBlur = 14 + 30 * c; poly(q2(x - R, x + R, y0, py), `rgba(${40 + 60 * c | 0},${200 + 40 * c | 0},150,${.32 + .42 * c})`); g.restore();
    for (let i = 0; i < 34; i++) { const w = t * (1.3 + rnd(i) * 1.4) + rnd(i + 30) * 9, tri = v => abs((v % 2 + 2) % 2 - 1), p = P(x + (tri(w) * 2 - 1) * (R - .05), lerp(y0 + .04, py - .04, tri(w * 1.37 + rnd(i + 80) * 3))); g.beginPath(); g.arc(p[0], p[1], .022 * C.zm, 0, 7); g.fillStyle = "#d8ffee"; g.fill(); }
    for (const m of [-1, 1]) hatch(q2(x + m * R - (m < 0 ? .07 : 0), x + m * R + (m < 0 ? 0 : .07), y0 - .07, y1), "#38546a", "rgba(200,230,255,.25)", "#a9d8f2", 2); hatch(q2(x - R - .07, x + R + .07, y0 - .1, y0), "#38546a", "rgba(200,230,255,.25)", "#a9d8f2", 2);
    const met = lin([P(x - .13, 0)[0], 0], [P(x + .13, 0)[0], 0], [[0, "#51606d"], [.35, "#f4f9fc"], [1, "#4a5966"]]); poly(q2(x - .12, x + .12, py, r - .28), met); poly(q2(x - R + .01, x + R - .01, py, py + .12), "#c3d0da", "#14202a", 2);
    hatch(q2(x - .33, x + .29, r - .3, r - .02), "#8a5a12", "rgba(255,220,140,.35)", "#ffc64a", 3); }
  // sheet
  const bad = s.bad || {}, S = []; const y = x => r + f * prof(x) + (bad.wr ? bad.wr * .06 * sin(x * 24) * (abs(x) > .2 ? 1 : .4) : 0); const e = 1.84 - .06 * f; for (let x = -e; x <= e + .001; x += e / 46) S.push([x, y(x)]);
  const lw = .055 * C.zm, dr = a => { path(a.map(p => P(p[0], p[1]))); g.stroke(); }; g.save(); g.lineJoin = "round"; g.lineCap = "butt"; const bd = max(bad.tear || 0, bad.wr || 0);
  g.shadowColor = bd > .1 ? "#ff3b30" : "#9fe6ff"; g.shadowBlur = 20; const col = bd > .1 ? "#ff8a78" : "#ffffff"; const parts = bad.tear > 0 ? [S.filter(p => p[0] < -.62 - .1 * bad.tear), S.filter(p => p[0] > -.62 + .1 * bad.tear)] : [S];
  // upper die drawn before sheet
  g.save(); g.shadowBlur = 0; hatch([P(-1.9, D + .72), P(-1.9, D + .03), ...X.map(x => P(x, D + .03 + prof(x))), P(1.9, D + .03), P(1.9, D + .72)], "#3a566d", "rgba(170,222,250,.26)", "#b7e4fb", 3); g.restore();
  g.strokeStyle = "#0a1622"; g.lineWidth = lw + 6; parts.forEach(dr); g.strokeStyle = col; g.lineWidth = lw; parts.forEach(dr); g.restore();
  if (bad.tear > 0) { const p = P(-.62, y(-.62)); g.save(); g.shadowColor = "#ff3b30"; g.shadowBlur = 30; g.strokeStyle = "#ff4d3d"; g.lineWidth = 6; g.beginPath(); g.arc(p[0], p[1], .3 * C.zm * (1 + .06 * sin(t * 18)), 0, 7); g.stroke(); g.restore(); }
  if (s.clamp > 0) for (const x of [-1.55, 1.55]) { arrow(x, r + .62, -1, .5, "#ffc64a", s.clamp); }
  if (s.push > 0) for (const x of [-1.55, 1.55]) arrow(x + (x < 0 ? -.52 : .52), .55 + .06 * sin(t * 8), 1, 1.0, "#5cf2b0", s.push, .13);
  if (s.stretch > 0) for (const m of [-1, 1]) for (const k of [0, 1]) { const x0 = m * (.25 + k * .36), p = P(x0, y(x0) + .13), q = P(x0 + m * .24, y(x0 + m * .24) + .13); g.save(); g.globalAlpha = s.stretch; g.strokeStyle = BLUE; g.lineWidth = 5; path([p, q]); g.stroke(); const an = Math.atan2(q[1] - p[1], q[0] - p[0]); path([[q[0] - 15 * cos(an - .6), q[1] - 15 * sin(an - .6)], q, [q[0] - 15 * cos(an + .6), q[1] - 15 * sin(an + .6)]]); g.stroke(); g.restore(); }
}
function xworld(t) { backdrop(true); const D = dieY(t), r = ringY(t), xx = { x: .8 }; for (const s of [-1, 1]) box(s < 0 ? -2.7 : 2.15, s < 0 ? -2.15 : 2.7, 1.5, 7.5, -1.7, -1.15, PAINT, xx); box(-2.8, 2.8, 0, 1.6, -1.8, 1.8, PAINT, xx); box(-2.95, 2.95, 7.4, 10.5, -1.95, 1.95, PAINT, xx);
  const going = ss(12.0, 12.5, t) * (1 - ss(15.0, 15.4, t)), flow = keys([[8, 0], [10.6, 1.2], [12.4, 2.6], [15, 6.2], [17, 5]], t, x => x);
  section(t, { D, ring: r, f: t > 14.95 ? 1 : formF(r), press: going, flow, bad: t < 9.95 ? { tear: ss(8.4, 8.55, t) * (1 - ss(8.98, 9.1, t)), wr: ss(9.02, 9.2, t) * (1 - ss(9.75, 9.95, t)) } : null, clamp: ss(13.45, 13.6, t) * (1 - ss(14.95, 15.15, t)), push: ss(14.2, 14.5, t) * (1 - ss(16.1, 16.5, t)), stretch: ss(13.9, 14.1, t) * (1 - ss(14.95, 15.2, t)) }); }

// ---------- overlay ----------
const LAB = [
  { t0: 3.55, t1: 5.45, a: "PRECISION CAR DOOR", b: "PRESSED FROM ONE FLAT SHEET", p: () => [.45, R0 + .38, .55], x: 70, y: 1050, w: 470 },
  { t0: 5.95, t1: 7.85, a: "TOO LITTLE GRIP", b: "METAL WRINKLES", p: () => [-1.35, R0 + .02, .75], x: 70, y: 1080, w: 380, c: "#ff6b57" },
  { t0: 6.95, t1: 7.85, a: "TOO MUCH FORCE", b: "METAL TEARS", p: () => [.3, R0 + .38, .45], x: 520, y: 1080, w: 380, c: "#ff6b57" },
  { t0: 8.5, t1: 9.0, a: "TEAR", b: "SPLITS AT THE BEND", p: () => [-.62, 2.95, 0], x: 70, y: 430, w: 330, c: "#ff6b57" },
  { t0: 9.12, t1: 9.75, a: "WRINKLE", b: "FOLDS LIKE PAPER", p: () => [.75, 2.9, 0], x: 560, y: 430, w: 330, c: "#ff6b57" },
  { t0: 10.95, t1: 13.0, a: "HYDRAULIC CYLINDERS", b: "HIGH-PRESSURE OIL PUSHES DOWN", p: t => [0, 7.9 + dieY(t) - R1 + .5, 0], x: 200, y: 1105, w: 530, c: "#ffb43a" },
  { t0: 13.45, t1: 15.2, a: "BLANK HOLDER", b: "GRIPS THE SHEET EDGE", p: t => [-1.72, ringY(t) - .16, 0], x: 60, y: 330, w: 370, c: "#ffc64a" },
  { t0: 14.15, t1: 16.0, a: "NITROGEN CUSHIONS", b: "GAS PUSHES BACK UP", p: t => [1.55, .75, 0], x: 490, y: 330, w: 410, c: "#5cf2b0" }];
function label(L, t) { if (t < L.t0 || t > L.t1 + .2) return; const k = io((t - L.t0) / .28), k2 = ss(L.t0 + .1, L.t0 + .35, t), a = 1 - ss(L.t1, L.t1 + .2, t), c = L.c || BLUE, q = P(...L.p(t)), h = 84, below = q[1] > L.y + h, bx = cl(q[0], L.x + 24, L.x + L.w - 24), by = below ? L.y + h : L.y; g.save(); g.globalAlpha = a; g.strokeStyle = "rgba(4,10,18,.8)"; g.lineWidth = 7; const e = [lerp(q[0], bx, k), lerp(q[1], by, k)]; path([q, e]); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; path([q, e]); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(q[0], q[1], 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill();
  g.globalAlpha = a * k2; g.translate(0, (1 - k2) * 14); rrect(L.x, L.y, L.w, h, 8); g.fillStyle = "rgba(5,11,24,.86)"; g.fill(); g.strokeStyle = c; g.lineWidth = 2; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = `800 31px ${FONT}`; g.fillText(L.a, L.x + 18, L.y + 38); g.font = `700 21px ${MONO}`; g.fillStyle = c; g.fillText(L.b, L.x + 18, L.y + 67); g.restore(); }
function title(l, t, t0, t1) { if (t < t0 || t > t1) return; const kin = t0 < 0 ? 1 : ss(t0, t0 + .16, t), a = min(kin, 1 - ss(t1 - .2, t1, t)), s = t0 < 0 ? 1 : 1.25 - .25 * kin; g.save(); g.globalAlpha = a; g.fillStyle = lin([0, 0], [0, 560], [[0, "rgba(2,5,10,.9)"], [.65, "rgba(2,5,10,.62)"], [1, "rgba(2,5,10,0)"]]); g.fillRect(0, 0, W, 560); g.translate(500, 330); g.scale(s, s); g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 16; for (const [str, sz, y, c] of l) { g.font = `900 ${sz}px ${FONT}`; g.fillStyle = c; g.fillText(str, 0, y); } g.restore(); }
function inset(t) { const a = ss(17.0, 17.3, t) * (1 - ss(20.1, 20.35, t)); if (a <= 0) return; const x = 90, y = 232, w = 820, h = 330, keep = C; g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -40); rrect(x, y, w, h, 14); g.fillStyle = "#04101d"; g.fill(); g.clip(); const k = keys([[17.2, 0], [17.7, 0], [19.6, 1], [22, 1]], t), r = lerp(R0, R1, k); setCam([0, 0, 2.62, 0, 0, 0, 205]); C.ox = x + w / 2; C.oy = y + h / 2 + 20; section(t, { D: r, ring: r, f: k, arrows: 0, clamp: 1, stretch: ss(.05, .2, k) }); C = keep; g.restore(); g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -40); rrect(x, y, w, h, 14); g.strokeStyle = BLUE; g.lineWidth = 3; g.stroke(); rrect(x + 14, y + 12, 330, 42, 6); g.fillStyle = "rgba(5,11,24,.9)"; g.fill(); g.fillStyle = "#fff"; g.font = `800 24px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("X-RAY REPLAY", x + 30, y + 34); g.fillStyle = "#ffc64a"; g.font = `700 18px ${MONO}`; g.fillText("EDGES HELD", x + 220, y + 34); g.restore(); }
function captions(t) { const c = CAPS.find(c => t >= c.start && t < c.end); if (!c) return; const fs = 70, sp = 22; g.font = `900 ${fs}px ${FONT}`; const ws = c.words.map(w => ({ s: w.raw, w: g.measureText(w.raw).width, on: t >= w.start && t < (c.words[c.words.indexOf(w) + 1]?.start ?? c.end) })); const lw = l => l.reduce((a, w) => a + w.w, 0) + sp * (l.length - 1); let L = [ws]; if (lw(ws) > 800) { let b = 1, bd = 1e9; for (let i = 1; i < ws.length; i++) { const d = max(lw(ws.slice(0, i)), lw(ws.slice(i))); if (d < bd) bd = d, b = i; } L = ws.length > 1 ? [ws.slice(0, b), ws.slice(b)] : [ws]; }
  const lh = 84, mw = max(...L.map(lw)), sc = min(1, 850 / mw), cx = 500, y0 = 1345 - lh * L.length / 2; g.save(); g.translate(cx, 0); rrect(-mw * sc / 2 - 28, y0 - 12, mw * sc + 56, lh * L.length + 24, 20); g.fillStyle = "rgba(0,0,0,.62)"; g.fill(); g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 2; L.forEach((l, i) => { let x = -lw(l) / 2; for (const w of l) { g.save(); g.translate((x + w.w / 2) * sc, y0 + lh * (i + .5) + 2); g.scale(sc * (w.on ? 1.05 : 1), sc * (w.on ? 1.05 : 1)); g.fillStyle = w.on ? BLUE : "#fff"; g.fillText(w.s, 0, 0); g.restore(); x += w.w + sp; } }); g.restore(); }
function vignette() { const r = g.createRadialGradient(540, 800, 520, 540, 900, 1250); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(0,0,0,.72)"); g.fillStyle = r; g.fillRect(0, 0, W, H); }

const X_IN = [7.95, 8.75], X_OUT = [15.95, 16.65];
function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; setCam(camAt(t));
  const shake = (t0, A, d) => t > t0 && t < t0 + 1 ? A * exp(-(t - t0) * d) : 0, s = shake(HIT, 26, 6) + shake(8.42, 13, 8) + shake(13.55, 4, 8) + shake(DROP, 3, 9); C.ox += s * sin(t * 97); C.oy += s * cos(t * 83);
  const xin = cl((t - X_IN[0]) / (X_IN[1] - X_IN[0])), xout = cl((t - X_OUT[0]) / (X_OUT[1] - X_OUT[0]));
  if (xin <= 0 || xout >= 1) world(t); else if (xin >= 1 && xout <= 0) xworld(t);
  else { const y = xin < 1 ? lerp(-20, H, xin * xin * (3 - 2 * xin)) : lerp(H, -20, xout); g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip(); world(t); g.restore(); g.save(); g.beginPath(); g.rect(0, -10, W, y + 10); g.clip(); xworld(t); g.restore(); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = lin([0, y - 130], [0, y + 60], [[0, "rgba(56,189,248,0)"], [.68, "rgba(56,189,248,.5)"], [.7, "rgba(235,250,255,1)"], [.74, "rgba(56,189,248,.35)"], [1, "rgba(56,189,248,0)"]]); g.fillRect(0, y - 130, W, 190); g.restore(); }
  if (t > HIT && t < HIT + .12) { g.fillStyle = `rgba(255,240,215,${.55 * (1 - (t - HIT) / .12)})`; g.fillRect(0, 0, W, H); }
  if (t > 5.6 && t < 8.1) { const k = ss(5.6, 5.9, t) * (1 - ss(7.9, 8.1, t)) * (.24 + .06 * sin(t * 12)), r = g.createRadialGradient(540, 760, 260, 540, 800, 1150); r.addColorStop(0, "rgba(255,40,20,0)"); r.addColorStop(1, `rgba(255,40,20,${k * 1.6})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  vignette(); inset(t); LAB.forEach(L => label(L, t));
  title([["6,000 TONS. 1 HIT.", 92, -38, "#fff"], ["Why does your car door never crack?", 47, 44, "#FFB43A"]], t, t > 21.78 ? 21.78 : -1, t > 21.78 ? 99 : 3.1);
  title([["WRONG PRESSURE", 88, -20, "#ff6b57"]], t, 5.7, 7.95);
  title([["SO WHY DOESN'T", 78, -42, "#fff"], ["YOUR DOOR TEAR?", 88, 46, BLUE]], t, 8.02, 10.6);
  captions(t);
}
buildBG(); window.render = render; window.__ready = true;
