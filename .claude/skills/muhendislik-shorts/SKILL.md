---
name: muhendislik-shorts
description: House style for this channel's engineering YouTube Shorts. Use whenever the user asks for a new engineering/technical Shorts video, a "muhendislik shorts", a vertical explainer of how a machine, system or technology works, or any short for the channel. Fixes the format (1080x1920, 9:16, 60fps), a chained-engineering-crisis story (four physical crises in making a simple everyday object, hook at 0.0 s), macro high-contrast industrial metal with X-ray half-sections, a 3/4 isometric CAD X-ray cut-away look drawn only on a supersampled high-resolution 2D Canvas (no Three.js/WebGL, no human figures) over a dark navy CAD-grid background, a continuous virtual camera, no callout boxes, a mandatory frame self-inspection, the word-highlight caption style, the edge-tts en-US-AndrewNeural voiceover, frame-synced physical Foley SFX with a voice-first cinematic mix, and always delivers a finished downloadable .mp4.
---

# Mühendislik Shorts — channel house style

Every video made with this skill follows ALL of the rules below. They are not suggestions.
If a rule cannot be met (a tool fails, a network host is blocked), stop and report the exact
error to the user; do not silently swap in another voice, size or style.

## Pre-flight check (mandatory, before anything else)

Read and apply `.claude/skills/dogruluk-denetimi/SKILL.md` to the script and scenario **before**
generating audio, writing scene code or rendering, also when the user supplied the text. Fix wrong
or misleading claims without asking, keep 72–78 words at +7% with the chain of 0.03 (hook →
crisis → fix → next crisis → re-hook → payoff), and put the `Doğruluk Düzeltmesi: …` line at the very bottom of the final report.

## 0. Mandatory quality, retention and self-check rules (override everything below)

All of them apply to every video, on the existing GPU-free **2D Canvas + Playwright + FFmpeg**
pipeline. **Section 0.00 outranks everything else in this file.**

### 0.00 Strict visual quality rules (user's fixed rules, never relaxed)

1. **Three.js and low-poly 3D are banned.** No Three.js, WebGL, software-GL or any 3D engine,
   no box / cube / faceted models (the cloud server has no GPU and the result looked blocky and
   amateur). Use ONLY a high-resolution **2D Canvas**: 1080x1920 layout, retina-scaled backing
   store (section 1), smooth anti-aliased vector curves (`arc`, `ellipse`, `bezierCurveTo`,
   `Path2D`, `lineJoin`/`lineCap` = `"round"`) and radial / linear gradient 2.5D shading.
2. **No human figures.** No person, pilot, passenger, worker, hand, face or human silhouette,
   in any style, in any frame, including the background. 100% of the focus is the internal
   mechanism of the machine or device itself. Danger and scale are shown through the machine
   and what it acts on.
3. **Visual standard: AiTelly / Jared Owen level technical illustration.** Precise, detailed,
   mechanically believable parts (teeth, blades, seals, bearings, windings, fasteners), never
   placeholder blocks. This is a quality bar only: draw original art, do not copy their work.
   - **Background:** dark navy / anthracite technical CAD grid (section 2a), so the metal parts
     in front stand out in high contrast.
   - **Materials:** the palette in section 2b.
4. **Mandatory self-audit:** section 0.6. One pixelated edge, low-poly cube or unreadable part in
   the audit frames means the render is **rejected, redrawn and rendered again**.

### 0.03 Story formula: chained engineering crisis (user rule, 2026-12-29)

**Classic encyclopaedic narration is banned** ("a can is made of aluminium", "this machine does X",
a list of parts or process steps). Every video takes a simple-looking everyday object (bucket lid,
cola can, ballpoint pen tip, screw, …) and shows **4 chained physical crises** in manufacturing it.
Each fix causes the next failure (overflow / flash, burning, shrinkage, jamming, tearing,
wrinkling, …), and the failure is **shown happening**, not only said.

Script: **72–78 words**, rate `+7%`.

