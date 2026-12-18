---
name: anatomi-shorts
description: House style for the second channel's human-anatomy YouTube Shorts (kanal-2-anatomi). Use whenever the user asks for an "anatomi shorts", an anatomy / physiology / human-body / medical explainer short, or a vertical video on how an organ, bone, muscle, nerve, vessel or body system works. Fixes the format (1080x1920, 9:16, 60fps), the 3D semi-transparent anatomical cut-away look on a dark clinical background, the word-highlight caption style, the edge-tts en-US-ChristopherNeural voiceover, frame-synced physiological SFX with a voice-first mix, medical-accuracy and YouTube-safety rules, and always saves one finished downloadable .mp4 to kanal-2-anatomi/<video-adi>/<video-adi>.mp4.
---

# Anatomi Shorts — kanal 2 house style

Every video made with this skill follows ALL of the rules below. They are not suggestions.
If a rule cannot be met (a tool fails, a network host is blocked), stop and report the exact
error to the user; do not silently swap in another voice, size, style or output folder.

This channel is separate from the engineering channel (`muhendislik-shorts`, `kanal-1-muhendislik/`).
Never write anatomy files into `kanal-1-muhendislik/`, `out/` or the old engineering folders.

## 0. Output location (fixed)

- `<video-adi>`: lowercase kebab-case English slug of the topic, ASCII only
  (e.g. `heart-valves`, `knee-acl`, `how-neurons-fire`).
- The whole HyperFrames project lives in **`kanal-2-anatomi/<video-adi>/`**.
- The finished, downloadable video is **`kanal-2-anatomi/<video-adi>/<video-adi>.mp4`**
  (plain H.264/AAC MP4 with `+faststart`, committed to git so it can be downloaded straight from
  the repository). Intermediate renders go to `kanal-2-anatomi/<video-adi>/renders/` (git-ignored).
- If the folder already exists, ask before overwriting; otherwise add a suffix (`-v2`).

## 1. Format

- Resolution **1080x1920** (vertical, 9:16), **60 fps**.
- YouTube Shorts: **20–30 seconds, ideal 24–28** (see §2d — tight, payoff-first).
- Video H.264 (`libx264`, `yuv420p`, `-crf 18`, `-preset slow`), audio AAC 48 kHz 192 kbps,
  `-movflags +faststart`. Keep the file under ~100 MB (GitHub limit); raise `-crf` to 20–22 if needed.

## 2. Visual style

### 2a. Background (same family for every topic)

- Dark **clinical / medical-imaging studio**: deep teal-navy gradient `#03121A` → `#06222E`,
  soft vignette, faint hexagonal or MRI-slice grid, subtle floating particles, rim light on the model.
- The body-silhouette context layer is **mandatory**, not optional — see §2a-bis (it overrides
  "faint hexagonal grid / empty dark space" wherever they conflict).
- Never a flat white or flat single-colour background. No real photographs of patients, cadavers
  or surgery.

### 2a-bis. Mandatory transparent human silhouette + organic tissue rule (ZORUNLU ŞEFFAF İNSAN SİLÜETİ VE ORGAN DOKUSU KURALI)

Permanent default for **every** anatomy production from now on; it overrides §2a and §2b wherever they conflict.

1. **No empty background.** The backdrop is never an empty hex grid or a flat dark void; something anatomical always fills the frame.
2. **Glass mannequin.** Every anatomical scene sits inside a semi-transparent, blue-glass-lit 3D human body
   silhouette (anatomical glass mannequin). Surrounding tissue stays visible at low opacity: ribs, muscle layers,
   neighbouring organs and tissue fibres (instanced fibres / layered translucent meshes, rim-lit).
3. **0–2 s dive-in.** The camera starts outside the glass body and dives quickly through the relevant region
   (rib cage, head, spine, knee, …) straight onto the target organ with organic, deep, shaded tissue
   (cardiac muscle, vessel wall, bone tissue) — not flat line diagrams. This dive is the first 2 s of the §2d payoff hook.
