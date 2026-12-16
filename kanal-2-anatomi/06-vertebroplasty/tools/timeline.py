# Key times (shared by visuals + Foley) -> assets/voice/timeline.js and cues.json.  usage: python tools/timeline.py
import json
DUR = 24.6
TL = dict(DUR=DUR, inj0=0.3, inj1=16.4, wd=[16.5, 18.5], hard=[18.0, 20.5], result=20.7, note=23.1,
          cracks=[3.6, 5.8, 6.7, 7.5])          # soft crack/creak moments under load
json.dump(TL, open("assets/voice/timeline.js", "w")) if False else open("assets/voice/timeline.js", "w").write("window.TL=" + json.dumps(TL) + ";")
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
cues = [c(0.0, "rumble", 8.0, -12), c(0.0, "boom", 2.4, -8), c(0.12, "needle", 0.5, -6), c(0.2, "click", 0.1, -9),   # trocar entry
        c(0.3, "pressure", 4.8, -12), c(8.6, "pressure", 5.7, -12),                                                  # cement injection under pressure
        c(2.95, "whoosh", 1.0, -13), c(5.45, "whoosh", 0.9, -14), c(8.35, "whoosh", 0.9, -14), c(11.9, "whoosh", 0.9, -13),
        c(14.3, "whoosh", 1.0, -13), c(16.3, "whoosh", 0.8, -14), c(17.9, "whoosh", 0.8, -14), c(20.55, "whoosh", 1.2, -12)]
cues += [c(t, "crack", 0.5, -12) for t in TL["cracks"][:2]] + [c(t, "creak", 0.6, -14) for t in TL["cracks"][2:]]
cues += [c(14.6, "click", 0.1, -12), c(14.9, "hiss", 1.2, -18), c(16.5, "needle", 1.8, -9), c(18.0, "crystal", 2.6, -9), c(20.7, "thud", 1.0, -6), c(21.4, "thud", 1.0, -10), c(22.2, "thud", 1.0, -12)]
json.dump(cues, open("cues.json", "w"), indent=0); print(len(cues), "cues")
