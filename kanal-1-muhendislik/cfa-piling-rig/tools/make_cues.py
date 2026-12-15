# cues.json from the timeline constants T in index.html (frame-exact action starts / contacts).
import json
DUR = 32.5
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
cues = [c(0.0, "drill", 6.7, -5), c(0.0, "boom", 2.5, -6)]                       # drill head grinding (0-6.6)
cues += [c(0.35 + 0.8*k, "crunch", 0.5, -11) for k in range(8)]                   # rock breaking under the teeth (pressure-ring pulses)
cues += [c(6.6, "whoosh", 1.6, -13), c(7.6, "boom", 2.2, -10)]                     # pull back / ghost tower sinks
cues += [c(10.2, "hydraulic", 7.4, -15), c(10.6, "pump", 7.0, -8), c(10.6, "slurry", 7.0, -15),  # withdrawal + concrete pump
         c(12.3, "whoosh", 1.2, -18), c(14.9, "whoosh", 1.2, -18), c(17.4, "engine", 1.6, -16)]  # camera moves; rig steps aside
cues += [c(18.6, "winch", 1.9, -15), c(18.6, "whoosh", 1.9, -18),                  # crane lowers the cage
         c(20.6, "clank", 0.8, -8), c(20.6, "splash", 0.9, -11), c(20.6, "vibro", 1.95, -7)]
cues += [c(20.75 + 0.3*k, "hammer", 0.25, -12) for k in range(6)]                  # vibro-driver hammer blows
cues += [c(22.6, "clank", 0.6, -10), c(22.65, "whoosh", 1.2, -15),                 # jaws release, hook retracts
         c(23.0, "engine", 1.8, -16), c(23.4, "whoosh", 1.6, -12), c(23.6, "boom", 2.5, -10),  # reveal of the pile group
         c(26.3, "slurry", 1.3, -16), c(27.4, "rise", 3.2, -13), c(28.5, "boom", 3.0, -8)]   # raft pour, tower rises, load path
json.dump(cues, open("cues.json", "w"), indent=1); print(len(cues), "cues")
