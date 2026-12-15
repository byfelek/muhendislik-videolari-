# tools/sfx_synth.py — deterministic construction Foley synthesis + sample-accurate placement
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
# types: drill, crunch, boom, hydraulic, pump, slurry, winch, clank, vibro, hammer, engine, whoosh, rise, splash
import json, sys, wave, pathlib
import numpy as np

SR = 48000
rng = np.random.default_rng(23)

def t_(n): return np.arange(n) / SR
def env(n, a=0.005, r=0.3):
    e = np.ones(n); na = max(1, int(a*SR)); nr = max(1, min(n-na, int(r*SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lp(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1-a)*v + a*s; y[i] = s
    return y
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def brown(n):
    b = np.cumsum(rng.standard_normal(n)); b = b - lp(b, 15); return b / (np.max(np.abs(b)) + 1e-9)

def drill(d):        # heavy rotary drive: hydraulic growl at rotation rate + rock grinding grit
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    growl = np.sin(2*np.pi*42*t + 1.5*np.sin(2*np.pi*1.5*t)) * 0.6 + np.sin(2*np.pi*84*t) * 0.25
    grit = bp(b, 600, 5000) * (0.45 + 0.35*np.abs(np.sin(2*np.pi*1.5*t))) * (0.6 + 0.4*np.abs(lp(b, 25))*6)
    rumble = lp(brown(n), 140) * 0.8
    return (growl*(0.8+0.2*np.sin(2*np.pi*3*t)) + grit + rumble) * env(n, 0.15, 0.4)
def crunch(d):       # rock breaking under the teeth
    n = int(d*SR); t = t_(n); x = rng.standard_normal(n)*np.exp(-t*22)*0.8 + np.sin(2*np.pi*55*t)*np.exp(-t*12)*0.8
    for _ in range(int(30*d)):
        s = rng.integers(0, max(1, n-1500)); x[s:s+1500] += rng.standard_normal(1500)*np.exp(-t_(1500)*70)*rng.uniform(.1, .35)
    return lp(x, 6000) * env(n, 0.001, 0.25)
def boom(d):         # deep cinematic sub hit
    n = int(d*SR); t = t_(n); f = 38 + 30*np.exp(-t*6)
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2) + lp(rng.standard_normal(n), 300)*np.exp(-t*10)*0.5) * env(n, 0.002, 0.5)
def hydraulic(d):    # winch/drive lift: pressurised hiss + pump hum
    n = int(d*SR); t = t_(n)
    return (bp(rng.standard_normal(n), 900, 6000)*0.25 + 0.4*np.sin(2*np.pi*(60+10*t/d)*t) + 0.12*np.sin(2*np.pi*120*t)) * env(n, 0.2, 0.4)
def pump(d):         # concrete pump: piston strokes ~1.4 Hz, each a thump + slurry surge
    n = int(d*SR); t = t_(n); x = np.zeros(n); P = 1/1.4
    for k in range(int(d/P)+1):
        s = int(k*P*SR)
        if s >= n: break
        m = min(n-s, int(.6*SR)); tt = t_(m)
        x[s:s+m] += np.sin(2*np.pi*48*tt)*np.exp(-tt*9)*0.9 + bp(rng.standard_normal(m), 150, 1500)*np.exp(-tt*4)*0.4
    return x * env(n, 0.05, 0.3)
def slurry(d):       # wet concrete flowing
    n = int(d*SR); x = bp(rng.standard_normal(n), 90, 900)*0.5
    for _ in range(int(14*d)):
        s = rng.integers(0, max(1, n-5000)); k = t_(5000); f0 = rng.uniform(90, 220)
        x[s:s+5000] += np.sin(2*np.pi*f0*(1+k)*k)*np.exp(-k*14)*0.35
    return x * env(n, 0.2, 0.4)
def winch(d):        # crane winch paying out cable
    n = int(d*SR); t = t_(n)
    return (np.sign(np.sin(2*np.pi*95*t))*0.15 + np.sin(2*np.pi*190*t)*0.2 + bp(rng.standard_normal(n), 1500, 5000)*0.12) * (0.8+0.2*np.sin(2*np.pi*9*t)) * env(n, 0.15, 0.3)
def clank(d):        # steel cage / jaws: bright inharmonic metal ring
    n = int(d*SR); t = t_(n)
    x = sum(np.sin(2*np.pi*f*t)*np.exp(-t*dc) for f, dc in ((523, 6), (1187, 9), (2011, 12), (3460, 16)))/3
    return (x + rng.standard_normal(n)*np.exp(-t*90)*0.6) * env(n, 0.001, 0.2)
def vibro(d):        # vibratory driver: strong ~30 Hz eccentric hum + metallic rattle
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    hum = np.sin(2*np.pi*31*t)*0.7 + np.sin(2*np.pi*62*t)*0.35 + np.sign(np.sin(2*np.pi*31*t))*0.12
    rattle = bp(b, 1500, 6000) * (0.5+0.5*np.sin(2*np.pi*31*t))**4 * 0.5
    return (hum + rattle) * env(n, 0.08, 0.25)
def hammer(d):       # single heavy steel impact
    n = int(d*SR); t = t_(n)
    return (np.sin(2*np.pi*70*t)*np.exp(-t*25) + rng.standard_normal(n)*np.exp(-t*60)*0.7 + np.sin(2*np.pi*890*t)*np.exp(-t*30)*0.25) * env(n, 0.001, 0.1)
def engine(d):       # diesel crawler driving off
    n = int(d*SR); t = t_(n); f = 34 + 8*t/d
    x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3 + lp(brown(n), 200)*0.7 + bp(rng.standard_normal(n), 2000, 5000)*0.05
    return lp(x, 900) * env(n, 0.3, 0.6)
def whoosh(d):
    n = int(d*SR); return bp(rng.standard_normal(n), 250, 3500) * np.sin(np.pi*t_(n)/d)**2 * 0.5
def rise(d):         # building rising: swelling low tone + air
    n = int(d*SR); t = t_(n); f = 55 + 40*t/d
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.5 + bp(rng.standard_normal(n), 400, 3000)*0.25*(t/d)) * env(n, 0.5, 0.4)
def splash(d):
    n = int(d*SR); t = t_(n); x = bp(rng.standard_normal(n), 200, 2500)*np.exp(-t*7)
    for _ in range(18):
        s = rng.integers(0, max(1, n-3000)); k = t_(3000); x[s:s+3000] += np.sin(2*np.pi*rng.uniform(150, 400)*(1+2*k)*k)*np.exp(-k*30)*0.3
    return x * env(n, 0.002, 0.3)
