# Deterministic Foley synthesis, sample-accurate placement. usage: sfx_synth.py cues.json duration outdir
import json, sys, wave, pathlib
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(7)
T = lambda n: np.arange(n)/SR
N_ = lambda d: int(d*SR)
noise = lambda n: rng.standard_normal(n)
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def env(n, a=.005, r=.3):
    e = np.ones(n); na = max(1, min(n, N_(a))); nr = max(1, min(n-na, N_(r))); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr)**2; return e
def ph(f): return 2*np.pi*np.cumsum(f)/SR
def modal(n, fs, ds, a=None): t = T(n); return sum((1 if a is None else a[i])*np.sin(2*np.pi*f*t+i)*np.exp(-t*d) for i, (f, d) in enumerate(zip(fs, ds)))
def servo(d): n = N_(d); u = T(n)/d; f = 240+520*np.sin(np.pi*u)**1.2; p = ph(f); return (np.sin(p)+.5*np.sin(2.01*p)+.3*np.sin(3.98*p)+.25*bp(noise(n), 1500, 5000))*np.sin(np.pi*u)**.6
def suction(d): n = N_(d); return hp(noise(n), 2500)*env(n, .004, d*.8)*np.exp(-T(n)*9)
def clunk(d): n = N_(d); return modal(n, [92, 187, 431, 960], [18, 25, 34, 50], [1, .7, .5, .3])+.4*lp(noise(n), 2500)*np.exp(-T(n)*70)
def clamp(d): n = N_(d); return modal(n, [62, 141, 388, 705, 1490], [9, 14, 20, 26, 40], [1.2, .8, .5, .4, .25])+.6*lp(noise(n), 3500)*np.exp(-T(n)*50)
def ram_down(d): n = N_(d); u = T(n)/d; return (.6*np.sin(ph(48+70*u**2))+.3*np.sin(ph(96+150*u**2))+1.0*bp(noise(n), 300, 3200)*u**1.3)*env(n, .05, .02)*(0.35+.65*u)
def slam(d):
    n = N_(d); t = T(n); boom = np.sin(ph(34+75*np.exp(-t*22)))*np.exp(-t*4.2)*1.5
    ring = modal(n, [118, 233, 347, 611, 1130, 1870], [5, 6, 8, 10, 14, 20], [.6, .5, .4, .3, .22, .15])
    return np.tanh(1.5*(boom+ring+lp(noise(n), 5000)*np.exp(-t*38)*.9+lp(noise(n), 400)*np.exp(-t*5)*.9))*env(n, .0008, .5)
def crunch(d):
    n = N_(d); x = np.zeros(n)
    for _ in range(70):
        s = int(abs(rng.normal(0, .09))*SR); m = min(1400, n-s)
        if m > 50: x[s:s+m] += modal(m, [rng.uniform(900, 4200)], [90])*rng.uniform(.2, 1)
    return x*env(n, .001, .3)
def crumple(d):
    n = N_(d); x = np.zeros(n)
    for _ in range(int(150*d)):
        s = int(rng.uniform(0, n*.9)); m = min(900, n-s); x[s:s+m] += (modal(m, [rng.uniform(700, 3600), rng.uniform(2000, 6500)], [120, 160]))*rng.uniform(.1, 1)
    return (x+.3*bp(noise(n), 1200, 5000))*env(n, .01, .25)
def tear(d): n = N_(d); t = T(n); return (bp(noise(n), 900, 7500)*(.5+.5*np.sign(np.sin(ph(95+120*t/d))))+.5*np.sin(ph(1500+1900*t/d+300*np.sin(60*t))))*env(n, .001, .15)
def release(d): n = N_(d); return bp(noise(n), 1800, 9000)*np.exp(-T(n)*3.2/d)*env(n, .006, .2)
def gas(d): n = N_(d); u = T(n)/d; return (bp(noise(n), 700, 3000)+.5*np.sin(ph(150-60*u))*.6)*np.sin(np.pi*u)**.7
def oil(d):
    n = N_(d); x = bp(noise(n), 180, 1400)*.6
    for _ in range(int(26*d)):
        s = int(rng.uniform(0, n-3000)); k = T(3000); x[s:s+3000] += np.sin(ph(rng.uniform(220, 620)*(1+3*k)))*np.exp(-k*45)*.5
    return x*env(n, .2, .4)
