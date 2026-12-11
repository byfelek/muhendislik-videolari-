import json, subprocess, sys, soundfile as sf, numpy as np
HF=["node","/home/user/muhendislik-videolari-/.agents/skills/hyperframes/scripts/plugin-cli.mjs"]
# (text, pause_after)
groups=[("AI chips run hotter",0.05),("than ever.",0.25),("A single rack can pull",0.05),("over one hundred kilowatts.",0.25),
("Air alone",0.03),("can't keep up.",0.25),("So we bring liquid",0.05),("straight to the chip.",0.25),
("Cold coolant flows",0.05),("through copper plates,",0.12),("absorbs the heat,",0.12),("and carries it out",0.05),
("to the heat exchanger.",0.25),("Then it cools down",0.05),("and returns.",0.3),("Liquid cooling:",0.2),
("more compute,",0.12),("less energy.",0.0)]
sr=None; out=[]; t=0.35; meta=[]
lead=0.35
for i,(txt,p) in enumerate(groups):
    f=f"/tmp/vo_g{i}.wav"
    subprocess.run(HF+["tts",txt,"--voice","am_michael","--speed","1.32","-o",f,"--json"],check=True,capture_output=True,cwd=".")
    a,sr=sf.read(f)
    if a.ndim>1: a=a.mean(1)
    # trim silence
    thr=0.01; idx=np.where(np.abs(a)>thr)[0]
    a=a[max(0,idx[0]-int(0.02*sr)):idx[-1]+int(0.04*sr)]
    d=len(a)/sr
    words=txt.split(); L=sum(len(w)+1 for w in words); c=t; ws=[]
    for w in words:
        wd=d*(len(w)+1)/L; ws.append({"text":w,"start":round(c,3),"end":round(c+wd,3)}); c+=wd
    meta.append({"text":txt,"start":round(t,3),"end":round(t+d,3),"words":ws})
    out.append(a); out.append(np.zeros(int(p*0.8*sr))); t+=d+p*0.8
full=np.concatenate([np.zeros(int(lead*sr))]+out)
sf.write("assets/voice/vo.wav",full,sr)
json.dump(meta,open("assets/voice/captions.json","w"),indent=1)
print("total",len(full)/sr)