def ambience(d):     # deep cinematic bass drone + site wind + far traffic
    n = int(d*SR); t = t_(n)
    drone = np.sin(2*np.pi*41*t)*0.5 + np.sin(2*np.pi*61.5*t + 0.5*np.sin(2*np.pi*.07*t))*0.3 + np.sin(2*np.pi*82*t)*0.12
    wind = bp(rng.standard_normal(n), 120, 1400) * (0.5 + 0.35*np.sin(2*np.pi*.11*t) + 0.15*np.sin(2*np.pi*.37*t)) * 0.6
    return (drone + wind) * env(n, 1.0, 1.0)

GEN = dict(drill=drill, crunch=crunch, boom=boom, hydraulic=hydraulic, pump=pump, slurry=slurry, winch=winch, clank=clank,
           vibro=vibro, hammer=hammer, engine=engine, whoosh=whoosh, rise=rise, splash=splash)
def norm(x, db): return x / (np.max(np.abs(x)) + 1e-9) * 10**(db/20)
def write(p, x):
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype("<i2").tobytes())
def main(cues_path, duration, out_dir):
    cues = json.loads(pathlib.Path(cues_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    N = int(float(duration)*SR); sfx = np.zeros(N)
    for c in cues:
        x = norm(GEN[c["type"]](c.get("dur", 1.0)), c.get("gain_db", -8))
        s = int(round(c["t"]*SR)); e = min(N, s+len(x))
        if s < N: sfx[s:e] += x[:e-s]
    write(out / "sfx.wav", sfx); write(out / "amb.wav", norm(ambience(float(duration)), -21))
    print("sfx.wav + amb.wav", round(N/SR, 3), "s,", len(cues), "cues")
if __name__ == "__main__":
    main(*sys.argv[1:4])
