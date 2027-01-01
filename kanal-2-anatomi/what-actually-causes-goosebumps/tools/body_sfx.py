# STANDARD body SFX (seeded synthesis, no recordings). Never louder than the voice.
# usage: python body_sfx.py cues.json duration_s out.wav voice.wav
#   cues.json: [{"t": 1.0, "type": "hiccup", "peak_db": -8}, ...]
#   types: swallow, hiccup, pulse, nerve_zap, pop_out, organ_move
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

def flutter():          # subtle rapid lid flutter: soft muscle ticks at the twitch rate
    out = np.zeros(int(0.62*SR))
    for i in range(8):
        k = t_(0.045); env = np.sin(np.pi*k/0.045)**2 * np.exp(-k*45)
        x = (np.sin(2*np.pi*(150+rng.uniform(-18, 18))*k) + 0.5*reson(rng.standard_normal(len(k)), 900, 500))*env
        s = int(i/13.1*SR); out[s:s+len(k)] += x*(0.55+0.45*np.sin(np.pi*(i+0.5)/8))
    return out

def nerve_spark():      # micro electric spark: tiny bright crackle
    k = t_(0.12); x = np.zeros(len(k))
    for _ in range(14):
        s = int(rng.uniform(0, 0.08)*SR); n = int(0.004*SR)
        x[s:s+n] += np.diff(rng.standard_normal(n+1))*np.exp(-np.arange(n)/SR*900)*rng.uniform(0.3, 1.0)
    return x + 0.12*reson(rng.standard_normal(len(k)), 5200, 1500)*np.exp(-k*40)

def breeze():           # crisp cold breeze: swelling airy rush with a bright, shivery edge
    k = t_(1.7); n = rng.standard_normal(len(k)); env = np.sin(np.pi*(k/1.7)**0.7)**2
    body = reson(n, 900, 900) + 0.55*reson(n, 2600, 1400)
    bright = np.diff(rng.standard_normal(len(k)+1))*(0.5+0.5*np.sin(2*np.pi*13*k))
    return (body + 0.22*bright)*env

def tighten():          # tiny muscle drawing tight: accelerating soft clicks with a rising creak
    k = t_(0.42); x = np.zeros(len(k)); at = 0.0; i = 0
    while at < 0.34:
        c = t_(0.018); s = int(at*SR)
        x[s:s+len(c)] += (np.sin(2*np.pi*(720+90*i)*c)+0.4*rng.standard_normal(len(c)))*np.exp(-c*420)*(0.5+0.06*i)
        at += max(0.018, 0.062*0.86**i); i += 1
    return x + 0.25*np.sin(2*np.pi*np.cumsum(180+520*k/0.42)/SR)*np.sin(np.pi*k/0.42)**2

TYPES = {"breeze": breeze, "tighten": tighten, "flutter": flutter, "nerve_spark": nerve_spark, "swallow": swallow, "hiccup": hic, "pulse": pulse, "nerve_zap": nerve_zap, "pop_out": pop_out, "organ_move": organ_move}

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
