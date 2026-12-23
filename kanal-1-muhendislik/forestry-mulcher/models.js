// Geometry: mulcher head, rotor, belt drive, motor, excavator, forest floor. Units: metres. Rotor axis = z.
const arc = (cx, cy, r, a0, a1, n) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n) * PI / 180; return [cx + r * cos(a), cy + r * sin(a)]; });
const RT = .375, RD = .27, MC = [-.12, .66], RP = .185, RM = .125, HW = .76;          // tip radius, drum radius, motor centre, pulleys, half width
const BARS = [92, 134, 176];                                                            // shear-bar angles (deg)
const TEETH = []; for (let i = 0; i < 15; i++) for (let k = 0; k < 3; k++) TEETH.push({ z: -.665 + i * .095, a: k * 2 * PI / 3 + abs(i - 7) * .42 + (i % 2) * .5 });
const mShell = new Mesh(), mRotor = new Mesh(), mTeeth = new Mesh(), mBars = new Mesh(), mMount = new Mesh(), mPulR = new Mesh(), mPulM = new Mesh(), mBelt = new Mesh(), mCase = new Mesh(), mBlock = new Mesh(), mPist = new Mesh(), mSwash = new Mesh();
{ // armoured shell
  const A0 = 58, A1 = 204, hood = [...arc(0, 0, .52, A0, A1, 26), ...arc(0, 0, .46, A1, A0, 26)];
  mShell.extrude(hood, -HW, HW, K.shell, .008);
  const side = [...arc(0, 0, .55, A0 - 4, A1 + 4, 26), [-.40, -.27], [-.12, -.2], [.22, -.1], [.36, .12]];
  mShell.extrude(side, HW, HW + .045, K.shell, .01); mShell.extrude(side, -HW - .045, -HW, K.shell, .01);
  mShell.extrude([[-.46, .36], [.24, .44], [.24, .80], [.16, .88], [-.38, .88], [-.46, .80]], -.60, HW, K.shell, .02);
  for (const z of [-.68, -.34, 0, .34, .68]) mShell.extrude([...arc(0, 0, .575, A0 + 4, A1 - 4, 22), ...arc(0, 0, .5, A1 - 4, A0 + 4, 22)], z - .014, z + .014, K.shell, .004);
  mShell.with(mul(rz(A0 * PI / 180), tr(.49, 0, 0)), m => m.box(-.055, .055, -.05, .035, -HW, HW, K.paint, .012));                       // front lip
  mShell.with(mul(rz(A1 * PI / 180), tr(.49, 0, 0)), m => m.box(-.05, .05, -.03, .04, -HW, HW, K.paint, .012));                          // rear lip
  const d = hypot(...MC), an = atan2(MC[1], MC[0]) * 180 / PI, g = [...arc(0, 0, .255, an + 90, an + 270, 20), ...arc(MC[0], MC[1], .2, an - 90, an + 90, 18)];
  mShell.extrude(g, .815, .985, K.shell, .025);
  for (let i = 0; i < 14; i++) { const p = g[floor(i * g.length / 14)], q = [lerp(p[0], MC[0] / 2, .1), lerp(p[1], MC[1] / 2, .1)]; mShell.with(tr(q[0], q[1], .98), m => m.cyl(.014, 0, .018, K.bolt, 6, .003)); }
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const p = arc(0, 0, .505, A0 + 6, A1 - 4, 8)[i]; mShell.with(tr(p[0], p[1], s > 0 ? HW + .04 : -HW - .055), m => m.cyl(.015, 0, .016, K.bolt, 6, .003)); }
  // rotor: drum, end discs, shaft, helical weld bands, holders, carbide hammers
  mRotor.lathe([[0, -.72], [.255, -.72], [.255, -.70], [RD, -.69], [RD, .69], [.255, .70], [.255, .72], [0, .72]], K.rotor, 56);
  for (const z of [-.715, .70]) mRotor.lathe([[.06, z], [.30, z], [.30, z + .016], [.06, z + .016]], K.holder, 48); mRotor.cyl(.07, -.86, .99, K.chrome, 24);
  for (let k = 0; k < 8; k++) { const a = k * PI / 4; mRotor.with(tr(.17 * cos(a), .17 * sin(a), .716), m => m.cyl(.022, 0, .02, K.bolt, 6, .004)); }
  for (const { z, a } of TEETH) mTeeth.with(mul(rz(a), tr(0, 0, z)), m => {
    m.extrude([[RD - .02, .085], [RD - .02, -.055], [RD + .045, -.052], [RD + .075, -.03], [RD + .075, .02]], -.036, .036, K.holder, .006);             // holder, ramps away from the cut
    m.extrude([[RD + .02, -.055], [RD + .02, -.088], [RT - .004, -.096], [RT, -.082], [RT - .012, -.03], [RD + .07, -.028]], -.041, .041, K.carb, .007); // carbide hammer, leading (clockwise) side
    m.with(mul(tr(RD + .045, .0, .034), I3), n => n.cyl(.014, 0, .012, K.bolt, 6, .003)); });
  for (const b of BARS) mBars.with(mul(rz(b * PI / 180), I3), m => { m.box(.415, .468, -.034, .034, -HW + .01, HW - .01, K.bar, .008); for (let i = 0; i < 15; i++) m.extrude([[.418, -.026], [.418, .026], [.392, .012], [.392, -.012]], -.735 + i * .1015, -.69 + i * .1015, K.bar, .004); });
  // mount bracket + pins
  for (const z of [-.2, .2]) mMount.extrude([[-.34, .86], [.18, .86], [.10, 1.14], [.02, 1.22], [-.10, 1.22], [-.30, 1.06]], z - .025, z + .025, K.paint, .008);
  mMount.with(tr(-.03, 1.14, 0), m => m.cyl(.045, -.29, .29, K.chrome, 20)); mMount.with(tr(-.24, 1.0, 0), m => m.cyl(.035, -.29, .29, K.chrome, 20));
  // pulleys + 5-groove belt
  const pul = (M, r, hub, sp) => { const P = [[hub, .835]]; P.push([r, .835], [r, .842]); for (let i = 0; i < 5; i++) { const z = .845 + i * .023; P.push([r - .002, z], [r - .022, z + .006], [r - .022, z + .015], [r - .002, z + .021]); } P.push([r, .966], [r - .02, .968], [r - .02, .95], [hub + .02, .95], [hub + .02, .972], [0, .972]); M.lathe(P, K.pulley, 48); for (let k = 0; k < sp; k++) { const a = k / sp * 2 * PI, q = lerp(hub, r, .55); M.with(tr(q * cos(a), q * sin(a), .945), m => m.cyl((r - hub) * .24, 0, .008, K.dark, 16, .001)); M.with(tr(hub * .95 * cos(a + .4), hub * .95 * sin(a + .4), .97), m => m.cyl(.009, 0, .008, K.bolt, 6, .002)); } };
  pul(mPulR, RP, .07, 6); pul(mPulM, RM, .045, 5);
  const D = hypot(...MC), be = atan2(MC[1], MC[0]), off = Math.acos((RP - RM) / D), pts = []; let L = 0;
  const P1 = arc(0, 0, 1, (be + off) * 180 / PI, (be + 2 * PI - off) * 180 / PI, 30), P2 = arc(0, 0, 1, (be - off) * 180 / PI, (be + off) * 180 / PI, 22); for (const p of P1) pts.push([p[0] * RP, p[1] * RP, p]); for (const p of P2) pts.push([MC[0] + p[0] * RM, MC[1] + p[1] * RM, p]); pts.push(pts[0]);
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); U.beltLen = S[S.length - 1]; const kS = Math.round(U.beltLen / .16) * .16 / U.beltLen;
  for (let j = 0; j < 5; j++) { const z0 = .846 + j * .023, z1 = z0 + .019; for (let i = 0; i < pts.length - 1; i++) { const sub = i === pts.length - 2 || i === P1.length - 1 ? 8 : 1; for (let q = 0; q < sub; q++) { const f = k => { const u = k / sub, a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), nrm([lerp(a[2][0], b[2][0], u), lerp(a[2][1], b[2][1], u), 0]), lerp(S[i], S[i + 1], u) * kS]; }, a = f(q), b = f(q + 1), o = (p, h, z) => [p[0] + p[2][0] * h, p[1] + p[2][1] * h, z], h = .012, l = -.012;
    mBelt.quad(o(a, h, z0), o(b, h, z0), o(b, h, z1), o(a, h, z1), K.belt, a[2], b[2], b[2], a[2], [a[3], 1, 0], [b[3], 1, 0], [b[3], 1, 0], [a[3], 1, 0]);
    mBelt.quad(o(a, l, z0 + .004), o(b, l, z0 + .004), o(b, l, z1 - .004), o(a, l, z1 - .004), K.belt, null, null, null, null, [a[3], 0, 0], [b[3], 0, 0], [b[3], 0, 0], [a[3], 0, 0]);
    for (const z of [z0, z1]) { const n = [0, 0, z === z0 ? -1 : 1]; mBelt.quad(o(a, l, z), o(b, l, z), o(b, h, z), o(a, h, z), K.belt, n, n, n, n, [a[3], j === 4 ? 1 : 0, 0], [b[3], j === 4 ? 1 : 0, 0], [b[3], j === 4 ? 1 : 0, 0], [a[3], j === 4 ? 1 : 0, 0]); } } } }
  // axial-piston hydraulic motor (centre MC, axis z)
  mCase.lathe([[0, -.30], [.10, -.30], [.12, -.28], [.12, -.20], [.165, -.17], [.165, .34], [.14, .38], [.09, .40], [.09, .56], [.05, .58]], K.motorcase, 44); for (const z of [-.17, .32]) mCase.lathe([[.15, z], [.185, z], [.185, z + .025], [.15, z + .025]], K.motorcase, 44);
  mBlock.lathe([[.03, -.12], [.13, -.12], [.13, .10], [.03, .10]], K.motor, 40); mBlock.cyl(.034, -.24, .92, K.chrome, 20); for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI; mBlock.with(tr(.09 * cos(a), .09 * sin(a), .10), m => m.lathe([[.018, 0], [.031, 0], [.031, .012], [.018, .012]], K.chrome, 14)); }
  mPist.cyl(.024, 0, .16, K.piston, 14, .006); mPist.with(tr(0, 0, .165), m => m.lathe([[0, -.02], [.018, -.012], [.026, 0], [.018, .015], [0, .02]], K.chrome, 12));
  mSwash.lathe([[.045, 0], [.142, 0], [.142, .03], [.045, .03]], K.carb, 40);
}
for (const m of [mShell, mRotor, mTeeth, mBars, mMount, mPulR, mPulM, mBelt, mCase, mBlock, mPist, mSwash]) m.done();