def pump(d): n = N_(d); t = T(n); return (np.sin(ph(52+22*t/d))+.6*np.sin(ph(104+44*t/d))+.35*np.sin(ph(312+132*t/d))*(.6+.4*np.sin(2*np.pi*24*t))+.25*bp(noise(n), 500, 2500))*env(n, .3, .4)
def stretch(d): n = N_(d); t = T(n); w = lp(noise(n), 6)*40; return (np.sin(ph(210+60*t/d+30*w))+.6*np.sin(ph(347+120*t/d+50*w))+.3*np.sin(ph(790+90*w)))*np.abs(lp(noise(n), 25))*env(n, .1, .3)
def trim(d): n = N_(d); t = T(n); return (hp(noise(n), 4000)*.6+.5*np.sin(ph(2600+400*np.sin(2*np.pi*31*t))))*env(n, .03, .15)
def whoosh(d): n = N_(d); u = T(n)/d; x = noise(n); return (bp(x, 250, 1100)*(1-u)+bp(x, 900, 4200)*u)*np.sin(np.pi*u)**2
def riser(d): n = N_(d); u = T(n)/d; return (bp(noise(n), 800, 7000)*.8+np.sin(ph(180+900*u**2)))*u**2.2*env(n, .01, .02)
def xray(d): n = N_(d); u = T(n)/d; return (np.sin(ph(1500*np.exp(-2.2*u)+90))+.5*np.sin(ph(3020*np.exp(-2.2*u)+180))+.8*np.sin(ph(70-25*u))+.35*hp(noise(n), 3000))*env(n, .004, d*.7)
def alarm(d): n = N_(d); t = T(n); return np.tanh(2*np.sin(ph(np.where((t % .25) < .125, 520., 390.))))*env(n, .004, .12)
def shimmer(d): n = N_(d); return modal(n, [1568, 2349, 3136, 4699], [3.5, 4, 5, 7], [.6, .5, .35, .2])*env(n, .05, .3)
def crack(d): n = N_(d); t = T(n); return (noise(n)*np.exp(-t*22)*.8+np.sin(2*np.pi*58*t)*np.exp(-t*9))*env(n, .001, .2)
def engine(d): n = N_(d); t = T(n); p = ph(np.full(n, 31.)+1.5*np.sin(2*np.pi*.7*t)); return np.tanh(1.6*(np.sin(p)+.7*np.sin(2*p+.4)+.5*np.sin(3*p)+.35*np.sin(6*p+1)))+.3*lp(noise(n), 500)*(1+.6*np.sin(p))
def e_engine(d): return engine(d)*env(N_(d), .15, .5)
def drum(d): n = N_(d); t = T(n); p = ph(96+5*np.sin(2*np.pi*1.3*t)); return (np.sin(p)+.6*np.sin(2*p)+.35*np.sin(5*p)+.8*bp(noise(n), 250, 1400)*(.6+.4*np.sin(p/2)))*env(n, .03, .3)
def spinup(d): n = N_(d); u = T(n)/d; f = 60+190*np.minimum(1, u*1.7)**1.5; p = ph(f); return (np.sin(p)+.5*np.sin(2*p)+.35*np.sin(4.01*p)+.7*bp(noise(n), 400, 3000)*u)*env(n, .1, .25)
def shred(d):
    n = N_(d); x = .55*bp(noise(n), 500, 5200)*(.55+.45*np.abs(lp(noise(n), 40))*6)
    for _ in range(int(95*d)):
        s = int(rng.uniform(0, n-1500)); m = 1400; x[s:s+m] += (modal(m, [rng.uniform(280, 900), rng.uniform(1100, 2800)], [150, 210])+.6*bp(noise(m), 700, 4500)*np.exp(-T(m)*170))*rng.uniform(.2, 1.1)
    return x*env(n, .004, .25)
