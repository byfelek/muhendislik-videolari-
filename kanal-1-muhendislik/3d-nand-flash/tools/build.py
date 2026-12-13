# tools/build.py — groups edge-tts word timings into caption groups and injects timeline + captions into index.html
import json, re, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
T = json.loads((root / "tools/timeline.json").read_text())
words = json.loads((root / "assets/voice/words.json").read_text())
toks = (root / "assets/voice/script.txt").read_text().split()
assert len(toks) == len(words), (len(toks), len(words))
WEAK = {"a", "the", "to", "of", "by", "in", "with", "that", "your", "its", "and", "how", "does"}
items, clauses, cur = [], [], []
for tok, w in zip(toks, words):
    clean = re.sub(r"[.,:;!]", "", tok)
    cur.append({"text": html.escape(clean), "start": w["start"], "end": w["end"]})
    if re.search(r"[.,:;!?]$", tok): clauses.append(cur); cur = []
if cur: clauses.append(cur)
groups = []
for c in clauses:                      # split each clause into balanced chunks of <= 4 words
    n = len(c); k = -(-n // 4); size = [n // k + (1 if i < n % k else 0) for i in range(k)]
    cuts, pos = [], 0
    for sz in size[:-1]:
        pos += sz
        while c[pos - 1]["text"].lower() in WEAK and pos - 1 > (cuts[-1] if cuts else 0) + 1: pos -= 1     # never end a line on a weak word
        cuts.append(pos)
    prev = 0
    for q in cuts + [n]:
        if q > prev: groups.append(c[prev:q]); prev = q
caps = []
for i, g in enumerate(groups):
    s = round(g[0]["start"] - 0.05, 3)
    nxt = groups[i + 1][0]["start"] - 0.05 if i + 1 < len(groups) else T["D"]
    e = round(min(g[-1]["end"] + 0.45, nxt), 3)
    caps.append({"s": s, "e": e, "words": g})
tpl = (root / "index.tpl.html").read_text()
(root / "index.html").write_text(tpl.replace("%TIMELINE%", json.dumps(T)).replace("%CAPS%", json.dumps(caps)))
print(len(caps), "caption groups")
for c in caps: print(c["s"], " ".join(w["text"] for w in c["words"]))