4. **Hand in the main 3D scene, no PiP.** The gloved surgeon's hand is shown directly in the main 3D scene,
   holding the instrument as it enters through the translucent body surface. A small corner inset / PiP box
   (e.g. top-right) is **not** allowed; this replaces the "small inset" option in §2c.2.

### 2b. Main visual

- A **3D semi-transparent anatomical model / cut-away** of the subject: show the inside — layers
  (skin → fascia → muscle → bone), chambers, valves, fibres, vessels; flows animated as particles
  or arrows (blood red `#E5484D` arterial / `#4C6FFF` venous, nerve impulses `#FDE047`,
  air `#E0F2FE`, lymph `#A3E635`).
- Stylised, clean "medical illustration" look (rendered tissue colours, glassy shading, no gore,
  no realistic blood spatter, no exposed real human remains). Built in HTML/CSS/SVG/Three.js with
  deterministic, seekable animation (GSAP timeline).
- **X-ray / layer reveal** transitions: peel or fade outer layers to show inner structures.
- **Camera:** smooth eased zoom-ins, orbits and pans to the structure being explained
  (`power2.inOut` / `power3.inOut`, 0.8–1.5 s). No hard jump cuts on the main model.
- **Anatomical label boxes:** thin-bordered callouts (1–2 px `#2DD4BF` or white @60%, fill
  `rgba(3,18,26,0.78)`), English common name in bold + Latin term as a small monospace sub-label
  (e.g. **Mitral valve** / `valva mitralis`), with numeric facts where useful
  (`~100,000 beats/day`, `5 L/min`). Leader line draws in, then the box fades/slides in exactly
  when the voice names that part.
- Safe zone: keep labels out of the top ~220 px, the bottom ~380 px and the right ~140 px.

### 2c. Mandatory procedure tool + hand rule (ZORUNLU İŞLEM VE ALET DETAYI)

1. **Nothing floats into place by itself.** No implant, screw, lens, stent, crown, catheter, basket or
   other part may drift down through empty space onto its seat.
2. **Every critical step is physically performed on screen** by a realistic 3D instrument held by a
   **gloved surgeon's hand** (blue/purple **nitrile glove**, stylised, clean — no blood) that enters the
   frame, does the action and leaves: e.g. contra-angle handpiece / drill head, torque wrench / driver,
   scalpel, forceps, catheter or guidewire advanced by hand, laser probe / fiber, retrieval basket handle.
   Endoluminal steps (inside a vessel, ureter, etc.) show the device entering from its access point and,
   at least once, the hand/handle outside the body driving it, shown in the main 3D scene through the translucent body surface (§2a-bis; no PiP inset).
3. **Contact micro-effects are mandatory** at every moment of physical contact:
   - drilling / cutting / grinding: a fine **cooling-water spray (irrigation mist)** at the contact point
     plus small **micro chips** (bone / tooth / stone micro-chips, never blood) flying off and settling;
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
3. **0–3 s — Payoff hook:** the main action the title promises (stent opening, laser cracking the stone, implant seating, the saw resurfacing bone) is shown from the **first second**, by the gloved hand + instrument making direct contact (§2c). No logo, title card or establishing shot first; the first spoken sentence lands on that action.
4. **3–7 s — Short "why":** the problem is told in **one short sentence**, at most 4 s, over a quick cut-away / cross-section.
5. **7–22 s — Main mechanism:** the camera angle, push-in / zoom or an active tool move changes **every 2.5–3.5 s**; no shot ever holds still.
6. **22–28 s — Clear result:** end on **one punchy result sentence**. No long goodbye or warning is read aloud; `Educational content — not medical advice.` appears only as small on-screen text in the **last 1.5 s**, never as voice-over.

### 2e. Hook patterns — use one of these six, no extra research (ZORUNLU KANCA KALIPLARI)

