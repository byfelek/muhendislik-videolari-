# Synthesised hiccup "hic": short voiced inhalation with rising pitch, cut off by the glottis closing.
# usage: python tools/hiccup.py duration_s out.wav   (seeded, sample-accurate placement)
import sys, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(3)

def reson(x, f, bw):                       # two-pole resonator (one formant)
    r = np.exp(-np.pi*bw/SR); c1 = 2*r*np.cos(2*np.pi*f/SR); c2 = -r*r
    y = np.zeros_like(x); a = b = 0.0
    for i, v in enumerate(x):
        a, b = v + c1*a + c2*b, a; y[i] = a
    return y / (np.max(np.abs(y)) + 1e-9)

def hic(pitch=1.0):
    n = int(0.16*SR); u = np.linspace(0, 1, n)
    f0 = (210 + 330*u**2) * pitch
    ph = np.cumsum(f0)/SR % 1.0
    src = (1 - ph)**3 - 0.25 + rng.standard_normal(n)*0.10      # glottal pulses + breath
    v = reson(src, 620*pitch, 110) + 0.6*reson(src, 1150*pitch, 140) + 0.25*reson(src, 2600*pitch, 300)
    env = np.minimum(1, u/0.18) * (0.35 + 0.65*u**1.5)
    env[-int(0.004*SR):] *= np.linspace(1, 0, int(0.004*SR))     # hard stop: cords slam shut
    body = v*env
    k = np.arange(int(0.09*SR))/SR                              # closing "k" click and chest thud
    tail = rng.standard_normal(len(k))*np.exp(-k*420)*0.55 + np.sin(2*np.pi*120*k)*np.exp(-k*55)*0.45
    x = np.concatenate([body, np.zeros(int(0.012*SR)), tail])
    return x / np.max(np.abs(x))

duration, out = float(sys.argv[1]), sys.argv[2]
track = np.zeros(int(duration*SR))
for t, peak_db, pitch in [(1.0, -5, 1.0), (13.55, -7, 0.92)]:
    x = hic(pitch) * 10**(peak_db/20); s = int(round(t*SR)); track[s:s+len(x)] += x
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(track, -1, 1)*32767).astype("<i2").tobytes())
