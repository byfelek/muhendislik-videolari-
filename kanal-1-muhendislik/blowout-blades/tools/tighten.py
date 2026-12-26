# Shortens pauses (speech speed untouched), places the voice at 0.1 s, shifts word timings.
import json, subprocess, numpy as np, wave
SR=48000; KEEP=0.11
raw=subprocess.run(["ffmpeg","-v","error","-i","assets/voice/vo.mp3","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
a=np.frombuffer(raw,"<i2"); w=json.load(open("assets/voice/words.json"))
cuts=[(x["end"]+KEEP*.6, w[i+1]["start"]-KEEP*.4) for i,x in enumerate(w[:-1]) if w[i+1]["start"]-x["end"]>KEEP+.02]
keep=[]; p=0
for s,e in cuts: keep.append(a[p:int(s*SR)]); p=int(e*SR)
keep.append(a[p:int((w[-1]["end"]+.08)*SR)])
def shift(t): return round(t-sum(min(e,t)-s for s,e in cuts if t>s),3)
nw=[{"text":tok,"start":shift(x["start"]),"end":shift(x["end"])} for x,tok in zip(w,open("assets/script.txt").read().replace("In 2010,","In_2010,").replace("87 days.","87_days.").split())]
for x in nw: x["text"]=x["text"].replace("_"," ")
assert len(nw)==len(w), (len(nw),len(w))
dur=round(round((nw[-1]["end"]+0.55)*60)/60,4)
json.dump({"duration":dur,"words":nw},open("assets/voice/timing.json","w"),indent=1)
with wave.open("assets/voice/vo.wav","wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.concatenate(keep).tobytes())
print("duration",dur); print(" | ".join(f"{i}:{x['text']} {x['start']}" for i,x in enumerate(nw)))
