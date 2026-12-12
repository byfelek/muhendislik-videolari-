# cues.json from the timeline constants T in index.html (frame-exact action starts).
import json
DUR = 51.0
cues = [
  {"t": 0.22, "type": "scalpel", "dur": 1.1, "gain_db": -8},    # blade pass (0.25-1.25)
  {"t": 1.30, "type": "whoosh", "dur": 1.3, "gain_db": -14},    # layers part (1.35-2.6)
  {"t": 1.90, "type": "whoosh", "dur": 1.5, "gain_db": -13},    # zoom into the joint
  {"t": 2.90, "type": "grind", "dur": 14.4, "gain_db": -12},    # bone-on-bone rocking (2.9-17.3)
  {"t": 17.20, "type": "whoosh", "dur": 1.5, "gain_db": -13},   # camera to the femur end
  {"t": 19.55, "type": "whoosh", "dur": 0.8, "gain_db": -18},   # guide slides in (19.6-20.37)
  {"t": 20.37, "type": "lock", "dur": 0.3, "gain_db": -9},      # guide locks / pins (20.37)
  {"t": 22.75, "type": "saw", "dur": 1.7, "gain_db": -9},       # femoral cut (22.8-24.4)
  {"t": 24.45, "type": "crack", "dur": 0.4, "gain_db": -17},    # bone slab releases
  {"t": 25.00, "type": "saw", "dur": 1.2, "gain_db": -10},      # tibial cut (25.05-26.15)
  {"t": 26.20, "type": "crack", "dur": 0.4, "gain_db": -18},
  {"t": 27.00, "type": "whoosh", "dur": 1.2, "gain_db": -14},   # new parts go in
  {"t": 28.15, "type": "whoosh", "dur": 1.3, "gain_db": -16},   # femoral component travels (28.2-29.6)
  {"t": 29.60, "type": "lock", "dur": 0.3, "gain_db": -7},      # femoral component seats
  {"t": 31.35, "type": "whoosh", "dur": 0.9, "gain_db": -17},   # tray slides (31.4-32.3)
  {"t": 32.30, "type": "lock", "dur": 0.3, "gain_db": -8},      # tray anchors
  {"t": 34.35, "type": "whoosh", "dur": 1.3, "gain_db": -17},   # spacer slides (34.4-35.7)
  {"t": 35.70, "type": "lock", "dur": 0.3, "gain_db": -6},      # spacer clicks into place
  {"t": 41.80, "type": "whoosh", "dur": 2.0, "gain_db": -12},   # tissue fades, camera to side view
  {"t": 43.85, "type": "joint", "dur": 1.2, "gain_db": -11},    # flex 1 (43.9-45.0)
  {"t": 44.95, "type": "joint", "dur": 1.5, "gain_db": -12},    # extend 1
  {"t": 46.35, "type": "joint", "dur": 1.4, "gain_db": -11},    # flex 2
  {"t": 47.65, "type": "joint", "dur": 1.5, "gain_db": -12},    # extend 2
]
json.dump(cues, open("cues.json", "w"), indent=1); print(len(cues), "cues")
