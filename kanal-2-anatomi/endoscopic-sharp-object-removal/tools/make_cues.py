# cue list derived from timeline.json (same constants that drive scene.js) -> cues.json
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; TL = json.loads((R/"timeline.json").read_text())
a0,a1 = TL["approach"]; o0,o1 = TL["snare_open"]; c0,c1 = TL["cinch"]; p0,p1 = TL["pull"]; r0,r1 = TL["retract"]; g0,g1 = TL["ghost"]
C = lambda t,ty,d,g,**k: dict(t=round(t,3), type=ty, dur=d, gain_db=g, **k)
cues = [
 C(0.00,"whoosh",1.0,-12, ambience="studio"),          # opening camera push
 C(0.15,"metal_scrape",2.45,-20),                       # scope sliding down the throat
 C(1.30,"whoosh",1.3,-14),                              # camera dive to the stomach
 C(2.55,"hydraulic",0.5,-16),                           # scope stops
 C(3.00,"thud",0.8,-9),                                 # danger beat: pin vs. wall
 C(g0,"metal_scrape",g1-g0,-17),                        # ghost straight pull drags the wall
 C(TL["tear"],"crack",0.9,-7),                          # tear
 C(TL["tear"]+0.12,"liquid",0.9,-16),                   # blood drops
 C(7.90,"whoosh",1.0,-9),                               # punch-in zoom (re-hook)
 C(a0,"hydraulic",a1-a0,-15),                           # scope advances to the pin
 C(o0-0.05,"metal_scrape",o1-o0,-19),                   # snare loop deploying
 C(c0,"snap",0.3,-8),                                   # cinch around the sharp tip
 C(p0,"squelch",p1-p0,-17),                             # tip sliding into the silicone hood
 C(p0+0.05,"metal_scrape",p1-p0-0.2,-21),
 C(p1-0.05,"thud",0.5,-11),                             # tip seated in hood
 C(p1,"ping",1.2,-15),                                  # shielded confirmation
 C(15.80,"whoosh",1.3,-13),                             # camera pulls back
 C(r0,"squelch",r1-r0,-21),                             # scope withdrawing through the esophagus
 C(r0+0.1,"metal_scrape",r1-r0-0.3,-23),
 C(20.20,"whoosh",1.2,-14),                             # camera settles on the exit
]
(R/"cues.json").write_text(json.dumps(cues, indent=1)); print(len(cues), "cues")