| Time | Beat | On screen and in the voice |
|---|---|---|
| 0.0–2.5 s | **Hook** | The simple-looking object and **crisis 1** burst in mid-action. Pattern: "Simple aluminum can? Try shaping it without tearing." |
| 2.5–8.0 s | **Fix → crisis 2** | The fix to crisis 1 works, then visibly creates a new physical fault. |
| 8.0–16.0 s | **Inner section + re-hook** | The metal / machine is **cut half open** in X-ray section: micro-channels, pressure or cooling physics in close-up. **Crises 3 and 4** happen and are solved here. A re-hook line lands at ~8 s. |
| 16.0 s–end | **Payoff** | The flawless finished product arrives on screen, moving, and is tied to the invisible engineering behind it. Ends in a loop back to frame 0. |

- The voice runs about 3.1–3.3 words/s at `+7%` (measured on the gyratory-crusher and ABS
  videos), so 72–78 words last about 22–25 s. The payoff starts at 16.0 s and runs to the end of
  the voice. The hook sentence has about 8–9 words.
- Every crisis and fix must be physically true for the real manufacturing process
  (`dogruluk-denetimi`). Never invent a fault to fill a beat: if an object does not have four real,
  linked ones, pick another object.
- Plan it before scene code: a four-row list, `crisis → physical cause → fix → side effect that
  starts the next crisis`.

### 0.04 Visual quality lock (user rule, 2026-12-29)

- **Banned outright:** pixelated or low-poly cube people and amateur Three.js models (also 0.00).
- **Macro first:** the tool-to-material contact fills the frame. **High-contrast industrial metal**:
  dark deep shadows, hard bright specular edges, brushed and machined texture.
- **Section flows** inside the cut: **orange** = heat / molten plastic (`#F97316`), **blue** =
  coolant (`#38BDF8`), **spark particles** where metal really is struck, cut or ground (P3). Flows
  follow the real channels and direction. Only the orange zone glows (0.7); coolant is a saturated
  flow without bloom.

### 0.01 3/4 perspective CAD look (user rule, 2026-12-25)

Target: a depth-rich isometric / perspective CAD illustration, drawn on the 2D Canvas; the depth
comes from projecting every part, not from Three.js / WebGL. These four rules win over 0.0–0.7,
section 2 and the competitor rules; 0.00 wins over them.

#### P1. Flat front or side views are forbidden — 3/4 isometric / perspective only

Machines, rails, gears and pistons are never drawn straight from the front or the side (the 2D
platform-game look). Every scene, inserts and macro shots included, uses a **30-degree 3/4 view**
in which each part shows its **top, side and front faces at the same time**. Cylinders, shafts and
gears have elliptical end faces and visible thickness. Build scenes from 3D coordinates through one
projection helper, so all parts share the same angle:

```js
// x = length, y = up, z = depth (world units) -> screen; 30-degree isometric
const C30 = Math.cos(Math.PI/6), S30 = 0.5;
const iso = (x, y, z) => [(x - z) * C30, (x + z) * S30 - y];
// optional perspective: multiply both by f / (f + d), d = distance along the view axis, f ≈ 2500
```

Draw faces back to front (sort by depth), each face with its own shade: top lightest, one side
mid, the other darkest. A skewed edge on a flat drawing does not count.

#### P2. Semi-transparent X-ray housing — flat grey covers are forbidden

The outer shell never closes into a flat grey rectangle or an opaque lid, not even for one frame.
The steel housing is **always in perspective and semi-transparent** (glass / X-ray: faint faces,
bright edges, rim highlights). The copper windings, hydraulic cylinders, bearings and gears inside
stay visible, drawn with depth and cast shadows. The old "fade to opaque and back" of 0.5 is
withdrawn: the X-ray beat is now a change of shell transparency (e.g. 45% → 10%), never to opaque.

#### P3. Small-scale realistic texture and spark physics

No large crude shapes. Every metal surface gets fine **brushed-steel** streaks that follow the
face's perspective; joints get real **bolts, nuts and washers** (hex heads with their own side
faces); castings get deep soft shadows and contact shadows. Sparks and smoke are **microscopic,
physics-based particles**: many, thin (about 1–4 px at 1080 wide), with gravity, drag, cooling
colour, short motion trails and bounces; smoke is soft, faint and rising. Seeded and a pure
function of time.

