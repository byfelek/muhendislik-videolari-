# builds timeline.json (voice placement + scene beats) and captions.json (2-4 word groups, punctuation kept)
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
END_VOICE = 21.5                                        # voice ends here -> video ends 0.5 s later (22.0 s)
w = {n: json.loads((R/f"assets/voice/s{n}/words.json").read_text()) for n in (1,2,3)}
toks = {n: (R/f"s{n}.txt").read_text().split() for n in (1,2,3)}
start = {1: 3.0, 2: 8.2}
start[3] = round(END_VOICE - w[3][-1]["end"], 3)
words = []
for n in (1,2,3):
    assert len(w[n]) == len(toks[n]), (n, len(w[n]), len(toks[n]))
    for tk, ww in zip(toks[n], w[n]):
        words.append({"t": tk, "s": round(ww["start"]+start[n],3), "e": round(ww["end"]+start[n],3), "sent": n})
groups, cur = [], []
for x in words:
    cur.append(x)
    brk = x["t"][-1] in ".,!?" and len(cur) >= 2
    if len(cur) >= 4 or brk or x["t"][-1] in ".!?":
        groups.append(cur); cur = []
if cur: groups.append(cur)
# re-balance 1-word leftovers
out = []
for g in groups:
    if len(g) == 1 and out and out[-1][-1]["sent"] == g[0]["sent"] and len(out[-1]) < 4: out[-1] += g
    else: out.append(g)
caps = [{"start": g[0]["s"], "end": g[-1]["e"], "words": [{"t": x["t"], "s": x["s"], "e": x["e"]} for x in g]} for g in out]
for i, c in enumerate(caps):
    nxt = caps[i+1]["start"] if i+1 < len(caps) else 22.0
    c["end"] = round(min(c["end"] + 0.25, nxt), 3)
(R/"captions.json").write_text(json.dumps(caps, indent=1))
TL = {"duration": 22.0, "voice_start": start, "voice_end": END_VOICE,
      "pause": 2.6, "approach": [8.3, 9.9], "snare_open": [9.9, 11.6], "hunt": [11.6, 13.0], "cinch": [13.0, 13.4],
      "pull": [13.4, 15.4], "retract": [16.4, 20.9], "ghost": [4.2, 6.5], "tear": 6.5, "subtitle": [20.5, 22.0]}
(R/"timeline.json").write_text(json.dumps(TL, indent=1))
print(start, len(words), "words;", len(caps), "caption groups")
for c in caps: print(c["start"], c["end"], " ".join(x["t"] for x in c["words"]))
