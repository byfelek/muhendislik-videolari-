# voice (+0.2 s) -> captions.json + timeline.json for the 72-word single take
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
OFF = 0.2
w = json.loads((R/"assets/voice/take/words.json").read_text())
toks = (R/"script.txt").read_text().split()
assert len(w) == len(toks), (len(w), len(toks))
words = [{"t": tk, "s": round(x["start"]+OFF,3), "e": round(x["end"]+OFF,3)} for tk, x in zip(toks, w)]
voice_end = words[-1]["e"]; DUR = round(voice_end + 0.5, 2)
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
TL = {"dur": DUR, "voice_start": OFF, "voice_end": voice_end,
      "a_end": 3.3, "b_end": 10.35, "c_end": 15.0, "xray": 7.95, "wheels": [11.0, 12.5], "jets": [12.7, 14.9],
      "lock1": 16.35, "lock2": 17.1, "tank": [19.3, 23.0]}
(R/"timeline.json").write_text(json.dumps(TL, indent=1))
print(len(words), "words, voice ends", voice_end, "-> duration", DUR, "|", len(caps), "caption groups")