#### P4. The virtual camera never stops

No frozen holds, including between scene cuts and at the start and end of each shot: the camera is
always **panning and zooming smoothly towards the current focal point** (spring / easeInOut, 0.4),
with a slow push of at least about 2% of scale per second between the larger moves. A drift that
only oscillates in place does not count.

### 0.02 Mechanics with visible cause and effect (user rule, 2026-12-13 / 12-16)

- **Nothing floats into place by itself.** An assembly or process step is physically performed by
  a tool (press, clamp, welding head, robot arm; never a person or hand) that enters, acts and
  visibly retracts.
- **Contact effects** at every physical contact (chips, coolant mist, sparks, an expanding pressure
  ring), deterministic and each with its Foley cue.
- Every moving part visibly drives or is driven by its neighbour; show the energy chain end to end
  (input → motion → work on the material). Parts may open layer by layer (housing → assembly →
  inner part) with short eased moves.
- The camera angle, zoom or active part changes every 2.5–3.5 s.

### 0.0 The four retention gates (highest priority)

Goal: lift retention from the ~20% band to **50%+**. This is a target to measure in Studio, not a
promise. Where anything below conflicts with these four, these win.

**Banned: abstract part explanation.** Never open on, or narrate, an isolated part with no visible
object, force and consequence ("this is a rotor, it spins"). Every part shown is tied to the thing
it hits, holds, crushes or protects.

1. **Instantly recognisable object at 0.0 s (no abstract close-up).** The first second is never
   only sparks or an unclear metal surface. A viewer must know what they are looking at within
   **0.3 s**: a ship's bow hitting thick ice, ice or a bird entering a jet engine, a giant dam gate,
   an everyday object crushed under a hydraulic press. The object's silhouette is readable, with the
   thing it acts on in the same frame.
2. **Chained-crisis story (0.03).** The script is never a technical definition. Seconds 0–2.5
   open on the object and its first physical failure (tearing, burning, jamming…). The failure must
   be physically true (`dogruluk-denetimi`), and the picture shows that same failure.
3. **High contrast, clean framing.** Keep the 3/4 isometric CAD view and the semi-transparent X-ray
   cut-away. The moving main object contrasts strongly with the background in colour and light
   (e.g. warm lit part on a cool dark backdrop), so the viewer sees at one glance which part moves.
   Background detail stays dimmer, less saturated and softer than the subject.
4. **Chain and payoff rhythm.** Each fix opens the next crisis, so one threat is always
   unsolved until the last one falls (shown in the scene, not with a counter box). From **16.0 s**
   the flawless product resolves the chain in one visual climax.

### 0.1 Close, recognisable hook at 0.0 s — distant and abstract shots are forbidden

Never open on a distant view, and never on a close-up so tight that the object cannot be named.
Frame 0.0 is a **close shot of the collision or point of action** (0.0 rule 1): the recognisable
object and what it acts on fill **~75% of the screen**, already **in active motion**. No fade-in
from black, no title card.

### 0.2 Full-screen layered frame and X-ray machine — no empty space

No flat single-colour area, in any frame: the CAD-grid gradient (2a) covers the whole canvas
(draw it larger than the canvas so pan/zoom never exposes an edge), and the machine and the
material it works on (rock, ice, wood, metal, fluid) fill the frame in **layered gradients**.
The machine's outer shell opens **semi-transparent / X-ray**, showing inner gears, pistons,
windings and bearings **in depth** (back-to-front layers, shading).

### 0.3 2.5D cylindrical volume and particle physics

Flat 2D drawing is forbidden. Every steel shaft, gear, pipe, piston and tool gets cylindrical
volume from **multi-stop linear / radial gradients**: a bright metallic or wet specular highlight
plus a deep shadow side. The scene always has **continuously moving micro-particles** that fit
the action (sparks, flying chips / rock fragments, pressurised fluid flow). Particles are a pure
function of time with a seeded generator.

### 0.4 Dynamic virtual camera

