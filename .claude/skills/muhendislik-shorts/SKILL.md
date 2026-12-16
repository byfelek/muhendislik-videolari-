---
name: muhendislik-shorts
description: House style for this channel's engineering YouTube Shorts. Use whenever the user asks for a new engineering/technical Shorts video, a "muhendislik shorts", a vertical explainer of how a machine, system or technology works, or any short for the channel. Fixes the format (1080x1920, 9:16, 60fps), the 3D cross-section look with a topic-based background (dark studio for chips/quantum/space, realistic site/sky/skyline for construction and field machines), the word-highlight caption style, the edge-tts en-US-AndrewNeural voiceover, frame-synced physical Foley SFX with a voice-first cinematic mix, and always delivers a finished downloadable .mp4.
---

# Mühendislik Shorts — channel house style

Every video made with this skill follows ALL of the rules below. They are not suggestions.
If a rule cannot be met (a tool fails, a network host is blocked), stop and report the exact
error to the user; do not silently swap in another voice, size or style.

## 1. Format

- Resolution **1080x1920** (vertical, 9:16), **60 fps**.
- YouTube Shorts: keep the video **20–30 seconds, ideal 24–28** (see §2d — tight, payoff-first).
- Video codec H.264 (`libx264`, `yuv420p`, `-crf 18`, `-preset slow`), audio AAC 48 kHz 192 kbps,
  `-movflags +faststart`.

## 2. Visual style and topic-based background

### 2a. Pick the background from the topic (do this first, automatically)

Classify the topic before building anything and state the choice in one line in your plan.

| Topic type | Examples | Background |
|---|---|---|
| **Studio** (micro / abstract / space) | microchip, transistor, CPU/GPU, quantum computer, laser, battery cell, satellite, rocket engine, space telescope | Dark navy / near-black atmospheric studio: `#050B18` → `#0B1628` gradient, subtle vignette, faint blueprint grid or soft volumetric glow, rim light on the model. |
| **Field / construction** (real-world site) | excavator bucket piston, hydraulic cylinder, crane, dam, bridge, tunnel, wind turbine, oil rig, road works | Realistic environment: terrain/soil, sky with depth and haze, construction site (scaffolding, barriers, machines) or a city skyline — matching the subject (dam → valley + reservoir, bridge → river + city, crane → site + skyline, excavator → dirt site). |

Rules for both:
- Mixed or unclear topic: choose by **where the object really works** (a chip inside a crane's
  controller → studio; a crane's hydraulic system → field).
- Field backgrounds are built in code (layered SVG/CSS/Three.js: gradient sky, distant
  silhouettes, mid-ground terrain, foreground props, light haze for depth) or from free licensed
  stock images; keep them **slightly darkened / desaturated and softly blurred behind the model**
  (parallax is welcome) so the cross-section and labels stay the focus.
- Never a flat white or flat single-colour background.

### 2b. Main visual (same for every topic)

- **Main visual:** a **3D technical cross-section** (cut-away) of the subject — show the inside:
  layers, channels, moving parts, flows (arrows/particles for fluid, heat, current, force).
  Build it in HTML/CSS/SVG/Three.js with deterministic, seekable animation (GSAP timeline).
- **Camera:** smooth, eased **zoom-ins and pans** to the part currently being explained
  (`power2.inOut` / `power3.inOut`, 0.8–1.5 s moves). No hard jump cuts on the main model.
- **Technical label boxes:** thin-bordered callout boxes (1–2 px `#38BDF8` or white @60%,
  dark translucent fill `rgba(5,11,24,0.75)`, small caps / monospace sub-label) connected to the
  part by a leader line; they animate in (draw line → fade/slide box) when that part is named
  in the voiceover. Values with units (e.g. `100 kW`, `45 °C`) where relevant.
- Keep all important content inside the Shorts safe zone: avoid the top ~220 px and the bottom
  ~380 px for labels (the YouTube UI covers them), and the right ~140 px (action buttons).

### 2c. Mandatory process tool rule (ZORUNLU İŞLEM VE ALET DETAYI)

1. **Nothing floats into place by itself.** No screw, bolt, bearing, lens, stent, panel or machine part
   may drift through empty space onto its seat.
2. **Every critical step is physically performed on screen** by a realistic 3D tool that enters the
   frame, does the action and leaves: **robotic arm** with gripper, **hydraulic clamp / holder**, **press**,
   **welding head** (with arc glow), torque wrench / nut runner, CNC spindle, crane hook, etc.
3. **Contact micro-effects are mandatory** at every moment of physical contact:
   - drilling / cutting / grinding: a fine **cooling-water spray (irrigation mist)** at the contact point
     plus small **micro chips** (metal swarf / sparks / concrete dust) flying off and settling;
   - every contact / seating / tightening: a soft **pressure ring** expanding from the contact point (0.3–0.5 s);
   - when the step is done the tool **visibly retracts** (eased 0.4–0.8 s move back out of frame), it never just disappears.
   All of it is deterministic (seeded) and keyed to the same timeline constants, and each contact gets its Foley cue.
4. **Labels never stack.** Only one leader-line label is on screen at a time: when a new label opens,
   the previous one fades out smoothly (0.3–0.4 s, line retracts + box fades) *before or while* the new
   line draws in — never two leader lines crossing or boxes overlapping. Implement it in the label
   scheduler: each label's effective end = min(its own end, next label's start). Small info chips without
   leader lines (e.g. a timer) may coexist only if they don't overlap any box.

