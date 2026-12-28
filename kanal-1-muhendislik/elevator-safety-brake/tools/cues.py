import json
d=json.load(open('assets/voice/timing.json'))['duration']; ev=json.load(open('assets/sfx/events.json'))
cues=[{"t":0.0,"type":"rumble","dur":d,"gain_db":-19,"ambience":"field"}]
for e in ev:
    t=round(max(0,e['t']),3)
    if t<d-0.05: cues.append({"t":t,"type":e['type'],"dur":round(min(e.get('dur') or 0.5,d-t),3),"gain_db":e['g']})
json.dump(cues,open('assets/sfx/cues.json','w'),indent=1); print(len(cues),d)