// ---------- excavator (origin: ground, swing centre; faces +x) ----------
const mUnder = new Mesh(), mHouse = new Mesh(), mShoe = new Mesh(), mBoom = new Mesh(), mStick = new Mesh(), mRodU = new Mesh(), mBarrelU = new Mesh();
const TRK = { x: 1.35, r: .38, y: .42 }; TRK.L = 4 * TRK.x + 2 * PI * TRK.r;
const trackAt = s => { s = ((s % TRK.L) + TRK.L) % TRK.L; const a = 2 * TRK.x, b = PI * TRK.r; if (s < a) return [-TRK.x + s, TRK.y + TRK.r, 0]; s -= a; if (s < b) { const q = PI / 2 - s / TRK.r; return [TRK.x + TRK.r * cos(q), TRK.y + TRK.r * sin(q), q - PI / 2]; } s -= b; if (s < a) return [TRK.x - s, TRK.y - TRK.r, PI]; s -= a; const q = -PI / 2 - s / TRK.r; return [-TRK.x + TRK.r * cos(q), TRK.y + TRK.r * sin(q), q - PI / 2]; };
{ for (const s of [-1, 1]) mUnder.with(tr(0, 0, s * 1.02), m => { m.extrude([[-1.3, .24], [1.3, .24], [1.42, .42], [1.3, .60], [-1.3, .60], [-1.42, .42]], -.17, .17, K.shell, .02); for (const x of [-TRK.x, TRK.x]) m.with(tr(x, TRK.y, 0), n => { n.lathe([[0, -.19], [.30, -.19], [.33, -.15], [.33, .15], [.30, .19], [.18, .19], [.18, .15], [0, .15]], K.dark, 30); n.cyl(.12, .1, .22, K.paint, 18); }); for (let i = 0; i < 6; i++) m.with(tr(-1 + i * .4, .19, 0), n => { n.cyl(.105, -.19, .19, K.dark, 18); n.cyl(.05, .15, .21, K.bolt, 12); }); });
  mUnder.box(-.7, .7, .45, .8, -.9, .9, K.dark, .03); mUnder.with(mul(tr(0, .8, 0), rx(-PI / 2)), m => m.cyl(.55, 0, .18, K.dark, 36));
  mShoe.box(-.085, .085, 0, .035, -.27, .27, K.track, .006); mShoe.box(-.07, -.045, .03, .07, -.27, .27, K.track, .005); mShoe.box(.03, .05, .03, .06, -.27, .27, K.track, .005);
  mHouse.box(-1.7, 1.25, .97, 1.12, -1.2, 1.2, K.dark, .02);
  mHouse.extrude([[-1.95, 1.1], [-1.3, 1.08], [-1.3, 2.05], [-1.7, 2.05], [-1.95, 1.85]], -1.22, 1.22, K.paint, .06);              // counterweight
  mHouse.extrude([[-1.3, 1.1], [.1, 1.1], [.1, 1.9], [-.3, 2.05], [-1.3, 2.05]], -1.2, .28, K.paint, .04); mHouse.extrude([[-1.3, 1.1], [-.42, 1.1], [-.42, 2.05], [-1.3, 2.05]], .28, 1.2, K.paint, .04);
  for (let i = 0; i < 7; i++) mHouse.box(-1.2, -.52, 1.3 + i * .08, 1.34 + i * .08, 1.195, 1.215, K.dark, .004); mHouse.extrude([[.1, 1.1], [1.15, 1.1], [1.15, 1.45], [.1, 1.6]], -1.2, -.42, K.paint, .03);
  mHouse.with(tr(-.7, 2.05, -.6), m => m.with(rx(-PI / 2), n => { n.cyl(.05, 0, .42, K.dark, 14); })); 
  const cab = [[-.38, 1.12], [1.12, 1.12], [1.2, 1.75], [.86, 2.92], [-.30, 2.92], [-.38, 2.6]], ci = (P, d) => { const c = [.4, 2]; return P.map(p => [lerp(p[0], c[0], d), lerp(p[1], c[1], d)]); };
  mHouse.extrude(ci(cab, .05), .40, 1.16, K.glass, .01); mHouse.box(-.36, .92, 2.88, 3.0, .34, 1.22, K.paint, .03); mHouse.box(-.40, 1.14, 1.08, 1.42, .34, 1.22, K.paint, .03); mHouse.box(-.42, -.24, 1.4, 2.95, .34, 1.22, K.paint, .02);
  for (const z of [.36, 1.2]) { mHouse.tube([[1.15, 1.35, z], [1.2, 1.75, z], [.88, 2.92, z]], .038, K.dark, 8); mHouse.tube([[.42, 1.4, z], [.36, 2.9, z]], .034, K.dark, 8); } for (let i = 0; i < 6; i++) { const z = .46 + i * .13; mHouse.tube([[1.2, 1.42, z], [1.25, 1.76, z], [.93, 2.93, z]], .014, K.dark, 6); } for (const y of [1.6, 2.0, 2.4, 2.75]) { const x = y < 1.76 ? 1.23 : lerp(1.25, .93, (y - 1.76) / 1.17); mHouse.tube([[x, y, .36], [x, y, 1.2]], .014, K.dark, 6); }
  for (const z of [.48, .72, .96]) mHouse.box(.86, .94, 3.0, 3.1, z - .06, z + .06, K.lamp, .01);
  for (const z of [-.2, .2]) mHouse.extrude([[.2, 1.1], [1.0, 1.1], [.78, 1.8], [.5, 1.8]], z - .04, z + .04, K.paint, .01);
  mBoom.extrude([[-.16, -.1], [.1, -.19], [1.2, .30], [1.9, .42], [3.62, -.12], [3.76, .02], [3.66, .16], [2.0, .86], [1.4, .84], [.9, .62], [-.12, .14]], -.15, .15, K.paint, .02); mBoom.with(tr(1.45, .58, 0), m => m.cyl(.07, -.27, .27, K.chrome, 18)); mBoom.with(tr(3.64, .02, 0), m => m.cyl(.07, -.24, .24, K.chrome, 18)); mBoom.with(tr(1.9, .95, 0), m => m.cyl(.05, -.12, .12, K.chrome, 14));
  mStick.extrude([[-.5, .10], [-.42, -.1], [.0, -.17], [2.24, -.085], [2.32, 0], [2.24, .085], [.3, .22], [-.1, .25]], -.125, .125, K.paint, .018); mStick.with(tr(-.43, .02, 0), m => m.cyl(.05, -.2, .2, K.chrome, 16)); mStick.with(tr(2.24, 0, 0), m => m.cyl(.06, -.2, .2, K.chrome, 16));
  mBarrelU.cyl(1, 0, 1, K.dark, 22, .02); mRodU.cyl(1, 0, 1, K.chrome, 18, .02); }