### 2d. Mandatory tight 20–30 s edit, payoff-first (ZORUNLU 20-30 SANİYE SIKI KURGU KURALI)

1. **Total length strictly 20–30 s (ideal 24–28 s)** — this overrides every longer target elsewhere in this file.
   Voice-over script **max 55–70 English words** (rate default or `+5%`…`+10%`).
2. **No dead time:** no idle waiting, no slow camera moves, no long problem set-up, no recap / "so in summary" sentences.
3. **0–3 s — Payoff hook:** the main action the title promises (the cutter splitting the rock, the press forming the part, the weld fusing) is shown from the **first second**, by the active machine / tool (robotic arm, excavator, press, weld head) making direct contact (§2c). No logo, title card or establishing shot first; the first spoken sentence lands on that action.
4. **3–7 s — Short "why":** the problem is told in **one short sentence**, at most 4 s, over a quick cut-away / cross-section.
5. **7–22 s — Main mechanism:** the camera angle, push-in / zoom or an active tool move changes **every 2.5–3.5 s**; no shot ever holds still.
6. **22–28 s — Clear result:** end on **one punchy result sentence**. No long goodbye or warning is read aloud; a short legal/safety note appears only as small on-screen text in the **last 1.5 s**, never as voice-over.

### 2e. Hook patterns — use one of these six, no extra research (ZORUNLU KANCA KALIPLARI)

Distilled from the 21 proven hook formulas of the youtube-agent pack (`yt-script/hooks.json`). Write the
script **directly** with one of these six; do **not** run `/yt-viral` or `/yt-script` first. The hook is
the first spoken line + the 0–3 s payoff shot (§2d) + a 2–4 word on-screen text (different words from the voice).

| Pattern | From formula | Shape (0–3 s) | Example line | Fails when |
|---|---|---|---|---|
| **Visual Proof** | The Receipt + The Reveal | Show the action/result on screen first, explain second | "This machine is drilling a skyscraper's foundation — right now." | the shot does not show it in the first 2 s |
| **Mechanism Reveal** | The Reveal + The Teardown | Promise the hidden mechanism, open the cut-away at once | "Here is what holds a skyscraper up underground." | the cut-away comes after 3 s |
| **Scale Shock** | The Statistic + The Superlative | One true, sourced number or size, stated flat, with a size reference in frame | "Each of these piles carries the weight of a jumbo jet." | the number is not in `SOURCES.md` — then pick another pattern |
| **Secret Inside** | The Insider | What happens inside something viewers see every day but never inside | "Under every tower is a forest of concrete you never see." | it is not actually hidden / everyday |
| **Before-After** | Before and After | Two states, one cut (or one wipe) between them | "Empty lot. Thirty seconds later: a foundation." | there is no clear visual change |
| **Extreme Pressure** | The Impossible Claim + The Warning | A force, heat, pressure or precision that sounds impossible, then the proof starts at once | "This drill head grinds through rock at crushing torque." | proof does not start by 6 s, or the figure is exaggerated |

Rules: one pattern per video (name it in the script header); true and checkable, no clickbait; the title
and thumbnail promise exactly what 0–3 s shows; script **20–30 s** (≈ 55–70 words), then go straight to
production.

