# assembles compositions/stage.html (HyperFrames sub-composition) and dev.html (same markup, plain page) from assets/scene.js
import pathlib, json
R = pathlib.Path(__file__).resolve().parent.parent
L = [  # id, anchor, a, b, x, y, w, title, sub
 ("l1","clot",2.9,6.6,60,520,520,"DEEP VEIN THROMBUS","DVT · BLOCKS BLOOD FLOW"),
 ("l2","vein",4.8,7.0,60,330,560,"EMBOLISM RISK","CLOT CAN TRAVEL TO THE LUNGS"),
 ("l3","cath",9.3,12.8,60,330,520,"MICRO-CATHETER","THREADED THROUGH THE CLOT"),
 ("l4","mesh",13.0,17.7,60,330,540,"WIRE MESH CAGE","SELF-EXPANDING · NITINOL"),
 ("l5","clot",15.9,17.7,60,520,500,"CLOT CAPTURED","MESH GRIPS TIGHTLY"),
 ("l6","artery",14.9,17.5,60,880,600,"RUBY ARTERY · GOLD NERVE","UNHARMED"),
 ("l7","flow",19.4,21.6,60,330,560,"FLOW RESTORED","HEALTHY CIRCULATION"),
 ("l8","clotOut",19.0,21.0,60,520,520,"CLOT REMOVED","THROUGH THE ACCESS SITE"),
]
lab = ""
for i,a,s,e,x,y,w,t,sub in L:
    lab += f'<div id="{i}" class="lb" data-anchor="{a}" data-a="{s}" data-b="{e}" data-x="{x}" data-y="{y}" data-w="{w}" style="left:{x}px;top:{y}px;width:{w}px"><b>{t}</b><span>{sub}</span></div>\n'
    lab += f'<svg class="ln" width="1080" height="1920" style="opacity:0"></svg>\n'
svgs = "".join(f'<line id="{i}-ln" x1="0" y1="0" x2="0" y2="0"/><circle id="{i}-dot" cx="0" cy="0" r="7"/>' for i,*_ in L)
css = """#stage-ui{position:absolute;inset:0;pointer-events:none}
#stage-canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
#stage-svg{position:absolute;left:0;top:0;width:1080px;height:1920px}
#stage-svg line{stroke:#38BDF8;stroke-width:2.4}#stage-svg circle{fill:#38BDF8;stroke:rgba(56,189,248,.5);stroke-width:3}
.lb{position:absolute;box-sizing:border-box;height:96px;padding:12px 22px;border:2px solid #38BDF8;border-radius:10px;background:rgba(5,11,24,.78);color:#fff;font-family:Inter,sans-serif;opacity:0}
.lb b{display:block;font-weight:800;font-size:34px;line-height:40px;white-space:nowrap}
.lb span{display:block;font-family:'JetBrains Mono',monospace;font-size:21px;color:#7fd8ff;margin-top:6px;white-space:nowrap}"""
body = f'<canvas id="stage-canvas" width="1080" height="1920" data-layout-ignore></canvas>\n<svg id="stage-svg" viewBox="0 0 1080 1920" data-layout-ignore>{svgs}</svg>\n<div id="stage-ui" data-layout-ignore>\n' + "".join(f'<div id="{i}" class="lb" data-anchor="{a}" data-a="{s}" data-b="{e}" data-x="{x}" data-y="{y}" data-w="{w}" style="left:{x}px;top:{y}px;width:{w}px"><b>{t}</b><span>{sub}</span></div>\n' for i,a,s,e,x,y,w,t,sub in L) + '</div>'
scene = (R/"assets/scene.js").read_text()
tl = (R/"assets/timeline.js").read_text()
stage = f"""<template>
  <style>#root{{position:absolute;inset:0;background:#04070b}}{css}</style>
  <div id="root" data-composition-id="stage" data-start="0" data-duration="22" data-width="1080" data-height="1920">
{body}
  </div>
  <script>{tl}
{scene}</script>
</template>
"""
(R/"compositions/stage.html").write_text(stage)
dev = f"""<!doctype html><html><head><meta charset=utf-8><style>html,body{{margin:0;background:#000;width:1080px;height:1920px;overflow:hidden}}#root{{position:relative;width:1080px;height:1920px}}{css}</style>
<script src="assets/lib/gsap.min.js"></script><script src="assets/lib/three.min.js"></script></head><body><div id="root">{body}</div>
<script>window.__timelines={{}};{tl}
{scene}</script></body></html>"""
(R/"dev.html").write_text(dev)
print("built")
