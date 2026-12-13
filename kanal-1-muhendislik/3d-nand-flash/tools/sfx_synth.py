# tools/sfx_synth.py — deterministic Foley synthesis + sample-accurate placement (3D NAND flash short)
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
# types: zap, lock, tick, blip, dwhoosh, whoosh, riser, powerdown, boom | ambience: studio (deep cinematic bass bed)
import json, sys, wave, pathlib
import numpy as np

SR = 48000

def R(seed): return np.random.default_rng(seed)

def env(n, a=0.005, r=0.3):
    e = np.ones(n); na = max(1, int(a*SR)); nr = max(1, min(n-na, int(r*SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

def lp(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1-a)*v + a*s; y[i] = s
    return y

def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def t_(n): return np.arange(n) / SR

def zap(d, seed):      # sharp electrostatic discharge: crackling arc + bright transient + sub thump
    n = int(d*SR); t = t_(n); r = R(seed)
    crackle = np.zeros(n)
    for _ in range(int(160*d)):
        s = int(r.uniform(0, 0.7)*n); L = int(r.uniform(40, 600)); L = min(L, n-s)
        crackle[s:s+L] += r.standard_normal(L) * r.uniform(0.3, 1.0) * np.exp(-t_(L)*r.uniform(200, 900))
    crackle = hp(crackle, 1800) * np.exp(-t*5)
    buzz = np.sign(np.sin(2*np.pi*120*t)) * 0.25 * np.exp(-t*9) * bp(r.standard_normal(n), 400, 5000)
    thump = np.sin(2*np.pi*(90*np.exp(-t*12)+38)*t) * np.exp(-t*10) * 0.9
    snap = r.standard_normal(n) * np.exp(-t*120) * 1.2
    return (crackle*1.3 + buzz + thump + hp(snap, 1000)) * env(n, 0.0005, 0.15)

def lock(d, seed):     # mechanical/magnetic lock: hard click + short metallic ring + low clunk
    n = int(d*SR); t = t_(n); r = R(seed)
    click = hp(r.standard_normal(n), 2500) * np.exp(-t*400)
    ring = sum(np.sin(2*np.pi*f*t) * np.exp(-t*k) for f, k in ((1850, 28), (2930, 35), (4410, 45))) * 0.25
    clunk = np.sin(2*np.pi*(70+60*np.exp(-t*40))*t) * np.exp(-t*22) * 0.9
    click2 = np.zeros(n); o = int(0.035*SR); click2[o:] = hp(r.standard_normal(n-o), 3000) * np.exp(-t_(n-o)*500) * 0.6
    return (click + ring + clunk + click2) * env(n, 0.0003, 0.1)

def tick(d, seed):     # data micro-click (read/write)
    n = int(d*SR); t = t_(n); r = R(seed)
    return (hp(r.standard_normal(n), 3500) * np.exp(-t*900) + np.sin(2*np.pi*3200*t) * np.exp(-t*300) * 0.4) * env(n, 0.0002, 0.01)

def blip(d, seed):     # digital confirm blip (bit state)
    n = int(d*SR); t = t_(n)
    f = 1400 if seed % 2 else 1050
    x = np.sin(2*np.pi*f*t) * (t < d*0.45) + np.sin(2*np.pi*f*1.5*t) * (t >= d*0.45)
    return lp(x, 6000) * env(n, 0.002, 0.04) * np.exp(-t*6)

def dwhoosh(d, seed):  # soft digital transition: filtered air sweep + granular data shimmer
    n = int(d*SR); t = t_(n); r = R(seed)
    c = np.sin(np.pi*t/d) ** 2
    air = bp(r.standard_normal(n), 250, 3500) * c * 0.55
    sh = np.zeros(n)
    for _ in range(int(60*d)):
        s = r.integers(0, n-2400); f0 = r.choice([880, 1320, 1760, 2640]); k = t_(2400)
        sh[s:s+2400] += np.sin(2*np.pi*f0*k) * np.exp(-k*60) * 0.12
    return air + sh * c

def whoosh(d, seed):
    n = int(d*SR); c = np.sin(np.pi*t_(n)/d) ** 2
    return bp(R(seed).standard_normal(n), 300, 4000) * c * 0.5

def riser(d, seed):    # electric charge rising up the channels
    n = int(d*SR); t = t_(n); r = R(seed)
    f = 200 + 1600*(t/d)**2
    tone = np.sin(2*np.pi*np.cumsum(f)/SR) * 0.3 + np.sin(2*np.pi*np.cumsum(f*1.505)/SR) * 0.15
    hiss = bp(r.standard_normal(n), 2000, 9000) * 0.25 * (t/d)
    return (tone + hiss) * env(n, 0.3, 0.25)

def powerdown(d, seed):  # supply cut: falling hum + relay clack
    n = int(d*SR); t = t_(n); r = R(seed)
    f = 120*np.exp(-t*2.2) + 18
    hum = (np.sin(2*np.pi*np.cumsum(f)/SR) + 0.4*np.sin(2*np.pi*np.cumsum(2*f)/SR)) * np.exp(-t*1.4)
    clack = hp(r.standard_normal(n), 1500) * np.exp(-t*250) * 1.2
    return (hum*0.8 + clack) * env(n, 0.0005, 0.4)

def boom(d, seed):     # deep cinematic hit
    n = int(d*SR); t = t_(n); r = R(seed)
    sub = np.sin(2*np.pi*(55*np.exp(-t*3)+30)*t) * np.exp(-t*2.2)
    body = lp(r.standard_normal(n), 300) * np.exp(-t*6) * 2
    return (sub + body) * env(n, 0.002, 0.8)

def ambience(d):       # deep cinematic studio bed: 41 Hz drone + slow-moving low rumble + faint room tone
    n = int(d*SR); t = t_(n); r = R(1)
    drone = np.sin(2*np.pi*41.2*t) * (0.6 + 0.4*np.sin(2*np.pi*0.07*t)) + 0.35*np.sin(2*np.pi*61.8*t + 0.5*np.sin(2*np.pi*0.11*t))
    rumble = lp(r.standard_normal(n), 120) * 6
    room = bp(r.standard_normal(n), 200, 1200) * 0.08
    return (drone*0.7 + rumble + room) * env(n, 1.5, 1.5)

GEN = dict(zap=zap, lock=lock, tick=tick, blip=blip, dwhoosh=dwhoosh, whoosh=whoosh, riser=riser, powerdown=powerdown, boom=boom)

def norm(x, peak_db): return x / (np.max(np.abs(x)) + 1e-9) * 10**(peak_db/20)

def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def main(cues_path, duration, out_dir):
    cues = json.loads(pathlib.Path(cues_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    N = int(float(duration)*SR); sfx = np.zeros(N)
    for i, c in enumerate(cues):
        x = norm(GEN[c["type"]](c.get("dur", 1.0), 100 + i), c.get("gain_db", -6))
        s = int(round(c["t"]*SR)); e = min(N, s+len(x)); sfx[s:e] += x[:e-s]
    write(out / "sfx.wav", sfx)
    write(out / "amb.wav", norm(ambience(float(duration)), -20))
    print("sfx.wav + amb.wav", round(N/SR, 3), "s,", len(cues), "cues")

if __name__ == "__main__":
    main(*sys.argv[1:4])
