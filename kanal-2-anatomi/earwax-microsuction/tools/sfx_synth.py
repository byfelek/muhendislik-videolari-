# deterministic Foley synthesis + sample-accurate placement (numpy only)
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
import json, sys, wave, pathlib
import numpy as np
SR = 48000
rng = np.random.default_rng(7)
def env(n, a=0.005, r=0.3):
    e = np.ones(n); na = max(1, int(a*SR)); nr = max(1, min(n-na, int(r*SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lp(x, fc):   # one-pole low-pass (block-vectorised via cumulative recurrence)
    a = float(np.exp(-2*np.pi*fc/SR)); y = np.empty_like(x); st = 0.0; b = 1-a
    for i in range(len(x)): st = b*x[i] + a*st; y[i] = st
    return y
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def t_(n): return np.arange(n) / SR
def whoosh(d):
    n = int(d*SR); c = np.sin(np.pi*t_(n)/d) ** 2
    return bp(rng.standard_normal(n), 300, 4000) * c * 0.5
def hum_zoom(d):
    n = int(d*SR); t = t_(n); f = 90 + 120*t/d
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * 0.5 + bp(rng.standard_normal(n), 100, 600)*0.3) * env(n, 0.2, 0.4)
def tick(d):
    n = int(d*SR); t = t_(n); return (np.sin(2*np.pi*2400*t) * np.exp(-t*90) + rng.standard_normal(n)*np.exp(-t*140)*0.4)
def suction(d):   # vacuum: pump hum + airy hiss with flutter
    n = int(d*SR); t = t_(n)
    hiss = bp(rng.standard_normal(n), 1200, 7000) * (0.7 + 0.3*np.sin(2*np.pi*9*t))
    hum = 0.3*np.sin(2*np.pi*(120+8*np.sin(2*np.pi*3*t))*t)
    return (hiss*0.6 + hum) * env(n, 0.12, 0.35)
def crunch(d):    # hard wax crumbling
    n = int(d*SR); x = np.zeros(n)
    for _ in range(int(18*d*3)):
        s = rng.integers(0, max(1, n-900)); g = rng.uniform(0.15, 0.9); k = t_(900)
        x[s:s+900] += rng.standard_normal(900) * np.exp(-k*90) * g
    return lp(x, 6000) * env(n, 0.002, 0.25)
def rewind(d):
    n = int(d*SR); t = t_(n); f = 1800 - 1400*t/d
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.35 + bp(rng.standard_normal(n), 800, 5000)*0.4) * env(n, 0.02, 0.2) * (np.sin(2*np.pi*40*t)*0.3+0.7)
def rustle(d):    # cotton swab
    n = int(d*SR); t = t_(n); b = bp(rng.standard_normal(n), 2500, 9000)
    return b * (0.35 + 0.65*np.abs(lp(rng.standard_normal(n), 14)) * 5) * env(n, 0.1, 0.5)
def thump(d):
    n = int(d*SR); t = t_(n); return (np.sin(2*np.pi*(70-25*t/d)*t) * np.exp(-t*8) + lp(rng.standard_normal(n), 300)*np.exp(-t*20)*0.5)
def blocked(d):   # muffled thud: sound waves absorbed
    n = int(d*SR); t = t_(n); return lp(rng.standard_normal(n), 500) * np.exp(-t*14) * 1.2 + np.sin(2*np.pi*140*t)*np.exp(-t*16)*0.6
def pop(d):       # wax released
    n = int(d*SR); t = t_(n)
    return np.sin(2*np.pi*(260-180*np.minimum(1, t/0.08))*t) * np.exp(-t*30) + rng.standard_normal(n)*np.exp(-t*60)*0.5
def liquid(d):
    n = int(d*SR); x = bp(rng.standard_normal(n), 200, 2500) * 0.3
    for _ in range(int(30*d)):
        s = rng.integers(0, n-3000); f0 = rng.uniform(300, 900); k = t_(3000)
        x[s:s+3000] += np.sin(2*np.pi*f0*(1+2*k)*k) * np.exp(-k*40) * 0.25
    return x * env(n, 0.15, 0.3)
def chime(d):     # warm bell, partials of an A major-ish stack
    n = int(d*SR); t = t_(n); x = 0
    for f, g in ((880, 1), (1318.5, 0.6), (1760, 0.45), (2637, 0.25), (3520, 0.12)): x = x + g*np.sin(2*np.pi*f*t)*np.exp(-t*(2.2+f/900))
    return x * env(n, 0.004, 0.5)
def ticks(d):     # ossicle vibration: soft ticks at ~8 Hz
    n = int(d*SR); x = np.zeros(n); step = int(SR/8)
    for i, s in enumerate(range(0, n-2000, step)):
        k = t_(2000); g = 0.5 + 0.5*np.sin(i*0.7); x[s:s+2000] += (np.sin(2*np.pi*1800*k)*np.exp(-k*120)*0.6 + rng.standard_normal(2000)*np.exp(-k*200)*0.2) * g
    return x * env(n, 0.3, 0.8)
def ambience(d):
    n = int(d*SR); t = t_(n); base = rng.standard_normal(n)
    x = lp(base, 180)*2.0 + 0.25*np.sin(2*np.pi*55*t)
    return x * env(n, 1.0, 1.0)
GEN = dict(whoosh=whoosh, hum_zoom=hum_zoom, tick=tick, suction=suction, crunch=crunch, rewind=rewind, rustle=rustle,
           thump=thump, blocked=blocked, pop=pop, liquid=liquid, chime=chime, ticks=ticks)
def norm(x, peak_db): return x / (np.max(np.abs(x)) + 1e-9) * 10**(peak_db/20)
def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
def main(cues_path, duration, out_dir):
    cues = json.loads(pathlib.Path(cues_path).read_text()); out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    N = int(float(duration)*SR); sfx = np.zeros(N)
    for c in cues:
        x = norm(GEN[c["type"]](c.get("dur", 1.0)), c.get("gain_db", -6)); s = int(round(c["t"]*SR)); e = min(N, s+len(x)); sfx[s:e] += x[:e-s]
    write(out / "sfx.wav", sfx); write(out / "amb.wav", norm(ambience(float(duration)), -24))
    print("sfx.wav + amb.wav", round(N/SR, 3), "s,", len(cues), "cues")
main(*sys.argv[1:4])