A static camera is forbidden. The camera (canvas `scale` + `translate` interpolation) moves
**continuously** and follows the current focal point, using **spring** and **easeInOut** curves,
never linear. Keep a gentle drift between the larger moves.

### 0.5 X-ray shell and a clean screen

**No callout labels, info boxes or leader lines.** To connect outside and inside, the see-through
outer body changes its transparency at a suitable moment (P2: it never turns opaque). The only text
is the caption (section 3).

### 0.6 Mandatory visual self-inspection loop

After every full render (on the final muxed file), extract frames and LOOK at each PNG with the
Read tool. A successful render or `ffprobe` is not an approval.

```bash
mkdir -p qa
for t in 0.0 0.5 2.0 3.0 4.0 5.0 6.0 9.0 15.0 16.0 18.0 20.0; do
  ffmpeg -y -v error -ss $t -i kanal-1-muhendislik/<topic>/final.mp4 -frames:v 1 qa/t_$t.png
done
```

**Zero-tolerance audit at 0.5, 2.0, 5.0, 9.0 and 15.0 s** (always in the loop above). Look at each
of these PNGs at full size, and also crop the busiest mechanism area to check edges:

```bash
for t in 0.5 2.0 5.0 9.0 15.0; do
  ffmpeg -y -v error -i qa/t_$t.png -vf "crop=540:960:270:480,scale=1080:1920:flags=neighbor" qa/zoom_$t.png
done
```

Move the crop onto the mechanism if it is not in the centre. **A single** jagged / pixelated
corner, low-poly or cube-like shape, unreadable or unidentifiable part, or human figure = the
render is rejected: redraw, render again, audit again.

Reject a frame if ANY of these is true:
- a jagged or pixelated edge, a low-poly / boxy shape, a part that cannot be made out, or any
  human figure (0.00);
- the background is not the dark CAD grid of 2a;
- text overlaps other text (captions, legal line, anything else) or is cut off;
- the frame looks empty, or any area is a flat single colour (the gradient CAD grid is not flat);
- tissue / material depth is weak (flat shapes, no layering, no volume);
- at 0.0 or 0.5 s: the framing is a wide shot, or the object plus the point of action covers less
  than ~75% of the frame, or nothing is moving (compare the two frames);
- at 0.0 s: the object cannot be named at a glance. Test on a thumbnail-size copy
  (`ffmpeg -y -v error -ss 0 -i kanal-1-muhendislik/<topic>/final.mp4 -frames:v 1 -vf scale=270:-1 qa/thumb_0.png`):
  only sparks, a metal surface or an unexplained part means reject;
- the moving main object does not stand out from the background in colour and light;
- from 16.0 s the flawless finished product does not appear, or the chain of crises is not resolved (also extract
  16.0, 18.0, 20.0 and 22.0 s, as far as the video length allows);
- one of the four crises is not visible on screen, or there is no half-open X-ray section between
  8.0 and 16.0 s (also extract 8.0, 10.0, 12.0 and 14.0 s) (0.03);
- a callout box or leader line is visible;
- a part is seen flat from the front or side, or does not show top, side and front faces (P1);
- a housing is opaque or reads as a flat grey rectangle (P2);
- metal has no brushed texture or bolt detail, or sparks are big blobs (P3);
- two frames 0.5 s apart, anywhere in the video, show the same framing (P4).

On any rejection: fix the code, render again, extract all the frames again. Do NOT finish or
deliver until every frame is approved.

Also reject when any of these shows up (frame inspection rules from the same source):
- an element visible before its entrance or after its exit (missing clamp);
- wrong layer order (grade or grain over captions, particles over text);
- weak contrast, or more than one glowing element;
- text in the platform UI zones or touching a frame edge.

Check motion too: extract 6 consecutive frames around the biggest camera move
(`ffmpeg -ss <t> -i <video> -frames:v 6 qa/m_%d.png`) and confirm the step size eases in and out.
Delete `qa/` before each new pass so a stale frame is never inspected.

### 0.7 Motion-design craft (adapted from haidrrrry/claude-remotion-skill, MIT)

