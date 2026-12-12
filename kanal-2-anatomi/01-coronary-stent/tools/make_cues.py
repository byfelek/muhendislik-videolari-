# Builds cues.json from the same timeline constants used in index.html (T, beats, camera moves).
import json
DUR = 47.6
beat0, gap = 0.35, 0.92
cues = []
t = beat0
while t < DUR - 0.5:                       # heartbeat synced to the visual vessel pulse
    gain = -9 if t >= 40.4 else -12
    cues.append({"t": round(t, 3), "type": "heartbeat", "dur": 0.9, "gain_db": gain}); t += gap
cues += [
  {"t": 2.10, "type": "whoosh", "dur": 1.5, "gain_db": -11},   # zoom into the heart -> artery
  {"t": 10.35, "type": "whoosh", "dur": 1.2, "gain_db": -15},  # push in on the 90% channel
  {"t": 3.00, "type": "flow", "dur": 15.0, "gain_db": -20},    # sluggish flow behind the plaque
  {"t": 12.30, "type": "gurgle", "dur": 1.6, "gain_db": -18},  # red cells jam
  {"t": 17.85, "type": "whoosh", "dur": 1.6, "gain_db": -11},  # pan down to the entry
  {"t": 21.35, "type": "catheter", "dur": 2.1, "gain_db": -15},# guidewire advances (21.40-23.40)
  {"t": 23.75, "type": "catheter", "dur": 3.3, "gain_db": -12},# balloon catheter advances (23.80-27.00)
  {"t": 26.98, "type": "click", "dur": 0.1, "gain_db": -16},   # catheter seats in the lesion
  {"t": 28.60, "type": "inflate", "dur": 1.9, "gain_db": -8},  # balloon inflation (28.65-30.30)
  {"t": 28.90, "type": "stent", "dur": 1.6, "gain_db": -15},   # stent mesh opens
  {"t": 29.90, "type": "muscle", "dur": 1.2, "gain_db": -13},  # plaque crushed into the wall
  {"t": 30.30, "type": "click", "dur": 0.1, "gain_db": -13},   # stent locks at full size
  {"t": 34.95, "type": "deflate", "dur": 0.9, "gain_db": -11}, # balloon deflates (34.95-35.70)
  {"t": 35.60, "type": "catheter", "dur": 1.6, "gain_db": -14},# catheter withdrawn (35.60-37.10)
  {"t": 40.35, "type": "flow", "dur": 7.0, "gain_db": -9},     # blood rushes through (40.40-41.20)
  {"t": 41.95, "type": "whoosh", "dur": 1.6, "gain_db": -13},  # pull out
]
json.dump(cues, open("cues.json", "w"), indent=1)
print(len(cues), "cues")
