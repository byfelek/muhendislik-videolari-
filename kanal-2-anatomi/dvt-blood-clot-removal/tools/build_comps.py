import json, pathlib, html
R = pathlib.Path(__file__).resolve().parent.parent
caps = json.loads((R/"captions.json").read_text())
divs = []; js = []
for i, g in enumerate(caps):
    ws = "".join(f'<span id="c{i}w{j}" class="w">{html.escape(w["t"])}</span> ' for j, w in enumerate(g["words"]))
    dur = round(g["end"] - g["start"], 3)
    divs.append(f'    <div id="cap{i}" class="cap clip" data-start="{g["start"]}" data-duration="{dur}" data-track-index="2"><span id="cap{i}i" class="ci">{ws.strip()}</span></div>')
    js.append(f'      grp({i},{g["start"]},{g["end"]},{json.dumps([w["s"] for w in g["words"]])});')
cap = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 70px; width: 800px; top: 1290px; height: 190px; display: flex; align-items: center; justify-content: center; text-align: center; }}
    .ci {{ display: inline-block; max-width: 800px; padding: 12px 28px 14px; border-radius: 22px; background: rgba(0,0,0,0.58); font-family: "Inter", sans-serif; font-weight: 900; font-size: 68px; line-height: 1.12; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,0.6); }}
    .w {{ display: inline-block; margin: 0 0.12em; }}
  </style>
  <div id="root" data-composition-id="captions" data-start="0" data-duration="22" data-width="1080" data-height="1920">
{chr(10).join(divs)}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      function grp(i, s, e, starts) {{
        const inner = document.getElementById("cap" + i + "i");
        tl.fromTo(inner, {{ opacity: 0, y: 18, scale: 0.95 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.14, ease: "back.out(2)" }}, s);
        starts.forEach((ws, j) => {{
          const w = "#c" + i + "w" + j;
          tl.fromTo(w, {{ color: "#ffffff", scale: 1 }}, {{ color: "#38BDF8", scale: 1.08, duration: 0.08, ease: "power2.out" }}, ws);
          const next = j + 1 < starts.length ? starts[j + 1] : e - 0.1;
          tl.to(w, {{ color: "#ffffff", scale: 1, duration: 0.08, ease: "power2.in" }}, Math.max(ws + 0.08, next));
        }});
        tl.to(inner, {{ opacity: 0, duration: 0.08, ease: "power2.in" }}, e - 0.09);
      }}
{chr(10).join(js)}
      tl.set({{}}, {{}}, 22);
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
"""
(R/"compositions/captions.html").write_text(cap)
ov = """<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; font-family: "Inter", sans-serif; text-align: center; color: #fff; }
    .t { position: absolute; left: 110px; width: 760px; text-shadow: 0 4px 22px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9); font-weight: 900; line-height: 1.04; }
    .k { font-size: 36px; letter-spacing: 0.16em; color: #7fd8ff; font-weight: 800; }
    .big { font-size: 84px; }
    .red { color: #ff5a4d; }
    .legal { position: absolute; left: 0; width: 940px; top: 1500px; text-align: center; }
    .legal span { display: inline-block; padding: 12px 26px; border-radius: 16px; background: rgba(0,0,0,0.62); font-weight: 600; font-size: 34px; color: #e8f4ff; }
  </style>
  <div id="root" data-composition-id="overlay" data-start="0" data-duration="22" data-width="1080" data-height="1920">
    <div id="hook" class="t clip" data-start="0.1" data-duration="2.7" data-track-index="3" style="top: 250px"><div id="hk" class="k">A CLOT HIDING IN YOUR LEG</div><div id="hb" class="big" style="margin-top: 18px">COULD STOP<br><span class="red">YOUR BREATHING</span></div></div>
    <div id="rehook" class="t clip" data-start="7.95" data-duration="1.25" data-track-index="3" style="top: 320px"><div id="rb" style="font-size: 70px">BUT HOW DO YOU<br><span class="red">GRAB A CLOT</span><br>INSIDE A VEIN?</div></div>
    <div id="legal" class="legal clip" data-start="20.5" data-duration="1.5" data-track-index="3"><span id="legal-t">Educational 3D animation — not medical advice.</span></div>
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#hb", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2)" }, 0.1);
      tl.fromTo("#hk", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.25 }, 0.1);
      tl.to("#hook", { opacity: 0, duration: 0.25 }, 2.55);
      tl.fromTo("#rb", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, 7.95);
      tl.to("#rehook", { opacity: 0, duration: 0.2 }, 9.0);
      tl.fromTo("#legal-t", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 20.5);
      tl.set({}, {}, 22);
      window.__timelines["overlay"] = tl;
    })();
  </script>
</template>
"""
(R/"compositions/overlay.html").write_text(ov)
idx = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/three.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #04070b; }
      #root { position: relative; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="22" data-width="1080" data-height="1920">
      <div id="stage" data-composition-id="stage" data-composition-src="compositions/stage.html" data-start="0" data-duration="22" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 1"></div>
      <div id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="22" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 2"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="22" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 3"></div>
      <audio id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="22" data-track-index="4" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
"""
(R/"index.html").write_text(idx)
print("comps built")
