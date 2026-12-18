# tools/sfx_synth.py — deterministic construction Foley synthesis + sample-accurate placement
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
# types: needle, pressure, crystal, thud, creak, boom, hiss, crack, click, whoosh, rumble
import json, sys, wave, pathlib
import numpy as np

SR = 48000
rng = np.random.default_rng(73)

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

def crack(d):        # granite split: sharp transient + deep thump + debris grains
    n = int(d*SR); t = t_(n); x = rng.standard_normal(n)*np.exp(-t*16)*0.8 + np.sin(2*np.pi*42*t)*np.exp(-t*7)*0.9
    for _ in range(int(28*d)):
        s = rng.integers(int(0.04*SR), max(int(0.05*SR)+1, n-2000)); x[s:s+1500] += rng.standard_normal(1500)*np.exp(-t_(1500)*55)*rng.uniform(.05, .3)
    return lp(x, 7500) * env(n, 0.001, 0.4)
def hiss(d):         # hydraulic oil pressure hiss, swelling
    n = int(d*SR); t = t_(n)
    return (bp(rng.standard_normal(n), 2500, 9000)*0.5*(0.4+0.6*t/d) + bp(rng.standard_normal(n), 600, 2200)*0.25) * env(n, 0.12, 0.25)
def rubble(d):       # falling / sliding rock pieces
    n = int(d*SR); x = np.zeros(n)
    for _ in range(int(40*d)):
        s = rng.integers(0, max(1, n-1800)); x[s:s+1800] += (rng.standard_normal(1800)*np.exp(-t_(1800)*45) + np.sin(2*np.pi*rng.uniform(80,220)*t_(1800))*np.exp(-t_(1800)*30))*rng.uniform(.1, .5)
    return lp(x, 5000) * env(n, 0.005, 0.3)
def rumble(d):       # low machinery rumble
    n = int(d*SR); return lp(brown(n), 160) * env(n, 0.2, 0.4)
def scoop(d):        # bucket dragging through gravel + steel scrape
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    return (bp(b, 400, 4500)*0.5*(0.5+0.5*np.abs(lp(b, 20))*6) + np.sin(2*np.pi*70*t)*0.2) * env(n, 0.05, 0.3)

def needle(d):       # fine steel trocar: thin metallic slide + tick
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    x = sum(np.sin(2*np.pi*f*t)*np.exp(-t*dc) for f, dc in ((2400, 14), (3700, 20), (5200, 26)))/3 + bp(b, 3000, 9000)*0.25*np.exp(-t*10)
    return x * env(n, 0.001, 0.2)
def pressure(d):     # dense liquid injection under pressure: low flow + soft hiss, slow swell
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    x = bp(b, 120, 900)*0.5*(0.7+0.3*np.sin(2*np.pi*2.3*t)) + bp(b, 2500, 7000)*0.12 + np.sin(2*np.pi*55*t)*0.15
    return x * env(n, 0.25, 0.35)
def crystal(d):      # cement setting: rising glassy sparkle clusters
    n = int(d*SR); t = t_(n); x = np.zeros(n)
    for _ in range(int(55*d)):
        s = rng.integers(0, max(1, n-6000)); f = rng.choice([1568, 2093, 2637, 3136, 3951]); k = t_(6000); a = (s/n)**1.2*0.45+0.1
        x[s:s+6000] += np.sin(2*np.pi*f*k)*np.exp(-k*28)*a
    x += bp(rng.standard_normal(n), 4000, 10000)*0.08*np.linspace(0.2, 1, n)
    return x * env(n, 0.05, 0.4)
def thud(d):         # soft low load-bearing thump
    n = int(d*SR); t = t_(n); return (np.sin(2*np.pi*(46-10*t)*t)*np.exp(-t*7) + lp(rng.standard_normal(n), 250)*np.exp(-t*20)*0.4) * env(n, 0.003, 0.4)
def creak(d):        # soft bone stress creak
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    return (np.sin(2*np.pi*(260+120*lp(b, 9)*20)*t)*0.25 + bp(b, 500, 2500)*0.2) * env(n, 0.05, 0.3)
def click(d):
    n = int(max(d, 0.08)*SR); t = t_(n); return rng.standard_normal(n)*np.exp(-t*220) + np.sin(2*np.pi*900*t)*np.exp(-t*90)*0.5

def thump(f, d, decay):
    n = int(d*SR); t = t_(n); return np.sin(2*np.pi*f*t*(1-0.3*t/d)) * np.exp(-t*decay)
def heartbeat(d):    # one lub-dub per cue
    n = int(max(d, 0.6)*SR); x = np.zeros(n); lub = thump(48, 0.18, 22); dub = thump(62, 0.14, 28) * 0.7
    x[:len(lub)] += lub; s0 = int(0.28*SR); x[s0:s0+len(dub)] += dub; return lp(x, 400)
def flow(d):         # pulsing blood flow at 75 bpm
    n = int(d*SR); t = t_(n); return bp(rng.standard_normal(n), 120, 900) * (0.55 + 0.45*np.sin(2*np.pi*1.25*t)) * env(n, 0.3, 0.4)
def catheter(d):     # soft catheter sliding through a vessel: low rubbing + faint ticks
    n = int(d*SR); t = t_(n); b = rng.standard_normal(n)
    x = bp(b, 200, 1400)*0.35*(0.6+0.4*np.abs(lp(b, 12))*8) + lp(b, 90)*1.2
    for _ in range(int(7*d)):
        s0 = rng.integers(0, max(1, n-900)); x[s0:s0+900] += rng.standard_normal(900)*np.exp(-t_(900)*160)*0.35
    return x * env(n, 0.1, 0.25)
