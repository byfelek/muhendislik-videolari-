# cues.json from the timeline constants (T, PULSES) in index.html.
import json
DUR = 48.8
cues = [
  {"t": 0.30, "type": "laser", "dur": 0.3, "gain_db": -6},    # hook pulse 1
  {"t": 0.31, "type": "crack", "dur": 0.6, "gain_db": -8},    # shock crack opens (0.30-0.55)
]
cues += [{"t": t, "type": "laser", "dur": 0.25, "gain_db": -12} for t in (0.95, 1.55, 2.15, 2.6)]
cues += [
  {"t": 2.90, "type": "whoosh", "dur": 0.9, "gain_db": -9},   # flash transition (2.95-3.35)
  {"t": 3.15, "type": "whoosh", "dur": 1.6, "gain_db": -14},  # pull back to the kidney
  {"t": 7.70, "type": "flow", "dur": 4.6, "gain_db": -20},    # urine backs up
  {"t": 13.50, "type": "whoosh", "dur": 1.3, "gain_db": -14}, # camera down to the ureter
  {"t": 14.70, "type": "catheter", "dur": 6.3, "gain_db": -14},  # scope travels up (14.7-20.9)
  {"t": 21.80, "type": "catheter", "dur": 1.2, "gain_db": -20},  # fiber slides out (21.8-23.0)
]
cues += [{"t": t, "type": "laser", "dur": 0.25, "gain_db": -9} for t in (26.47, 26.9, 27.3, 27.7)]
cues += [
  {"t": 26.48, "type": "crack", "dur": 0.4, "gain_db": -14},  # chip
  {"t": 28.18, "type": "laserburst", "dur": 2.82, "gain_db": -10},  # 10 Hz dusting (28.18-31.0)
  {"t": 31.35, "type": "water", "dur": 2.9, "gain_db": -13},  # irrigation (31.4-34.0)
  {"t": 33.95, "type": "flow", "dur": 2.0, "gain_db": -20},   # dust washes out
  {"t": 38.25, "type": "whoosh", "dur": 0.9, "gain_db": -18}, # basket extends (38.3-39.1)
  {"t": 39.10, "type": "click", "dur": 0.1, "gain_db": -18},  # basket opens
  {"t": 40.42, "type": "lock", "dur": 0.3, "gain_db": -8},    # basket snaps shut (40.1-40.42)
  {"t": 40.80, "type": "catheter", "dur": 1.4, "gain_db": -15},  # pulled out (40.8-42.2)
  {"t": 42.00, "type": "flow", "dur": 6.6, "gain_db": -12},   # clear urine flow
  {"t": 42.05, "type": "whoosh", "dur": 1.6, "gain_db": -14}, # pull out wide
]
json.dump(cues, open("cues.json", "w"), indent=1); print(len(cues), "cues")
