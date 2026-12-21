import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; TL = json.loads((R/"timeline.json").read_text())
C = lambda t,ty,d,g,**k: dict(t=round(t,3), type=ty, dur=d, gain_db=g, **k)
n0,n1 = TL["needle"]; l0,l1 = TL["laser"]; b0,b1 = TL["bulge"]
cues = [
 C(0.00,"whoosh",1.2,-12, ambience="studio"),           # opening
 C(0.20,"thud",0.7,-12), C(1.30,"thud",0.7,-13),        # heartbeat-like throbs, window opens
 C(0.30,"squelch",1.0,-20),
 C(1.50,"whoosh",1.3,-9),                               # dive through the window
 C(2.75,"thud",0.8,-9),                                 # disc pressing the nerve
 C(3.50,"thud",0.6,-14), C(4.70,"thud",0.6,-14), C(5.90,"thud",0.6,-14),
 C(5.80,"crack",0.5,-17),                               # sharp pain sparks
 C(TL["punch"],"whoosh",1.0,-9),
 C(n0-0.2,"whoosh",0.8,-15),
 C(n0,"metal_scrape",n1-n0,-20),                        # needle sliding in
 C(n0+0.1,"squelch",n1-n0-0.3,-17),                     # through tissue
 C(n1-0.05,"thud",0.5,-10),                             # tip seated in the disc
 C(n1+0.2,"ping",1.0,-16),
 C(l0,"snap",0.3,-8), C(l0,"jet",l1-l0,-22),            # laser fires: hiss
 C(l0+0.1,"crack",0.4,-12), C(l0+0.7,"squelch",1.2,-14), C(l0+1.6,"crack",0.4,-13), C(l0+2.2,"squelch",1.4,-15), C(l0+3.2,"crack",0.4,-14),
 C(b0-0.1,"whoosh",1.2,-12),                            # bulge retracts
 C(b0,"squelch",b1-b0,-15),
 C(TL["free"]-0.05,"snap",0.3,-7), C(TL["free"],"ping",1.6,-10),
 C(TL["free"]+0.1,"whoosh",1.8,-12), C(TL["free"]+0.2,"liquid",1.8,-20),
 C(19.9,"ping",1.2,-18),
]
(R/"cues.json").write_text(json.dumps(cues, indent=1)); print(len(cues),"cues")