Distilled from the 21 proven hook formulas of the youtube-agent pack (`yt-script/hooks.json`). Write the
script **directly** with one of these six; do **not** run `/yt-viral` or `/yt-script` first. The hook is
the first spoken line + the 0–3 s payoff shot (§2d) + a 2–4 word on-screen text (different words from the voice).

| Pattern | From formula | Shape (0–3 s) | Example line | Fails when |
|---|---|---|---|---|
| **Visual Proof** | The Receipt + The Reveal | Show the action/result on screen first, explain second | "This is a blocked artery opening — right now." | the shot does not show it in the first 2 s |
| **Mechanism Reveal** | The Reveal + The Teardown | Promise the hidden mechanism, open the cut-away at once | "Here is what a stent does inside your heart." | the cut-away comes after 3 s |
| **Scale Shock** | The Statistic + The Superlative | One true, sourced number or size, stated flat, with a size reference in frame | "A tube thinner than a pencil lead reopens a heart." | the number is not in `SOURCES.md` — then pick another pattern |
| **Secret Inside** | The Insider | What happens inside something viewers see every day but never inside | "Inside every heartbeat, four valves slam shut." | it is not actually hidden / everyday |
| **Before-After** | Before and After | Two states, one cut (or one wipe) between them | "Worn knee. Same knee, new joint surface." | there is no clear visual change |
| **Extreme Pressure** | The Impossible Claim + The Warning | A force, heat, pressure or precision that sounds impossible, then the proof starts at once | "This laser shatters a kidney stone harder than bone." | proof does not start by 6 s, or the figure is exaggerated |

Rules: one pattern per video (name it in the script header); true and checkable, no clickbait; the title
and thumbnail promise exactly what 0–3 s shows; script **20–30 s** (≈ 55–70 words), then go straight to
production.

### 2f. Reference style guide — Zack D. Films + VOKA 3D (REFERANS KANAL TARZI)

Source: the two reference channels as described by the channel owner (@zackdfilms for pace/camera, @VOKA3D for look/material), plus the
VOKA-style reference clip analysed in this repo (glass body, striated tissue, calm camera, glass labels). The channels' videos themselves were
not viewable from the build sandbox (video hosts blocked), so these are working rules, not frame-measured facts. Applies on top of §2a-bis, §2c, §2d.

**A. Pace and camera (Zack D. Films style)**
1. Total 24–28 s, no dead time. Every shot is the next action; nothing "introduces" the topic.
2. **0–2 s camera dive:** start on the whole translucent mannequin, then dive fast (ease-out: slow first ~0.5 s hold, then a hard push-in over ~1 s)
   through the relevant body region straight into the target tissue. By ~1.8 s the viewer is on the active intervention (§2d.3).
3. Intervention first, explanation second: the instrument is already touching or entering tissue when the dive lands.
4. A new angle, push-in or tool move every 2.5–3.5 s; cuts between body scale and organ scale are allowed (teal scan-wipe flash 0.15 s), orbits stay slow.
5. Hand/instrument beats: gloved hand shown at the body entry point (§2a-bis.4), then the camera follows the instrument inside the vessel/tissue.

**B. Look and materials (VOKA 3D style)**
1. Dark clinical backdrop (deep blue/teal) behind a **translucent blue-glass body shell**: fresnel rim glow, near-transparent centre, brighter silhouette edges, faint overhead bokeh. No flat hex-grid void.
2. Inside the shell: shaded **organic tissue** — striated red muscle (fibre texture + bump), wet clearcoat on organs/vessels, off-white low-opacity bone, pink vessels with soft emissive. Surrounding layers stay at low opacity so the target organ reads first; chest-front layers fade out as the camera dives in.
3. **Metallic medical device in physical contact with tissue:** brushed-metal / nitinol / glass-capsule materials with specular highlights, the device visibly deforming or displacing tissue (leaflets pushed aside, vessel wall pressed, pressure ring), never floating. Device and tissue share lighting (key + teal rim).
4. Labels: thin glass callouts, one at a time, leader line to the exact structure (existing §2b/§2c.4 rules).
5. Calm, confident camera on the tissue; motion comes from the tissue/device, not from shaky moves.

