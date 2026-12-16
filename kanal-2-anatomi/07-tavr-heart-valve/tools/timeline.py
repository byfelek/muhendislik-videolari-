# Key times (shared by visuals + Foley) -> assets/voice/timeline.js and cues.json.  usage: python tools/timeline.py
import json
DUR = 24.6
B0, TB = 0.10, 0.80                      # heartbeat: lub at B0 + k*TB, aortic valve closes (dub) 0.29 s later
beats = [round(B0 + TB*k, 3) for k in range(int((DUR-B0)/TB)+1)]
S = lambda t: 14.3 + 0.9*t if t < 3.0 else t         # story time: the hook (0-3 s) previews the deployment
TL = dict(DUR=DUR, B0=B0, TB=TB, why=3.0, adv=[7.0, 10.6], infl=[10.9, 12.0], defl=[12.0, 12.6], bwd=[12.6, 13.3], cap=[13.2, 13.9],
          dep=[13.9, 16.2], beat=16.0, out=[16.3, 17.3], inset=[[0, 2.95], [6.9, 16.3]])
open("assets/voice/timeline.js", "w").write("window.TL=" + json.dumps(TL) + ";")
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
cues = [c(0.0, "boom", 2.6, -8), c(0.0, "rumble", 12, -13)]
cues += [c(b, "heartbeat", 0.7, -8) for b in beats]
for b in beats:                                                   # valve closure ticks
    if b + .29 > DUR - .2: continue
    sb = S(b + .29)
    if sb >= TL["beat"] and (b + .29 < 3.0 or b + .29 >= 3.0 + 0): cues.append(c(b + .29, "click", 0.1, -7))
    elif b + .29 >= 3.0 and sb < TL["beat"]: cues.append(c(b + .29, "click", 0.1, -24))   # old stiff valve: dull tick
cues += [c(3.0, "flow", 21.4, -22), c(2.95, "whoosh", 0.9, -13), c(6.95, "whoosh", 0.9, -13), c(7.0, "catheter", 3.7, -14),
         c(10.9, "pressure", 1.2, -10), c(12.0, "hiss", 0.8, -13), c(12.6, "catheter", 0.8, -15), c(13.2, "catheter", 0.8, -14), c(13.9, "stent", 2.3, -9),
         c(16.3, "catheter", 1.0, -15), c(16.3, "whoosh", 1.0, -13), c(16.0, "boom", 1.6, -10), c(10.0, "whoosh", 0.9, -15), c(13.0, "whoosh", 0.8, -14)]
json.dump(cues, open("cues.json", "w"), indent=0); print(len(cues), "cues")
