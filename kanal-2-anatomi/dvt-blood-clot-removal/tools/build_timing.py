# voice placement (single continuous take, +7%, first audio sample at 0.2 s) -> timeline.json/js, words.json, captions data
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
VO_START = 0.2
w = json.loads((R/"assets/voice/take/words.json").read_text())
toks = (R/"script.txt").read_text().split()
assert len(w) == len(toks)
words = [{"t": tk, "s": round(x["start"]+VO_START,3), "e": round(x["end"]+VO_START,3)} for tk, x in zip(toks, w)]
voice_end = words[-1]["e"]
groups, cur = [], []
for x in words:
    cur.append(x)
    if len(cur) >= 4 or (x["t"][-1] in ".,!?" and len(cur) >= 2) or x["t"][-1] in ".!?": groups.append(cur); cur = []
if cur: groups.append(cur)
out = []
for g in groups:
    if len(g) == 1 and out and len(out[-1]) < 4: out[-1] += g
    else: out.append(g)
caps = []
for i, g in enumerate(out):
    nxt = out[i+1][0]["s"] if i+1 < len(out) else 22.0
    caps.append({"start": g[0]["s"], "end": round(min(g[-1]["e"]+0.3, nxt), 3), "words": g})
(R/"captions.json").write_text(json.dumps(caps, indent=1))
TL = {"dur": 22.0, "voice_start": VO_START, "voice_end": voice_end, "open": [0.25, 1.5], "tipAdv": [0.4, 3.0], "thru": [8.9, 12.0],
      "deploy": [12.9, 14.8], "grip": [14.8, 17.2], "pull": [17.6, 19.7], "flow": [18.6, 20.4], "legal": [20.5, 22.0], "punch": [7.9, 8.9]}
(R/"timeline.json").write_text(json.dumps(TL, indent=1))
(R/"assets/timeline.js").write_text("window.TL=" + json.dumps(TL) + ";")
print("voice ends", voice_end, "groups", len(caps))