### 2f. Reference style guide — AiTelly + Jared Owen (REFERANS KANAL TARZI, KALICI)

Source: the two reference channels as described by the channel owner (@AiTelly for the environment/x-ray look, @JaredOwen for the
layer-by-layer mechanical look). Their videos were not viewable from the build sandbox, so these are working style rules, not frame-measured
facts. Permanent default for every engineering production; it overrides §2b wherever they conflict. Do not copy any channel's footage, logos,
wording or exact compositions — only the principles.

**A. Full-scale machine in a real environment, x-ray cutaway (AiTelly style)**
1. The subject is a **full-scale 3D machine/device** placed in a realistic setting (construction site, terrain, quarry, plant floor or industrial studio per §2a), never a floating diagram.
2. The **outer steel body turns semi-transparent (x-ray / cutaway)** to reveal what is inside: pistons, gears, shafts, valves, **fuel/oil/hydraulic flow** (animated particles or glowing streams) and the **energy transfer** path (pressure → motion → work on the material). Show the energy chain end to end.
3. Opaque shell → glass shell is a smooth dissolve (0.4–0.8 s) with fresnel rim light on the outer panels so the silhouette stays readable.

**B. Layered mechanics with real depth (Jared Owen style)**
1. Parts **peel/open layer by layer** (housing → cover → assembly → inner part): exploded-view moves with eased, short travel; each layer returns or fades once explained.
2. **Physical interaction between components:** gears mesh, a piston drives a rod, a valve opens and flow redirects, a spring compresses; every moving part has a visible cause and effect on its neighbour. Nothing animates in isolation.
3. **Depth-rich metal/tissue shading:** brushed / polished / cast metal with PBR roughness and environment reflections, rubber, glass, oil sheen; soft shadows, contact occlusion and rim lights. **No flat 2D schematic lines** as the main visual (thin leader lines for labels only).

**C. Mandatory camera and control rules**
1. **0–2 s dive:** the shot starts on the **full-body machine/device seen from outside**, then the camera **dives quickly through the semi-transparent metal shell** into the working mechanism (slow ~0.5 s hold, then a hard push-in over ~1 s). By ~1.8 s the viewer is on the active mechanism under load (§2d.3).
2. **Operator cab or robotic arm in the main 3D scene:** the machine is shown being **controlled directly in the main scene** — an operator in the cab (hands/levers/joystick visible through the glass), or a robotic arm / actuator performing the action. No corner inset/PiP for this; if the camera is inside the mechanism, cut or whip back to the cab/arm at least once so the cause (control input) and effect (mechanism) are both seen.
3. Camera changes every 2.5–3.5 s per §2d; orbits slow, motion comes from the machine.

## 3. Captions (subtitles) — fixed, identical on every background

- The caption style below **never changes** with the topic or background.
- Position: **middle-lower part of the screen** (caption block centred around y ≈ 1300–1450 px,
  above the bottom UI zone).
- Font: **bold white sans-serif** (e.g. Inter / Montserrat / Arial Black, weight 800–900),
  ~64–76 px, 2–4 words per caption group, max 2 lines.
- **Active word highlight:** the word currently being spoken turns **bright light blue `#38BDF8`**
  (optionally a slight scale 1.0 → 1.08); other words stay white.
- Behind the text: a **soft dark readability strip** — `rgba(0,0,0,0.55)` (raise to `0.65–0.7`
  on bright field backgrounds such as sky or sunlit terrain), rounded corners, padding
  ~12 px 24 px, plus a subtle text shadow `0 2px 8px rgba(0,0,0,0.6)`. No heavy outlines.
  Captions must stay clearly readable on light backgrounds — check this in the snapshots.
- Word timings come from edge-tts `WordBoundary` events (section 4) — captions must be in sync
  with the voice, not estimated.

## 4. Voiceover — edge-tts, en-US-AndrewNeural

- Always use the free **`edge-tts`** Python library with voice **`en-US-AndrewNeural`**
  (deep, authoritative male). No other TTS engine or voice.
- Script language: English. Payoff-first (§2d), short, punchy sentences, end on one result sentence. Rate default or `+5%`…`+10%`.
- Install: `pip install edge-tts`. Needs internet access to `speech.platform.bing.com`.
- Generate the audio AND word timings with this script (save as `tools/vo_edge.py` in the project):

