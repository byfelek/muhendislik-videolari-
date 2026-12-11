---
name: muhendislik-shorts
description: House style for this channel's engineering YouTube Shorts. Use whenever the user asks for a new engineering/technical Shorts video, a "muhendislik shorts", a vertical explainer of how a machine, system or technology works, or any short for the channel. Fixes the format (1080x1920, 9:16, 60fps), the 3D cross-section look with a topic-based background (dark studio for chips/quantum/space, realistic site/sky/skyline for construction and field machines), the word-highlight caption style, the edge-tts en-US-AndrewNeural voiceover, and always delivers a finished downloadable .mp4.
---

# Mühendislik Shorts — channel house style

Every video made with this skill follows ALL of the rules below. They are not suggestions.
If a rule cannot be met (a tool fails, a network host is blocked), stop and report the exact
error to the user; do not silently swap in another voice, size or style.

## 1. Format

- Resolution **1080x1920** (vertical, 9:16), **60 fps**.
- YouTube Shorts: keep the video **under 60 seconds** (aim for 20–45 s).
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
- Script language: English. Short, punchy sentences. Rate default or `+5%`…`+10%`.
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
- Set the video duration to the voice length + ~0.6 s tail.
- In a sandbox whose HTTPS proxy uses its own CA, edge-tts (which trusts only `certifi`)
  fails with `CERTIFICATE_VERIFY_FAILED`; point certifi at the proxy CA bundle instead of
  disabling verification.

## 5. Output rule — always a finished .mp4

Every run ends with ONE downloadable `.mp4` that already contains **animation + voice + captions**
(captions burned in). Never stop at an HTML preview, separate audio file or SRT.

Preferred pipeline (this repository already uses HyperFrames — read the `/hyperframes` skill first):

1. Create a project folder named after the topic (e.g. `heat-pump/`), 1080x1920 composition.
2. Voice: `tools/vo_edge.py` → `assets/voice/vo.mp3` + `words.json`; add vo.mp3 as an `<audio>` clip.
3. Build the cross-section stage, label boxes and caption composition per sections 2–3.
4. `npx hyperframes check`, then `npx hyperframes snapshot --at ...` and look at the frames.
5. Render at 60 fps (Playwright-driven headless Chromium capture + FFmpeg encode).
6. Final pass with FFmpeg to guarantee the spec:

```bash
ffmpeg -y -i render.mp4 -i assets/voice/vo.mp3 -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart out/<topic>.mp4
```

(If the render already carries the voice track, skip the second input and use `-c:a copy`.)

Fallback without HyperFrames: render the HTML page frame-by-frame with Playwright
(`page.screenshot` per frame at 60 fps after seeking the GSAP timeline), pipe the PNGs to FFmpeg
(`-framerate 60 -i frame_%05d.png`), and mux the edge-tts audio with the command above.

7. Verify with `ffprobe`: 1080x1920, 60 fps (r_frame_rate 60/1), has an audio stream,
   duration < 60 s. Then save to `out/<topic>.mp4` and give the user that file.

## Checklist before delivering

- [ ] 1080x1920, 60 fps, < 60 s, H.264 + AAC
- [ ] Background matches the topic (studio for chip/quantum/space, realistic site/sky/skyline for field/construction)
- [ ] 3D cross-section, smooth zooms, label boxes
- [ ] Bold white captions, middle-lower, active word `#38BDF8`, dark strip behind, readable on light backgrounds
- [ ] Voice is edge-tts `en-US-AndrewNeural`, captions in sync with it
- [ ] Single finished `.mp4` in `out/`, verified with ffprobe
