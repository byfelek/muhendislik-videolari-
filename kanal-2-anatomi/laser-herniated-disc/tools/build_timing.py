# voice (+0.2 s) -> captions.json + timeline.json for the 72-word single take
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
OFF = 0.2
w = json.loads((R/"assets/voice/take/words.json").read_text())
toks = (R/"script.txt").read_text().split()
assert len(w) == len(toks), (len(w), len(toks))
words = [{"t": tk, "s": round(x["start"]+OFF,3), "e": round(x["end"]+OFF,3)} for tk, x in zip(toks, w)]
voice_end = words[-1]["e"]; DUR = 22.0   # user asked for 22 s (voice 66 words ends ~20.2 s)
groups, cur = [], []
for x in words:
    cur.append(x)
    if len(cur) >= 4 or (x["t"][-1] in ".,!?" and len(cur) >= 2) or x["t"][-1] in ".!?": groups.append(cur); cur = []
if cur: groups.append(cur)
out = []
for g in groups:
    if len(g) == 1 and out and len(out[-1]) < 4: out[-1] += g
    else: out.append(g)
caps = [{"start": g[0]["s"], "end": g[-1]["e"], "words": g} for g in out]
for i, c in enumerate(caps):
    nxt = caps[i+1]["start"] if i+1 < len(caps) else DUR
    c["end"] = round(min(c["end"]+0.25, nxt), 3)
(R/"captions.json").write_text(json.dumps(caps, indent=1))
TL = {"dur": DUR, "voice_start": OFF, "voice_end": voice_end, "dive": [1.5, 2.8], "punch": 7.95, "needle": [9.4, 11.7], "laser": [12.6, 16.6], "bulge": [16.3, 18.3], "free": 18.5, "legal": [20.5, 22.0]}
(R/"timeline.json").write_text(json.dumps(TL, indent=1))
print(len(words), "words, voice ends", voice_end, "-> duration", DUR, "|", len(caps), "caption groups")
