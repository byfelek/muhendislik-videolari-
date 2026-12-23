# Cue list: every t is an animation key from scene.js. Blade chops follow the wheel speed (12 blades, slow motion x0.34).
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
C = [("e_engine",0,3.3,-15),("drum",0,3.2,-15),("blast",0,3.3,-10),("crunch",.25,.6,-5),("shred",.25,2.95,-8),("whoosh",2.75,.65,-9),
 ("e_engine",3.05,4.3,-18),("blast",3.05,4.2,-17),("shred",3.95,2.05,-12),("crumple",5.5,.6,-12),("slam",6.16,.9,-5),("tear",6.44,.55,-10),("ping",6.46,.2,-10),("ping",6.55,.2,-11),("ping",6.66,.2,-9),("slam",6.8,.8,-7),("whoosh",6.85,.65,-9),
 ("blast",7.15,1.1,-15),("riser",7.4,.55,-14),("xray",7.95,1.0,-8),("e_engine",9.0,3.1,-12),("whoosh",9.95,.7,-14),("whoosh",11.0,.6,-14),("gears",11.0,1.2,-10),("whoosh",11.85,.65,-12),("spinup",12.0,1.9,-13),
 ("whoosh",13.85,.7,-13),("shred",14.3,1.5,-13),("whoosh",15.5,.7,-13),("xray",15.95,.6,-15),("spinup",16.2,2.4,-9),("drum",16.2,2.5,-17),("whoosh",18.0,.75,-11),
 ("blast",18.7,4.28,-8),("whoosh",19.3,.8,-10),("e_engine",19.4,3.58,-17),("shred",19.6,3.38,-18),("whoosh",21.0,.8,-13),("servo",21.35,.7,-13),("clunk",22.05,.3,-12),("servo",22.1,.6,-15)]
Q = [dict(t=t, type=n, dur=d, gain_db=v) for n, t, d, v in C]
t = 14.35
while t < 15.6: Q.append(dict(t=round(t, 3), type="strike", dur=.16, gain_db=-10)); t += (6.28318/12) / (26*.64*.32258*.35)
(R/"cues.json").write_text(json.dumps(Q, indent=0)); print(len(Q), "cues")
