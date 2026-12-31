# STANDARD body SFX (seeded synthesis, no recordings). Never louder than the voice.
# usage: python body_sfx.py cues.json duration_s out.wav voice.wav
#   cues.json: [{"t": 1.0, "type": "hiccup", "peak_db": -8}, ...]
#   types: swallow, hiccup, pulse, nerve_zap, pop_out, organ_move, muffled_hum, static_tingle
import json, sys, wave
import numpy as np
SR = 48000
MARGIN_DB = 3.0                              # each effect stays this far below the voice (RMS)
rng = np.random.default_rng(3)
t_ = lambda d: np.arange(int(d*SR))/SR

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

def swallow():          # two soft wet "gulp" thuds with a falling resonance
    out = np.zeros(int(0.42*SR))
    for at, f, a in ((0.0, 320, 0.7), (0.17, 190, 1.0)):
        k = t_(0.2); env = np.sin(np.pi*np.minimum(1, k/0.2))**2 * np.exp(-k*12)
        x = np.sin(2*np.pi*np.cumsum(f*np.exp(-k*5))/SR)*env + 0.5*reson(rng.standard_normal(len(k)), 700, 300)*env
        s = int(at*SR); out[s:s+len(k)] += a*x
    return out

def pulse():            # vessel beat, "lub-dub"
    out = np.zeros(int(0.45*SR))
    for at, f, a in ((0.0, 70, 1.0), (0.22, 95, 0.65)):
        k = t_(0.18); s = int(at*SR); out[s:s+len(k)] += a*np.sin(2*np.pi*f*k)*np.exp(-k*28)*np.minimum(1, k/0.008)
    return out

