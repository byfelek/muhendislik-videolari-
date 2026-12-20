import json,sys
OFF=float(sys.argv[1]); DUR=sys.argv[2]
w=json.load(open('assets/voice/words.json'))
for x in w: x['start']=round(x['start']+OFF,3); x['end']=round(x['end']+OFF,3)
toks=open('script.txt').read().split(); assert len(toks)==len(w)
groups=[];cur=[]
for i,tk in enumerate(toks):
    cur.append(i)
    if tk[-1] in '.,' or len(cur)>=4: groups.append(cur);cur=[]
if cur: groups.append(cur)
out=[]
for g in groups:
    if len(g)==1 and out and len(out[-1])<4 and toks[out[-1][-1]][-1] not in '.,': out[-1]+=g
    else: out.append(g)
groups=out
html=['<template>','  <style>','    #root { position: absolute; inset: 0; pointer-events: none; }',
'    .cap { position: absolute; left: 48px; width: 840px; top: 1300px; height: 150px; display: flex; align-items: center; justify-content: center; text-align: center; overflow: visible; }',
'    .ci { display: inline-block; max-width: 820px; padding: 12px 24px 14px; border-radius: 18px; background: rgba(0,0,0,0.65); font-family: "Inter", sans-serif; font-weight: 900; font-size: 70px; line-height: 1.08; color: #ffffff; letter-spacing: -0.01em; text-shadow: 0 2px 8px rgba(0,0,0,0.6); }',
'    .w { display: inline-block; margin: 0 0.13em; }','  </style>',
f'  <div id="root" data-composition-id="captions" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">']
js=[]
for gi,g in enumerate(groups):
    s=w[g[0]]['start']; e=(w[groups[gi+1][0]]['start'] if gi+1<len(groups) else w[g[-1]]['end']+0.35)
    if gi+1<len(groups): e=min(e,w[g[-1]]['end']+0.45)
    spans=' '.join(f'<span id="c{gi}w{j}" class="w">{toks[i]}</span>' for j,i in enumerate(g))
    html.append(f'    <div id="cap{gi}" class="cap clip" data-start="{s}" data-duration="{round(e-s,3)}" data-track-index="2"><span id="cap{gi}i" class="ci">{spans}</span></div>')
    js.append(f'      grp({gi},{s},{round(e,3)},{[w[i]["start"] for i in g]});')
html.append('  </div>')
html.append('''  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const fit = (el) => { try { const r = window.__hyperframes.fitTextFontSize(el.textContent, { fontFamily: "Inter", fontWeight: 900, maxWidth: 760, baseFontSize: 70, minFontSize: 44, step: 2 }); if (r && r.fontSize) el.style.fontSize = r.fontSize + "px"; } catch (e) {} };
      function grp(i, s, e, starts) {
        const inner = document.getElementById("cap" + i + "i"); fit(inner);
        tl.fromTo(inner, { opacity: 0, y: 20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.14, ease: "back.out(2)" }, s);
        starts.forEach((ws, j) => {
          const w = "#c" + i + "w" + j;
          tl.fromTo(w, { color: "#ffffff", scale: 1 }, { color: "#38BDF8", scale: 1.08, duration: 0.08, ease: "power2.out" }, ws);
          const next = j + 1 < starts.length ? starts[j + 1] : e - 0.1;
          tl.to(w, { color: "#ffffff", scale: 1, duration: 0.08, ease: "power2.in" }, Math.max(ws + 0.08, next));
        });
        tl.to(inner, { opacity: 0, duration: 0.08, ease: "power2.in" }, e - 0.08);
      }''')
html+=js
html.append(f'''      tl.set({{}}, {{}}, {DUR});
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>''')
open('compositions/captions.html','w').write('\n'.join(html))
print(len(groups),'groups')
