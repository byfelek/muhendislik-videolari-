# Groups edge-tts WordBoundary timings into 2-4 word caption groups (breaks on punctuation).
# usage: python tools/build_caps.py  -> assets/voice/captions.js
import json, re, pathlib
words = json.load(open("assets/voice/words.json"))
toks = pathlib.Path("assets/voice/script.txt").read_text().split()
assert len(toks) == len(words), (len(toks), len(words))
clauses, cur = [], []
for tok, w in zip(toks, words):
    cur.append({"t": tok, "s": w["start"], "e": w["end"]})
    if re.search(r"[.,!?;:]$", tok): clauses.append(cur); cur = []
if cur: clauses.append(cur)
out = []
for c in clauses:                      # split each clause into balanced groups of <= 4 words
    k = -(-len(c) // 4); base, extra = divmod(len(c), k); i = 0
    for j in range(k):
        n = base + (1 if j < extra else 0); out.append(c[i:i+n]); i += n
for g in out:
    for w in g: w["t"] = w["t"].rstrip(",.")
pathlib.Path("assets/voice/captions.js").write_text("window.CAPS=" + json.dumps(out) + ";")
for g in out: print(round(g[0]["s"], 2), " ".join(w["t"] for w in g))