```python
# tools/vo_edge.py  —  usage: python tools/vo_edge.py script.txt assets/voice
import asyncio, json, sys, pathlib, edge_tts

VOICE = "en-US-AndrewNeural"
RATE = "+5%"

async def main(script_path, out_dir):
    text = pathlib.Path(script_path).read_text(encoding="utf-8").strip()
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    words = []
    with open(out / "vo.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7          # 100-ns units -> seconds
                end = (chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"text": chunk["text"], "start": round(start, 3), "end": round(end, 3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(f"{len(words)} words, ends at {words[-1]['end'] if words else 0}s")

asyncio.run(main(sys.argv[1], sys.argv[2]))
```

- Group `words.json` into 2–4-word caption groups (break on punctuation) and drive the
  `#38BDF8` highlight from each word's `start`/`end`.
- Set the video duration to the voice length + ~0.6 s tail (still ≤ 30 s total).
- In a sandbox whose HTTPS proxy uses its own CA, edge-tts (which trusts only `certifi`)
  fails with `CERTIFICATE_VERIFY_FAILED`; point certifi at the proxy CA bundle instead of
  disabling verification.

## 5. Scene-specific Foley SFX and cinematic mix

### 5a. Foley rules

- Every **physical action on screen gets its own sound, synced to the frame**: hydraulic piston
  pressure/stroke, metal friction/grinding, rock or concrete breaking, jet/turbine roar, liquid
  flow, gears, impacts, electrical arcs, etc. Plus a light **whoosh on transitions / big camera
  moves** and a continuous **background ambience** that matches the background type from 2a
  (studio → low room tone/hum; field → wind, distant site, city).
- **Timing is millisecond-exact.** Build a cue list from the animation timeline (GSAP label /
  tween start times), never by ear: `{"t": <seconds, 3 decimals>, "type": ..., "dur": ..., "gain_db": ...}`.
  Put `t` on the frame where the action **starts or makes contact** (at 60 fps one frame = 16.7 ms).
  Impacts/cracks/clunks need a near-zero attack; sustained sounds (jet, flow, whoosh) may fade in,
  so start their cue ~50 ms before the visual if they must be fully audible on the frame.
- Sources, in this order:
  1. **Python physical synthesis** (default, deterministic, license-free) — `tools/sfx_synth.py` below.
  2. **CC0 / public-domain libraries** when a realistic recorded sound is clearly better
     (e.g. Freesound filtered to *Creative Commons 0*, Sonniss GDC free bundles, BBC/other
     archives only where the licence allows commercial YouTube use). Record each file's source
     URL and licence in `assets/sfx/CREDITS.txt`. Never use copyrighted or "royalty-free but
     attribution/non-commercial" sounds without meeting their terms.
  3. If a library host is blocked or a download fails, report the error and fall back to synthesis —
     do not invent a source.
- The same seed must give the same sound on every render (no unseeded randomness).

### 5b. Synthesis + sample-accurate placement script

Save as `tools/sfx_synth.py` (needs only `numpy`). It renders `assets/sfx/sfx.wav` (all cues
placed at exact sample positions, 48 kHz) and `assets/sfx/amb.wav` (ambience bed).

```python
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

GEN = dict(hydraulic=hydraulic, metal_scrape=metal_scrape, crack=crack, jet=jet, liquid=liquid, whoosh=whoosh)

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
```

Add new synth types for other actions (gears, arcs, impacts) in the same style when the topic
needs them. A CC0 recording can be placed the same way: load it, `norm()` it, add at `int(t*SR)`.

### 5c. Cinematic mix — the voice always wins

Levels (peaks before the final loudness pass): voice ≈ −3 dBFS; Foley hits −4…−10 dBFS
(impacts loudest, textures quietest); transition whooshes ≈ −10 dBFS; ambience ≈ −24 dBFS.
The voice is **sidechain-ducked over** the whole effects/ambience bed, so effects swell in the
gaps and step back while AndrewNeural speaks. Final loudness **−14 LUFS integrated,
true peak ≤ −1.5 dBTP** (YouTube). Mix command:

