---
name: anatomi-shorts
description: Channel 2 (anatomy / medical procedure) YouTube Shorts. Use whenever the user types /anatomi-shorts or asks for an anatomy, surgery, endoscopy or medical-procedure Short for kanal-2-anatomi. Fixes the render architecture (fast HTML5 2D Canvas + layered gradients + dynamic light/shadow + Playwright/FFmpeg, no Three.js/WebGL), a macro 2.5D anatomical-section illustration style with full-screen layered tissue, a Zack D. Films story structure (human character doing an everyday action at 0.0 s, continuous camera dive into the body at 2.5 s, return to the character for the last 2.5 s; the character is a semi-realistic 2.5D figure in 3/4 view, never a flat front-facing cartoon), a continuous virtual camera, no callout boxes, a mandatory frame self-inspection, the natural colour palette, 1080x1920, the 72-78 word script at edge-tts en-US-AndrewNeural +7%, the caption style and the legal disclaimer. Output goes to kanal-2-anatomi/<video-name>/final.mp4.
---

# Anatomi Shorts — kanal-2-anatomi house rules

Usage: `/anatomi-shorts "<video-name>" ...` — the quoted name is the folder slug
(`kanal-2-anatomi/<video-name>/final.mp4`). The rest of the request is the scenario.

These rules are fixed and cannot be changed or relaxed by the request text. This file
supersedes every earlier version (the Three.js / HyperFrames-WebGL rules are withdrawn).

## Pre-flight check (mandatory, before anything else)

Read and apply `.claude/skills/dogruluk-denetimi/SKILL.md` to the script and scenario **before**
generating audio, writing scene code or rendering, also when the user supplied the text. Fix wrong
or misleading claims without asking, keep 72–78 words at +7% with the hook → cause → re-hook flow,
and put the `Doğruluk Düzeltmesi: …` line at the very bottom of the final report.

## S. Story structure (Zack D. Films) — mandatory, highest priority

Every video is **human → inside the body → human**. These three rules are permanent. Where any
other rule in this file conflicts with them (0.1–0.6, the learned retention rules), these win.

### S.1 0.0–2.5 s: a human character doing something — never open without a person

- Frame 0.0 shows a stylised, high-quality **human character in warm skin tones** (face profile,
  hand, mouth, ear or arm) in the middle of an everyday action that starts the problem: chewing
  and swallowing gum, holding a cotton swab, getting a splinter, sipping a hot drink.
- Opening on an abstract organ, tissue section, object or graphic alone is **forbidden**.
- Still a close shot in motion: the face / hand and the action fill **~75%** of the frame,
  recognisable within 0.3 s. No full body, no distant view, no fade-in, no title card.
- **Karakter tarzı (zorunlu, açılış ve kapanış): 2D çizgi film YASAK → 2.5D yarı-gerçekçi 3/4
  profil.** A semi-realistic, half-3D stylised human in the Zack D. Films look:
  - **3/4 side view.** A straight front-facing face is forbidden, and so is any cartoon or anime
    face (oversized eyes, button or line nose, outline-only features, flat blush circles).
  - **Realistic anatomical proportions:** eyes at mid-head height and normal size, a nose with
    bridge, tip and nostril, lips with volume, a defined jaw and chin, an ear with inner folds,
    a neck that joins the head correctly. The far side of the face is foreshortened.
  - **Multi-stop warm skin gradients** (at least 4 stops) with one consistent key light and clear
    shadows on the **nose, cheekbone, jawline and neck**, plus soft highlights and a rim light.
    Form comes from light and shadow, not from dark outlines.
  - Readable expression. No stick figure, flat icon or empty silhouette.
- Original character only, never a real person or an existing film / book / game character.
- The background behind the character is layered and full-screen (depth, soft light), not a
  flat colour.

### S.1.1 Çizim oranları — dört zorunlu matematik kuralı (uzun burun, küt parmak YASAK)

Where these differ from S.1, S.3, 0.1 or 0.6, these win.

