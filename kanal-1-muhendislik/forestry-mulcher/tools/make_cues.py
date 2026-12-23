# Cue list: every t is an animation key from scene.js; tooth strikes and shear-bar hits come from the scene itself (events.json).
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; ev = json.loads((R/"events.json").read_text())
C = [("e_engine",0,7.6,-17),("drum",0,3.7,-13),("shred",0,3.55,-6),("crack",.02,.5,-8),("whoosh",3.2,1.0,-10),
 ("e_engine",3.62,3.9,-13),("drum",3.62,3.8,-16),("shred",3.7,3.4,-13),("whoosh",7.0,1.1,-11),
 ("riser",7.05,.55,-15),("xray",7.6,.9,-9),("servo",8.6,.6,-18),("pump",8.6,1.7,-12),("oil",8.7,1.5,-18),("whoosh",8.55,.7,-15),
 ("whoosh",10.05,.7,-14),("belt",10.1,1.6,-12),("whoosh",11.45,.7,-14),("spinup",11.6,2.15,-8),("whoosh",13.4,.85,-11),
 ("shred",17.3,.75,-9),("whoosh",17.3,.8,-14),("crumple",17.85,.9,-12),("shred",17.9,.8,-10),("drum",17.4,3.7,-17),
 ("whoosh",18.7,.65,-14),("whoosh",20.8,1.1,-11),("xray",21.4,.7,-15),("e_engine",21.0,1.93,-14),("shred",21.2,1.6,-17),("clunk",22.25,.4,-12)]
Q = [dict(t=t,type=n,dur=d,gain_db=v) for n,t,d,v in C]
last = -1
for t in ev["strike"]:
    if t-last > .05: Q.append(dict(t=round(t,3),type="strike",dur=.16,gain_db=-8)); last = t
last = -1
for t in ev["hits"]:
    if t-last > .07 and 18.7 < t < 21.1: Q.append(dict(t=round(t,3),type="ping",dur=.2,gain_db=-13)); last = t
(R/"cues.json").write_text(json.dumps(Q, indent=0)); print(len(Q), "cues")
