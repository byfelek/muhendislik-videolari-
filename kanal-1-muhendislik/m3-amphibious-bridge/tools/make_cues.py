import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; TL = json.loads((R/"timeline.json").read_text())
C = lambda t,ty,d,g,**k: dict(t=round(t,3), type=ty, dur=d, gain_db=g, **k)
w0, w1 = TL["wheels"]; j0, j1 = TL["jets"]
cues = [
 C(0.00,"whoosh",1.4,-12, ambience="field"),            # opening
 C(0.05,"jet",2.6,-27),                                 # diesel engine rumble approach
 C(2.35,"liquid",1.6,-12), C(2.40,"whoosh",0.9,-14),    # bow enters the river
 C(2.85,"thud",0.6,-9),                                 # hull drops in
 C(3.30,"whoosh",0.8,-11),                              # scene cut
 C(3.60,"hydraulic",1.8,-14),                           # pontoons unfold
 C(5.35,"thud",0.7,-8),                                 # pontoon locks flat
 C(5.55,"liquid",1.8,-18),
 C(6.40,"hydraulic",1.6,-17),                           # hydraulic arms
 C(TL["xray"],"whoosh",1.0,-9),                         # x-ray dive
 C(8.30,"hydraulic",1.6,-13), C(9.9,"thud",0.5,-11),
 C(TL["b_end"],"whoosh",0.9,-12),
 C(w0-0.05,"hydraulic",w1-w0+0.1,-12),                  # wheels retract
 C(w1+0.05,"thud",0.6,-8),
 C(j0-0.1,"metal_scrape",1.2,-20),                      # nozzles swivel
 C(j0,"jet",j1-j0+0.9,-13),                             # water jets
 C(j0+0.2,"liquid",j1-j0,-17),
 C(TL["c_end"],"whoosh",1.0,-10),
 C(15.15,"jet",1.0,-18), C(15.6,"liquid",1.2,-18),      # rigs approach
 C(TL["lock1"]-0.05,"snap",0.4,-5), C(TL["lock1"]+0.02,"thud",0.7,-7),
 C(TL["lock1"]+0.1,"metal_scrape",0.5,-17),
 C(TL["lock2"]-0.05,"snap",0.4,-5), C(TL["lock2"]+0.02,"thud",0.7,-7),
 C(TL["lock2"]+0.1,"metal_scrape",0.5,-17),
 C(17.6,"hydraulic",1.0,-16), C(18.0,"ping",1.3,-16),   # ramps drop, deck lights
 C(18.85,"whoosh",1.2,-12),
 C(19.3,"jet",3.8,-21),                                 # tank engine
 C(19.6,"thud",0.5,-12), C(20.2,"thud",0.5,-13), C(20.8,"thud",0.5,-13), C(21.4,"thud",0.5,-13), C(22.0,"thud",0.5,-13), C(22.6,"thud",0.5,-14),
 C(20.3,"metal_scrape",2.8,-24),                        # tracks on the deck
 C(22.9,"ping",1.2,-15),
]
(R/"cues.json").write_text(json.dumps(cues, indent=1)); print(len(cues),"cues")
