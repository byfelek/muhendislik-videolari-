# Trims dead air between sentences (rate stays +7%), puts the first audible sample at 0.200 s,
# writes assets/voice/vo.wav, words_final.json and data.js (captions + duration).
import json, subprocess, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
AUD0, AUD1 = 0.227, 23.902                       # first/last audible sample in vo.mp3 (silencedetect)
CUTS = [(3.84,4.14),(5.46,5.50),(7.69,7.97),(9.19,9.38),(12.33,12.49),(14.75,15.04),(18.75,18.88),(22.35,22.41)]   # all inside silences
LEAD, TAIL = 0.2, 0.5
def m(t): return t - AUD0 + LEAD - sum(min(max(t-a, 0), b-a) for a, b in CUTS)
DUR = round((m(AUD1) + TAIL) * 60) / 60          # voice end + 0.5 s, on a frame
segs = []; p = AUD0 - 0.03
for a, b in CUTS + [(AUD1+0.05, None)]: segs.append((p, a)); p = b
f = "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={b-a-0.004:.4f}:d=0.004[s{i}];" for i, (a, b) in enumerate(segs))
f += "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,adelay={int((LEAD-0.03)*1000)},apad=whole_dur={DUR},aresample=48000[o]"
subprocess.run(["ffmpeg","-v","error","-y","-i",R/"assets/voice/vo.mp3","-filter_complex",f,"-map","[o]","-ac","1","-t",str(DUR),R/"assets/voice/vo.wav"], check=True)
W = [dict(text=w["text"], start=round(max(LEAD-0.05, m(w["start"])), 3), end=round(m(w["end"]), 3)) for w in json.loads((R/"assets/voice/words.json").read_text())]
toks = (R/"script.txt").read_text().split(); assert len(toks) == len(W)
for w, k in zip(W, toks): w["raw"] = k
(R/"assets/voice/words_final.json").write_text(json.dumps(W, indent=0))
G, g = [], []
SPLIT = [2,2,3,2,2,2, 3,1,3,2,3, 2,2,2,2,2,3,3,3,1, 2,2,2,3,3,2,1,2,2,2,1,2,3]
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
