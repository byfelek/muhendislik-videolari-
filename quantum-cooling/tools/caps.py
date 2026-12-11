"""Build compositions/captions.html from assets/voice/words.json + script.txt.
Standard: thick white words centred on screen, the spoken word glows #38BDF8."""
import json, html, sys
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 20.0
W = json.load(open("assets/voice/words.json"))
toks = open("assets/voice/script.txt").read().split()
assert len(toks) == len(W), (len(toks), len(W))
# group: split into clauses at punctuation, then into balanced 1-3 word chunks
groups, clause = [], []
for i, t in enumerate(toks):
    clause.append(i)
    if t[-1] in ".,:;!?" or i == len(toks) - 1:
        n = len(clause); k = max(1, round(n / 2.3)); base, extra = divmod(n, k); p = 0
        for c in range(k):
            m = base + (1 if c < extra else 0); groups.append(clause[p:p + m]); p += m
        clause = []
divs, js = [], []
for gi, g in enumerate(groups):
    s = round(max(0.0, W[g[0]]["start"] - 0.06), 3)
    e = round(W[groups[gi + 1][0]]["start"] - 0.06 if gi + 1 < len(groups) else min(DUR - 0.05, W[g[-1]]["end"] + 0.6), 3)
    spans = " ".join(f'<span id="c{gi}w{k}" class="w">{html.escape(toks[j])}</span>' for k, j in enumerate(g))
    divs.append(f'    <div id="cap{gi}" class="cap clip" data-start="{s}" data-duration="{round(e - s, 3)}" data-track-index="2"><span id="cap{gi}i" class="ci">{spans}</span></div>')
    js.append(f'      grp({gi},{s},{e},{json.dumps([W[j]["start"] for j in g])});')
tpl = open("tools/caps.tpl").read()
open("compositions/captions.html", "w").write(tpl.replace("%DIVS%", "\n".join(divs)).replace("%JS%", "\n".join(js)).replace("%DUR%", str(DUR)))
print(len(groups), "groups:", [" ".join(toks[j] for j in g) for g in groups])
