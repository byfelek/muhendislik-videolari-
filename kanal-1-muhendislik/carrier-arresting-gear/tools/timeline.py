# Foley cue list for the arrest sequence -> cues.json   usage: python tools/timeline.py
import json
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
K = [
 # --- 0-3 s hook: jet slams the deck, hook catches the wire, sparks fly ---
 c(0.00, "jet", 1.5, -5), c(0.08, "rumble", 3.2, -12), c(0.19, "scoop", .5, -12), c(0.19, "hammer", .4, -6),
 c(0.30, "clank", .9, -3), c(0.30, "hammer", .4, -3), c(0.30, "boom", 1.8, -4), c(0.31, "twang", 2.2, -6), c(0.32, "sparks", 2.5, -9),
 c(0.45, "hydraulic", 2.6, -15), c(2.55, "clank", .7, -11), c(2.9, "boom", 1.2, -8),
 # --- 3-7 s runway ---
 c(3.00, "whoosh", 1.2, -10), c(3.35, "jet", 1.0, -9), c(3.89, "scoop", .4, -15), c(4.00, "clank", .8, -7), c(4.00, "twang", 1.6, -11), c(4.02, "sparks", 2.0, -16),
 c(4.00, "boom", 1.4, -8), c(6.00, "clank", .6, -14), c(6.85, "whoosh", .9, -8),
 # --- 7-8 s approach, 8.0 second shock ---
 c(6.95, "jet", 1.05, -6), c(7.89, "scoop", .4, -11),
 c(8.00, "boom", 2.6, -2), c(8.00, "clank", 1.0, -3), c(8.00, "hammer", .5, -4), c(8.01, "twang", 2.2, -5), c(8.02, "sparks", 1.6, -11),
 c(8.10, "whoosh", 1.4, -7), c(8.00, "hiss", 3.2, -8), c(8.30, "hydraulic", 9.0, -12), c(8.00, "rumble", 9.3, -13),
 # --- 9-17 s mechanism (slow motion) ---
 c(9.30, "winch", 7.8, -17), c(11.40, "hiss", 5.6, -11), c(13.20, "hydraulic", 4.0, -12), c(14.20, "rise", 3.0, -12), c(15.8, "hiss", 1.6, -12),
 # --- 17.3 stop ---
 c(17.30, "boom", 2.4, -3), c(17.30, "clank", .9, -5), c(17.32, "hiss", 1.6, -10), c(17.35, "whoosh", 1.3, -10),
 # --- 18-22.6 deck ---
 c(19.10, "clank", .6, -10), c(19.50, "whoosh", .9, -9), c(19.50, "twang", 1.6, -9), c(20.70, "rise", 1.1, -14), c(20.87, "boom", 2.2, -5),
]
json.dump(K, open("cues.json", "w"), indent=0); print(len(K), "cues")