**C. Do not** copy any channel's footage, logos, wording or exact compositions — only the style principles above.

### 2g. Mandatory rich colour palette + texture contrast (ZORUNLU ZENGİN RENK PALETİ VE DOKU KONTRASTI KURALI)

This rule **overrides** the teal-navy colours in §2a and the "blue-glass" / blue-purple glove wording in §2a-bis and §2c wherever they conflict.

1. **No monochrome blue look.** The outer human silhouette may stay a soft cool glass/ice tone, but the inner scene must use warm, rich anatomical colour contrast against it.
2. **Tissue colours are realistic and clearly separated:**
   - bone: warm ivory / cream `#F5E6D3`;
   - muscle and connective tissue: warm coral / red `#D9534F` / `#E07A5F`;
   - vessels: vivid ruby red (arterial) and sapphire blue (venous);
   - nerves and healing signals: warm gold / amber `#F59E0B`;
   - medical implants: bright silver-titanium or gold-plated.
3. **The studio background is not the same flat blue every video.** Pick per topic: deep petrol green, dark anthracite-graphite, or a warm clinical navy-burgundy gradient studio light. Keep it dark and vignetted so tissue colours pop.
4. **Surgeon gloves** are natural sterile cream/latex or dark teal — never light ice blue — so they do not blend into blue light in the scene.

## 3. Captions — fixed on every video

- Position: middle-lower, caption block centred around y ≈ 1300–1450 px.
- Bold white sans-serif (Inter / Montserrat, weight 800–900), ~64–76 px, 2–4 words per group, max 2 lines.
- **Active word highlight: bright teal `#2DD4BF`** (slight scale 1.0 → 1.08); other words white.
  (Teal is this channel's signature; the engineering channel uses blue — do not mix them.)
- Soft dark strip behind the text `rgba(0,0,0,0.6)`, rounded corners, padding ~12 px 24 px,
  text shadow `0 2px 8px rgba(0,0,0,0.6)`. No heavy outlines.
- Word timings come from edge-tts `WordBoundary` events (section 4) — never estimated.

## 4. Voiceover — edge-tts, en-US-ChristopherNeural

- Always the free **`edge-tts`** library with voice **`en-US-ChristopherNeural`** (calm,
  clear, documentary male). No other engine or voice unless the user changes this skill.
- Script language: English. First sentence = the payoff action (§2d), one-sentence "why",
  short sentences, one idea per sentence, end with one result sentence. Rate `+5%`…`+10%`.
- Install: `pip install edge-tts`; needs `speech.platform.bing.com`.
- In a sandbox whose HTTPS proxy uses its own CA, edge-tts (which trusts only `certifi`) fails
  with `CERTIFICATE_VERIFY_FAILED`: point certifi at the proxy CA bundle
  (e.g. `SSL_CERT_FILE` / append to `certifi.where()` in a venv), never disable verification.
- Save as `tools/vo_edge.py` in the project:

```python
# tools/vo_edge.py  —  usage: python tools/vo_edge.py script.txt assets/voice
import asyncio, json, sys, pathlib, edge_tts

VOICE = "en-US-ChristopherNeural"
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
                start = chunk["offset"] / 1e7
                end = (chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"text": chunk["text"], "start": round(start, 3), "end": round(end, 3)})
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    print(f"{len(words)} words, ends at {words[-1]['end'] if words else 0}s")

asyncio.run(main(sys.argv[1], sys.argv[2]))
```

- Group `words.json` into 2–4-word caption groups (break on punctuation) and drive the
  `#2DD4BF` highlight from each word's `start`/`end`.
- Video duration = voice length + ~0.6 s tail (still ≤ 30 s total).

## 5. Medical accuracy and YouTube safety

- Facts must match standard references (Gray's Anatomy, OpenStax Anatomy & Physiology, Terminologia
  Anatomica for Latin names). Use round, well-established numbers and say "about" / "roughly".
  If unsure of a fact, leave it out rather than guess.
- **Correct inaccurate wording in the request automatically.** If a label, number or claim in the
  user's brief is wrong or misleading (e.g. "TITANIUM MESH STENT" — coronary stents are usually
  cobalt-chromium / platinum-chromium), use the accurate version in labels and voiceover without
  asking first. Keep it close to the user's wording and length (e.g. "COBALT-CHROMIUM MESH STENT").
  In the final message, list each correction in one line: what was requested → what was used → why.
  Record the same in `SOURCES.md`.
