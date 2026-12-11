import json, html
G=json.load(open("assets/voice/captions.json"))
divs=[];js=[]
for i,g in enumerate(G):
    s=max(0.15,round(g["start"]-0.08,3))
    nxt=G[i+1]["start"]-0.08 if i+1<len(G) else 20.0
    e=min(g["end"]+0.35,nxt) if i+1<len(G) else 19.9
    d=round(e-s,3)
    words="".join(f'<span id="c{i}w{j}" class="w">{html.escape(w["text"])}</span> ' for j,w in enumerate(g["words"]))
    divs.append(f'    <div id="cap{i}" class="cap clip" data-start="{s}" data-duration="{d}" data-track-index="2"><span id="cap{i}i" class="ci">{words.strip()}</span></div>')
    js.append(f'      grp({i},{s},{round(e,3)},{json.dumps([w["start"] for w in g["words"]])});')
tpl=open("tools/caps.tpl").read()
open("compositions/captions.html","w").write(tpl.replace("%DIVS%","\n".join(divs)).replace("%JS%","\n".join(js)))
