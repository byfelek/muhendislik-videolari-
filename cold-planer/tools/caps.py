# Build compositions/captions.html from assets/voice/words.json + script.txt
# Groups of 2-4 words, broken on punctuation; active word -> #38BDF8.
import json, html, re
DUR = 18.5
W = json.load(open("assets/voice/words.json"))
toks = open("script.txt", encoding="utf-8").read().split()
assert len(toks) == len(W), (len(toks), len(W))
groups, cur = [], []
for tok, w in zip(toks, W):
    cur.append({"text": tok, "start": w["start"], "end": w["end"]})
    if re.search(r"[.,?!]$", tok) or len(cur) == 4 or (len(cur) == 3 and len(tok) > 7):
        groups.append(cur); cur = []
if cur: groups.append(cur)
# merge 1-word tails into previous group when it has room
out = []
for g in groups:
    if out and len(g) == 1 and len(out[-1]) < 5 and not re.search(r"[.?!]$", out[-1][-1]["text"]):
        out[-1] += g
    else:
        out.append(g)
divs, js = [], []
for i, g in enumerate(out):
    s = max(0.05, round(g[0]["start"] - 0.06, 3))
    nxt = out[i + 1][0]["start"] - 0.06 if i + 1 < len(out) else DUR - 0.05
    e = round(min(g[-1]["end"] + 0.4, nxt), 3)
    words = " ".join(f'<span id="c{i}w{j}" class="w">{html.escape(w["text"])}</span>' for j, w in enumerate(g))
    divs.append(f'    <div id="cap{i}" class="cap clip" data-start="{s}" data-duration="{round(e - s, 3)}" data-track-index="0"><span id="cap{i}i" class="ci">{words}</span></div>')
    js.append(f'      grp({i}, {s}, {e}, {json.dumps([w["start"] for w in g])});')
tpl = open("tools/caps.tpl", encoding="utf-8").read()
open("compositions/captions.html", "w", encoding="utf-8").write(tpl.replace("%DIVS%", "\n".join(divs)).replace("%JS%", "\n".join(js)).replace("%DUR%", str(DUR)))
print(len(out), "groups:", " | ".join(" ".join(w["text"] for w in g) for g in out))
