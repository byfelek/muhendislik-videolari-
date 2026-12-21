import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; TL = json.loads((R/"timeline.json").read_text())
C = lambda t,ty,d,g,**k: dict(t=round(t,3), type=ty, dur=d, gain_db=g, **k)
cues = [
 C(0.00,"whoosh",1.2,-13, ambience="studio"),               # opening camera
 C(0.20,"heartbeat",0.6,-14), C(1.45,"heartbeat",0.6,-14), C(2.70,"heartbeat",0.6,-14), C(3.95,"heartbeat",0.6,-15),
 C(0.35,"squelch",1.1,-22),                                 # window opening (tissue parting)
 C(0.40,"metal_scrape",2.6,-24),                            # catheter sliding in under the skin
 C(2.30,"whoosh",1.0,-14),                                  # camera settles
 C(5.20,"heartbeat",0.6,-15), C(6.45,"heartbeat",0.6,-15),
 C(TL["punch"][0],"whoosh",1.0,-9),                         # punch-in re-hook
 C(TL["thru"][0],"hydraulic",TL["thru"][1]-TL["thru"][0],-19),
 C(9.6,"squelch",1.6,-14), C(10.8,"squelch",1.4,-16),       # catheter piercing the clot
 C(TL["deploy"][0],"snap",0.3,-10),                         # mesh released
 C(TL["deploy"][0]+0.1,"metal_scrape",TL["deploy"][1]-TL["deploy"][0],-19),
 C(TL["grip"][0],"squelch",2.2,-17),                        # mesh gripping the clot
 C(TL["grip"][0]+0.1,"thud",0.6,-12),
 C(TL["pull"][0]-0.1,"whoosh",0.9,-14),
 C(TL["pull"][0],"squelch",TL["pull"][1]-TL["pull"][0],-14),
 C(TL["pull"][0]+0.1,"metal_scrape",TL["pull"][1]-TL["pull"][0]-0.2,-21),
 C(TL["pull"][1]-0.2,"thud",0.5,-10),                       # clot out of the access site
 C(TL["flow"][0],"liquid",TL["flow"][1]-TL["flow"][0]+1.4,-13),  # blood rushing back
 C(TL["flow"][0],"whoosh",1.6,-12),
 C(19.3,"ping",1.4,-16),
 C(19.9,"heartbeat",0.6,-12), C(21.0,"heartbeat",0.6,-12),
]
(R/"cues.json").write_text(json.dumps(cues, indent=1)); print(len(cues),"cues")