1. **Yüz oranları (küçük, stilize silüet / yüz).** A face is never a full-screen close-up: use a
   medium-close or medium shot (head and shoulders or wider; the head is at most ~45% of the
   frame height and ~55% of its width). Set the proportions numerically in code:
   - **Equal thirds:** hairline → brow = brow → nose base = nose base → chin (±3%).
   - **Nose:** never long or pointed, no bridge outline. Only a short, soft-shaded tip and a
     nostril accent, ending at the lower third line.
   - **Eyes:** each eye is **1/5 of the face width**, with **one eye width** between them (in the
     3/4 view apply this before foreshortening the far side).
2. **El ve parmak (parmaklar tek tek seçilir).** (2026-12-31, kullanıcı isteği; eski "bitişik
   parmak" kuralının yerine geçer.) A hand is wrist, palm / back of hand and **clearly separate,
   readable fingers**: each visible finger is its own tapered filled form with rounded tip, joint
   creases, a nail where its back faces the camera, and a **shadowed gap or dark edge** against
   its neighbour. Mitten shapes, webbed blocks with only crease lines, and uniform tube strokes
   are rejected. Natural proportions (index/middle/ring of similar length, thumb shorter and
   thicker). In surgical or intervention scenes the only hand allowed is a **blue nitrile
   gloved** tool-holding silhouette.
   **Standart el şablonu (zorunlu).** A hand is **never drawn from scratch**: copy
   `templates/hand.js` (next to this file) into the video's `tools/`, load it in `scene.html`
   after `character.js`, and use `handShape`, `mouthBite` and `fingerF`. The approved look
   (user, 2026-12-31) is in `templates/hand-ornek.jpg`: **the back of the hand faces the viewer**,
   the working finger (e.g. the one in the mouth) is one of the fingers, the others curl beside
   it, the thumb sits at the side, and the wrist enters a sleeve. The hand must never read as
   a finger or thumb growing straight out of the arm. For a new pose, reuse these forms and
   compare the frame with the example image.
3. **İnsan yerine yakın plan.** If the scenario does not need a full face (arm, leg, ear, throat),
   keep the face completely **out of frame**: frame the arm or leg from shoulder to wrist, or the
   area around the ear / neck / skin. This still counts as the human character of S.1 and S.3
   (same skin, clothes and lighting at the close).
4. **Görsel kalite kapısı (fallback).** After the render, extract the **0.5 s and 1.5 s** PNGs and
   judge face and hand proportions. At the **slightest** distortion or artificial look: take the
   character's face out of the frame, open directly on the **macro anatomical section**, render
   again and re-check all frames. In that case this rule overrides S.1's "never open without a
   person", and the last 2.5 s shows the result without the face (healed skin / body part or
   section). Tell the user that the fallback was used.

### S.1.2 Standart karakter şablonu (CHARACTER PRESET) — zorunlu

A human character is **never drawn from scratch**. Copy `templates/character.js` (next to this
file) into the video's `tools/`, load it in `scene.html` after `common.js`, and use it:

```js
const person = characterPreset({clothes: [...], hair: [...]});       // colours only
person.draw(t, {open: 1, gx: 0, gy: 0, brow: 0, smile: .18, o: 0},   // expression
               {jolt: 0, tilt: 0});                                   // motion
```

- It is the approved `what-causes-hiccups` character: equal facial thirds, soft-shaded warm skin,
  semi-3D 2.5D, gentle 3/4 view, medium shot, no hands.
- **Only** hair colour, clothes colour, expression and head motion change per scene. Face, nose,
  eye, ear, hair and body geometry stay as they are. A new feature (e.g. a chewing mouth) is
  added as an expression parameter, not by redrawing the head.
- Frame it as in S.1.1 (head ≤~45% of frame height, also while the camera moves in or out).
- Exceptions: S.1.1 rule 3 (scenario needs no face) and rule 4 (fallback) still apply.