def nerve_zap():        # short electric crackle
    k = t_(0.22); gate = (rng.random(len(k)//240+1) > 0.55).repeat(240)[:len(k)]
    x = reson(rng.standard_normal(len(k)), 3200, 900)*gate + 0.3*np.sign(np.sin(2*np.pi*120*k))*gate
    return x*np.exp(-k*9)

def pop_out():          # splinter / foreign body leaves the skin: wet pluck
    k = t_(0.16)
    return np.sin(2*np.pi*np.cumsum(250+900*k/0.16)/SR)*np.exp(-k*30) + 0.4*rng.standard_normal(len(k))*np.exp(-k*160)

def organ_move():       # soft low squelch of moving tissue
    k = t_(0.6); env = np.sin(np.pi*k/0.6)**2
    x = reson(rng.standard_normal(len(k)), 180, 90) + 0.4*reson(rng.standard_normal(len(k)), 520, 200)
    return x*env*(0.6+0.4*np.sin(2*np.pi*11*k))

def stretch(d):          # joint under tension: deep rising strain plus stick-slip creaks that speed up
    k = t_(d); u = k/d
    low = np.sin(2*np.pi*np.cumsum(55 + 75*u**1.5)/SR) + 0.45*np.sin(2*np.pi*np.cumsum(110 + 150*u**1.5)/SR)
    imp = np.zeros(len(k)); pos = 0.0
    while pos < d - 0.02:
        imp[int(pos*SR)] = rng.uniform(0.4, 1.0)
        pos += (0.16 - 0.135*(pos/d)) * rng.uniform(0.7, 1.3)
    creak = reson(imp, 240, 45) + 0.6*reson(imp, 520, 80) + 0.25*reson(imp, 950, 140)
    x = (0.45*low + 1.2*creak) * (0.2 + 0.8*u**1.4)
    a, r = int(0.08*SR), int(0.03*SR); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r)
    return x

def tension():       return stretch(6.6)      # inside shot, ends on the cavitation pop
def tension_short(): return stretch(0.95)     # hook finger pull

def joint_pop():        # sharp dry crack: 1 ms click, tuned knock, low thud, tiny room tail
    k = t_(0.28); n = len(k)
    click = rng.standard_normal(n)*np.exp(-k*900)
    snap = reson(rng.standard_normal(n)*np.exp(-k*260), 2400, 900)*np.exp(-k*90)
    knock = np.sin(2*np.pi*620*k)*np.exp(-k*75) + 0.8*np.sin(2*np.pi*1150*k)*np.exp(-k*130)
    thud = np.sin(2*np.pi*np.cumsum(190 - 90*np.minimum(1, k/0.09))/SR)*np.exp(-k*34)
    x = 1.1*click + 0.9*snap + 0.55*knock + 0.9*thud
    for at, g in ((0.017, 0.22), (0.041, 0.10)):
        s = int(at*SR); x[s:] += g*x[:-s].copy()
    return np.tanh(1.8*x/np.max(np.abs(x)))

def lowpass(x, fc):
    a = np.exp(-2*np.pi*fc/SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1-a)*v + a*s; y[i] = s
    return y

def pressure_thump():   # muffled blast held behind a closed mouth: sub drop + dull air burst
    k = t_(0.55)
    sub = np.sin(2*np.pi*np.cumsum(55+75*np.exp(-k*16))/SR)*np.exp(-k*8)
    air = lowpass(lowpass(rng.standard_normal(len(k)), 380), 380)*np.exp(-k*14)*6
    return (sub + air)*np.minimum(1, k/0.006)

def ear_ring():         # ringing inside the ear after the pressure hits
    k = t_(1.7)
    x = np.sin(2*np.pi*3950*k) + 0.45*np.sin(2*np.pi*4010*k) + 0.12*np.sin(2*np.pi*7900*k)
    return x*np.minimum(1, k/0.03)*np.exp(-k*2.4)

def sneeze():           # short rush of air into a tissue
    k = t_(0.5); env = np.minimum(1, k/0.02)*np.exp(-np.maximum(0, k-0.08)*11)
    x = rng.standard_normal(len(k))
    return (lowpass(x, 3200)-lowpass(x, 350))*env + 0.4*lowpass(x, 300)*env*3

def rustle():           # soft paper tissue
    k = t_(0.45); x = rng.standard_normal(len(k)); x = x - lowpass(x, 2500)
    gate = np.repeat(rng.random(len(k)//480+1)**2, 480)[:len(k)]
    return x*lowpass(gate, 120)*np.sin(np.pi*k/0.45)

def nail_snap():        # small dry keratin snap between the teeth
    k = t_(0.11); x = rng.standard_normal(len(k)); x = x - lowpass(x, 1800)
    x = x*np.exp(-k*260) + 0.5*np.sin(2*np.pi*2900*k)*np.exp(-k*130) + 0.35*np.sin(2*np.pi*240*k)*np.exp(-k*60)
    e = int(0.028*SR); x[e:] += 0.45*x[:-e]
    return x

def immune_pulse():     # soft wet biological beat for moving immune cells
    k = t_(0.5); out = np.zeros(len(k))
    for at, f, a in ((0.0, 120, 1.0), (0.16, 165, 0.6)):
        d = t_(0.3); env = np.sin(np.pi*d/0.3)**2*np.exp(-d*7)
        x = np.sin(2*np.pi*np.cumsum(f*(1+0.6*d))/SR)*env + 0.25*lowpass(rng.standard_normal(len(d)), 500)*env*4
        s = int(at*SR); out[s:s+len(d)] += a*x
    return out

def muffled_hum():      # signal cut off: low dull hum that sags and chokes
    k = t_(3.2); f = 92 - 30*np.minimum(1, k/3.2)
    ph = 2*np.pi*np.cumsum(f)/SR
    x = np.sin(ph) + 0.5*np.sin(2*ph) + 0.22*np.sin(3*ph) + 0.6*lowpass(rng.standard_normal(len(k)), 160)*5
    x = lowpass(x, 320)*(0.75 + 0.25*np.sin(2*np.pi*3.3*k))
    a, r = int(0.35*SR), int(0.5*SR); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r)
    return x

def static_tingle():    # pins and needles: dense tiny static clicks and hiss, random bursts
    k = t_(3.3); n = len(k)
    x = np.zeros(n)
    for s in rng.integers(0, n-600, 420):
        d = t_(600/SR); x[s:s+600] += rng.standard_normal(600)*np.exp(-d*700)*rng.uniform(0.2, 1)
    x = x - lowpass(x, 1800)
    gate = np.repeat(rng.random(n//1920+1), 1920)[:n]
    hiss = reson(rng.standard_normal(n), 5200, 2500)*np.clip(lowpass(gate, 30)-0.35, 0, 1)
    x = lowpass(x + 0.5*hiss, 8000)
    a, r = int(0.2*SR), int(0.9*SR); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r)
    return x

TYPES = {"muffled_hum": muffled_hum, "static_tingle": static_tingle, "nail_snap": nail_snap, "immune_pulse": immune_pulse, "pressure_thump": pressure_thump, "ear_ring": ear_ring, "sneeze": sneeze, "rustle": rustle, "tension": tension, "tension_short": tension_short, "joint_pop": joint_pop, "swallow": swallow, "hiccup": hic, "pulse": pulse, "nerve_zap": nerve_zap, "pop_out": pop_out, "organ_move": organ_move}

def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2)) + 1e-9)

def main(cues, duration, out, voice):
    with wave.open(voice) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float)/32768
        v = v.reshape(-1, w.getnchannels()).mean(1); vsr = w.getframerate()
    assert vsr == SR, "voice must be 48 kHz"
    track = np.zeros(int(duration*SR))
    for c in json.load(open(cues)):
        x = TYPES[c["type"]](); x = x/np.max(np.abs(x))*10**(c.get("peak_db", -8)/20)
        s = int(round(c["t"]*SR)); x = x[:len(track)-s]; seg = v[s:s+len(x)]
        if len(seg) and rms_db(seg) > -40:               # voice is speaking here
            x *= 10**(min(0, rms_db(seg) - MARGIN_DB - rms_db(x))/20)
        track[s:s+len(x)] += x
        print(f'{c["t"]:6.2f} {c["type"]:10s} sfx {rms_db(x):6.1f} dB  voice {rms_db(seg):6.1f} dB')
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(track, -1, 1)*32767).astype("<i2").tobytes())

if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4])