Ported to our Canvas pipeline; Remotion itself is not used. Where 0.1–0.6 say otherwise, they win
(e.g. the camera never fully stops; true peak stays ≤ −1.5 dBTP).

- **No linear motion.** Every camera, object and opacity move goes through an easing or spring,
  clamped at both ends. Deterministic helpers (p = progress 0..1, s = seconds since start):

```js
const clamp01 = p => Math.min(1, Math.max(0, p));
const easeInOut = p => (p = clamp01(p), p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3) / 2);
const easeOut = p => 1 - Math.pow(1 - clamp01(p), 3);
// under-damped spring 0 -> 1; zeta .7 camera, .5 snappy hit
const spring = (s, w = 12, zeta = .7) => { if (s <= 0) return 0; const wd = w * Math.sqrt(1 - zeta*zeta);
  return 1 - Math.exp(-zeta*w*s) * (Math.cos(wd*s) + (zeta*w/wd) * Math.sin(wd*s)); };
```

- **Camera curves:** push-in / re-hook = `spring`; travel between focal points = `easeInOut`;
  idle drift = slow sine (scale ±1.5%, a few px). Alternate zoom-in and zoom-out between beats.
- **Entrances** change 2–3 properties together (opacity + offset + scale), staggered 3–6 frames.
  Exits exist and are faster (~10 frames against ~20).
- **Layer order**, bottom to top: background layers → subject → particles → colour grade →
  vignette + faint grain (≤5%) → captions.
- **Rhythm:** hit → short hold of the action → build → hit; something new at least every 1.5 s.
- **Parallax:** back, middle and front layers move at different rates (about 0.3 / 0.6 / 1.0).
- **Fast elements** (>30 px per frame) get a motion trail.
- **One glowing region per frame** (the `#F97316` pressure / heat zone), to steer the eye.
- **Loudness:** run `loudnorm` in two passes (measure with `print_format=json`, then apply the
  `measured_*` values) and confirm with `ebur128=peak=true`.

## 1. Format

- Resolution **1080x1920** (vertical, 9:16), **60 fps**.
- **Retina supersampling (mandatory):** backing store 2160x3840, CSS size 1080x1920,
  `ctx.scale(2, 2)`, `imageSmoothingQuality = "high"`; capture with Playwright
  `deviceScaleFactor: 2` and downscale to 1080x1920 with `lanczos` in the final FFmpeg pass.
  Offscreen layers and cached sprites use at least 2x the largest camera zoom, so a push-in never
  upscales a bitmap.
- YouTube Shorts: keep the video **20–30 seconds** (aim for 21–24 s).
- Video codec H.264 (`libx264`, `yuv420p`, `-crf 18`, `-preset slow`), audio AAC 48 kHz 192 kbps,
  `-movflags +faststart`.

## 2. Visual style, background and materials

### 2a. Background — the same for every topic

- **Dark navy / anthracite technical CAD grid:** vertical gradient `#0B1120` → `#1E293B`, thin
  anti-aliased grid lines (fine grid plus a slightly stronger major grid, low opacity), subtle
  vignette and soft light behind the mechanism.
- No sky, landscape, city or construction-site scenery, and never a flat or white background.
- Only the material the machine physically acts on (rock, ice, water, soil, workpiece) is drawn,
  as a detailed layered cross-section in the foreground, never as scenery.
- The grid moves with the camera at a slower parallax rate (0.3) and stays dimmer than the subject.

### 2b. Main visual and materials

- **Main visual:** a **3/4 isometric CAD-style technical cross-section** (semi-transparent X-ray
  cut-away, projected on the 2D canvas with volume from gradients) of the subject — show the
  inside: layers, channels, moving parts, flows. Draw it on an HTML5 2D Canvas with
  deterministic, seekable animation.
- **Materials** (multi-stop gradients around these base colours):

| Material / element | Look |
|---|---|
| Brushed steel | grey (`#475569` → `#94A3B8` → `#E2E8F0`) with fine brush streaks and a specular band |
| Copper windings | `#D97706`, each turn drawn as its own rounded wire |
| Gold contacts | `#FACC15` with a sharp highlight |
| Outer shell | semi-transparent X-ray, crisp rim-lit outline |
| High pressure / heat | neon orange-red glow `#F97316` |
| Flows (fluid, heat, current, force) | smooth animated flow arrows and particles along the real path |

