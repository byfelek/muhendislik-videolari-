import json
ev=json.load(open('assets/sfx/events.json'))
cues=[{"t":round(e['t'],3),"type":e['type'],"dur":e['dur'],"gain_db":e['g']} for e in ev]
cues[0]["ambience"]="studio"
json.dump(cues,open('assets/sfx/cues.json','w'),indent=1)
