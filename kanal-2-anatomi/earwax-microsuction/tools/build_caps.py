# words.json (+offset) -> compositions/captions.html (2-4 word groups, break on punctuation)
import json, html, re
OFF = 1.7; DUR = 22.0
W = json.load(open("assets/voice/words.json"))
for w in W: w["start"] = round(w["start"]+OFF,3); w["end"] = round(w["end"]+OFF,3)
groups = []; cur = []
for i, w in enumerate(W):
    cur.append(w)
    end_p = i in (15,27,30,37,49,53)
    if len(cur) >= 3 or end_p or (len(cur) == 3 and i+1 < len(W) and len(W)-i > 2 and False):
        groups.append(cur); cur = []
if cur: groups.append(cur)
# merge 1-word groups into previous when < 5 words total would be fine; keep simple
divs = []; js = []
for i, g in enumerate(groups):
    s = round(g[0]["start"]-0.05, 3)
    e = round(groups[i+1][0]["start"]-0.05, 3) if i+1 < len(groups) else round(g[-1]["end"]+0.45, 3)
    e = min(e, round(g[-1]["end"]+0.45, 3)) if i+1 < len(groups) else e
    words = "".join(f'<span id="c{i}w{j}" class="w">{html.escape(w["text"])}</span> ' for j, w in enumerate(g))
    divs.append(f'    <div id="cap{i}" class="cap clip" data-start="{s}" data-duration="{round(e-s,3)}" data-track-index="2"><span id="cap{i}i" class="ci">{words.strip()}</span></div>')
    js.append(f'      grp({i},{s},{e},{json.dumps([w["start"] for w in g])});')
tpl = open("tools/caps.tpl").read()
open("compositions/captions.html", "w").write(tpl.replace("%DIVS%", "\n".join(divs)).replace("%JS%", "\n".join(js)))
print(len(groups), "caption groups")
