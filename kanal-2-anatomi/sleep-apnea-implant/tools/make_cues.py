# Cue list: every t is an animation key from scene.js (motion tables), not an ear estimate.
import json, pathlib
C = [
 ("breath",0.0,.8,-13),("snore",.55,.85,-12),("gulp",1.38,.35,-5),("beep",1.42,.13,-20),("beep",1.72,.13,-20),
 ("breath",2.0,.7,-17),("snore",2.7,.85,-14),("gulp",3.52,.35,-6),
 ("heart",3.9,.5,-11),("heart",4.75,.5,-11),("heart",5.55,.5,-10),("beep",4.1,.13,-23),("beep",5.1,.13,-23),("choke",5.0,.5,-16),("choke",5.7,.5,-16),
 ("jolt",6.1,.7,-8),("heart",6.75,.5,-11),("riser",7.2,.8,-15),
 ("whoosh",7.45,.4,-14),("clunk",8.0,.3,-10),("zap",8.45,.2,-14),("whoosh",8.9,.75,-14),
 ("wet",9.3,.8,-17),("clamp",10.12,.35,-9),("shimmer",10.15,.8,-21),("trim",10.3,.6,-25),("whoosh",10.3,.6,-19),
 ("ping",11.15,.3,-14),("ping",11.45,.3,-17),("ping",11.95,.3,-14),("ping",12.25,.3,-17),("breath",11.15,.72,-17),("breath",11.95,.72,-17),
 ("zap",12.85,.25,-12),("pulse",12.85,2.15,-18),("zap",15.05,.2,-14),("zap",15.35,.2,-15),("zap",15.65,.2,-15),
 ("stretch",16.05,.6,-15),("wet",16.05,.6,-12),("gulp",16.5,.3,-10),("breath",16.5,1.5,-10),("whoosh",17.7,1.3,-15),
 ("breath",18.2,1.7,-13),("shimmer",19.0,1.5,-19),("breath",20.2,1.75,-13)]
R = pathlib.Path(__file__).resolve().parent.parent
(R/"cues.json").write_text(json.dumps([dict(t=t,type=n,dur=d,gain_db=v) for n,t,d,v in C], indent=0)); print(len(C), "cues")

