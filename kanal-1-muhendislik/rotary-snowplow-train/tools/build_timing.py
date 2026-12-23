# Trims dead air between sentences (rate stays +7%), puts the first audible sample at 0.200 s,
# writes assets/voice/vo.wav, words_final.json and data.js (captions + duration).
import json, subprocess, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
AUD0, AUD1 = 0.230, 24.101                       # first/last audible sample in vo.mp3 (silencedetect)
SIL = [(5.0415,5.4775),(9.3016,9.7512),(10.909,11.2307),(14.9473,15.3761),(19.9715,20.3777)]   # sentence / clause pauses
CUTS = [(a+.045, b-.045) for a, b in SIL]        # keep 90 ms of each: one continuous take
LEAD, TAIL = 0.2, 0.5
def m(t): return t - AUD0 + LEAD - sum(min(max(t-a, 0), b-a) for a, b in CUTS)
DUR = round((m(AUD1) + TAIL) * 60) / 60          # voice end + 0.5 s, on a frame
segs = []; p = AUD0 - 0.03
for a, b in CUTS + [(AUD1+0.05, None)]: segs.append((p, a)); p = b
f = "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={b-a-0.004:.4f}:d=0.004[s{i}];" for i, (a, b) in enumerate(segs))
f += "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,adelay={int((LEAD-0.03)*1000)},apad=whole_dur={DUR},aresample=48000[o]"
subprocess.run(["ffmpeg","-v","error","-y","-i",R/"assets/voice/vo.mp3","-filter_complex",f,"-map","[o]","-ac","1","-t",str(DUR),R/"assets/voice/vo.wav"], check=True)
snap = lambda t: next((b for a, b in SIL if a-.05 <= t <= b), t)      # a word cannot start inside a silence
W = [dict(text=w["text"], start=round(max(LEAD-0.05, m(snap(w["start"]))), 3), end=round(m(w["end"]), 3)) for w in json.loads((R/"assets/voice/words.json").read_text())]
toks = (R/"script.txt").read_text().split(); assert len(toks) == len(W)
for w, k in zip(W, toks): w["raw"] = k
(R/"assets/voice/words_final.json").write_text(json.dumps(W, indent=0))
G, g = [], []
SPLIT = [3,2,3,2,3,2, 3,2,2,3,2,1, 2,2,3,3,2,2,2,1, 2,3,3,2,1,1,1,2, 2,2,2,2,2,2,1,1]
i = 0
for n in SPLIT: G.append(W[i:i+n]); i += n
assert i == len(W), (i, len(W))
caps = []
for j, g in enumerate(G):
    end = G[j+1][0]["start"] if j+1 < len(G) else g[-1]["end"]+0.3
    caps.append(dict(start=g[0]["start"], end=round(min(end, g[-1]["end"]+0.35), 3), words=g))
(R/"data.js").write_text("window.DUR=%s;window.CAPS=%s;" % (DUR, json.dumps(caps)))
for c in caps: print(c["start"], c["end"], " ".join(w["raw"] for w in c["words"]))
print("voice audible end", round(m(AUD1), 3))