- **Camera:** per 0.4; moves to the part being explained take 0.8–1.5 s. No hard jump cuts on the
  main model.
- **No label boxes** (0.5): the voiceover and captions name the parts; the camera and lighting
  point to them. Flow arrows show motion only and carry no text.
- Keep all important content inside the Shorts safe zone: avoid the top ~220 px and the bottom
  ~380 px for text (the YouTube UI covers them), and the right ~140 px (action buttons).

## 3. Captions (subtitles) — fixed, identical on every background

- The caption style below **never changes** with the topic or background.
- Position: horizontally centred, **middle-lower part of the screen** (block around
  y ≈ 1300–1450 px, above the bottom UI zone).
- Font: **bold white sans-serif** (e.g. Inter / Montserrat / Arial Black, weight 800–900),
  ~64–76 px, 2–4 words per caption group, max 2 lines.
- **Thick black outline** (`strokeText`, ~10–14 px, `lineJoin: "round"`, drawn under the fill).
  No background strip or box. Check readability on bright backgrounds (snow, sky).
- **Active word highlight:** the word currently being spoken turns **bright light blue `#38BDF8`**
  (optionally a slight scale 1.0 → 1.08); other words stay white.
- Word timings come from edge-tts `WordBoundary` events (section 4) — captions must be in sync
  with the voice, not estimated.

## 4. Voiceover — edge-tts, en-US-AndrewNeural

- Always use the free **`edge-tts`** Python library with voice **`en-US-AndrewNeural`**
  (deep, authoritative male). No other TTS engine or voice.
- Script language: English. Short, punchy sentences. 72–78 words, rate `+7%` (pre-flight check).
- Install: `pip install edge-tts`. Needs internet access to `speech.platform.bing.com`.
- Generate the audio AND word timings with this script (save as `tools/vo_edge.py` in the project):

