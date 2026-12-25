import json
d=json.load(open('assets/voice/timing.json'))['duration']
c=[(0.0,"crack",0.5,-5),(0.0,"squish",0.6,-8),(0.42,"impact",0.45,-7),(0.45,"squish",0.8,-10),
 (1.0,"arc",0.5,-19),(1.8,"arc",0.4,-20),(2.6,"arc",0.4,-21),(1.5,"heartbeat",17.0,-13),
 (3.5,"whoosh",0.7,-11),(4.6,"liquid",2.0,-14),(6.2,"squish",0.5,-13),(6.9,"squish",0.5,-14),(7.6,"squish",0.5,-14),
 (7.75,"whoosh",0.9,-9),(8.85,"whoosh",0.9,-13),(9.6,"liquid",2.2,-13),(11.0,"squish",0.7,-11),
 (11.9,"rumble",5.2,-13),(13.2,"squish",1.0,-10),(14.6,"squish",0.8,-10),(15.9,"squish",0.8,-9),
 (17.15,"crack",0.4,-5),(17.17,"squish",0.9,-5),(17.3,"whoosh",0.6,-10),(17.9,"liquid",1.2,-16),
 (20.1,"whoosh",0.6,-17),(21.05,"whoosh",0.6,-13),(21.65,"crack",0.12,-11)]
json.dump([{"t":t,"type":k,"dur":u,"gain_db":g,**({"ambience":"studio"} if i==0 else {})} for i,(t,k,u,g) in enumerate(c)],open('assets/sfx/cues.json','w'),indent=1)
print(len(c),'cues',d)
