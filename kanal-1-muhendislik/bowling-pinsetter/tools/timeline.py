# Key times (shared by visuals + Foley) -> assets/voice/timeline.js and cues.json.  usage: python tools/timeline.py
import json
DUR = 24.6
HIT = 0.34
TL = dict(DUR=DUR, hit=HIT, t0w=8.2, cad=0.42, vb=1.6, zTop=-2.3, wheelW=1.8,           # elevator wheel start, pin cadence, conveyor speed
          tblDown=[0.7, 1.25], jawGrab=[1.2, 1.4], tblUp=[1.4, 2.0], swDown=[1.5, 1.95], swRun=[2.0, 3.1], swUp=[17.3, 18.0],
          belt0=5.8, tblLow=[14.9, 15.9], jawOpen=[15.95, 16.3], tblRise=[16.3, 17.4], ballLift=[1.8, 2.9], ballTrack=[2.9, 7.0])
open("assets/voice/timeline.js", "w").write("window.TL=" + json.dumps(TL) + ";")
# derived (same formulas as the scene)
import math
CELL_ORDER = [9, 8, 5, 4, 3, 2, 1]
ZC = {1: 0.0, 2: -.264, 3: -.264, 4: -.528, 5: -.528, 8: -.792, 9: -.792}
W = math.pi / 0.42 / 4 * 4                          # not used
omega = (math.pi / 4) / TL["cad"]
tA = [TL["t0w"] + TL["cad"] * k for k in range(7)]
T = [a + math.pi / omega for a in tA]
Td = [T[k] + (ZC[CELL_ORDER[k]] - TL["zTop"]) / TL["vb"] for k in range(7)]
seat = [d + 0.5 for d in Td]
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
cues = [c(0.0, "rumble", 22, -15), c(0.0, "ballroll", 0.36, -12), c(HIT, "pin_crash", 1.4, -3), c(HIT, "boom", 2.2, -7)]
cues += [c(HIT + .12 + .13 * i, "pintap", 0.2, -11 - (i % 3) * 2) for i in range(9)]
cues += [c(0.62, "ballroll", 0.8, -13), c(0.7, "clank", 0.5, -12), c(0.85, "pintap", .2, -9), c(1.05, "pintap", .2, -10), c(1.12, "pintap", .2, -10),
         c(1.3, "click", 0.12, -8), c(1.34, "click", 0.12, -9), c(1.38, "click", 0.12, -8),
         c(0.78, "whoosh", 1.0, -12), c(1.5, "gear", 0.5, -14), c(2.0, "slide", 1.1, -9), c(3.0, "pintap", .2, -9), c(3.12, "pintap", .2, -9), c(3.2, "pintap", .2, -10), c(3.3, "pintap", .2, -10),
         c(3.0, "whoosh", 0.7, -12)]
cues += [c(2.9, "ballroll", 4.2, -15), c(1.8, "gear", 1.2, -14), c(5.7, "whoosh", .8, -13), c(8.5, "whoosh", .8, -13), c(10.8, "whoosh", .8, -13), c(13.9, "whoosh", .8, -13), c(14.8, "whoosh", .8, -13), c(17.6, "whoosh", 1.2, -12)]
cues += [c(TL["belt0"], "gear", 2.8, -13), c(TL["t0w"], "gear", 6.4, -12), c(TL["t0w"], "motor", 8.0, -15)]
cues += [c(s, "pintap", .2, -8) for s in seat]
cues += [c(TL["tblLow"][0], "clank", 0.6, -11), c(TL["tblLow"][1], "thud", 0.5, -7), c(TL["jawOpen"][0], "click", .15, -7), c(TL["jawOpen"][0] + .03, "click", .15, -8), c(TL["tblRise"][0], "gear", 1.0, -13),
         c(TL["swUp"][0], "slide", .8, -11), c(17.6, "boom", 1.5, -10)]
json.dump(cues, open("cues.json", "w"), indent=0); print(len(cues), "cues; last seat", round(seat[-1], 2), "tops", [round(x, 2) for x in T])