```python
# tools/vo_edge.py  —  usage: python tools/vo_edge.py script.txt assets/voice
import asyncio, json, sys, pathlib, edge_tts

VOICE = "en-US-AndrewNeural"
RATE = "+7%"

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
- Set the video duration to the voice length + ~0.6 s tail.
- In a sandbox whose HTTPS proxy uses its own CA, edge-tts (which trusts only `certifi`)
  fails with `CERTIFICATE_VERIFY_FAILED`; point certifi at the proxy CA bundle instead of
  disabling verification.

## 5. Scene-specific Foley SFX and cinematic mix

### 5a. Foley rules

- Every **physical action on screen gets its own sound, synced to the frame**: hydraulic piston
  pressure/stroke, metal friction/grinding, rock or concrete breaking, jet/turbine roar, liquid
  flow, gears, impacts, electrical arcs, etc. Plus a light **whoosh on transitions / big camera
  moves** and a continuous **background ambience** that matches where the machine really works
  (`studio` → low room tone/hum for chips, lab and space; `field` → wind, distant site).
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

Pipeline (2D Canvas + Playwright + FFmpeg):

1. Create the project folder `kanal-1-muhendislik/<topic>/` (e.g. `kanal-1-muhendislik/heat-pump/`), 1080x1920 canvas page with the 2x backing store (section 1).
2. Voice: `tools/vo_edge.py` → `assets/voice/vo.mp3` + `words.json`.
3. Draw the cross-section scene, camera and captions per sections 0, 2 and 3, driven by a
   seekable time function (no `Date.now()`, no unseeded `Math.random()`).
4. Foley: write `cues.json` from the timeline's action times → `tools/sfx_synth.py` →
   mix with the 5c command into `assets/audio/mix.wav` (section 5).
5. Seek to several times, screenshot and look at the frames before the full render.
6. Render at 60 fps: Playwright `page.screenshot` per frame after seeking, PNGs piped to FFmpeg
   (`render.mp4`).
7. Final pass with FFmpeg to guarantee the spec, using the finished mix as the only audio:

```bash
ffmpeg -y -i render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart kanal-1-muhendislik/<topic>/final.mp4
```

(Always replace any audio the render carries with `mix.wav`, so voice and effects are never doubled.)

8. Verify with `ffprobe`: 1080x1920, 60 fps (r_frame_rate 60/1), has an audio stream,
   duration 20–30 s. Save to `kanal-1-muhendislik/<topic>/final.mp4`, run the self-inspection loop (0.6), and only
after every frame is approved give the user that file.

## Checklist before delivering

- [ ] Pre-flight fact check (`dogruluk-denetimi`) done before production; corrections listed last
- [ ] 1080x1920, 60 fps, 20–30 s, H.264 + AAC
- [ ] Background is the `#0B1120` → `#1E293B` CAD grid
- [ ] 2D Canvas + Playwright + FFmpeg at 2x supersampling; no Three.js / WebGL / low-poly shapes
- [ ] No human figure anywhere; the focus is the machine's internal mechanism
- [ ] Materials per 2b; frames at 0.5, 2.0, 5.0, 9.0, 15.0 s audited at full size and zoomed, zero defects
- [ ] 0.0 s is a moving close shot of an object recognisable within 0.3 s, ~75% of the frame; not only sparks or metal
- [ ] 0–2.5 s opens on the everyday object failing, not a technical definition; no abstract part explanation
- [ ] Four real, chained crises (each fix causes the next), all visible; no encyclopaedic narration (0.03)
- [ ] 8–16 s half-open X-ray section with channels / pressure / cooling; orange heat, blue coolant, real sparks (0.04)
- [ ] 30-degree 3/4 isometric / perspective everywhere, no flat front, side or top view; the moving object contrasts strongly
- [ ] Housing always semi-transparent; brushed steel, bolts, fine particles; camera never stops (P1–P4)
- [ ] From 16.0 s the flawless product resolves the chain and links it to the hidden engineering
- [ ] Screen 100% filled with layered material; machine armour X-ray with inner parts in depth
- [ ] Shafts, gears, pistons, tools have gradient volume; micro-particles always moving
- [ ] Camera moves continuously with spring / easeInOut
- [ ] No callout boxes or leader lines
- [ ] Bold white captions, middle-lower, thick black outline, active word `#38BDF8`, readable on light backgrounds
- [ ] Voice is edge-tts `en-US-AndrewNeural`, captions in sync with it
- [ ] Every on-screen physical action has a Foley cue at its exact frame; transitions have whooshes; ambience matches the background
- [ ] SFX are synthesized (seeded) or CC0 with sources in `assets/sfx/CREDITS.txt`
- [ ] Mix: voice ducks the bed, every word intelligible, −14 LUFS / ≤ −1.5 dBTP
- [ ] Single finished `kanal-1-muhendislik/<topic>/final.mp4`, verified with ffprobe
- [ ] Self-inspection frames (0.6) all looked at and approved

## Competitor rules — cutaway Shorts (analysed 2026-12-25)

Sources: Jared Owen "Inside of Big Ben" (`unQjxm7DGAk`, 2.4M views, 59 s) and AiTelly "Storm Shadow
Cruise Missiles Engineering" (`aNS87IwX1WM`, 3.3M views, 44 s). Method: storyboard frames (one per
~1 s, 50x90 px) plus auto-caption word times; the videos and audio could not be downloaded, so
timings are ±1 s and no sound design was analysed. Two videos show a practice, not why it worked.
Section 0 and the learned retention rules win over anything here.

1. **0–3 s camera:** one continuous push toward the same point of action, no cut and no pull-back.
   Scale 1.0 at 0.0 s → 1.15–1.35 at 3.0 s. (The competitors barely zoom here, Big Ben ≈1.0–1.1x;
   the number is our choice on top of 0.1.)
2. **X-ray timing:** at 0.0 s the shell is already partly see-through (0.2); it starts opening
   further at ~1.0 s and the inner parts are fully readable by 3.0 s (about a 2 s dissolve). Both
   sources do this: Big Ben's wall dissolves ~1–4 s, Storm Shadow's casing opens ~1–3 s.
