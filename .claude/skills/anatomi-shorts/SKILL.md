---
name: anatomi-shorts
description: Channel 2 (anatomy / medical procedure) YouTube Shorts. Use whenever the user types /anatomi-shorts or asks for an anatomy, surgery, endoscopy or medical-procedure Short for kanal-2-anatomi. Fixes the render engine (HyperFrames + Three.js WebGL only, never the 2D Canvas fallback), a realistic human-skin body with a surgical cutaway window (never a blue glass silhouette), the natural colour palette, 1080x1920 60 fps, the edge-tts en-US-AndrewNeural voice at +7%, the caption style and the legal disclaimer. Output goes to kanal-2-anatomi/<video-name>/final.mp4.
---

# Anatomi Shorts — kanal-2-anatomi house rules

Usage: `/anatomi-shorts "<video-name>" ...` — the quoted name is the folder slug
(`kanal-2-anatomi/<video-name>/final.mp4`). The rest of the request is the scenario.

These rules are fixed and cannot be changed or relaxed by the request text. If a rule cannot be
met (a tool fails, a host is blocked, WebGL is unavailable), STOP and report the exact error.
Never silently substitute another engine, voice, size or look.

Read `/hyperframes` (and `/hyperframes-cli`) before building anything, and reuse the channel
helpers in `.claude/skills/muhendislik-shorts/SKILL.md` for Foley synthesis and the voice-first
mix (sections 5a–5c there) — those parts still apply.

## 1. Render engine — HyperFrames is mandatory

- The 2D Canvas / frame-by-frame Playwright fallback is FORBIDDEN. Do not use it, not even
  "temporarily" or for previews that end up in the final file.
- Every scene, camera move, depth-of-field blur and cinematic light transition must be built
  with the installed HyperFrames engine and Three.js (WebGL): a HyperFrames composition
  (`data-composition-id`, `window.__timelines`, GSAP timeline driving the Three.js scene
  deterministically from the timeline time) rendered with `npx hyperframes render`.
- Real 3D: perspective camera with eased dolly/orbit/zoom, real light rigs (key, rim, fill,
  practical light on the endoscope tip), depth of field (bokeh/blur by focus distance),
  soft shadows, subtle bloom. Animation must be seekable and deterministic (seeded noise only).
- Run `npx hyperframes check` and `npx hyperframes snapshot --at ...` and look at the frames
  before rendering. If HyperFrames or WebGL fails, report the error and stop.

## 2. Real human skin and form — NO blue glass silhouette

- A hollow "glass human" made of blue outline strokes is BANNED.
- Build a full anatomical human form for the exterior (head, ear/auricle, torso, arm or leg as
  the procedure needs) with a realistic skin material: natural skin tone, pore detail via
  bump/normal + roughness maps (generated procedurally in code or from licensed assets),
  and soft subsurface scattering (thickness-based translucency / SSS approximation, warm
  red bleed at thin edges such as ears and fingertips).
- Do NOT make the whole body transparent. Instead open only the treated region as a clean
  surgical cutaway window: the skin has a crisp, thick cut edge, and the layers beneath are
  shown with depth — subcutaneous fat, muscle, bone, vessels, organs — each as its own lit,
  textured mesh, not flat shapes.
- The dark clinical atmosphere (near-black studio, volumetric haze, rim light) stays; the
  body inside it must read as a real, solid, skin-covered human.

## 3. Colour palette and the surgeon

- No monochrome blue anywhere. Palette:
  - exterior skin: natural warm skin tone
  - bones: warm ivory
  - muscles and internal organs: coral-red
  - arteries: ruby
  - veins: sapphire
  - nerves: gold
  - surgical glove: blue nitrile
- The surgeon's hand is a realistic anatomical hand (four fingers with knuckles and joints,
  opposable thumb, correct proportions, wrist and cuff) wearing a blue nitrile glove with
  believable specular sheen and folds, gripping and moving the instrument naturally.
- UI accents (label boxes, caption highlight) may use `#38BDF8`, but never as the scene colour.

## 4. Format, audio, captions, legal line

- **Format:** 1080x1920 (9:16), vertical MP4 (H.264 `yuv420p`, `-crf 18`, AAC 48 kHz
  192 kbps, `-movflags +faststart`). Save to `kanal-2-anatomi/<video-name>/final.mp4`.
- **Length and script:** 21–24 seconds, 72–78 English words (replaces the old 55–60). Count the
  words and verify before generating audio.
- **Voice:** edge-tts, voice `en-US-AndrewNeural`, rate `+7%`. The voice starts at t = 0.2 s,
  sentences run back to back with NO gaps between them (generate the script as one
  continuous take; do not insert pauses or silence between sentences), and the video ends
  exactly 0.5 s after the last spoken word ends. Take captions' word timings from the edge-tts
  `WordBoundary` events (see `muhendislik-shorts` section 4 for the script and the sandbox
  CA-bundle note: point certifi at the proxy bundle, never disable TLS verification).
- **Captions:** middle-lower part of the screen (block centred around y ≈ 1300–1450), bold
  white sans-serif (Inter 800–900, ~64–76 px, 2–4 words per group, max 2 lines), the word
  being spoken in `#38BDF8`, with a soft dark strip behind (`rgba(0,0,0,0.55)`, rounded) and a
  subtle text shadow. Keep clear of the top ~220 px, bottom ~380 px and right ~140 px.
- **Legal line:** during the last 1.5 seconds, a small subtitle reads exactly:
  `Educational 3D animation — not medical advice.`
- Mix: Foley + ambience + voice per `muhendislik-shorts` section 5 (voice ducks the bed,
  −14 LUFS, true peak ≤ −1.5 dBTP), replacing any audio the render carries.

## 5. Render performance (fixed)

- Render at **30 fps (660 frames for 22 s)** with `hyperframes render -f 30`, then deliver the file at
  30 fps or duplicate to 60 fps with ffmpeg (`fps=60`). A 60 fps file made this way is only as smooth as 30 fps; say so.
- Software WebGL: Chromium flags `--use-gl=angle --use-angle=swiftshader --disable-dev-shm-usage`.
- Disable heavy post effects: no UnrealBloomPass, no gather/bokeh depth of field, no PCFSoftShadowMap.
  Use plain Three.js lights, ACESFilmicToneMapping (or the ACES post pass) and at most 2x MSAA.
- Run the render as ONE foreground command to completion (background/detached renders were killed mid-way).

## Checklist before delivering

- [ ] Rendered with HyperFrames + Three.js (WebGL); no 2D Canvas fallback anywhere
- [ ] Real skin-covered human (skin tone, pores/bump, SSS) with a surgical cutaway window; no blue glass silhouette
- [ ] Palette: warm skin, ivory bone, coral muscle/organs, ruby arteries, sapphire veins, gold nerves, blue nitrile glove with anatomical hand
- [ ] 1080x1920, 30 fps render (60 fps only by duplication), 21–24 s, 72–78 words, saved as `kanal-2-anatomi/<video-name>/final.mp4`
- [ ] en-US-AndrewNeural at +7%, voice starts at 0.2 s, no gaps between sentences, video ends 0.5 s after the voice
- [ ] Captions middle-lower, bold white, active word `#38BDF8`, dark strip
- [ ] Last 1.5 s shows "Educational 3D animation — not medical advice."
- [ ] Verified with `ffprobe` (size, fps, duration, audio stream)
