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


def diesel(d):       # heavy diesel: 6-cyl firing ~75 Hz + harmonics, combustion roughness, turbo whistle
    n = int(d*SR); t = t_(n); base = rng.standard_normal(n)
    f = 75 - 6*np.clip((t-5.0)/0.6, 0, 1)                    # lugs down when the drum bites (t is cue-relative)
    ph = 2*np.pi*np.cumsum(f)/SR
    x = sum(a*np.sin(k*ph) for k, a in ((0.5, .55), (1, .7), (2, .35), (3, .22), (4, .12)))
    x *= 0.75 + 0.25*np.abs(lp(base, 40))*6
    x += lp(base, 300)*1.6 + np.sin(2*np.pi*np.cumsum(3100+200*np.sin(t*0.7))/SR)*0.02
    return x * env(n, 0.8, 0.6)

def grind(d):        # carbide picks hitting asphalt: impact train at tooth rate + crunch + low rumble
    n = int(d*SR); t = t_(n); x = np.zeros(n)
    rate = 330                                                # picks per second at full speed
    k = int(0.012*SR); click = rng.standard_normal(k)*np.exp(-t_(k)*420)
    for s in np.cumsum(rng.uniform(0.6, 1.4, int(d*rate*1.1))/rate):
        i = int(s*SR)
        if i+k < n: x[i:i+k] += click*rng.uniform(0.3, 1.0)
    x = bp(x, 700, 7000)*1.4 + lp(rng.standard_normal(n), 140)*2.2 + bp(rng.standard_normal(n), 250, 1800)*0.35
    return x * env(n, 0.08, 0.3)

def spray(d):        # pressurised water jets: bright hiss + splatter on the drum
    n = int(d*SR); base = rng.standard_normal(n)
    hiss = (base - lp(base, 3500))*0.8 + bp(base, 1200, 5000)*0.5
    splat = bp(rng.standard_normal(n), 400, 2500)*(0.6+0.4*np.abs(lp(rng.standard_normal(n), 12))*5)*0.4
    return (hiss + splat) * env(n, 0.03, 0.35)

def conveyor(d):     # belt rumble + idler rattle + chunks tumbling
    n = int(d*SR); t = t_(n); x = lp(rng.standard_normal(n), 220)*1.5
    x += np.sin(2*np.pi*48*t)*0.08*(1+np.sin(2*np.pi*7*t))
    for _ in range(int(60*d)):
        s = rng.integers(0, n-800); x[s:s+800] += rng.standard_normal(800)*np.exp(-t_(800)*90)*rng.uniform(0.05, 0.25)
    return x * env(n, 0.3, 0.4)

def pour(d):         # crushed asphalt falling into a steel truck bed: heavy hit + gravel rush
    n = int(d*SR); t = t_(n); x = np.zeros(n)
    x += np.sin(2*np.pi*52*t)*np.exp(-t*7)*1.0 + bp(rng.standard_normal(n), 150, 900)*np.exp(-t*5)*0.8
    for _ in range(int(140*d)):
        s = rng.integers(0, n-1200); x[s:s+1200] += bp(rng.standard_normal(1200), 500, 6000)*np.exp(-t_(1200)*70)*rng.uniform(0.05, 0.3)
    x += bp(rng.standard_normal(n), 300, 3000)*0.25*np.clip(t/0.2, 0, 1)
    return x * env(n, 0.002, 0.6)

def impact(d):       # title hit: low boom + short click
    n = int(d*SR); t = t_(n)
    x = np.sin(2*np.pi*(38+40*np.exp(-t*25))*t)*np.exp(-t*4.5) + rng.standard_normal(n)*np.exp(-t*80)*0.4
    return x * env(n, 0.001, 0.5)

GEN = dict(hydraulic=hydraulic, metal_scrape=metal_scrape, crack=crack, jet=jet, liquid=liquid, whoosh=whoosh,
           diesel=diesel, grind=grind, spray=spray, conveyor=conveyor, pour=pour, impact=impact)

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