def stent(d):        # self-expanding nitinol: cascade of springy metallic pings
    n = int(d*SR); x = np.zeros(n)
    for i in range(int(26*d)):
        s0 = int((i/(26*d))**0.8*(n-9000)); f = rng.choice([1320, 1760, 2349, 3136]); k = t_(9000)
        x[s0:s0+9000] += np.sin(2*np.pi*f*k)*np.exp(-k*34)*(0.25+0.5*rng.random()) + rng.standard_normal(9000)*np.exp(-k*180)*0.2
    return x * env(n, 0.01, 0.3)
def ambience(d):     # deep cinematic bass drone + faint clinical room tone / airy pad
    n = int(d*SR); t = t_(n)
    drone = np.sin(2*np.pi*41*t)*0.5 + np.sin(2*np.pi*61.5*t + 0.5*np.sin(2*np.pi*.07*t))*0.3 + np.sin(2*np.pi*82*t)*0.12
    air = bp(rng.standard_normal(n), 200, 1800) * 0.18 + sum(np.sin(2*np.pi*f*t) for f in (164.8, 220, 329.6))*0.015
    return (drone + air) * env(n, 1.0, 1.0)

def pin_crash(d):    # ten-pin strike: wood clatter burst + low thump
    n = int(max(d, .9)*SR); t = t_(n); x = np.zeros(n)
    for i in range(70):
        s0 = int(abs(rng.normal(0, .12))*SR)
        if s0 >= n-2400: continue
        k = t_(2400); f = rng.uniform(700, 2100)
        x[s0:s0+2400] += (np.sin(2*np.pi*f*k)*np.exp(-k*rng.uniform(60, 140)) + rng.standard_normal(2400)*np.exp(-k*180)*.5)*rng.uniform(.2, 1)
    x += np.sin(2*np.pi*70*t)*np.exp(-t*9)*1.2
    return lp(x, 7000)
def pintap(d):       # single wooden pin knock
    n = int(max(d, .15)*SR); t = t_(n)
    return (np.sin(2*np.pi*620*t)*np.exp(-t*55) + np.sin(2*np.pi*1180*t)*np.exp(-t*80)*.5 + rng.standard_normal(n)*np.exp(-t*300)*.4)
def ballroll(d):     # rumbling ball on wood
    n = int(d*SR); t = t_(n)
    return (lp(rng.standard_normal(n), 220)*3 + bp(rng.standard_normal(n), 60, 400)) * (0.7+0.3*np.sin(2*np.pi*9*t)) * env(n, .1, .3)
def gear(d):         # chain / gear tick rhythm
    n = int(d*SR); x = np.zeros(n)
    for k in range(int(d*9)):
        s0 = int(k/9*SR)
        if s0+1500 > n: break
        q = t_(1500); x[s0:s0+1500] += (np.sin(2*np.pi*1500*q)*np.exp(-q*160) + rng.standard_normal(1500)*np.exp(-q*400)*.6)*(1 if k % 3 else 1.4)
    return x * env(n, .05, .2)
def slide(d):        # sweep bar scrape
    n = int(d*SR); t = t_(n)
    return bp(rng.standard_normal(n), 400, 3500) * (0.4+0.6*np.sin(np.pi*t/d)) * .8 + lp(rng.standard_normal(n), 120)*1.5*env(n, .1, .3)
def motor(d):        # electric motor hum
    n = int(d*SR); t = t_(n)
    return (np.sin(2*np.pi*58*t)+.5*np.sin(2*np.pi*116*t)+.25*np.sin(2*np.pi*174*t)+lp(rng.standard_normal(n), 300)*.3) * env(n, .3, .5)

def screw(d):        # micro screw drive: ratchet buzz
    n = int(d*SR); t = t_(n); x = np.zeros(n)
    for k in range(int(d*22)):
        s0 = int(k/22*SR)
        if s0+900 > n: break
        q = t_(900); x[s0:s0+900] += (np.sin(2*np.pi*(2300+60*k)*q)*np.exp(-q*220) + rng.standard_normal(900)*np.exp(-q*500)*.5)
    return bp(x, 500, 7000) * env(n, .02, .25) + np.sin(2*np.pi*190*t)*.12*env(n, .05, .3)
def shock(d):        # impact-absorption swell
    n = int(d*SR); t = t_(n)
    return (np.sin(2*np.pi*55*t*(1-.35*t/d))*np.exp(-t*3.2)*1.4 + bp(rng.standard_normal(n), 200, 2500)*np.sin(np.pi*np.minimum(1, t/d))**2*.45) * env(n, .003, .5)

GEN = dict(heartbeat=heartbeat, flow=flow, catheter=catheter, stent=stent, click=click, needle=needle, pressure=pressure, crystal=crystal, thud=thud, creak=creak, crack=crack, hiss=hiss, rubble=rubble, rumble=rumble, scoop=scoop, drill=drill, crunch=crunch, boom=boom, hydraulic=hydraulic, pump=pump, slurry=slurry, winch=winch, clank=clank,
           vibro=vibro, hammer=hammer, engine=engine, whoosh=whoosh, rise=rise, splash=splash, pin_crash=pin_crash, screw=screw, shock=shock, pintap=pintap, ballroll=ballroll, gear=gear, slide=slide, motor=motor)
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