### S.2 At 2.5 s: continuous camera dive into the body — no hard cut

- The camera zooms fast and smoothly **from the character into the body** through the natural
  entry point: mouth → oesophagus, ear opening → ear canal, skin surface → tissue layers.
- No cut, no cross-fade to an unrelated frame, no black frame: the entry point grows until it
  fills the screen and its inside **is** the next scene (same position, direction and motion).
- Start at 2.5 s, land by about 3.3 s, eased in and out, with a whoosh cue on the first frame
  of the move. The action keeps moving through the dive (the gum, swab or splinter leads it).
- After the dive all the anatomy rules below apply.

### S.3 Last 2.5 s: back out to the character — show the result

- In the final 2.5 s (about 19–22 s in a 22 s video, later in a longer one) the camera **pulls
  back out** of the body through the same kind of continuous move to the same character.
- The character shows the outcome of the process or procedure: relief, healing or a reaction.
  Show only a medically true outcome (dogruluk-denetimi); if time passes (healing, "a few
  days"), make that readable without a text card.
- Same character, clothes, lighting and palette as the opening. The last frame stays in motion
  and can loop back into frame 0.
- The legal line (section 4) sits over this shot without covering the face.

## 0. Mandatory quality, retention and self-check rules (override everything below)

All of them apply to every video, on the existing GPU-free 2D Canvas + Playwright + FFmpeg pipeline.
Section S above takes precedence.

### 0.1 Macro hook at 0.0 s — wide shots are forbidden

Never open on the whole body or a distant view. Frame 0.0 is a **close-up of the human action**
(S.1) filling **~75% of the screen**, already **in active motion**. No fade-in from black, no
title card. The first inside-the-body frame after the dive (S.2) is in turn an **extreme macro**
of the intervention point, filling ~75% of the screen.

### 0.2 Full-screen layered background — no empty space

No flat single-colour area anywhere, in any frame. In inside-the-body shots the screen is filled
**100%** with: a skin-toned skin strip → honey-yellow fat globules → striated, fibrous muscle
layers → in the foreground, the cut-open vessel / organ with visibly thick walls. Add anatomy
the region needs (bone, nerves); keep the layers filling the frame at every camera position
(draw them larger than the canvas so pan/zoom never exposes an edge).

### 0.3 2.5D cylindrical volume and particle physics

Flat 2D drawing is forbidden. Every vessel, bone and surgical instrument gets cylindrical volume
from **multi-stop linear / radial gradients**: a bright wet or metallic specular highlight plus a
deep shadow side. The scene always has **continuously moving micro-particles** that fit the
procedure (flowing red blood cells, clot formation, pressurised irrigation, debris). Particles
are a pure function of time with a seeded generator.

### 0.4 Dynamic virtual camera

A static camera is forbidden. The camera (canvas `scale` + `translate` interpolation) moves
**continuously** and follows the current focal point, using **spring** and **easeInOut** curves,
never linear. Keep a gentle drift between the larger moves.

### 0.5 X-ray dissolve and a clean screen

**No callout labels, info boxes or leader lines.** To connect outside and inside, at a suitable
moment the outer surface (skin with its bruise / swelling) **fades to opaque and back to
transparent**. The only text is the caption (section 4) and the legal line.

### 0.6 Mandatory visual self-inspection loop

After every full render (on the final muxed file), extract frames and LOOK at each PNG with the
Read tool. A successful render or `ffprobe` is not an approval.

```bash
mkdir -p qa
end=$(ffprobe -v error -show_entries format=duration -of csv=p=0 kanal-2-anatomi/<video-name>/final.mp4)
for t in 0.0 0.5 1.5 2.0 2.5 2.9 3.3 4.0 5.0 6.0 9.0 15.0 $(python -c "print($end-2.0, $end-0.1)"); do
  ffmpeg -y -v error -ss $t -i kanal-2-anatomi/<video-name>/final.mp4 -frames:v 1 qa/t_$t.png
done
```

Reject a frame if ANY of these is true:
- text overlaps other text (captions, legal line, anything else) or is cut off;
- the frame looks empty, or any area is a flat single colour;
- tissue / material depth is weak (flat shapes, no layering, no volume);
- in any character shot: a front-facing, cartoon or anime face, flat skin, or no visible nose,
  cheekbone, jawline and neck shading;
- at 0.5 or 1.5 s: a long or pointed nose, unequal face thirds, wrong eye size or spacing, fingers
  that merge into a mitten, stubby or tube-like fingers (apply the S.1.1 fallback);
- at 0.0 or 0.5 s: no human character or no recognisable everyday action, the framing is a wide
  shot, the action covers less than ~75% of the frame, or nothing is moving (compare the two);
- 2.5–3.3 s: a hard cut, black frame or unrelated cross-fade instead of one continuous dive;
- the last 2.5 s: the camera is not back on the same character, or no result / reaction shows;
- a callout box or leader line is visible.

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
- **One glowing element per frame**, to steer the eye.
- **Loudness:** run `loudnorm` in two passes (measure with `print_format=json`, then apply the
  `measured_*` values) and confirm with `ebur128=peak=true`.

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

## 2. Look — 2.5D vector anatomical illustration

- No plastic-looking low-poly 3D models. Draw **clean vector anatomical cross-sections** with
  2.5D volume (0.3): crisp outlines, layered tissue (skin, fat, muscle, bone, vessels, nerves,
  organs), sharp micro-surgical instruments (catheter, snare, forceps, endoscope, wire mesh).
- **High contrast** comes from the layered tissue background (0.2): darkened, shadowed deep
  layers and vignette behind a brightly lit foreground. No near-black empty backdrop.
- No hollow blue glass silhouette of a human. The body part is a solid, skin-toned section
  with the treated region opened as a cut-away showing the layers beneath.
- Camera per 0.4, with a push-in at the re-hook.

## 3. Colour palette

- No monochrome blue anywhere. Palette: warm skin tone, ivory bone, coral-red muscle and
  organs, ruby arteries, sapphire veins, gold nerves, blue nitrile glove if a hand appears.
- The caption highlight uses `#38BDF8`; it is never the scene colour.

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
- **Captions:** horizontally centred, middle-lower (block around y ≈ 1300–1450), bold white
  sans-serif (Inter 800–900, ~64–76 px, 2–4 words per group, max 2 lines) with a **thick black
  outline** (`strokeText`, ~10–14 px, `lineJoin: "round"`, drawn under the fill), the word being
  spoken in `#38BDF8`. No background strip or box. Keep clear of the top ~220 px, bottom ~380 px
  and right ~140 px.
- **Legal line:** during the last 1.5 seconds, a small subtitle reads exactly:
  `Educational animation — not medical advice.`
- **Mix:** per section 5 below (voice on top, −14 LUFS, true peak ≤ −1.5 dBTP); replace any
  audio the render carries with `mix.wav`.
- **Hook:** optimise the 0–3 s hook and the ~8 s re-hook locally with the installed
  youtube-agent formulas (no internet scan unless asked).

## 5. Zorunlu ses efektleri (SFX miksi)

**Every video** has a realistic, low-to-medium level effect on **each critical action**: swallow,
hiccup, vessel pulse, nerve electric signal, splinter / foreign body coming out, organ movement,
and any other key action. Effects are synthesised (FFmpeg or Python, seeded) or generated; no
third-party recordings without a licence. **They never cover the en-US-AndrewNeural voice.**

1. **Body effects** — `templates/body_sfx.py` (`swallow`, `hiccup`, `pulse`, `nerve_zap`,
   `pop_out`, `organ_move`). Write `assets/sfx/body_cues.json` with times that match the frames of
   the action, then `python tools/body_sfx.py assets/sfx/body_cues.json <dur>
   assets/sfx/body.wav assets/voice/vo.wav`. While the voice speaks, each effect is held at least
   **3 dB below the voice** (RMS). A new action gets a new synth function in this file.
2. **Foley and ambience** — `sfx_synth.py` (copy from
   `kanal-2-anatomi/what-causes-hiccups/tools/`) writes `sfx.wav` and `amb.wav`: whoosh on camera
   dives, liquid, suction, impact and so on. Do not repeat a body effect here.
3. **Mix** — `bash tools/mix.sh <dur>` (`templates/mix.sh`): voice high-pass + compressor; Foley
   and ambience side-chain ducked by the voice; body effects added after the ducker; two-pass
   `loudnorm` I=−14, TP=−1.8.
4. **Check** — read the sfx / voice levels printed by `body_sfx.py` and run
   `ebur128=peak=true`. Tell the user that the audio was measured, not listened to, if so.

## Checklist before delivering

- [ ] Pre-flight fact check (`dogruluk-denetimi`) done before production; corrections listed last
- [ ] 2D Canvas + Playwright + FFmpeg; no Three.js / WebGL anywhere
- [ ] 0.0–2.5 s: stylised human character in warm skin tones doing an everyday action, ~75% of
      the frame, in motion (never an organ or object alone)
- [ ] Character (opening and closing): semi-realistic 2.5D **3/4 view**, realistic proportions,
      multi-stop warm skin shading (nose, cheekbone, jawline, neck); no front-facing cartoon face
- [ ] S.1.1: no full-screen face; equal thirds; eyes 1/5 of face width, one eye apart; soft short
      nose; clearly separate fingers with gaps and nails (blue gloved hand for interventions); face out of frame when the
      scenario does not need it
- [ ] S.1.2: human character comes from `templates/character.js` (only colours / expression adapted)
- [ ] Section 5: every critical action has its SFX; none covers the voice (levels checked)
- [ ] 0.5 s and 1.5 s checked for face / hand distortion; fallback applied if any
- [ ] 2.5 s: one continuous eased camera dive into the body, no hard cut
- [ ] Last 2.5 s: back on the same character, showing a medically true result / reaction
- [ ] First inside shot is a macro of the intervention point, ~75% of the frame
- [ ] Inside shots 100% filled: skin → fat → striated muscle → thick-walled cut-open vessel / organ
- [ ] Vessels, bones, instruments have gradient volume; micro-particles always moving
- [ ] Camera moves continuously with spring / easeInOut
- [ ] No callout boxes or leader lines; X-ray dissolve of the outer surface is in the video
- [ ] Palette: warm skin, ivory bone, coral muscle/organs, ruby arteries, sapphire veins, gold nerves
- [ ] 1080x1920, 60 fps, 21–24 s, 72–78 words, saved as `kanal-2-anatomi/<video-name>/final.mp4`
- [ ] en-US-AndrewNeural +7%, voice starts at 0.2 s, no gaps, video ends 0.5 s after the voice
- [ ] Captions centred middle-lower, bold white, thick black outline, active word `#38BDF8`
- [ ] Last 1.5 s shows "Educational animation — not medical advice." without overlapping captions
- [ ] Verified with `ffprobe` (size, fps, duration, audio stream)
- [ ] Self-inspection frames (0.6) all looked at and approved

## Competitor rules — anatomy Shorts (analysed 2026-12-25)

Sources: Zack D. Films "How Stitches Work" (`ttuKeS5k4Uo`, 256M views, 31 s) and "How Splinters Get
Unstuck" (`yGw0nhlUtkQ`, 217M views, 30 s). Method: storyboard frames (one per ~1 s, 50x90 px),
the first frame at 270x480 and auto-caption word times; the videos and audio could not be
downloaded, so timings are ±1 s and no sound design was analysed. Two videos show a practice, not
why it worked. Sections S and 0 and the learned retention rules win over anything here.

1. **0.0 s action entry:** the cause is already touching the tissue on frame 0 (needle through the
   wound, finger on the splintery wood). The voice opens on the viewer's own situation ("When you
   get stitches…", "If you get a splinter…"), with no greeting or topic announcement.
2. **0–4 s camera:** one smooth push onto the contact point that about doubles its on-screen size
   (stitches: ≈2x in 4 s, no cut). We start macro (0.1), so use scale 1.0 → 1.5 by 3.5 s.
3. **Go inside in one move:** by 4.5–6 s go from the surface to the cut-away of the same spot
   (splinter: surface → skin section at ~5 s). At the ~8 s re-hook push deeper into the layers.
4. **Picture leads the word:** a tissue change (redness, swelling, pus, collagen, new vessels) or
   an instrument entrance starts 0.3–1.0 s before the word that names it. Its Foley cue stays on
   the contact frame.
5. **One visible state change per sentence:** show progress through the tissue's own colour and
   shape (red inflammation → yellow collagen → new vessels → healed), never through a graphic.
6. **Loop ending:** pull back only in the last 3 s, to the exact framing of frame 0, with the
   result visible (stitches ends on the same leg shot it opened on).
7. **Do not copy:** the medium-distance leg shot at 0.0 s (our macro rule stays), the plain blue
   backdrop, small white captions without word highlight.

## Retention feedback loop (analiz/)

> Kullanıcı analiz/ klasörüne YouTube Studio'dan indirdiği retention.csv dosyasını koyduğunda,
> ilgili videonun senaryosuyla saniye saniye eşleştir, izleyicinin en çok kaçtığı anı tespit et ve
> SKILL.md kurallarını bu hatayı tekrarlamayacak şekilde otomatik güncelle.

This skill handles videos under `kanal-2-anatomi/`. Steps:

1. Find `analiz/<video-name>/retention.csv` with no `rapor.md` beside it, or a CSV newer than
   its report. A bare `analiz/retention.csv` does not name its video: ask which one it is.
2. Run `python tools/retention.py analiz/<video-name>/retention.csv kanal-2-anatomi/<video-name>` and read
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

These apply on top of section 0; none of them relaxes a fixed rule. Section S wins where they
differ: rule 1 applies from the end of the dive (~3.3 s) to 7 s, rule 4 means the most dramatic
moment of the *human* action, and rule 5's loop goes through the closing character shot.

Source: one Studio screenshot (2026-12-25), a ~22 s Short whose name it does not show (TMJ or
gyratory crusher): 70.8% swiped away, 131% → 111% over 0–3 s, **19 points lost in second 4–5**,
13 more in 5–6. Causes are inferred from one curve; details in `analiz/studio-2026-12/rapor.md`.

1. **3–7 s is the danger zone.** Never pull back there: the subject keeps at least the frame share
   it had at 3.0 s. At 3.5–4.0 s start a new visible event (push-in, break, puncture, reveal).
2. **No explanation mode.** No card, diagram, comparison graphic or box at any time (0.5), least of
   all between 3 and 7 s. Explain with what moves in the scene.
3. **Short hook, then a second hook.** The first sentence has at most 10 words and ends by 3.5 s.
   The next one opens a question or a consequence ("But here's the problem: …"), never background
   ("Without…", "Instead of…"). The ~8 s re-hook stays.
4. **Frame 0 sells the video.** The most dramatic moment, mid-action, with the first caption
   already on screen at 0.0 s.
5. **No dead ending.** Action keeps moving to the last frame and leads back into frame 0 (loop).
6. **Extra inspection frames:** 3.3, 4.0, 5.0 and 6.0 s, compared side by side. Reject if the
   framing widens or nothing new has happened.
7. **No silent intro.** The first spoken word and its caption come at ≤ 0.3 s; no title card or
   establishing shot before the voice. State the tension ("should melt, but doesn't") by 3 s.
   Check on the final file that the voice really starts there (`words.json` times are not enough:
   the composition can add an offset). Source: jet-turbine-cooling, voice starts at 3.3 s; the
   user reports nearly the same curve, with the steepest loss in seconds 4–6.

