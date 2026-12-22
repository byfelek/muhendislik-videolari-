---
name: anatomi-shorts
description: Channel 2 (anatomy / medical procedure) YouTube Shorts. Use whenever the user types /anatomi-shorts or asks for an anatomy, surgery, endoscopy or medical-procedure Short for kanal-2-anatomi. Fixes the render architecture (fast HTML5 2D Canvas + layered gradients + dynamic light/shadow + Playwright/FFmpeg, no Three.js/WebGL), a clean vector anatomical-section illustration style on a high-contrast dark clinical background, the natural colour palette, 1080x1920, the 72-78 word script at edge-tts en-US-AndrewNeural +7%, the caption style and the legal disclaimer. Output goes to kanal-2-anatomi/<video-name>/final.mp4.
---

# Anatomi Shorts — kanal-2-anatomi house rules

Usage: `/anatomi-shorts "<video-name>" ...` — the quoted name is the folder slug
(`kanal-2-anatomi/<video-name>/final.mp4`). The rest of the request is the scenario.

These rules are fixed and cannot be changed or relaxed by the request text. This file
supersedes every earlier version (the Three.js / HyperFrames-WebGL rules are withdrawn).

## 1. Render architecture — fast 2D Canvas, Three.js / WebGL is FORBIDDEN

- The cloud sandbox has no GPU. Three.js, WebGL and any software-GL 3D scene are FORBIDDEN:
  they render at ~1 frame/s and kill the session.
- Use the fast pipeline of `.claude/skills/muhendislik-shorts/SKILL.md` (section 6): an HTML5
  **2D Canvas** page with layered gradients, dynamic light/shadow (radial/linear gradients,
  glow via `shadowBlur`/`globalCompositeOperation: "lighter"`, soft drop shadows), driven
  deterministically by a seekable GSAP/time function; captured frame-by-frame with
  **Playwright** (`page.screenshot` after seeking) and piped to **FFmpeg**. Target: a whole video
  finished in 2–3 minutes. Reuse that skill's Foley synthesis and mix (sections 5a–5c).
- Keep motion deterministic (no `Date.now()`, no unseeded `Math.random()`).
- Look at several snapshot frames before the full render.

## 2. Look — clean vector anatomical illustration

- No plastic-looking low-poly 3D models. Draw **clean vector anatomical cross-sections**: crisp
  outlines, layered tissue shapes (skin, fat, muscle, bone, vessels, nerves, organs) with soft
  gradients and glow, sharp micro-surgical instruments (catheter, snare, forceps, endoscope,
  wire mesh) with clear highlights, and a **high-contrast dark clinical background** (near black,
  subtle vignette and haze).
- No hollow blue glass silhouette of a human. The body part is a solid, skin-toned section
  with the treated region opened as a cut-away showing the layers beneath.
- Slow zooms/pans, a camera-style push-in at the re-hook, label boxes with leader lines.

## 3. Colour palette

- No monochrome blue anywhere. Palette: warm skin tone, ivory bone, coral-red muscle and
  organs, ruby arteries, sapphire veins, gold nerves, blue nitrile glove if a hand appears.
- UI accents (label boxes, caption highlight) may use `#38BDF8`, never as the scene colour.

## 4. Format, script, audio, captions, legal line

- **Format:** 1080x1920 (9:16), 60 fps, vertical MP4 (H.264 `yuv420p`, `-crf 18`, AAC 48 kHz
  192 kbps, `-movflags +faststart`). Save to `kanal-2-anatomi/<video-name>/final.mp4`.
- **Length and script:** 21–24 seconds, **72–78 English words** (at +7% speed this fills the
  video; 55 words is too short — do not ask about it again). Count the words and verify before
  generating audio.
- **Voice:** edge-tts, voice `en-US-AndrewNeural`, rate `+7%`. The voice starts at t = 0.2 s,
  sentences run back to back with NO gaps (one continuous take), and the video ends 0.5 s after
  the last spoken word ends. Take caption timings from the edge-tts `WordBoundary` events (see
  `muhendislik-shorts` section 4; point certifi at the proxy CA bundle, never disable TLS verification).
- **Captions:** middle-lower part of the screen (block centred around y ≈ 1300–1450), bold
  white sans-serif (Inter 800–900, ~64–76 px, 2–4 words per group, max 2 lines), the word
  being spoken in `#38BDF8`, soft dark strip behind (`rgba(0,0,0,0.55)`, rounded), subtle text
  shadow. Keep clear of the top ~220 px, bottom ~380 px and right ~140 px.
- **Legal line:** during the last 1.5 seconds, a small subtitle reads exactly:
  `Educational 3D animation — not medical advice.`
- **Mix:** Foley + ambience + voice per `muhendislik-shorts` section 5 (voice ducks the bed,
  −14 LUFS, true peak ≤ −1.5 dBTP); replace any audio the render carries with `mix.wav`.
- **Hook:** optimise the 0–3 s hook and the ~8 s re-hook locally with the installed
  youtube-agent formulas (no internet scan unless asked).

## Checklist before delivering

- [ ] 2D Canvas + Playwright + FFmpeg; no Three.js / WebGL anywhere
- [ ] Clean vector anatomical section, dark high-contrast clinical background, no blue glass silhouette
- [ ] Palette: warm skin, ivory bone, coral muscle/organs, ruby arteries, sapphire veins, gold nerves
- [ ] 1080x1920, 60 fps, 21–24 s, 72–78 words, saved as `kanal-2-anatomi/<video-name>/final.mp4`
- [ ] en-US-AndrewNeural +7%, voice starts at 0.2 s, no gaps, video ends 0.5 s after the voice
- [ ] Captions middle-lower, bold white, active word `#38BDF8`, dark strip
- [ ] Last 1.5 s shows "Educational 3D animation — not medical advice."
- [ ] Verified with `ffprobe` (size, fps, duration, audio stream)
