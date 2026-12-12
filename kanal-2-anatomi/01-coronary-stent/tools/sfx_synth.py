# tools/sfx_synth.py — deterministic physiological SFX + sample-accurate placement
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
# types: catheter, inflate, deflate, stent (added for 01-coronary-stent), heartbeat, flow, breath_in, breath_out, muscle, click, crack, zap, gurgle, whoosh
import json, sys, wave, pathlib
import numpy as np

SR = 48000
rng = np.random.default_rng(11)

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

def thump(f, d, decay):
    n = int(d*SR); t = t_(n)
    return np.sin(2*np.pi*f*t*(1-0.3*t/d)) * np.exp(-t*decay)

def heartbeat(d):    # one "lub-dub" per cue; dur sets the cycle length (≥0.6 s)
    n = int(max(d, 0.6)*SR); x = np.zeros(n)
    lub = thump(48, 0.18, 22); dub = thump(62, 0.14, 28) * 0.7
    x[:len(lub)] += lub; s = int(0.28*SR); x[s:s+len(dub)] += dub
    return lp(x, 400)
def flow(d):         # pulsing blood flow
    n = int(d*SR); t = t_(n)
    return bp(rng.standard_normal(n), 120, 900) * (0.6 + 0.4*np.sin(2*np.pi*1.2*t)) * env(n, 0.15, 0.3)
def breath_in(d):
    n = int(d*SR); return bp(rng.standard_normal(n), 400, 4000) * np.linspace(0.2, 1, n) * env(n, 0.2, 0.15)
def breath_out(d):
    n = int(d*SR); return bp(rng.standard_normal(n), 250, 2500) * np.linspace(1, 0.2, n) * env(n, 0.05, 0.4)
def muscle(d):       # fibre tension: low rumble + creak
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    x = lp(b, 90)*3 + np.sin(2*np.pi*(180+60*t/d)*t + 2*lp(b, 6))*0.25
    return x * env(n, 0.08, 0.25)
def click(d):        # joint / valve snap
    n = int(max(d, 0.08)*SR); t = t_(n)
    return (rng.standard_normal(n)*np.exp(-t*220) + np.sin(2*np.pi*900*t)*np.exp(-t*90)*0.5)
def crack(d):        # soft bone crack
    n = int(d*SR); t = t_(n)
    x = rng.standard_normal(n)*np.exp(-t*30)*0.7 + np.sin(2*np.pi*70*t)*np.exp(-t*14)*0.6
    return lp(x, 5000) * env(n, 0.001, 0.3)
def zap(d):          # nerve impulse
    n = int(d*SR); t = t_(n)
    f = 600 + 2400*(t/d)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*6) * 0.5 + bp(rng.standard_normal(n), 3000, 9000)*np.exp(-t*25)*0.3
def gurgle(d):
    n = int(d*SR); x = bp(rng.standard_normal(n), 80, 600)*0.3
    for _ in range(int(12*d)):
        s = rng.integers(0, max(1, n-4000)); k = t_(4000); f0 = rng.uniform(120, 320)
        x[s:s+4000] += np.sin(2*np.pi*f0*(1+1.5*k)*k)*np.exp(-k*18)*0.4
    return x * env(n, 0.1, 0.3)
def whoosh(d):
    n = int(d*SR); return bp(rng.standard_normal(n), 300, 4000) * np.sin(np.pi*t_(n)/d)**2 * 0.5
def catheter(d):     # catheter / guidewire sliding through the vessel: soft friction rustle
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    grain = 0.55 + 0.45*np.abs(np.sin(2*np.pi*7*t + 3*lp(b, 4)))
    return (bp(b, 500, 3500)*grain*0.5 + lp(b, 120)*0.8) * env(n, 0.12, 0.35)
def inflate(d):      # balloon inflation: rising pressurised hiss + low swelling pressure tone
    n = int(d*SR); t = t_(n); k = t/d
    hiss = bp(rng.standard_normal(n), 1500, 7000) * (0.15 + 0.5*k)
    swell = np.sin(2*np.pi*np.cumsum(38 + 30*k)/SR) * (0.3 + 0.7*k) * 0.9
    return (hiss + swell) * env(n, 0.05, 0.25)
def deflate(d):      # balloon deflation: falling hiss
    n = int(d*SR); t = t_(n); k = t/d
    return (bp(rng.standard_normal(n), 800, 5000)*(1-k)*0.6 + np.sin(2*np.pi*np.cumsum(70 - 35*k)/SR)*(1-k)*0.5) * env(n, 0.02, 0.4)
def stent(d):        # metal mesh expanding: inharmonic metallic creak
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    x = sum(np.sin(2*np.pi*f*t + 2*lp(b, 5)) for f in (1430, 2210, 3170)) / 3
    return x * (0.3 + np.abs(lp(b, 18))*5) * env(n, 0.1, 0.4) * 0.5
def ambience(d):
    n = int(d*SR); t = t_(n)
    pad = sum(np.sin(2*np.pi*f*t) for f in (110, 164.8, 220)) * 0.02
    drone = (np.sin(2*np.pi*41.2*t) + 0.6*np.sin(2*np.pi*55*t + np.sin(2*np.pi*0.07*t))) * 0.09  # deep cinematic bass bed
    return (lp(rng.standard_normal(n), 160)*1.5 + pad + drone) * env(n, 1.0, 1.0)

GEN = dict(heartbeat=heartbeat, flow=flow, breath_in=breath_in, breath_out=breath_out, muscle=muscle,
           click=click, crack=crack, zap=zap, gurgle=gurgle, whoosh=whoosh,
           catheter=catheter, inflate=inflate, deflate=deflate, stent=stent)

def norm(x, db): return x / (np.max(np.abs(x)) + 1e-9) * 10**(db/20)
def write(p, x):
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1)*32767).astype("<i2").tobytes())

def main(cues_path, duration, out_dir):
    cues = json.loads(pathlib.Path(cues_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    N = int(float(duration)*SR); sfx = np.zeros(N)
    for c in cues:
        x = norm(GEN[c["type"]](c.get("dur", 1.0)), c.get("gain_db", -8))
        s = int(round(c["t"]*SR)); e = min(N, s+len(x))
        if s < N: sfx[s:e] += x[:e-s]
    write(out / "sfx.wav", sfx)
    write(out / "amb.wav", norm(ambience(float(duration)), -26))
    print("sfx.wav + amb.wav", round(N/SR, 3), "s,", len(cues), "cues")

if __name__ == "__main__":
    main(*sys.argv[1:4])
