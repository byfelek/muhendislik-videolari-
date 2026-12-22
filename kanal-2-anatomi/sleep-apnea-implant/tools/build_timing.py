# One continuous take (no cuts, rate +7%): first audible sample at 0.200 s, video ends ~0.5 s after the last word.
import json, subprocess, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; AUD0, AUD1, LEAD, DUR = .2273, 21.4931, .2, 22.0
off = LEAD - AUD0
subprocess.run(["ffmpeg","-v","error","-y","-ss",str(-off),"-i",R/"assets/voice/vo.mp3","-af",f"aresample=48000,apad=whole_dur={DUR}","-ac","1","-t",str(DUR),R/"assets/voice/vo.wav"], check=True)
raw = (R/"script.txt").read_text().split(); W = json.loads((R/"assets/voice/words.json").read_text()); assert len(raw) == len(W)
W = [dict(raw=k, start=round(max(.15, w["start"]+off), 3), end=round(w["end"]+off, 3)) for k, w in zip(raw, W)]
(R/"assets/voice/words_final.json").write_text(json.dumps(W, indent=0))
SPLIT = [3,2,3,2,2,2,2,2,2, 3,3,3,2,2,2,2,2,3,4,3,2, 1,2,2,3,3,2,3]
SPLIT = SPLIT if sum(SPLIT) == len(W) else None
if SPLIT is None: print("split mismatch"); SPLIT = [3]*(len(W)//3)+([len(W)%3] if len(W)%3 else [])
G = []; i = 0
for n in SPLIT: G.append(W[i:i+n]); i += n
caps = [dict(start=g[0]["start"], end=round(min(G[j+1][0]["start"] if j+1 < len(G) else 99, g[-1]["end"]+.35), 3), words=g) for j, g in enumerate(G)]
(R/"data.js").write_text("window.DUR=%s;window.CAPS=%s;" % (DUR, json.dumps(caps)))
for c in caps: print(c["start"], " ".join(w["raw"] for w in c["words"]))
print("voice ends", round(AUD1+off, 3))
