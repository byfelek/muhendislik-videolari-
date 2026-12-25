import json
d=json.load(open('assets/voice/timing.json'))['duration']
c=[(0.0,"arc",3.0,-7),(0.0,"rumble",d,-19),(1.05,"crack",0.4,-13),(2.1,"crack",0.4,-13),
 (2.92,"whoosh",0.45,-9),(3.0,"rumble",4.4,-11),
 (3.55,"impact",0.55,-4),(3.55,"metal_scrape",0.35,-13),(4.6,"impact",0.55,-4),(4.6,"metal_scrape",0.35,-13),
 (5.65,"impact",0.55,-4),(6.7,"impact",0.6,-4),(6.72,"crack",0.9,-4),
 (7.35,"whoosh",0.5,-9),(8.0,"impact",0.8,-9),(7.95,"whoosh",0.9,-9),(8.0,"motor",3.6,-17),
 (9.3,"whoosh",0.9,-14),(11.55,"whoosh",0.8,-13),(11.65,"motor",4.8,-13),(11.7,"arc",2.9,-13),(14.6,"arc",1.85,-7),
 (16.4,"hydraulic",1.45,-7),(17.85,"impact",1.0,-3),(17.85,"crack",0.8,-6),(17.9,"arc",0.35,-8),(18.0,"hydraulic",1.6,-13),(18.1,"liquid",1.4,-17),
 (20.3,"hydraulic",0.7,-13),(21.0,"metal_scrape",1.4,-6),(21.45,"crack",0.4,-11),(21.6,"liquid",0.9,-18),
 (22.45,"whoosh",0.7,-11),(22.5,"arc",round(d-22.5,3),-11)]
json.dump([{"t":t,"type":k,"dur":u,"gain_db":g,**({"ambience":"field"} if i==0 else {})} for i,(t,k,u,g) in enumerate(c)],open('assets/sfx/cues.json','w'),indent=1)
print(len(c),'cues',d)
