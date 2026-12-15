# Single source of truth for strike times -> assets/voice/timeline.js (visuals) + cues.json (Foley). usage: python tools/timeline.py
import json
DUR = 34.1
A = [round(0.10 + 0.22*k, 3) for k in range(16)]            # hook: 0.10 .. 3.40 (last blow splits the block)
B = [round(4.0 + 0.40*k, 3) for k in range(22)]             # wide shot: steady hammering on the half-block
C = [22.70, 23.70, 24.50, 25.15, 25.70, 26.20, 26.65, 27.05, 27.40, 27.70]   # mechanism section strikes (piston hits chisel)
C0 = 13.6                                                   # piston starts its slow demo rise (virtual cycle start, silent)
D = [round(28.2 + 0.2*k, 3) for k in range(16)]             # result: 28.2 .. 31.2 (last blow shatters the boulder)
open("assets/voice/timeline.js", "w").write("window.TL=" + json.dumps(dict(A=A, B=B, C=C, C0=C0, D=D, DUR=DUR)) + ";")
c = lambda t, ty, d, g: {"t": round(t, 3), "type": ty, "dur": d, "gain_db": g}
cues = [c(0.0, "rumble", 3.8, -12), c(0.08, "boom", 2.6, -4), c(0.10, "clank", 1.0, -7)]      # heavy metallic opening hit
for i, t in enumerate(A):
    cues += [c(t, "hammer", 0.3, -5 if i else -4), c(t + .01, "crunch", 0.4, -9)]
cues += [c(3.40, "crack", 1.6, -3), c(3.42, "boom", 2.4, -5), c(3.55, "rubble", 1.2, -10), c(3.85, "whoosh", 1.2, -11)]
cues += [c(t, "hammer", 0.3, -9) for t in B] + [c(t + .01, "crunch", 0.35, -14) for t in B[::2]]
cues += [c(6.6, "hydraulic", 1.6, -16)]                                                         # operator pushes the lever
cues += [c(9.3, "hiss", 3.4, -9), c(9.7, "hydraulic", 3.0, -13), c(12.45, "whoosh", 1.0, -9)]   # oil pressure surges to the breaker
cues += [c(13.0, "whoosh", 0.9, -10), c(13.6, "hydraulic", 8.0, -13), c(13.7, "hiss", 4.0, -11),  # piston lifted by oil, gas squeezed
         c(17.0, "hiss", 4.5, -12), c(21.6, "rise", 1.2, -12)]                                  # gas ignition swell
cues += [c(C[0], "hammer", 0.4, -3), c(C[0], "clank", 0.8, -6), c(C[0]+.02, "boom", 1.8, -6), c(C[0]+.05, "crunch", 0.4, -10)]
cues += [c(t, "hammer", 0.3, -5) for t in C[1:]] + [c(t+.02, "clank", 0.5, -12) for t in C[1:]]  # seriel strikes + recoil ring clinks
cues += [c(24.6, "hiss", 3.2, -16), c(27.9, "whoosh", 0.9, -9)]
for i, t in enumerate(D):
    cues += [c(t, "hammer", 0.3, -5), c(t + .01, "crunch", 0.4, -9)]
cues += [c(28.0, "boom", 1.8, -6), c(31.2, "crack", 1.8, -2), c(31.2, "boom", 2.6, -4), c(31.3, "rubble", 1.8, -9), c(31.1, "whoosh", 1.2, -12),
         c(30.9, "engine", 3.2, -15), c(32.3, "scoop", 0.9, -9), c(32.4, "clank", 0.5, -10), c(33.3, "rubble", 0.9, -9), c(33.0, "hydraulic", 0.9, -16)]
json.dump(cues, open("cues.json", "w"), indent=0)
print(len(cues), "cues; strikes A/B/C/D =", len(A), len(B), len(C), len(D))