3. **Name it as it shows:** a part appears or starts moving between 0.5 s before and 0.3 s after
   the word that names it. Put a cut or large camera move on a number or step word (Big Ben cuts to
   the stair interior on "334 steps").
4. **Tempo:** a new focal area every 4–7 s, with a smaller new event at least every 1.5 s (0.7).
   Never copy the 4 s static holds both sources have (Storm Shadow 4–8 s): that is our danger zone.
5. **Do not copy:** opening on the whole tower or missile, title cards, "STEP n" and part-label
   boxes, blurred letterbox bars.

## Retention feedback loop (analiz/)

> Kullanıcı analiz/ klasörüne YouTube Studio'dan indirdiği retention.csv dosyasını koyduğunda,
> ilgili videonun senaryosuyla saniye saniye eşleştir, izleyicinin en çok kaçtığı anı tespit et ve
> SKILL.md kurallarını bu hatayı tekrarlamayacak şekilde otomatik güncelle.

This skill handles videos under `kanal-1-muhendislik/`. Steps:

1. Find `analiz/<video-name>/retention.csv` with no `rapor.md` beside it, or a CSV newer than
   its report. A bare `analiz/retention.csv` does not name its video: ask which one it is.
2. Run `python tools/retention.py analiz/<video-name>/retention.csv kanal-1-muhendislik/<video-name>` and read
   `assets/script.txt`.
3. Extract the frames around the biggest drop from `final.mp4` and look at them, so the cause
   covers picture and sound, not only the words. A drop in seconds 0–3 is a hook / first-frame
   problem.
4. Write `analiz/<video-name>/rapor.md` in Turkish: the table, the worst moment, the likely cause
   and the rule added. Say that the cause is an inference from one curve.
5. Add one concrete, testable rule under **Learned retention rules** below, with date, video name,
   second and points lost. Merge with an existing lesson instead of duplicating it.
6. A lesson never deletes or weakens section 0 or the user's other fixed rules. If the data points
   against one of them, leave it and tell the user.
7. Commit the report and this file to the session's branch, push, and tell the user what changed.

If the CSV cannot be read, or has no retention curve (a views table, for example), say so and
change no rule.

### Learned retention rules

These apply on top of section 0; none of them relaxes a fixed rule.

Source: one Studio screenshot (2026-12-25), a ~22 s Short whose name it does not show (TMJ or
gyratory crusher): 70.8% swiped away, 131% → 111% over 0–3 s, **19 points lost in second 4–5**,
13 more in 5–6. Causes are inferred from one curve; details in `analiz/studio-2026-12/rapor.md`.

1. **3–7 s is the danger zone.** Never pull back there: the subject keeps at least the frame share
   it had at 3.0 s. At 3.5–4.0 s start a new visible event (push-in, break, puncture, reveal).
2. **No explanation mode.** No card, diagram, comparison graphic or box at any time (0.5), least of
   all between 3 and 7 s. Explain with what moves in the scene.
3. **Short hook, then a second hook.** The hook is the object plus its first crisis (0.03), has at
   most 10 words and is over by about 2.8 s. The next line raises the stakes with the fix and what
   it breaks ("But now …"), never calm background or a definition. The ~8 s re-hook stays.
4. **Frame 0 sells the video.** The most dramatic moment, mid-action, with the first caption
   already on screen at 0.0 s.
5. **No dead ending.** After the 16.0 s payoff, action keeps moving to the last frame and leads
   back into frame 0 (loop).
6. **Extra inspection frames:** 3.0, 4.0, 5.0 and 6.0 s, compared side by side. Reject if the
   framing widens or nothing new has happened.
7. **No silent intro.** The first spoken word and its caption come at ≤ 0.3 s; no title card or
   establishing shot before the voice. State the tension ("should melt, but doesn't") by 3 s.
   Check on the final file that the voice really starts there (`words.json` times are not enough:
   the composition can add an offset). Source: jet-turbine-cooling, voice starts at 3.3 s; the
   user reports nearly the same curve, with the steepest loss in seconds 4–6.

