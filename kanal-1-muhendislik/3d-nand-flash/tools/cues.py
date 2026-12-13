# tools/cues.py — builds assets/sfx/cues.json from the same timeline.json that drives the animation
import json, pathlib, random
root = pathlib.Path(__file__).resolve().parent.parent
T = json.loads((root / "tools/timeline.json").read_text())
C = []
def c(t, typ, dur, g): C.append({"t": round(t, 3), "type": typ, "dur": dur, "gain_db": g})
NE = 20
# hook: discharge, electrons tunnel (tick on each barrier crossing), lock
c(T["hookZap"], "zap", 0.9, -4)
for i in range(NE):
    s = T["hookEmit"] + i * T["hookStep"]; c(s + 0.35 * 0.42, "tick", 0.03, -17)
c(T["hookEmit"] + (NE - 1) * T["hookStep"] + 0.42, "lock", 0.5, -6)
c(T["erase1"] - 0.05, "whoosh", 0.8, -17)
# program pulse (jolt) + tunnelling stream + locks
c(T["jolt"], "zap", 1.1, -3); c(T["jolt"], "boom", 1.6, -9)
for i in range(NE):
    s = T["emit2"] + i * T["emit2Step"]
    c(s + 0.35 * 0.6, "tick", 0.03, -15); c(s + 0.6, "tick", 0.03, -20)
c(T["locked"], "lock", 0.6, -5)
# camera moves
c(T["pullback"] - 0.05, "dwhoosh", 2.4, -9)
c(T["sky"] - 0.05, "whoosh", 1.8, -13)
for k in range(20): c(T["lblLayers"] + k * (T["layerCountEnd"] - T["lblLayers"]) / 20, "tick", 0.03, -20)
c(T["toTop"] - 0.05, "whoosh", 1.4, -14)
c(T["vpulse"], "riser", 2.2, -12)
c(T["zoomCell"] - 0.05, "dwhoosh", 1.5, -10)
# filling the cell, reading levels, bits
for i in range(NE): c(T["fill"] + i * T["fillStep"] + 0.45, "tick", 0.03, -17)
for r in T["refs"]: c(r, "blip", 0.12, -15)
for b in T["bits"]: c(b, "blip", 0.16, -11)
for i in range(13, 20): c(T["bits"][1] + (i - 13) * 0.03, "tick", 0.03, -20)
for i in range(7, 13): c(T["bits"][2] + (i - 7) * 0.03, "tick", 0.03, -20)
for i in range(0, 7): c(T["bits"][3] + i * 0.03, "tick", 0.03, -20)
for i in range(16): c(T["refill"] + i * T["refillStep"] + 0.4, "tick", 0.03, -20)
# power cut, stillness, retention counter
c(T["cut"], "powerdown", 2.2, -5)
c(40.25, "boom", 2.6, -15)
for k in range(11): c(T["retStart"] + k * (T["retEnd"] - T["retStart"]) / 10, "tick", 0.03, -18)
# finale
c(T["finale"] - 0.05, "dwhoosh", 2.8, -9); c(T["finale"], "boom", 2.5, -9)
rnd = random.Random(5)
for k in range(24): c(T["points"] + rnd.uniform(0, 2.5), "tick", 0.03, -22)
c(T["endCard"], "blip", 0.16, -16)
C.sort(key=lambda x: x["t"])
(root / "assets/sfx/cues.json").write_text(json.dumps(C, indent=1))
print(len(C), "cues")
