// M3 amphibious bridge — deterministic 2D-canvas X-ray scene. render(t) draws one frame (seconds).
(function () {
  const TL = window.TL, CAPS = window.CAPS;
  const W = 1080, H = 1920, CX = 500;
  const cv = document.getElementById("c"); let ctx = cv.getContext("2d");
  const lay = document.createElement("canvas"); lay.width = W; lay.height = H; const lctx = lay.getContext("2d");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeO = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeB = (x) => { x = clamp(x); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const segL = (t, a, b) => clamp((t - a) / (b - a));
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const DG = Math.PI / 180;

  // ---------- drawing helpers ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function poly(pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
  function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; }
  function glow(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function line(x0, y0, x1, y1, w, style, cap = "round") { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineCap = cap; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  const ALU = [[0, "#e4ebf1"], [0.35, "#aab6c2"], [0.7, "#7b8896"], [1, "#56616e"]];
  const OLIVE = [[0, "#6c8052"], [0.5, "#4a5b3a"], [1, "#2c3827"]];
  const STEEL = [[0, "#8d99a6"], [0.5, "#4d5865"], [1, "#222a33"]];
  const OR = "#ff7a1a";

  // piston: barrel + chrome rod between two points
  function piston(ax, ay, bx, by, ext, w = 16, glowA = 0) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const bl = L * lerp(0.62, 0.48, ext);
    if (glowA > 0) { glow((ax + bx) / 2, (ay + by) / 2, 60, "255,122,26", 0.45 * glowA); }
    line(ax, ay, ax + ux * bl, ay + uy * bl, w + 4, "#0b0f14"); line(ax, ay, ax + ux * bl, ay + uy * bl, w, "#ff7a1a"); line(ax, ay, ax + ux * bl, ay + uy * bl, w * 0.3, "rgba(255,230,180,0.8)");
    line(ax + ux * bl, ay + uy * bl, bx, by, w * 0.55 + 2, "#0b0f14"); line(ax + ux * bl, ay + uy * bl, bx, by, w * 0.55, "#d4dde6"); line(ax + ux * bl, ay + uy * bl, bx, by, w * 0.18, "#fff");
    for (const [x, y] of [[ax, ay], [bx, by]]) { ctx.fillStyle = "#0b0f14"; ctx.beginPath(); ctx.arc(x, y, w * 0.7, 0, 7); ctx.fill(); ctx.fillStyle = "#9fb0c0"; ctx.beginPath(); ctx.arc(x, y, w * 0.38, 0, 7); ctx.fill(); }
  }

  // ---------- backgrounds ----------
  const R1 = rng(11); const skyline = []; for (let i = 0; i < 26; i++) skyline.push({ x: i * 52 - 20 + R1() * 24, w: 20 + R1() * 40, h: 40 + R1() * 150, crane: R1() < 0.28, lamp: R1() < 0.4 });
  function bgSide(t, hy) {
    ctx.fillStyle = lg(0, 0, 0, H, [[0, "#04070b"], [0.4, "#0c1620"], [0.55, "#16242f"], [1, "#05080c"]]); ctx.fillRect(0, 0, W, H);
    glow(780, hy - 160, 520, "56,120,170", 0.22); glow(180, hy - 120, 380, "255,150,60", 0.10);
    ctx.fillStyle = "#0a121a";
    skyline.forEach((b) => { ctx.fillRect(b.x, hy - b.h, b.w, b.h + 4); if (b.crane) { ctx.fillRect(b.x + b.w / 2 - 3, hy - b.h - 110, 6, 110); ctx.fillRect(b.x - 60, hy - b.h - 110, 150, 7); line(b.x + b.w / 2, hy - b.h - 110, b.x - 56, hy - b.h - 104, 2, "#0a121a"); } });
    skyline.forEach((b, i) => { if (b.lamp) { const k = 0.6 + 0.4 * Math.sin(t * 2 + i); glow(b.x + b.w / 2, hy - b.h - 4, 30, "255,200,120", 0.5 * k); } });
    ctx.fillStyle = "#070d13"; ctx.fillRect(0, hy, W, 8);
  }
  function waterSurface(y0, y1, t, a = 1, k = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = lg(0, y0, 0, y1, [[0, "rgba(22,74,98,0.92)"], [0.35, "rgba(8,38,56,0.95)"], [1, "rgba(3,14,22,0.98)"]]); ctx.fillRect(0, y0, W, y1 - y0);
    ctx.strokeStyle = "rgba(140,210,240,0.55)"; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = 0; x <= W; x += 8) { const y = y0 + k * (3 * Math.sin(x * 0.03 + t * 2.2) + 2 * Math.sin(x * 0.071 - t * 3.1)); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 0; i < 9; i++) { const yy = y0 + 22 + i * 26 * (1 + i * 0.08); ctx.strokeStyle = `rgba(110,190,225,${0.16 - i * 0.012})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = yy + 3 * Math.sin(x * 0.02 + t * 1.3 + i * 2); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }
  function vignette() { const g = ctx.createRadialGradient(540, 900, 520, 540, 960, 1300); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.65)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

  // =====================================================================
  // SCENE A — side view, truck drives into the river (0–3.3 s)
  // =====================================================================
  const WL = 1040; // waterline (side views)
  const gY = (x) => (x < 430 ? 1010 : lerp(1010, 1134, clamp((x - 430) / 330)));
  const truckX = (t) => -130 + 700 * (1 - Math.pow(1 - clamp(t / 3.4), 1.5));
  let tEnter = 0; for (let t = 0; t < 3.4; t += 0.01) { if (truckX(t) + 280 >= 590) { tEnter = t; break; } }
  const Rs = rng(5); const splash = []; for (let i = 0; i < 70; i++) splash.push({ dt: Rs() * 0.9, vx: 60 + Rs() * 260, vy: -(260 + Rs() * 520), r: 3 + Rs() * 7 });

  // truck (side). local: front +x, y up negative, origin = wheel contact line, centre
  function truckSide(o) {
    const xr = o.xr || 0, ret = o.ret || 0, t = o.t || 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ang || 0); ctx.scale(o.s || 1, o.s || 1);
    const skinA = 1 - 0.86 * xr;
    const wheel = (cx, cy, r) => {
      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = "#0b0e12"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      ctx.strokeStyle = "#1c232b"; ctx.lineWidth = 6; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + (o.spin || 0); ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
      ctx.fillStyle = lg(-r, -r, r, r, STEEL); ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 7); ctx.fill();
      ctx.fillStyle = "#11161c"; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(200,220,235,0.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 2, 0.3, 1.2); ctx.stroke(); ctx.restore();
    };
    const wy = -64 - 76 * ret, wxs = [-175, 150];
    // internals (x-ray)
    if (xr > 0.01) {
      ctx.save(); ctx.globalAlpha = xr;
      // engine + gearbox
      rr(20, -188, 120, 70, 8); ctx.fillStyle = lg(0, -188, 0, -118, [[0, "#38424e"], [1, "#171d24"]]); ctx.fill(); ctx.strokeStyle = "rgba(255,140,60,0.9)"; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 5; i++) { ctx.fillStyle = "rgba(255,122,26,0.8)"; ctx.fillRect(32 + i * 22, -178, 12, 20); }
      glow(80, -150, 90, "255,110,30", 0.35);
      rr(-60, -170, 70, 42, 6); ctx.fillStyle = "#222b34"; ctx.fill(); ctx.strokeStyle = "rgba(120,200,240,0.6)"; ctx.lineWidth = 2; ctx.stroke();
      line(10, -150, 150, -150, 8, "#47525e"); line(-60, -150, -175, -wy * 0 + wy, 7, "#47525e");
      // armoured keel / hull ribs
      for (let i = -5; i <= 5; i++) line(i * 48, -190, i * 48, -84, 2, "rgba(120,200,240,0.35)");
      // fuel tank
      rr(-250, -186, 110, 52, 14); ctx.strokeStyle = "rgba(120,200,240,0.7)"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "rgba(40,90,120,0.35)"; ctx.fill();
      // wheel suspension arms + cylinders
      wxs.forEach((wx) => {
        const hubx = wx, huby = wy; const mx = wx + 40, my = -172, mx2 = wx - 36, my2 = -104;
        line(mx, my, hubx, huby, 12, "#0b0f14"); line(mx, my, hubx, huby, 8, "#6d7b89");
        line(mx2, my2, hubx, huby, 12, "#0b0f14"); line(mx2, my2, hubx, huby, 8, "#5a6774");
        piston(wx - 46, -186, hubx + 8, huby - 20, ret, 15, o.wheelMove || 0);
      });
      ctx.restore();
    }
    // wheels behind skin in x-ray
    if (xr > 0.01) { ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * xr; wxs.forEach((wx) => wheel(wx, wy, 64)); ctx.restore(); }
    // waterjet pods (underside) — in x-ray only
    if (xr > 0.01 && o.jets > 0.01) {
      [[-232, -74], [-110, -74]].forEach(([jx, jy], i) => {
        ctx.save(); ctx.globalAlpha = xr * Math.min(1, o.jets * 1.5); ctx.translate(jx, jy);
        ctx.fillStyle = lg(0, -34, 0, 34, STEEL); ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(120,220,255,0.9)"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#06222f"; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
        const a = o.jetAng + (i ? 0.25 : 0);
        ctx.rotate(a); ctx.fillStyle = lg(0, -12, 0, 12, ALU); rr(0, -11, 52, 22, 6); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#38BDF8"; ctx.fillRect(48, -9, 5, 18);
        for (let k = 0; k < 9; k++) { const u = ((t * 3 + k / 9 + i * 0.3) % 1); ctx.fillStyle = `rgba(190,235,255,${(1 - u) * o.jets * 0.8})`; ctx.beginPath(); ctx.arc(54 + u * 90, (k % 3 - 1) * 5 * (1 + u * 2), 3 + 5 * u, 0, 7); ctx.fill(); }
        ctx.restore();
      });
    }
    // skin
    ctx.save(); ctx.globalAlpha = skinA;
    const hull = [[-282, -86], [196, -80], [280, -128], [284, -196], [-282, -196]];
    poly(hull); ctx.fillStyle = lg(0, -196, 0, -80, OLIVE); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = xr > 0.01 ? `rgba(120,220,255,${0.4 + 0.6 * xr})` : "rgba(15,22,16,0.9)"; ctx.stroke();
    // rear deck armour + cab
    const deck = [[-282, -196], [-282, -226], [34, -232], [60, -196]];
    poly(deck); ctx.fillStyle = lg(0, -232, 0, -196, [[0, "#5a6e45"], [1, "#35422e"]]); ctx.fill(); ctx.stroke();
    const cab = [[42, -196], [62, -288], [176, -296], [250, -236], [284, -196]];
    poly(cab); ctx.fillStyle = lg(0, -296, 0, -196, [[0, "#6d8352"], [1, "#3a4a31"]]); ctx.fill(); ctx.stroke();
    poly([[112, -280], [170, -286], [228, -238], [96, -238]]); ctx.fillStyle = lg(0, -286, 0, -238, [[0, "#9bd6ee"], [1, "#2a5a73"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
    // folded pontoon on the flank (aluminium)
    if (!o.noFlank) {
      rr(-262, -182, 300, 58, 10); ctx.fillStyle = lg(0, -182, 0, -124, ALU); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 1; i < 7; i++) line(-262 + i * 43, -180, -262 + i * 43, -126, 2, "rgba(30,40,50,0.55)");
      ctx.fillStyle = "#e8b923"; ctx.fillRect(-262, -131, 300, 7);
    }
    // arches + details
    wxs.forEach((wx) => { if (xr < 0.5) { ctx.fillStyle = "#0c1116"; ctx.beginPath(); ctx.arc(wx, -64 - 76 * ret, 74, Math.PI, 0); ctx.fill(); } });
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-250 + i * 70, -222, 40, 7); }
    ctx.fillStyle = "#e8b923"; ctx.fillRect(268, -150, 14, 9); glow(284, -150, 50, "255,220,150", 0.6 * (1 - xr));
    line(-270, -232, -270, -310, 3, "#10161c");
    ctx.restore();
    // wheels over skin (normal view)
    if (xr < 0.99) { ctx.save(); ctx.globalAlpha = 1 - xr; wxs.forEach((wx) => wheel(wx, wy, 64)); ctx.restore(); }
    ctx.restore();
  }

  function sceneA(t) {
    bgSide(t, 930);
    // bank
    ctx.fillStyle = lg(0, 1000, 0, 1400, [[0, "#232d2a"], [1, "#0a0f10"]]);
    ctx.beginPath(); ctx.moveTo(0, 1010); ctx.lineTo(430, 1010); ctx.lineTo(760, 1134); ctx.lineTo(W, 1190); ctx.lineTo(W, 1500); ctx.lineTo(0, 1500); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,160,150,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 1010); ctx.lineTo(430, 1010); ctx.lineTo(760, 1134); ctx.stroke();
    const Rg = rng(3); for (let i = 0; i < 46; i++) { const x = Rg() * 760, y = 1030 + Rg() * 300; ctx.fillStyle = `rgba(0,0,0,${0.1 + Rg() * 0.2})`; ctx.beginPath(); ctx.ellipse(x, y, 14 + Rg() * 30, 5 + Rg() * 8, 0, 0, 7); ctx.fill(); }
    waterSurface(WL, 1500, t, 0.0, 1); // (water drawn after truck)
    const x = truckX(t), bob = 6 * Math.sin(t * 3) * clamp((x - 560) / 100);
    const yb = Math.min(gY(x + 0), 1132 + bob);
    const ang = 0.11 * clamp((x - 380) / 220) * (1 - clamp((x - 600) / 120)) + 0.01 * Math.sin(t * 3) * clamp((x - 600) / 100);
    truckSide({ x, y: yb, ang, s: 1, t, spin: x * 0.016 });
    // water in front of / over the submerged part
    ctx.save(); ctx.beginPath(); ctx.rect(560, WL - 30, W - 560, 500); ctx.clip();
    const aW = 0.88; ctx.fillStyle = lg(0, WL, 0, 1500, [[0, `rgba(18,70,96,${aW * 0.75})`], [0.4, `rgba(8,36,52,${aW})`], [1, "rgba(3,14,22,0.98)"]]); ctx.fillRect(560, WL, W - 560, 500);
    ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(560, 900, W - 560, 700); ctx.clip(); waterSurface(WL, 1500, t, 0.0001, 1);
    ctx.strokeStyle = "rgba(150,220,250,0.7)"; ctx.lineWidth = 3; ctx.beginPath(); for (let xx = 560; xx <= W; xx += 8) { const yy = WL + 3 * Math.sin(xx * 0.03 + t * 2.2) + 2 * Math.sin(xx * 0.071 - t * 3.1); xx > 560 ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    for (let i = 0; i < 6; i++) { const yy = WL + 30 + i * 36; ctx.strokeStyle = `rgba(110,190,225,${0.2 - i * 0.025})`; ctx.lineWidth = 2; ctx.beginPath(); for (let xx = 560; xx <= W; xx += 10) { const y2 = yy + 3 * Math.sin(xx * 0.02 + t * 1.3 + i * 2); xx > 560 ? ctx.lineTo(xx, y2) : ctx.moveTo(xx, y2); } ctx.stroke(); }
    // bow wave + splash
    const fx = x + 270; if (fx > 580) { glow(fx, WL, 120, "200,235,255", 0.35); ctx.fillStyle = "rgba(220,240,252,0.8)"; ctx.beginPath(); ctx.ellipse(fx, WL + 4, 70, 11, 0, 0, 7); ctx.fill(); }
    splash.forEach((p) => { const u = t - tEnter - p.dt; if (u < 0 || u > 1.5) return; const px = 600 + p.vx * u * 0.9 - 0 * u, py = WL + p.vy * u + 700 * u * u; if (py > WL + 30) return; ctx.fillStyle = `rgba(215,238,252,${0.85 * (1 - u / 1.5)})`; ctx.beginPath(); ctx.arc(px, py, p.r * (1 - u * 0.3), 0, 7); ctx.fill(); });
    ctx.restore();
    return { cab: [x + 160, yb - 240] };
  }

  // =====================================================================
  // SCENE B — front view, hull in the water, pontoons unfold (3.3–10.35 s)
  // =====================================================================
  const FWY = 1000, FCX = 540;
  function pontoonRot(p) { return -90 * DG * (1 - p); }
  function frontScene(t, o) {
    const xr = o.xr, p = o.unfold, bob = o.bob || 0;
    const cy = bob;
    ctx.save(); ctx.translate(0, cy);
    // internals
    const hingeL = [FCX - 150, FWY - 6], hingeR = [FCX + 150, FWY - 6];
    if (xr > 0.01) {
      ctx.save(); ctx.globalAlpha = xr;
      rr(FCX - 120, FWY - 150, 240, 120, 14); ctx.fillStyle = "rgba(30,60,85,0.55)"; ctx.fill(); ctx.strokeStyle = "rgba(120,220,255,0.85)"; ctx.lineWidth = 3; ctx.stroke();
      rr(FCX - 70, FWY - 130, 140, 80, 10); ctx.fillStyle = "#222b34"; ctx.fill(); ctx.strokeStyle = "rgba(255,140,60,0.9)"; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(255,122,26,0.85)"; ctx.fillRect(FCX - 56 + i * 20, FWY - 118, 10, 22); }
      glow(FCX, FWY - 90, 120, "255,110,30", 0.35);
      for (let i = -3; i <= 3; i++) line(FCX + i * 36, FWY - 210, FCX + i * 36, FWY + 50, 2, "rgba(120,200,240,0.3)");
      ctx.restore();
    }
    const pistonsAt = (sd, hinge) => {
      const rot = pontoonRot(p); const ca = Math.cos(rot), sa = Math.sin(rot);
      const lx = 120, ly = -26; // attach on pontoon (local, mirrored for left)
      const wx = hinge[0] + sd * (lx * ca - ly * sa), wy2 = hinge[1] + (lx * sa + ly * ca);
      return [wx, wy2];
    };
    // pistons (visible in x-ray, otherwise hidden behind skin)
    const mv = o.move || 0;
    // pontoons (behind hull so folded ones tuck beside it)
    const drawPontoon = (sd, hinge) => {
      ctx.save(); ctx.translate(hinge[0], hinge[1]); ctx.scale(sd, 1); ctx.rotate(pontoonRot(p));
      ctx.globalAlpha = 1;
      rr(0, -36, 330, 72, 14); ctx.fillStyle = lg(0, -36, 0, 36, ALU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = xr > 0.2 ? `rgba(120,220,255,${0.5 + 0.5 * xr})` : "#0b0f14"; ctx.stroke();
      for (let i = 1; i < 9; i++) line(i * 36.6, -34, i * 36.6, 34, 2, "rgba(25,35,45,0.5)");
      ctx.fillStyle = "#e8b923"; ctx.fillRect(8, -36, 314, 6); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(10, -30, 310, 3);
      rr(310, -30, 16, 60, 6); ctx.fillStyle = "#2a323b"; ctx.fill();
      if (xr > 0.3) { ctx.fillStyle = `rgba(120,220,255,${0.25 * xr})`; rr(8, -30, 300, 60, 10); ctx.fill(); }
      ctx.restore();
    };
    drawPontoon(-1, hingeL); drawPontoon(1, hingeR);
    if (xr > 0.01) { [[-1, hingeL], [1, hingeR]].forEach(([sd, h]) => { const P = pistonsAt(sd, h); piston(h[0] + sd * 40, FWY - 130, P[0], P[1], p, 17, mv); }); }
    // hull (front)
    ctx.save(); ctx.globalAlpha = 1 - 0.84 * xr;
    poly([[FCX - 160, FWY - 232], [FCX + 160, FWY - 232], [FCX + 170, FWY - 40], [FCX + 120, FWY + 70], [FCX - 120, FWY + 70], [FCX - 170, FWY - 40]]);
    ctx.fillStyle = lg(0, FWY - 232, 0, FWY + 70, OLIVE); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = xr > 0.01 ? `rgba(120,220,255,${0.4 + 0.6 * xr})` : "#0d130d"; ctx.stroke();
    poly([[FCX - 120, FWY - 232], [FCX - 84, FWY - 340], [FCX + 84, FWY - 340], [FCX + 120, FWY - 232]]); ctx.fillStyle = lg(0, FWY - 340, 0, FWY - 232, [[0, "#718957"], [1, "#3b4b32"]]); ctx.fill(); ctx.stroke();
    poly([[FCX - 92, FWY - 246], [FCX - 70, FWY - 322], [FCX + 70, FWY - 322], [FCX + 92, FWY - 246]]); ctx.fillStyle = lg(0, FWY - 322, 0, FWY - 246, [[0, "#a4dcf0"], [1, "#2a5a73"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
    line(FCX, FWY - 322, FCX, FWY - 246, 3, "#0b0f14");
    rr(FCX - 80, FWY - 220, 160, 90, 10); ctx.fillStyle = "#10161b"; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 6; i++) line(FCX - 70, FWY - 206 + i * 14, FCX + 70, FWY - 206 + i * 14, 3, "#26323d");
    [-1, 1].forEach((s) => { glow(FCX + s * 120, FWY - 180, 60, "255,225,160", 0.65 * (1 - xr)); ctx.fillStyle = "#ffe9b0"; ctx.beginPath(); ctx.arc(FCX + s * 120, FWY - 180, 11, 0, 7); ctx.fill(); });
    // tyres (side bulges)
    [-1, 1].forEach((s) => { rr(FCX + s * 170 - (s < 0 ? 40 : 0), FWY - 100, 40, 170, 14); ctx.fillStyle = "#0c1014"; ctx.fill(); });
    ctx.restore();
    ctx.restore();
    // water overlay
    const wob = o.wob || 1;
    ctx.save(); ctx.translate(0, 0);
    ctx.fillStyle = lg(0, FWY - 2, 0, 1500, [[0, "rgba(20,78,104,0.8)"], [0.35, "rgba(8,38,56,0.93)"], [1, "rgba(3,14,22,1)"]]); ctx.fillRect(0, FWY, W, 600);
    ctx.strokeStyle = "rgba(150,220,250,0.75)"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const y = FWY + wob * (3 * Math.sin(x * 0.03 + t * 2.2) + 2 * Math.sin(x * 0.071 - t * 3.1)); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 0; i < 8; i++) { const yy = FWY + 30 + i * 34; ctx.strokeStyle = `rgba(110,190,225,${0.2 - i * 0.02})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y2 = yy + 3 * Math.sin(x * 0.02 + t * 1.3 + i * 2); x ? ctx.lineTo(x, y2) : ctx.moveTo(x, y2); } ctx.stroke(); }
    // submerged ghost (hull under water)
    ctx.fillStyle = "rgba(10,30,20,0.35)"; poly([[FCX - 130, FWY + 70], [FCX + 130, FWY + 70], [FCX + 80, FWY + 130], [FCX - 80, FWY + 130]]); ctx.fill();
    ctx.restore();
    return { hingeL, hingeR };
  }

  // =====================================================================
  // SCENE C2 — side X-ray, wheels fold in, water jets (10.35–15.0 s)
  // =====================================================================
  function sceneC(t) {
    bgSide(t, 940);
    const u = segL(t, TL.b_end, TL.b_end + 0.5);
    const ret = seg(t, TL.wheels[0], TL.wheels[1]);
    const jv = seg(t, TL.jets[0], TL.jets[0] + 0.6);
    const jetAng = -0.2 + 6.283 * seg(t, TL.jets[0], TL.jets[1]) - 0 * 1;
    const sc = lerp(1.38, 1.5, segL(t, 10.4, 15));
    const x0 = 500 + 14 * Math.sin(t * 0.8) + 30 * seg(t, 13.5, 15);
    const bob = 5 * Math.sin(t * 2.2);
    ctx.save(); ctx.translate(0, 0);
    truckSide({ x: x0, y: 1190 + bob, s: sc, t, xr: 1, ret, jets: jv, jetAng, noFlank: false, wheelMove: Math.sin(clamp((t - TL.wheels[0]) / (TL.wheels[1] - TL.wheels[0])) * Math.PI), spin: 0 });
    ctx.restore();
    // water over lower hull
    ctx.fillStyle = lg(0, WL + 6, 0, 1500, [[0, "rgba(18,70,96,0.62)"], [0.4, "rgba(8,36,52,0.9)"], [1, "rgba(3,14,22,0.99)"]]); ctx.fillRect(0, WL + 6, W, 500);
    waterSurface(WL + 6, 1500, t, 0.0001, 1);
    ctx.strokeStyle = "rgba(150,220,250,0.75)"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const y = WL + 6 + 3 * Math.sin(x * 0.03 + t * 2.2) + 2 * Math.sin(x * 0.071 - t * 3.1); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    // jet wash behind the truck
    if (jv > 0) { const wx = x0 - 270 * sc; for (let k = 0; k < 40; k++) { const uu = ((t * 1.6 + k / 40) % 1); ctx.fillStyle = `rgba(200,236,252,${0.55 * (1 - uu) * jv})`; ctx.beginPath(); ctx.arc(wx - uu * 330, WL + 14 + (k % 5) * 8 - 6 * Math.sin(k * 2.1 + t * 5), 5 + 14 * uu, 0, 7); ctx.fill(); } }
    // scan sweep right after the transition
    return { x0, sc, jetAng, ret };
  }

  // =====================================================================
  // SCENES D/E — top-down: three rigs lock into a floating highway (15.0–end)
  // =====================================================================
  const BY0 = 340, BY1 = 1232, MOD = 300, MW = 550;
  const modTarget = [{ x: CX, y: 490 }, { x: CX, y: 790 }, { x: CX, y: 1090 }]; // M3, M2, M1
  const Rb = rng(21); const bankBlobs = []; for (let i = 0; i < 70; i++) bankBlobs.push({ x: Rb() * W, y: Rb(), r: 10 + Rb() * 40, a: 0.1 + Rb() * 0.25 });
  function topWater(t, sag) {
    ctx.fillStyle = lg(0, BY0, 0, BY1, [[0, "#0d3a50"], [0.5, "#0a2c40"], [1, "#0d3a50"]]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 44; i++) { const yy = 340 + i * 21 + (i % 3) * 4; ctx.strokeStyle = `rgba(120,200,235,${0.07 + 0.05 * Math.sin(i + t)})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 14) { const y = yy + 5 * Math.sin(x * 0.02 + t * 1.2 + i * 1.7); x > -20 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    const sx = (t * 70) % 240; ctx.strokeStyle = "rgba(190,230,248,0.10)"; ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const yy = 380 + i * 72; for (let x = -240 + sx; x < W + 240; x += 240) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 70, yy + 6); ctx.stroke(); } }
    // banks
    [[0, BY0, -1], [BY1, H, 1]].forEach(([a, b, s]) => {
      const g = lg(0, a, 0, b, s < 0 ? [[0, "#0a0f10"], [1, "#2b3733"]] : [[0, "#2b3733"], [1, "#0a0f10"]]); ctx.fillStyle = g; ctx.fillRect(0, s < 0 ? 0 : BY1, W, s < 0 ? BY0 : H - BY1);
      bankBlobs.forEach((bl) => { const y = s < 0 ? bl.y * (BY0 - 20) : BY1 + 20 + bl.y * (H - BY1 - 20); ctx.fillStyle = `rgba(0,0,0,${bl.a})`; ctx.beginPath(); ctx.ellipse(bl.x, y, bl.r * 1.5, bl.r * 0.7, 0, 0, 7); ctx.fill(); });
      const ey = s < 0 ? BY0 : BY1; ctx.fillStyle = "rgba(210,236,250,0.35)"; ctx.fillRect(0, ey - (s < 0 ? 0 : 5), W, 5);
      for (let i = 0; i < 14; i++) { const fx = i * 83 + 20 * Math.sin(t + i); ctx.fillStyle = "rgba(220,240,252,0.22)"; ctx.beginPath(); ctx.ellipse(fx, ey + s * -3, 34, 5, 0, 0, 7); ctx.fill(); }
    });
    // road approach markings on banks
    ctx.fillStyle = "rgba(235,200,60,0.5)"; for (let y = 60; y < BY0 - 20; y += 60) ctx.fillRect(CX - 5, y, 10, 30); for (let y = BY1 + 50; y < H - 40; y += 60) ctx.fillRect(CX - 5, y, 10, 30);
    glow(CX - 330, 150, 220, "255,200,120", 0.16); glow(CX + 330, 1750, 220, "255,200,120", 0.16);
  }
  function modulePiece(m) { // local coords, centre origin, nose up (-y)
    const lock = m.lock || 0;
    // pontoons
    [-1, 1].forEach((s) => {
      ctx.save(); ctx.scale(s, 1);
      rr(125, -150, 150, 300, 16); ctx.fillStyle = lg(125, 0, 275, 0, [[0, "#6b7886"], [0.5, "#bfcad6"], [1, "#7e8b99"]]); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#0b0f14"; ctx.stroke();
      for (let i = 1; i < 8; i++) line(128, -150 + i * 37.5, 272, -150 + i * 37.5, 2, "rgba(25,35,45,0.55)");
      ctx.fillStyle = "#e8b923"; ctx.fillRect(262, -146, 8, 292); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(132, -146, 4, 292);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(160, -110 + i * 100, 80, 6); }
      ctx.restore();
    });
    // central hull
    rr(-126, -150, 252, 300, 18); ctx.fillStyle = lg(-126, 0, 126, 0, [[0, "#3a4a31"], [0.5, "#586d44"], [1, "#35442d"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
    // deck plating
    for (let i = 0; i < 7; i++) { line(-110, -128 + i * 42, 110, -128 + i * 42, 2, "rgba(0,0,0,0.35)"); }
    rr(-52, -118, 104, 78, 10); ctx.fillStyle = lg(0, -118, 0, -40, [[0, "#728a58"], [1, "#3f5033"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.stroke();
    rr(-40, -108, 80, 24, 6); ctx.fillStyle = "#2a5a73"; ctx.fill();
    ctx.fillStyle = "#222b30"; ctx.beginPath(); ctx.arc(0, 40, 26, 0, 7); ctx.fill(); ctx.strokeStyle = "#8a97a3"; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; line(Math.cos(a) * 8, 40 + Math.sin(a) * 8, Math.cos(a) * 22, 40 + Math.sin(a) * 22, 2, "#8a97a3"); }
    // deck lights
    if (m.lights) { [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(110,255,160,${0.5 + 0.4 * Math.sin(m.t * 6 + i)})`; ctx.fillRect(s * 90 - 4, -120 + i * 60, 8, 22); } }); }
    // jet nozzles at pontoon rears
    [-1, 1].forEach((s) => { ctx.fillStyle = "#1c242d"; rr(s * 200 - 22, 142, 44, 20, 6); ctx.fill(); ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2; ctx.stroke(); });
  }
  function drawModule(m) {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.ang || 0);
    // shadow on water
    ctx.fillStyle = "rgba(0,8,14,0.45)"; rr(-MW / 2 + 8, -150 + 14, MW, 300, 22); ctx.fill();
    modulePiece(m);
    ctx.restore();
    // jet wake (world space, behind moving module)
    if (m.wake > 0) { for (let s = -1; s <= 1; s += 2) { const jx = m.x + Math.cos(m.ang || 0) * s * 200 - Math.sin(m.ang || 0) * 160, jy = m.y + Math.sin(m.ang || 0) * s * 200 + Math.cos(m.ang || 0) * 160; for (let k = 0; k < 18; k++) { const uu = ((m.t * 1.8 + k / 18 + (s > 0 ? 0.3 : 0)) % 1); ctx.fillStyle = `rgba(205,238,252,${0.55 * (1 - uu) * m.wake})`; ctx.beginPath(); ctx.arc(jx - m.dx * uu * 130 + (k % 3 - 1) * 8, jy - m.dy * uu * 130 + (k % 4 - 1.5) * 6, 4 + 10 * uu, 0, 7); ctx.fill(); } } }
  }
  function coupler(x, y, lockAmt, flash, t) {
    ctx.save(); ctx.translate(x, y);
    const open = (1 - lockAmt);
    ctx.fillStyle = "#0b0f14"; rr(-44, -22, 88, 44, 8); ctx.fill();
    ctx.fillStyle = lg(0, -18, 0, 18, STEEL); rr(-38, -16, 76, 32, 6); ctx.fill();
    ctx.save(); ctx.rotate(open * 0.9); ctx.fillStyle = lg(0, -12, 0, 12, [[0, "#ffd47a"], [1, "#b8801a"]]); rr(-34, -10, 68, 20, 5); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    ctx.fillStyle = "#c8d3de"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
    if (flash > 0) { ctx.globalCompositeOperation = "lighter"; glow(0, 0, 90, "255,220,140", flash); ctx.strokeStyle = `rgba(255,240,200,${flash})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 30 + 60 * (1 - flash), 0, 7); ctx.stroke(); ctx.globalCompositeOperation = "source-over"; }
    ctx.restore();
  }
  function tank(x, y, t, ph) {
    ctx.save(); ctx.translate(x, y); const s = 1;
    ctx.fillStyle = "rgba(0,8,14,0.5)"; rr(-92, -142, 196, 300, 14); ctx.fill();
    [-1, 1].forEach((sd) => { // tracks
      rr(sd * 78 - 25, -150, 50, 300, 10); ctx.fillStyle = "#14181c"; ctx.fill(); ctx.strokeStyle = "#0a0d10"; ctx.lineWidth = 2; ctx.stroke();
      for (let i = -12; i < 12; i++) { const yy = -150 + ((i * 14 + ph) % 300 + 300) % 300; ctx.fillStyle = "#2c343b"; ctx.fillRect(sd * 78 - 23, yy, 46, 8); }
      for (let i = 0; i < 6; i++) { ctx.fillStyle = "#3d4650"; ctx.beginPath(); ctx.arc(sd * 78, -120 + i * 50, 15, 0, 7); ctx.fill(); }
    });
    rr(-62, -142, 124, 290, 16); ctx.fillStyle = lg(-62, 0, 62, 0, [[0, "#3f4f33"], [0.5, "#5f7448"], [1, "#3a4a30"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
    poly([[-50, -140], [50, -140], [58, -100], [-58, -100]]); ctx.fillStyle = "#4a5d3a"; ctx.fill();
    for (let i = 0; i < 6; i++) line(-50, 70 + i * 12, 50, 70 + i * 12, 2, "rgba(0,0,0,0.4)");
    // barrel
    line(0, -30, 0, -250, 16, "#0b0f14"); line(0, -30, 0, -250, 11, lg(-8, 0, 8, 0, [[0, "#3f464d"], [0.5, "#8b97a3"], [1, "#2c333a"]])); rr(-11, -262, 22, 24, 4); ctx.fillStyle = "#222a30"; ctx.fill();
    // turret
    ctx.beginPath(); poly([[-52, -20], [-34, -64], [34, -64], [52, -20], [60, 40], [34, 76], [-34, 76], [-60, 40]]); ctx.fillStyle = lg(-60, 0, 60, 0, [[0, "#3d4c32"], [0.5, "#6a8250"], [1, "#35432c"]]); ctx.fill(); ctx.strokeStyle = "#0b0f14"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#222a30"; ctx.beginPath(); ctx.arc(-20, 20, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(20, 36, 11, 0, 7); ctx.fill(); ctx.stroke();
    line(32, 50, 32, 140, 3, "#10161c");
    ctx.restore();
  }

  function sceneD(t) {
    const tt = t - TL.c_end;
    const cz = lerp(1.0, 0.9, seg(t, 18.4, 20.5)); // slow pull-out
    ctx.save(); ctx.translate(540, 790); ctx.scale(cz, cz); ctx.translate(-540, -790);
    // module poses
    const aM2 = seg(t, 15.0, 16.15), aM3 = seg(t, 15.1, 16.35);
    const m1 = { x: CX, y: 1090 + 2 * Math.sin(t * 1.5), ang: 0, t, lights: t > 18.0, wake: 0, dx: 0, dy: 0 };
    const m2 = { x: lerp(1400, CX, aM2), y: lerp(930, 790, aM2) + 2 * Math.sin(t * 1.5 + 1), ang: lerp(0.5, 0, aM2), t, lights: t > 18.0, wake: 1 - aM2, dx: -1, dy: 0 };
    const m3 = { x: lerp(-420, CX, aM3), y: lerp(420, 490, aM3) + 2 * Math.sin(t * 1.5 + 2), ang: lerp(-0.45, 0, aM3), t, lights: t > 18.0, wake: 1 - aM3, dx: 1, dy: 0 };
    // approach arrow cues are in labels; sag under the tank
    const tankY = lerp(1700, 230, segL(t, TL.tank[0], TL.tank[1]));
    const sagAt = (my) => (t > TL.tank[0] ? 7 * Math.exp(-Math.pow((tankY - my) / 160, 2)) : 0);
    topWater(t, 0);
    // wake ripples under the load
    [m1, m2, m3].forEach((m) => { m.y += sagAt(m.y); });
    [m1, m2, m3].forEach((m) => drawModule(m));
    // couplers
    const j1 = clamp((t - TL.lock1) / 0.5), j2 = clamp((t - TL.lock2) / 0.5);
    const fl = (a) => { const u = (t - a) / 0.8; return u > 0 && u < 1 ? 1 - u : 0; };
    const v1 = aM2 > 0.97, v2 = aM3 > 0.97; [-200, 0, 200].forEach((dx) => { if (v1) coupler(CX + dx, 940, easeO(j1), fl(TL.lock1 + 0.45), t); if (v2) coupler(CX + dx, 640, easeO(j2), fl(TL.lock2 + 0.45), t); });
    // end ramps
    const rp = seg(t, 17.6, 18.6);
    [[BY1 - 8, 1], [BY0 + 8, -1]].forEach(([ey, sd]) => { ctx.save(); ctx.translate(CX, ey); const hh = 70 * rp; ctx.fillStyle = lg(0, 0, 0, sd * hh, STEEL); ctx.fillRect(-250, sd > 0 ? 0 : -hh, 500, hh); ctx.fillStyle = "#e8b923"; ctx.fillRect(-250, sd > 0 ? hh - 6 : -hh, 500, 6); ctx.restore(); });
    // bridge glow once locked
    if (t > 17.9) { const g = clamp((t - 17.9) / 0.6); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(110,255,170,${0.5 * g})`; ctx.lineWidth = 4; ctx.strokeRect(CX - 276, BY0 - 8, 552, BY1 - BY0 + 16); ctx.restore(); }
    // tank
    if (t > TL.tank[0] - 0.4) { const ph = (tankY * 1.0) % 300; tank(CX, tankY, t, ph); }
    ctx.restore();
    return { m1, m2, m3, tankY, cz, sagAt };
  }

  // ---------- labels / text ----------
  function roundRectP(x, y, w, h, r) { rr(x, y, w, h, r); }
  const clipAlpha = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * clamp((b - t) / fo);
  function label(t, a, b, title, sub, bx, by, anchor, w = 410) {
    const al = clipAlpha(t, a, b); if (al <= 0) return; const sp = anchor(); const draw = easeO(clamp((t - a) / 0.35));
    ctx.save(); ctx.globalAlpha = al; const hh = 92; const ex = bx + (sp[0] > bx + w / 2 ? w : 0), ey = by + hh / 2;
    const lx = lerp(ex, sp[0], draw), ly = lerp(ey, sp[1], draw);
    ctx.strokeStyle = "rgba(56,189,248,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(lx, ly); ctx.stroke();
    if (draw > 0.95) { ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(sp[0], sp[1], 6, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.6)"; ctx.beginPath(); ctx.arc(sp[0], sp[1], 13 + 3 * Math.sin(t * 6), 0, 7); ctx.stroke(); }
    const slide = (1 - easeO(clamp((t - a) / 0.4))) * 20;
    rr(bx - slide, by, w, hh, 10); ctx.fillStyle = "rgba(5,11,24,0.8)"; ctx.fill(); ctx.strokeStyle = "rgba(56,189,248,0.95)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 36px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.fillText(title, bx - slide + 22, by + 42);
    ctx.fillStyle = "#7fd8ff"; ctx.font = "600 24px 'DejaVu Sans Mono', monospace"; ctx.fillText(sub, bx - slide + 22, by + 76);
    ctx.restore();
  }
  function pillText(txt, cx, cy, size, weight, fill, shadow = true) {
    ctx.font = `${weight} ${size}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (shadow) { ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3; }
    ctx.fillStyle = fill; ctx.fillText(txt, cx, cy); ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  }
  function drawHooks(t) {
    if (t < 3.0) { const a = clamp((t - 0.1) / 0.3) * clamp((3.0 - t) / 0.3); const pop = 1 + 0.06 * (1 - easeO((t - 0.1) / 0.35)); ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 360); ctx.scale(pop, pop);
      pillText("A 70-TON TANK CROSSES A RIVER", 0, -100, 33, 800, "#7fd8ff"); pillText("ON A TRUCK", 0, -20, 112, 900, "#fff"); pillText("THAT UNFOLDS", 0, 88, 100, 900, "#ff8a3d"); ctx.restore(); }
    if (t > TL.xray && t < 9.95) { const a = clamp((t - TL.xray) / 0.2) * clamp((9.95 - t) / 0.3); ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 330);
      pillText("BUT HOW DOES A TRUCK", 0, -50, 60, 900, "#fff"); pillText("FOLD ITS OWN WHEELS", 0, 20, 60, 900, "#ff8a3d"); pillText("AWAY?", 0, 90, 60, 900, "#fff"); ctx.restore(); }
  }
  function drawCaptions(t) {
    const g = CAPS.find((c) => t >= c.start && t < c.end); if (!g) return;
    const a = clamp((t - g.start) / 0.1) * clamp((g.end - t) / 0.08 + 0.001);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.font = "900 68px Inter, sans-serif"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const sp = 20, words = g.words.map((w) => ({ ...w, w: ctx.measureText(w.t).width }));
    let lines = [words], total = words.reduce((s, w) => s + w.w, 0) + sp * (words.length - 1);
    if (total > 830) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h), words.slice(h)]; }
    const lh = 86, cx = 470, cy = 1385; const lw = lines.map((l) => l.reduce((s, w) => s + w.w, 0) + sp * (l.length - 1)); const bw = Math.max(...lw) + 56, bh = lines.length * lh + 22;
    const pop = 1 + 0.05 * (1 - clamp((t - g.start) / 0.15)); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.translate(-cx, -cy);
    rr(cx - bw / 2, cy - bh / 2, bw, bh, 22); ctx.fillStyle = "rgba(0,0,0,0.58)"; ctx.fill();
    lines.forEach((l, li) => { let x = cx - lw[li] / 2; const y = cy - bh / 2 + 11 + lh * li + 66;
      l.forEach((w) => { const gi = g.words.findIndex((q) => q.s === w.s); const nextStart = gi + 1 < g.words.length ? g.words[gi + 1].s : g.end; const active = t >= w.s && t < nextStart;
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2; ctx.translate(x + w.w / 2, y - 24); const sc = active ? 1.08 : 1; ctx.scale(sc, sc);
        ctx.fillStyle = active ? "#38BDF8" : "#fff"; ctx.textAlign = "center"; ctx.fillText(w.t, 0, 24); ctx.restore(); x += w.w + sp; }); });
    ctx.restore();
  }

  // ---------- compose ----------
  function labelsFor(t, info) {
    // scene A
    label(t, 0.7, 2.6, "M3 AMPHIBIOUS RIG", "4×4 · 80 KM/H ON LAND", 60, 520, () => { const x = truckX(t); return [x + 170, Math.min(gY(x), 1132) - 250]; }, 430);
    // scene B
    label(t, 4.1, 6.0, "ALUMINUM PONTOONS", "FOLD OUT · SELF-FLOATING", 60, 470, () => [FCX - 330, FWY - 20], 470);
    label(t, 8.55, 10.2, "HYDRAULIC ARMS", "SWING PONTOONS OUT", 60, 480, () => [FCX - 150 - 60, FWY - 90], 440);
    // scene C
    label(t, 11.1, 12.9, "WHEELS RETRACT", "INTO THE HULL", 60, 400, () => { const c = info.c; return [c.x0 + 150 * c.sc, 1190 - (64 + 76 * seg(t, TL.wheels[0], TL.wheels[1])) * c.sc]; }, 380);
    label(t, 13.1, 14.95, "WATER JETS", "360° STEERING THRUSTERS", 60, 560, () => { const c = info.c; return [c.x0 - 232 * c.sc, 1190 - 74 * c.sc]; }, 470);
    // scene D/E
    label(t, 16.3, 18.0, "STEEL COUPLERS", "RIGS LOCK TOGETHER", 60, 236, () => [CX - 200, 940], 410);
    label(t, 18.9, 20.6, "FLOATING BRIDGE", "MULTI-RIG ROADWAY", 600, 250, () => [CX, 790], 440);
    label(t, 20.8, 23.0, "70-TON MBT", "BATTLE TANK CROSSING", 60, 250, () => { const d = info.d; return [CX - 70, Math.max(300, d.tankY - 60)]; }, 420);
  }
  function drawScene(name, t, info) {
    if (name === "A") { info.a = sceneA(t); }
    else if (name === "B") {
      const unfold = seg(t, 3.6, 5.4);
      const xr = seg(t, TL.xray, TL.xray + 0.9);
      const settle = clamp((t - 5.4) / 2.5);
      const bob = (1 - settle * 0.7) * 5 * Math.sin(t * 3.3) * (t > 3.6 ? 1 : 0.3) + 4 * Math.sin(t * 1.3);
      const zoom = lerp(1, 1.34, seg(t, 7.8, 8.9));
      ctx.save(); ctx.translate(540, 900); ctx.scale(zoom, zoom); ctx.translate(-540, -900 - 0);
      bgSide(t, 920);
      info.b = frontScene(t, { xr, unfold, bob, move: Math.sin(clamp((t - 8.3) / 1.6) * Math.PI) * 0.9 + (t > 3.6 && t < 5.4 ? 0.6 : 0), wob: 1 + 0.6 * (1 - settle) });
      // scan sweep
      if (t > TL.xray - 0.05 && t < TL.xray + 0.95) { const u = (t - TL.xray) / 0.9; const sy = lerp(520, 1080, u); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = lg(0, sy - 90, 0, sy + 12, [[0, "rgba(56,189,248,0)"], [1, "rgba(120,220,255,0.55)"]]); ctx.fillStyle = g; ctx.fillRect(0, sy - 90, W, 102); line(0, sy, W, sy, 3, "rgba(200,245,255,0.95)"); ctx.restore(); }
      ctx.restore();
    } else if (name === "C") { info.c = sceneC(t); }
    else { info.d = sceneD(t); }
  }
  function sceneName(t) { return t < TL.a_end ? "A" : t < TL.b_end ? "B" : t < TL.c_end ? "C" : "D"; }
  window.render = function (t) {
    const info = { c: { x0: 520, sc: 1.2 }, d: { tankY: 1700 } };
    ctx = cv.getContext("2d"); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const nm = sceneName(t);
    // pre-compute info for labels (scene C needs its own geometry)
    const bounds = [["A", TL.a_end], ["B", TL.b_end], ["C", TL.c_end]];
    const tr = bounds.find(([n, e]) => nm === n && t > e - 0.01 || false);
    drawScene(nm, t, info);
    // cross-fade with previous scene near the cut
    const cuts = [[TL.a_end, "A", "B"], [TL.b_end, "B", "C"], [TL.c_end, "C", "D"]];
    for (const [ct, from, to] of cuts) {
      if (t >= ct && t < ct + 0.3) { // draw the outgoing scene on a layer, fade it out
        ctx = lctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
        const inf2 = { c: { x0: 520, sc: 1.2 }, d: { tankY: 1700 } }; drawScene(from, ct - 0.001, inf2);
        ctx = cv.getContext("2d"); ctx.save(); const u = (t - ct) / 0.3; ctx.globalAlpha = 1 - easeO(u); ctx.drawImage(lay, 0, 0); ctx.restore();
        // whip flash
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(120,210,255,${0.22 * (1 - u)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
    }
    // hand-held punch at the re-hook
    vignette();
    labelsFor(t, info);
    drawHooks(t); drawCaptions(t);
  };
  window.__ready = true;
})();
