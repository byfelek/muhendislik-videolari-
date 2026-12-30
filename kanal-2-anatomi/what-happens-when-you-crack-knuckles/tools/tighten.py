# Shortens inter-sentence silences (speed untouched), places the voice at 0.2 s, shifts word timings.
import json, subprocess, numpy as np, wave
SR=48000; KEEP=0.04; START=0.2
raw=subprocess.run(["ffmpeg","-v","error","-i","assets/voice/vo.mp3","-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
a=np.frombuffer(raw,"<i2")
w=json.load(open("assets/voice/words.json"))
# cut long sentence pauses; a short beat stays, and a longer one after "opens." for the joint pop
toks=open("assets/script.txt").read().split()
cuts=[]
for i,x in enumerate(w[:-1]):
    if toks[i].endswith("."):
        keep_=0.55 if toks[i]=="opens." else 0.16
        if w[i+1]["start"]-x["end"]>keep_: cuts.append((x["end"]+keep_/2, w[i+1]["start"]-keep_/2))
for s,e in cuts:
    seg=a[int(s*SR):int(e*SR)]; print("cut %.3f-%.3f peak %d"%(s,e,np.abs(seg).max()))
keep=[];p=int(w[0]["start"]*SR)
for s,e in cuts: keep.append(a[p:int(s*SR)]); p=int(e*SR)
keep.append(a[p:int((w[-1]["end"]+0.06)*SR)])
out=np.concatenate([np.zeros(int(START*SR),"<i2")]+keep)
def shift(t): return round(START+t-w[0]["start"]-sum(e-s for s,e in cuts if t>=e),3)
nw=[{"text":x["text"],"start":shift(x["start"]),"end":shift(x["end"])} for x in w]
# punctuation from the script, for caption grouping
for x,tok in zip(nw,open("assets/script.txt").read().split()): x["text"]=tok
dur=round(nw[-1]["end"]+0.5,3); dur=round(round(dur*60)/60,4)
json.dump({"duration":dur,"words":nw},open("assets/voice/timing.json","w"),indent=1)
with wave.open("assets/voice/vo.wav","wb") as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(out.tobytes())
print("duration",dur)
