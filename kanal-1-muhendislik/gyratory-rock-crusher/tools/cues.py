import json
d=json.load(open('assets/voice/timing.json'))['duration']; ev=json.load(open('assets/sfx/events.json'))
cues=[{"t":0.0,"type":"hydraulic","dur":1.5,"gain_db":-9,"ambience":"field"},
 {"t":0.0,"type":"rumble","dur":d,"gain_db":-15},
 {"t":1.0,"type":"liquid","dur":1.4,"gain_db":-20},
 {"t":3.2,"type":"whoosh","dur":0.8,"gain_db":-11},
 {"t":4.9,"type":"whoosh","dur":0.9,"gain_db":-11},
 {"t":7.95,"type":"whoosh","dur":1.35,"gain_db":-8},
 {"t":8.0,"type":"impact","dur":0.8,"gain_db":-8},
 {"t":10.0,"type":"motor","dur":d-10.0,"gain_db":-15},
 {"t":10.6,"type":"whoosh","dur":0.8,"gain_db":-12},
 {"t":15.2,"type":"whoosh","dur":0.8,"gain_db":-12},
 {"t":19.1,"type":"whoosh","dur":0.8,"gain_db":-12},
 {"t":21.75,"type":"whoosh","dur":1.0,"gain_db":-12}]
for e in ev:
    t=round(max(0,e['t']),3)
    if t<d-0.05: cues.append({"t":t,"type":e['type'],"dur":e.get('dur',{"impact":0.55,"crack":0.6}.get(e['type'],0.4)),"gain_db":e['g']})
json.dump(cues,open('assets/sfx/cues.json','w'),indent=1); print(len(cues),d)
