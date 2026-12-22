# Cue list: every t is an animation key from scene.js (motion tables), not an ear estimate.
import json, pathlib
HIT = 1.9
C = [
 ("servo",0.0,.62,-16),("suction",.80,.28,-15),("clunk",.80,.2,-16),("servo",.90,.5,-18),
 ("ram_down",1.18,.72,-9),("slam",HIT,1.2,-6),("crunch",HIT,.3,-15),("release",2.35,.9,-13),
 ("whoosh",2.5,.9,-15),("shimmer",3.7,1.1,-20),
 ("alarm",5.7,.4,-23),("crumple",5.75,.65,-16),("tear",6.75,.45,-13),
 ("riser",7.25,.75,-13),("xray",7.95,.85,-14),("ram_down",8.12,.30,-18),("slam",8.42,.6,-13),("tear",8.42,.3,-17),("crumple",9.02,.5,-11),("release",9.55,.6,-17),
 ("whoosh",9.8,1.0,-14),("oil",10.6,2.0,-17),("pump",12.2,2.8,-13),("ram_down",12.55,1.0,-15),("whoosh",12.7,.95,-16),
 ("clamp",13.55,.5,-7),("stretch",13.6,1.35,-15),("gas",14.15,.9,-17),("clunk",14.95,.35,-10),
 ("gas",15.2,1.3,-14),("release",15.2,1.2,-16),("xray",15.95,.7,-13),
 ("servo",16.4,.7,-18),("suction",17.2,.28,-15),("servo",17.3,.8,-18),("trim",17.95,.72,-18),("whoosh",18.0,.9,-16),("shimmer",18.75,1.2,-18),
 ("servo",20.0,.72,-18),("clunk",20.75,.35,-9),("release",20.75,.3,-20),("servo",20.9,1.1,-17)]
R = pathlib.Path(__file__).resolve().parent.parent
(R/"cues.json").write_text(json.dumps([dict(t=t,type=n,dur=d,gain_db=v) for n,t,d,v in C], indent=0)); print(len(C), "cues")
