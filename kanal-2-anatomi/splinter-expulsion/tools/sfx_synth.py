# tools/sfx_synth.py — deterministic physical-ish Foley synthesis + sample-accurate placement
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
#   cues.json: [{"t": 2.350, "type": "hydraulic", "dur": 1.2, "gain_db": -6, "ambience": "field"}, ...]
#   types: hydraulic, metal_scrape, crack, jet, liquid, whoosh  |  ambience (first cue): studio / field
import json, sys, wave, pathlib
import numpy as np

SR = 48000
rng = np.random.default_rng(7)                       # fixed seed -> identical result every render

def env(n, a=0.005, r=0.3):                          # attack/release envelope (seconds)
    e = np.ones(n); na = max(1, int(a*SR)); nr = max(1, min(n-na, int(r*SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

def lp(x, fc):                                       # one-pole low-pass
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1-a)*v + a*s; y[i] = s
    return y

def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)

def t_(n): return np.arange(n) / SR

def hydraulic(d):    # piston: pressurised hiss + pump hum + end-of-stroke clunk
    n = int(d*SR); t = t_(n)
    hiss = bp(rng.standard_normal(n), 900, 6000) * 0.35 * np.linspace(0.6, 1, n)
    hum = 0.35*np.sin(2*np.pi*(55+25*t/d)*t) + 0.12*np.sin(2*np.pi*110*t)
    x = (hiss + hum) * env(n, 0.04, 0.15)
    k = int(0.12*SR); x[-k:] += np.sin(2*np.pi*70*t_(k)) * np.exp(-t_(k)*35) * 0.9
    return x

def metal_scrape(d): # friction: noise-modulated inharmonic resonances
    n = int(d*SR); t = t_(n); base = rng.standard_normal(n)
    x = sum(np.sin(2*np.pi*f*t + 3*lp(base, 8)) for f in (1210, 1870, 2630, 3390)) / 4
    x = x * (0.5 + 0.5*np.abs(lp(base, 30))*4) + bp(base, 2000, 8000)*0.2
    return x * env(n, 0.02, 0.2) * 0.6

def crack(d):        # rock/concrete break: transient + low thump + debris grains
    n = int(d*SR); t = t_(n); x = np.zeros(n)
    x += rng.standard_normal(n) * np.exp(-t*18) * 0.8
    x += np.sin(2*np.pi*45*t) * np.exp(-t*9) * 0.9
    for _ in range(int(25*d)):
        s = rng.integers(int(0.05*SR), n-2000); g = rng.uniform(0.05, 0.3)
        x[s:s+1500] += rng.standard_normal(1500) * np.exp(-t_(1500)*60) * g
    return lp(x, 7000) * env(n, 0.001, 0.4)

def jet(d):          # turbine: brown-noise roar + rising whine
    n = int(d*SR); t = t_(n)
    roar = np.cumsum(rng.standard_normal(n)); roar = lp(roar - lp(roar, 20), 900)
    roar /= np.max(np.abs(roar)) + 1e-9
    whine = np.sin(2*np.pi*np.cumsum(2000 + 1500*t/d)/SR) * 0.12
    return (roar*0.8 + whine) * env(n, 0.6, 0.6)

def liquid(d):       # flow: band-limited rush + bubble chirps
    n = int(d*SR); x = bp(rng.standard_normal(n), 200, 2500) * 0.3
    for _ in range(int(30*d)):
        s = rng.integers(0, n-3000); f0 = rng.uniform(300, 900); k = t_(3000)
        x[s:s+3000] += np.sin(2*np.pi*f0*(1+2*k)*k) * np.exp(-k*40) * 0.25
    return x * env(n, 0.15, 0.3)

def whoosh(d):       # transition
    n = int(d*SR); c = np.sin(np.pi*t_(n)/d) ** 2
    return bp(rng.standard_normal(n), 300, 4000) * c * 0.5

def ambience(d, kind="studio"):  # studio: low room tone; field: wind/distant site
    n = int(d*SR); base = rng.standard_normal(n)
    x = lp(base, 180)*2.0 if kind == "studio" else bp(base, 80, 1200)*(0.6 + 0.4*np.sin(2*np.pi*0.13*t_(n)))
    return x * env(n, 1.0, 1.0)

def impact(d):       # boulder hitting steel: thud + rattle + faint ring
    n = int(d*SR); t = t_(n)
    x = np.sin(2*np.pi*58*t)*np.exp(-t*14) + bp(rng.standard_normal(n), 150, 2200)*np.exp(-t*16)*1.6
    x += (np.sin(2*np.pi*420*t)+np.sin(2*np.pi*671*t))*np.exp(-t*11)*0.12
    return x * env(n, 0.001, 0.2)

def motor(d):        # electric motor hum + gear mesh
    n = int(d*SR); t = t_(n)
    x = sum(a*np.sin(2*np.pi*f*t) for f, a in ((50, .5), (100, .35), (200, .15), (610, .05)))
    x += np.sin(2*np.pi*430*t) * (0.5+0.5*np.sign(np.sin(2*np.pi*23*t))) * 0.07
    return x * env(n, 0.5, 0.7)

def rumble(d):       # crushing chamber: low grinding with wobble beat
    n = int(d*SR); t = t_(n)
    x = bp(rng.standard_normal(n), 35, 320) * (0.65 + 0.35*np.sin(2*np.pi*1.15*t))
    x += bp(rng.standard_normal(n), 700, 2600) * 0.08
    return x * env(n, 0.3, 0.5)

def arc(d):          # electric flashing: mains buzz + random crackle bursts
    n = int(d*SR); t = t_(n)
    buzz = np.tanh(3*np.sin(2*np.pi*100*t)) * 0.12
    gate = np.repeat(rng.random(n//480+1), 480)[:n]
    crackle = bp(rng.standard_normal(n), 1800, 9000) * np.where(gate > 0.55, gate, 0.08)
    for _ in range(int(14*d)):
        s = rng.integers(0, max(1, n-600)); k = min(600, n-s)
        crackle[s:s+k] += rng.standard_normal(k) * np.exp(-t_(k)*380) * 1.4
    return (buzz + crackle) * env(n, 0.002, min(0.12, d/3))

def squish(d):       # wet tissue: low-passed noise with a wobbling body
    n = int(d*SR); t = t_(n)
    x = bp(rng.standard_normal(n), 120, 1400) * (0.55 + 0.45*np.sin(2*np.pi*(9+14*t/d)*t))
    x += 0.3*np.sin(2*np.pi*np.cumsum(180 - 110*t/d)/SR)
    return x * env(n, 0.008, d*0.6)

def heartbeat(d):    # two soft low thumps every 0.8 s
    n = int(d*SR); x = np.zeros(n)
    for b in np.arange(0, d, 0.8):
        for off, g in ((0, 1.0), (0.22, 0.6)):
            s = int((b+off)*SR); k = min(int(0.2*SR), n-s)
            if k > 0: x[s:s+k] += np.sin(2*np.pi*58*t_(k)) * np.exp(-t_(k)*22) * g
    return x * env(n, 0.001, 0.2)

GEN = dict(squish=squish, heartbeat=heartbeat, arc=arc, impact=impact, motor=motor, rumble=rumble, hydraulic=hydraulic, metal_scrape=metal_scrape, crack=crack, jet=jet, liquid=liquid, whoosh=whoosh)

def norm(x, peak_db): return x / (np.max(np.abs(x)) + 1e-9) * 10**(peak_db/20)

def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def main(cues_path, duration, out_dir):
    cues = json.loads(pathlib.Path(cues_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    N = int(float(duration)*SR); sfx = np.zeros(N)
    for c in cues:
        x = norm(GEN[c["type"]](c.get("dur", 1.0)), c.get("gain_db", -6))
        s = int(round(c["t"]*SR)); e = min(N, s+len(x)); sfx[s:e] += x[:e-s]   # sample-accurate
    write(out / "sfx.wav", sfx)
    kind = cues[0].get("ambience", "studio") if cues else "studio"
    write(out / "amb.wav", norm(ambience(float(duration), kind), -24))
    print("sfx.wav + amb.wav", round(N/SR, 3), "s,", len(cues), "cues")

if __name__ == "__main__":
    main(*sys.argv[1:4])
