# Cue list: every t is an animation key from scene.js (scissor keys SN, strip pose, applicator keys, seal), not an ear estimate.
import json, pathlib
C = [("snip",.0,.42,-8),("snip",.60,.42,-7),("snip",1.10,.40,-7),("snip",1.52,.34,-7),("servo",.95,.01,-60),
 ("clunk",1.68,.18,-15),("wetpull",1.78,1.1,-7),("pop",2.12,.25,-9),("whoosh",2.35,.75,-13),("whoosh",2.95,.5,-11),
 ("grow",3.3,1.0,-21),("pierce",5.1,1.3,-10),("throb",5.9,4.8,-9),("zap",6.6,1.3,-16),("riser",7.4,.6,-14),("slam",8.0,.9,-10),("whoosh",7.95,.8,-11),
 ("zap",8.2,2.4,-15),("whoosh",8.3,.55,-17),("oil",10.8,2.3,-22),("dab",13.2,.25,-8),*[("dab",round(13.2+k*.8976,3),.22,-12) for k in range(1,4)],("sizzle",13.3,2.9,-19),
 ("whoosh",16.15,.8,-15),("xray",16.3,1.3,-14),("shimmer",17.45,1.1,-14),("whoosh",17.6,1.4,-13),("grow",18.0,2.7,-17),("shimmer",20.4,1.4,-18)]
R = pathlib.Path(__file__).resolve().parent.parent
Q = [dict(t=t,type=n,dur=d,gain_db=v) for n,t,d,v in C if v > -50]
(R/"cues.json").write_text(json.dumps(Q, indent=0)); print(len(Q), "cues")