- Educational only: no diagnosis, treatment or dosage advice. For disease/injury topics add
  `Educational content — not medical advice.` as small on-screen text in the last 1.5 s only (not spoken).
- Stylised visuals only (see 2b) so the video stays within YouTube's graphic-content rules;
  no shock thumbnails, no real surgical footage.
- Put the fact sources in `kanal-2-anatomi/<video-adi>/SOURCES.md`.

## 6. Physiological SFX and mix

### 6a. Cue rules

- Every visible physiological action gets a sound synced to its frame: heartbeat "lub-dub",
  valve snap, blood flow, breath in/out, muscle contraction/stretch, joint click, bone crack (for
  fractures, kept soft), nerve impulse zap, digestion gurgle. Light **whoosh** on layer reveals and
  big camera moves; continuous low **clinical ambience** (soft room tone + very quiet airy pad).
- Cue list from the GSAP timeline, never by ear:
  `{"t": <s, 3 decimals>, "type": ..., "dur": ..., "gain_db": ...}`; `t` on the frame where the
  action starts (60 fps → 16.7 ms per frame). Sustained sounds may start ~50 ms early.
- Sources: (1) seeded Python synthesis below (default); (2) CC0 / public-domain recordings only,
  with URL + licence in `assets/sfx/CREDITS.txt`; (3) if a host is blocked, report it and fall back
  to synthesis — never invent a source.

### 6b. Synthesis + sample-accurate placement — `tools/sfx_synth.py`

```python
# tools/sfx_synth.py — deterministic physiological SFX + sample-accurate placement
# usage: python tools/sfx_synth.py cues.json duration_s assets/sfx
# types: heartbeat, flow, breath_in, breath_out, muscle, click, crack, zap, gurgle, whoosh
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
def ambience(d):
    n = int(d*SR); t = t_(n)
    pad = sum(np.sin(2*np.pi*f*t) for f in (110, 164.8, 220)) * 0.02
    return (lp(rng.standard_normal(n), 160)*1.5 + pad) * env(n, 1.0, 1.0)

GEN = dict(heartbeat=heartbeat, flow=flow, breath_in=breath_in, breath_out=breath_out, muscle=muscle,
           click=click, crack=crack, zap=zap, gurgle=gurgle, whoosh=whoosh)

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
```

### 6c. Mix — the voice always wins

Peaks before loudness pass: voice ≈ −3 dBFS; heartbeat/click/crack −6…−10 dBFS; flow/breath/
gurgle −12…−16 dBFS; whooshes ≈ −12 dBFS; ambience ≈ −26 dBFS. Voice sidechain-ducks the bed.
Final **−14 LUFS integrated, true peak ≤ −1.5 dBTP**:

```bash
mkdir -p assets/audio && ffmpeg -y -i assets/voice/vo.mp3 -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,asplit=2[vo][key];\
[1:a][2:a]amix=inputs=2:normalize=0[bed];\
[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];\
[vo][duck]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[mix]" \
-map "[mix]" -c:a pcm_s16le assets/audio/mix.wav
```

