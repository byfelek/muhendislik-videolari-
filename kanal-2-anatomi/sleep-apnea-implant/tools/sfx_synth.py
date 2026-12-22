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
def ambience(d): n = N_(d); t = T(n); x = lp(noise(n), 160)*3+.25*bp(noise(n), 300, 1500)+.2*np.sin(2*np.pi*58*t); return x*env(n, .02, .02)
def breath(d): n = N_(d); u = T(n)/d; x = noise(n); return (bp(x, 500, 1800)*.8+bp(x, 1800, 5200)*.6*u)*np.sin(np.pi*u)**1.3
def snore(d): n = N_(d); t = T(n); u = t/d; f = 34+10*np.sin(np.pi*u); p = np.maximum(0, np.sin(ph(f)))**5; return (p*(bp(noise(n), 120, 900)*1.6+np.sin(ph(np.full(n, 96.))))+.12*bp(noise(n), 600, 2600))*np.sin(np.pi*u)**.8
def gulp(d): n = N_(d); t = T(n); return (np.sin(ph(62+120*np.exp(-t*26)))*np.exp(-t*11)+.5*lp(noise(n), 700)*np.exp(-t*30))*env(n, .002, .1)
def choke(d): n = N_(d); t = T(n); return bp(noise(n), 250, 1100)*(.4+.6*np.sign(np.sin(ph(np.full(n, 27.)))))*np.sin(np.pi*t/d)
def heart(d): n = N_(d); t = T(n); b = lambda t0: np.where(t >= t0, np.sin(2*np.pi*52*(t-t0))*np.exp(-np.maximum(t-t0, 0)*22), 0); return b(0)+.7*b(.2)
def beep(d): n = N_(d); return (np.sin(ph(np.full(n, 880.)))+.3*np.sin(ph(np.full(n, 1760.))))*env(n, .004, d*.5)
def ping(d): n = N_(d); return modal(n, [1320, 1980, 2640], [9, 12, 16], [.8, .4, .2])*env(n, .002, .1)
def jolt(d): n = N_(d); t = T(n); return np.tanh(2*(np.sin(ph(50+90*np.exp(-t*15)))*np.exp(-t*5)+.5*bp(noise(n), 900, 5000)*np.exp(-t*12)))*env(n, .001, .2)
def pulse(d): n = N_(d); t = T(n); u = t/d; return (np.sin(ph(420+780*u+60*np.sin(2*np.pi*18*t)))*.6+.35*hp(noise(n), 5000)*(np.sin(2*np.pi*18*t) > .3))*env(n, .03, .15)
def zap(d): n = N_(d); t = T(n); return (hp(noise(n), 3000)*np.exp(-t*26)+np.sin(ph(1900*np.exp(-t*9)+300))*np.exp(-t*12)*.7)*env(n, .001, .05)
def wet(d): n = N_(d); t = T(n); return (bp(noise(n), 200, 1300)*.7*(.6+.4*np.sin(2*np.pi*13*t))+.5*np.sin(ph(140+190*t/d)))*np.sin(np.pi*t/d)**.7
norm = lambda x, db: x/(np.max(np.abs(x))+1e-9)*10**(db/20)
def write(p, x):
    with wave.open(str(p), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1)*32767).astype("<i2").tobytes())
if __name__ == "__main__":
    cues = json.loads(pathlib.Path(sys.argv[1]).read_text()); D = float(sys.argv[2]); out = pathlib.Path(sys.argv[3]); N = N_(D); s = np.zeros(N)
    for c in cues:
        x = norm(globals()[c["type"]](c["dur"]), c["gain_db"]); i = int(round(c["t"]*SR)); e = min(N, i+len(x)); s[i:e] += x[:e-i]
    write(out/"sfx.wav", s); write(out/"amb.wav", norm(ambience(D), -24)); print(len(cues), "cues placed")