for (const m of [mUnder, mHouse, mShoe, mBoom, mStick, mRodU, mBarrelU]) m.done();

// ---------- forest floor ----------
const PITS = []; // [x, z, r, depth(+down)]; filled for the wide shot
const gh = (x, z, wide) => { let y = (nz(x * .11 + .2, z * .11) - .5) * .22 * ss(.7, 2.2, abs(z)) + (nz(x * .6, z * .6) - .5) * .06; if (wide) for (const [px, pz, r, d] of PITS) { const q = hypot(x - px, z - pz) / r; if (q < 1.9) y += d * (-exp(-q * q * 2.4) + .45 * exp(-((q - 1.15) ** 2) * 14)); } return y; };
PITS.push([2.5, 2.0, .8, .5], [.2, 2.9, .75, .45]);
function ground(wide) { const m = new Mesh(), N = 110, f = i => { const u = i / N * 2 - 1; return 15 * (abs(u) * .32 + .68 * abs(u) ** 2.6) * Math.sign(u); }, h = (x, z) => { const d = hypot(x, z); return gh(x, z, wide) - ss(12, 15, d) * .1; }; const Y = []; const nn = (x, z) => nrm([h(x - .06, z) - h(x + .06, z), .12, h(x, z - .06) - h(x, z + .06)]);
  const V = [], NN = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = f(i) + 1, z = f(j) + .5; V.push([x, h(x, z), z]); NN.push(nn(x, z)); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = b + N + 1, d = c - 1; if (hypot(V[a][0] - 1, V[a][2]) > 15.2 || (V[a][0] + 2) * .64 + V[a][2] * .77 < -7.6) continue; m.quad(V[a], V[b], V[c], V[d], K.ground, NN[a], NN[b], NN[c], NN[d]); } return m.done(); }