Check (listen or `ebur128`) a spot where a loud cue overlaps speech; every word must stay clear.

## 7. Pipeline — always ends with one finished .mp4

Read the `/hyperframes` skill first (this repository uses HyperFrames).

1. `V=<video-adi>`; create `kanal-2-anatomi/$V/` (HyperFrames project, 1080x1920 composition,
   same layout as other projects: `index.html`, `compositions/`, `assets/`, `tools/`, `hyperframes.json`).
   Run every command below from inside that folder.
2. Script → `assets/voice/script.txt`; `python tools/vo_edge.py assets/voice/script.txt assets/voice`.
3. Build the anatomical stage, label boxes and captions (sections 2–3).
4. `cues.json` from the timeline → `python tools/sfx_synth.py cues.json <dur> assets/sfx` → mix (6c).
5. `npx hyperframes check`, then `npx hyperframes snapshot --at ...` and look at the frames
   (accuracy of labels, caption readability, safe zone).
6. Render at 60 fps into `renders/render.mp4` (HyperFrames render, or the fallback: Playwright
   frame-by-frame screenshots after seeking the GSAP timeline → `ffmpeg -framerate 60 -i frame_%05d.png`).
7. Final encode, replacing any render audio with the mix, straight into the channel folder:

```bash
ffmpeg -y -i renders/render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart "$V.mp4"
```

8. Verify: `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration "$V.mp4"`
   → h264 1080x1920 60/1, aac, duration 20–30 s.
9. Commit the project and `kanal-2-anatomi/$V/$V.mp4` (renders/ stays ignored), push, and give the
   user the path `kanal-2-anatomi/<video-adi>/<video-adi>.mp4` (send the file with SendUserFile when available).

## Checklist before delivering

- [ ] Saved as `kanal-2-anatomi/<video-adi>/<video-adi>.mp4` — nothing written to `out/` or `kanal-1-muhendislik/`
- [ ] 1080x1920, 60 fps, 20–30 s, H.264 + AAC, faststart, < 100 MB
- [ ] §2f reference style: 0–2 s dive into tissue, glass shell + organic shaded tissue, metallic device physically interacting with tissue
- [ ] §2a-bis: no empty background; scene inside a translucent blue-glass human silhouette with low-opacity ribs/muscle/organs/fibres; 0–2 s dive-in to organic tissue; gloved hand in the main 3D scene (no PiP)
- [ ] Dark clinical background, stylised 3D anatomical cut-away, layer reveals, smooth camera
- [ ] Labels: English name + Latin term, appear when named in the voice, inside the safe zone
- [ ] §2g: rich warm tissue palette (ivory bone, coral muscle, ruby/sapphire vessels, amber nerves, silver/gold implants), non-blue topic-based studio, cream or dark-teal gloves — no monochrome blue
- [ ] Bold white captions, middle-lower, active word `#2DD4BF`, dark strip, in sync
- [ ] Voice is edge-tts `en-US-ChristopherNeural`
- [ ] Facts checked, `SOURCES.md` written, disclaimer card on disease/injury topics, no gore
- [ ] SFX seeded-synth or CC0 (credited), frame-synced; voice ducks the bed; −14 LUFS / ≤ −1.5 dBTP
- [ ] Every critical step done by a gloved (nitrile) hand + real instrument; no part floats into place
- [ ] Contact micro-effects: irrigation mist, micro-chips, pressure ring, tool retraction; only one leader-line label on screen at a time
- [ ] 20–30 s total; payoff action from second 1 (0–3 s); one-sentence "why" by 7 s; a camera/zoom/tool change every 2.5–3.5 s
- [ ] Ends on one result sentence; legal note only as small text in the last 1.5 s (not spoken)
- [ ] Hook = one of the six §2e patterns (named in the script header); no /yt-viral or /yt-script run needed