```bash
ffmpeg -y -i assets/voice/vo.mp3 -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,asplit=2[vo][key];\
[1:a][2:a]amix=inputs=2:normalize=0[bed];\
[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];\
[vo][duck]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[mix]" \
-map "[mix]" -c:a pcm_s16le assets/audio/mix.wav
```

Listen-check (or measure with `ebur128`) at least one spot where a loud effect overlaps speech:
every word must stay clearly intelligible. If not, lower that cue's `gain_db` and re-run.

## 6. Output rule — always a finished .mp4

Every run ends with ONE downloadable `.mp4` that already contains **animation + voice + Foley/
ambience mix + captions** (captions burned in). Never stop at an HTML preview, separate audio file or SRT.

Preferred pipeline (this repository already uses HyperFrames — read the `/hyperframes` skill first):

1. Create the project folder `kanal-1-muhendislik/<topic>/` (e.g. `kanal-1-muhendislik/heat-pump/`), 1080x1920 composition.
   Older productions (`liquid-cooling/`, `out/`) stay where they are; never write new videos there.
2. Voice: `tools/vo_edge.py` → `assets/voice/vo.mp3` + `words.json`; add vo.mp3 as an `<audio>` clip.
3. Build the cross-section stage, label boxes and caption composition per sections 2–3.
4. Foley: write `cues.json` from the timeline's action times → `tools/sfx_synth.py` →
   mix with the 5c command into `assets/audio/mix.wav` (section 5).
5. `npx hyperframes check`, then `npx hyperframes snapshot --at ...` and look at the frames.
6. Render at 60 fps (Playwright-driven headless Chromium capture + FFmpeg encode).
7. Final pass with FFmpeg to guarantee the spec, using the finished mix as the only audio:

```bash
ffmpeg -y -i render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart kanal-1-muhendislik/<topic>/<topic>.mp4
```

(Always replace any audio the render carries with `mix.wav`, so voice and effects are never doubled.)

Fallback without HyperFrames: render the HTML page frame-by-frame with Playwright
(`page.screenshot` per frame at 60 fps after seeking the GSAP timeline), pipe the PNGs to FFmpeg
(`-framerate 60 -i frame_%05d.png`), and mux `mix.wav` with the command above.

8. Verify with `ffprobe`: 1080x1920, 60 fps (r_frame_rate 60/1), has an audio stream,
   duration 20–30 s. Then save to `kanal-1-muhendislik/<topic>/<topic>.mp4` (commit it; intermediate
   renders in `kanal-1-muhendislik/<topic>/renders/` are git-ignored) and give the user that file.

## Checklist before delivering

- [ ] §2f reference style: full-scale machine in a real setting; 0–2 s dive through the semi-transparent shell; x-ray shows flow + energy transfer; layered parts physically interacting; operator cab / robotic arm controlling the machine in the main 3D scene (no PiP, no flat 2D schematic)

- [ ] 1080x1920, 60 fps, 20–30 s, H.264 + AAC
- [ ] Background matches the topic (studio for chip/quantum/space, realistic site/sky/skyline for field/construction)
- [ ] 3D cross-section, smooth zooms, label boxes
- [ ] Bold white captions, middle-lower, active word `#38BDF8`, dark strip behind, readable on light backgrounds
- [ ] Voice is edge-tts `en-US-AndrewNeural`, captions in sync with it
- [ ] Every on-screen physical action has a Foley cue at its exact frame; transitions have whooshes; ambience matches the background
- [ ] SFX are synthesized (seeded) or CC0 with sources in `assets/sfx/CREDITS.txt`
- [ ] Mix: voice ducks the bed, every word intelligible, −14 LUFS / ≤ −1.5 dBTP
- [ ] Single finished `.mp4` at `kanal-1-muhendislik/<topic>/<topic>.mp4`, verified with ffprobe
- [ ] Every critical step done by a real tool (robot arm, hydraulic holder, press, welding head…); no part floats into place
- [ ] Contact micro-effects: coolant mist, swarf/sparks, pressure ring, tool retraction; only one leader-line label on screen at a time
- [ ] 20–30 s total; payoff action from second 1 (0–3 s); one-sentence "why" by 7 s; a camera/zoom/tool change every 2.5–3.5 s
- [ ] Ends on one result sentence; any legal/safety note only as small text in the last 1.5 s (not spoken)
- [ ] Hook = one of the six §2e patterns (named in the script header); no /yt-viral or /yt-script run needed