const mGround = ground(false), mGroundW = ground(true);
function grass(n, seed, wide, excl) { const m = new Mesh(), B = []; for (let i = 0; i < n; i++) { const r = 14 * sqrt(rnd(i * 3 + seed)), a = rnd(i * 3 + 1 + seed) * 2 * PI, x = r * cos(a) + 1, z = r * sin(a); if (excl(x, z) || (x + 2) * .64 + z * .77 < -7.4) continue; const y = gh(x, z, wide), h = lerp(.10, .34, rnd(i + seed * 7) ** 2), k = 5, mt = rnd(i * 7 + seed) < .5 ? K.leaf : rnd(i * 5) < .6 ? K.leaf2 : K.leaf3; for (let j = 0; j < k; j++) { const b = rnd(i * 11 + j) * 2 * PI, c = cos(b), s = sin(b), w = .011, l = h * (.5 + rnd(i * 13 + j)), nn = [c * .4, .9, s * .4]; m.tri([x - s * w, y - .02, z + c * w], [x + s * w, y - .02, z - c * w], [x + c * l * .5, y + l, z + s * l * .5], nn, nn, nn, mt); } } return m.done(); }
const inStrip = (x, z) => abs(z) < 1.0 && x > -9 && x < 2.2, mGrass = grass(5200, 5, false, (x, z) => inStrip(x, z) || hypot(x, z) < 1.0), mGrassW = grass(3200, 5, true, (x, z) => inStrip(x, z) || PITS.some(p => hypot(x - p[0], z - p[1]) < p[2] * 1.5));
function bush(seed, h, n, mt) { const m = new Mesh(); for (let k = 0; k < 4; k++) { const a = rnd(seed + k) * 6.28, l = h * (.6 + .4 * rnd(seed + k + 9)), t = [[0, 0, 0], [cos(a) * l * .14, l * .5, sin(a) * l * .14], [cos(a) * l * .3, l, sin(a) * l * .3]]; m.tube(t, i => .018 * (1 - i * .35), K.trunk, 5, false); } for (let i = 0; i < n; i++) { const a = rnd(seed + i * 3.1) * 6.28, y = h * (.2 + .85 * rnd(seed + i * 1.7)), r = h * .42 * sin(PI * cl(y / h * .8 + .1)) * sqrt(rnd(seed + i * 2.3)), c = [r * cos(a), y, r * sin(a)], u = nrm([rnd(seed + i) - .5, rnd(seed + i * 5) - .5, rnd(seed + i * 7) - .5]), v = nrm(crs(u, [.3, 1, .2])), s = .05 + .05 * rnd(i), nn = nrm([cos(a) * .5, .8, sin(a) * .5]); m.quad(ad(c, u, -s), ad(c, v, -s * .5), ad(c, u, s), ad(c, v, s * .5), rnd(i * 9 + seed) < .5 ? mt : K.leaf2, nn, nn, nn, nn); } return m.done(); }
const BUSH = [bush(3, 1.1, 260, K.leaf), bush(47, .8, 220, K.leaf2), bush(91, 1.5, 320, K.leaf)];
const rootPath = (a, L, dy, seed, r0) => [...Array(9)].map((_, i) => { const u = i / 8, q = a + (nz(seed * .37, u * .4) - .5) * 1.6 * u, r = r0 + L * u; return [r * cos(q), dy * u * (1.2 - .3 * u) - .02 + .05 * (nz(seed * .7, u * .9) - .5), r * sin(q)]; });
function rootBall(seed, R) { const m = new Mesh(); m.tube([[0, -.1, 0], [0, .1, 0], [0, .55, 0]], i => R * [1.25, 1, .92][i], K.bark, 20, false); const N = 20; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283; m.tri([0, .55, 0], [R * .92 * cos(b), .55, R * .92 * sin(b)], [R * .92 * cos(a), .55, R * .92 * sin(a)], [0, 1, 0], [0, 1, 0], [0, 1, 0], K.wood); } for (let i = 0; i < 13; i++) m.tube(rootPath(i / 13 * 6.283 + rnd(seed + i), .5 + .55 * rnd(seed + i * 3), -.35 - .5 * rnd(seed + i * 5), seed + i, R * .4), k => .055 * (1 - k / 9), K.root, 6, false); m.lathe([[0, 0], [0, 0]], K.soil, 3); m.with(mul(tr(0, -.18, 0), sc(1, .6, 1)), q => { const S = 16; for (let i = 0; i < S; i++) for (let j = 0; j < 8; j++) { const p = (u, v) => { const a = u / S * 6.283, b = v / 8 * PI, r = R * 1.55 * (.8 + .45 * nz((u % S) * .13 + seed * .1, v * .14)); return [r * sin(b) * cos(a), r * cos(b), r * sin(b) * sin(a)]; }; q.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), K.clod); } }); return m.done(); }
const mBallA = rootBall(5, .26), mBallB = rootBall(31, .21);
// soil section faces for the cut-away (z = 0 plane, moved to U.zc) and roots of the second stump
const mFace = new Mesh(); for (let i = 0; i < 42; i++) for (let j = 0; j < 8; j++) { const x0 = -2.4 + i * .3, x1 = x0 + .3, y = (x, q) => q === 0 ? gh(x, -.8) : -q * .3, n = [0, 0, 1]; mFace.quad([x0, y(x0, j + 1), 0], [x1, y(x1, j + 1), 0], [x1, y(x1, j), 0], [x0, y(x0, j), 0], K.soil, n, n, n, n); } mFace.done();
const mFaceX = new Mesh(); for (let i = 0; i < 26; i++) for (let j = 0; j < 8; j++) { const z0 = i * .3, z1 = z0 + .3, y = (z, q) => q === 0 ? gh(-2.4, z - .8) : -q * .3, n = [1, 0, 0]; mFaceX.quad([0, y(z0, j + 1), z0], [0, y(z1, j + 1), z1], [0, y(z1, j), z1], [0, y(z0, j), z0], K.soil, n, n, n, n); } mFaceX.done();
const ROOTS = []; for (let i = 0; i < 11; i++) { const a = -2.9 + i * .53 + .3 * rnd(i + 70), L = .8 + .9 * rnd(i + 40); ROOTS.push({ p: rootPath(a, L, -.28 - .75 * rnd(i + 80), i + 60, .16), r: .04 + .035 * rnd(i + 90) }); }

// wood-chip litter lying on the ground
const mLitter = new Mesh(); for (let i = 0; i < 2600; i++) { const x = -5 + 8.5 * rnd(i * 4 + 1), z = (rnd(i * 4 + 2) + rnd(i * 4 + 3) - 1) * 2.6, a = rnd(i * 4) * 6.28, l = .010 + .028 * rnd(i * 9) ** 2, w = l * (.3 + .4 * rnd(i * 7)), y = gh(x, z) + .008, c = cos(a), s = sin(a), T = (rnd(i) - .4) * .03, n = [T * 14, 1, (rnd(i * 3) - .5) * .7]; mLitter.quad([x - c * l + s * w, y, z - s * l - c * w], [x + c * l + s * w, y + T, z + s * l - c * w], [x + c * l - s * w, y + T, z + s * l + c * w], [x - c * l - s * w, y, z - s * l + c * w], rnd(i * 13) < .75 ? K.chipA : K.chipB, n, n, n, n); } mLitter.done();