def strike(d): n = N_(d); t = T(n); j = rng.uniform(.9, 1.12); return (modal(n, [150*j, 410*j, 880*j, 2350*j], [32, 48, 70, 60], [1.2, .8, .5, .25])+.8*bp(noise(n), 600, 5000)*np.exp(-t*85))*env(n, .0006, .04)
def ping(d): n = N_(d); j = rng.uniform(.8, 1.35); return (modal(n, [1240*j, 2910*j, 4630*j, 390*j], [26, 34, 44, 40], [.7, .5, .3, .6])+.5*hp(noise(n), 2000)*np.exp(-T(n)*140))*env(n, .0006, .05)
def belt(d): n = N_(d); t = T(n); return (bp(noise(n), 700, 2600)*(.6+.4*np.sin(2*np.pi*19*t))+.45*np.sin(ph(172+4*np.sin(2*np.pi*9*t)))+.2*np.sin(ph(np.full(n, 688.))))*env(n, .08, .3)
def snip(d):
    n = N_(d); t = T(n); x = (hp(noise(n), 2200)*np.exp(-((t-.05)/.03)**2)*.5+.35*np.sin(ph(np.full(n, 3300.)+700*t/d))*np.exp(-((t-.06)/.035)**2)); k = int(.1*SR); m = n-k
    x[k:] += modal(m, [1850, 3420, 5200, 640], [55, 60, 75, 70], [.7, .5, .35, .8])+.6*bp(noise(m), 500, 3500)*np.exp(-T(m)*120); return x*env(n, .003, .05)
def wetpull(d):
    n = N_(d); u = T(n)/d; x = bp(noise(n), 220, 1300)*(.35+.65*np.abs(lp(noise(n), 22))*7)*np.sin(np.pi*np.minimum(1, u*1.05))**.8
    for _ in range(int(34*d)):
        s = int(rng.uniform(0, n-2600)); k = T(2500); x[s:s+2500] += np.sin(ph(rng.uniform(180, 420)*(1+4*k)))*np.exp(-k*60)*.45
    return x*env(n, .04, .1)
def pop(d): n = N_(d); t = T(n); return np.sin(ph(180+520*np.exp(-t*40)))*np.exp(-t*26)+.3*lp(noise(n), 1800)*np.exp(-t*60)
def throb(d):
    n = N_(d); x = np.zeros(n); P = 2*np.pi/7.4*SR
    for k in range(int(n/P)+1):
        for o, a in ((0, 1), (int(.15*SR), .6)):
            s = int(k*P)+o; m = min(int(.22*SR), n-s)
            if m > 100: x[s:s+m] += a*np.sin(ph(np.linspace(78, 44, m)))*np.exp(-T(m)*16)
    return x*env(n, .02, .25)
def zap(d): n = N_(d); t = T(n); return (bp(noise(n), 1500, 7000)*(np.sin(2*np.pi*15/2*t)**6)*.8+.35*np.sin(ph(900+500*np.sin(2*np.pi*47*t)))*(np.sin(2*np.pi*15/2*t)**6))*env(n, .01, .3)
def pierce(d): n = N_(d); t = T(n); return (bp(noise(n), 300, 2600)*np.abs(lp(noise(n), 30))*6+.7*np.sin(ph(210-110*t/d)))*env(n, .05, .2)*(.3+.7*t/d)
def dab(d): n = N_(d); t = T(n); return (lp(noise(n), 900)*np.exp(-t*28)+.6*np.sin(ph(140+90*np.exp(-t*30)))*np.exp(-t*22))*env(n, .004, .08)
def sizzle(d): n = N_(d); return hp(noise(n), 3200)*(.35+.65*np.abs(lp(noise(n), 60))*8)*env(n, .2, .5)
def grow(d): n = N_(d); u = T(n)/d; return (np.sin(ph(262+262*u))+.6*np.sin(ph(392+392*u))+.35*np.sin(ph(524+524*u)))*np.sin(np.pi*u)**1.2
def ambience(d): n = N_(d); t = T(n); x = lp(noise(n), 170)*3+.18*bp(noise(n), 400, 1800)+.14*np.sin(2*np.pi*60*t)+.06*np.sin(2*np.pi*120*t); return x*env(n, .02, .3)
norm = lambda x, db: x/(np.max(np.abs(x))+1e-9)*10**(db/20)
def write(p, x):
    with wave.open(str(p), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype("<i2").tobytes())
if __name__ == "__main__":
    cues = json.loads(pathlib.Path(sys.argv[1]).read_text()); D = float(sys.argv[2]); out = pathlib.Path(sys.argv[3]); N = N_(D); s = np.zeros(N)
    for c in cues:
        x = norm(globals()[c["type"]](c["dur"]), c["gain_db"]); i = int(round(c["t"]*SR)); e = min(N, i+len(x)); s[i:e] += x[:e-i]
    write(out/"sfx.wav", s); write(out/"amb.wav", norm(ambience(D), -24)); print(len(cues), "cues placed")
