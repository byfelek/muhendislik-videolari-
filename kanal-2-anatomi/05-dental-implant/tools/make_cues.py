# cues.json from the timeline constants T in index.html. Ratchet ticks are computed from the same
# ease-out curve that drives the rotation (one tick per 1/6 turn), so they land on the frames.
import json
DUR = 48.0
def ticks(t0, t1, turns, gain):
    out, n = [], int(turns*6)
    for k in range(1, n+1):
        x = 1 - (1 - k/n) ** (1/1.6)          # inverse of 1-(1-x)^1.6
        out.append({"t": round(t0 + (t1-t0)*x, 3), "type": "tick", "dur": 0.05, "gain_db": gain})
    return out
cues = [{"t": 0.20, "type": "motor", "dur": 2.5, "gain_db": -12}]      # implant driven in (0.2-2.7), 8.5 turns
cues += ticks(0.20, 2.70, 8.5, -17)
cues += [
  {"t": 2.70, "type": "lock", "dur": 0.3, "gain_db": -7},      # implant locks
  {"t": 3.15, "type": "whoosh", "dur": 1.4, "gain_db": -14},   # pull back
  {"t": 5.75, "type": "whoosh", "dur": 1.4, "gain_db": -20},   # thread highlight sweep
  {"t": 7.17, "type": "click", "dur": 0.1, "gain_db": -16},    # lock pulse
  {"t": 10.30, "type": "whoosh", "dur": 1.2, "gain_db": -16},  # to cortical bone
  {"t": 14.90, "type": "whoosh", "dur": 1.3, "gain_db": -16},  # zoom to micro-rough surface
  {"t": 19.30, "type": "crystal", "dur": 7.0, "gain_db": -15}, # cells + bone network weaving (19.3-26.2)
  {"t": 26.50, "type": "whoosh", "dur": 1.6, "gain_db": -15},  # up to the abutment
  {"t": 28.70, "type": "motor", "dur": 1.6, "gain_db": -15},   # abutment screwed in (28.7-30.3), 3 turns
]
cues += ticks(28.70, 30.30, 3, -15)
cues += [
  {"t": 30.30, "type": "lock", "dur": 0.3, "gain_db": -8},     # abutment seated
  {"t": 31.35, "type": "whoosh", "dur": 1.4, "gain_db": -16},  # crown comes down (31.4-32.9)
  {"t": 32.90, "type": "lock", "dur": 0.3, "gain_db": -6},     # crown locks
  {"t": 34.35, "type": "tap", "dur": 0.3, "gain_db": -9},      # bite 1 contact
  {"t": 34.35, "type": "whoosh", "dur": 1.8, "gain_db": -18},  # force wave down to the bone
  {"t": 38.55, "type": "tap", "dur": 0.3, "gain_db": -9},      # bite 2 contact
  {"t": 38.55, "type": "whoosh", "dur": 1.7, "gain_db": -18},
  {"t": 39.95, "type": "whoosh", "dur": 2.2, "gain_db": -15},  # pull out wide
]
json.dump(cues, open("cues.json", "w"), indent=1); print(len(cues), "cues")
