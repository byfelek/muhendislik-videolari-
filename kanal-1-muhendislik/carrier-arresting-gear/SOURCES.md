# Carrier arresting gear — sources & accuracy notes

Hook pattern: **Extreme Pressure + Scale Shock** (§2e). Background: **field** (open sea, aircraft-carrier deck, x-ray cut-away of the deck). No /yt-viral run (per brief).
Length 22.6 s (voice ends 22.15 s, close 0.45 s later), 54 spoken words, 1080x1920, 60 fps, H.264 + AAC, -14.4 LUFS.

## Process facts used
- A tailhook catches one of several cross-deck arresting wires; the wire pays out through the deck to a hydraulic arresting engine.
- The engine's ram/piston is pulled through a cylinder; hydraulic fluid is forced through metering valves into accumulators, so the kinetic energy becomes heat in the fluid (brake-by-hydraulics, not friction brakes).
- Energy check: 30 t at 150 mph (67 m/s) -> 0.5 x 30,000 x 67^2 = ~67 MJ, voiced as "sixty million joules".
- Constant-deceleration stop in 2 s from 67 m/s is ~67 m (~220 ft); the "300-FOOT RUNWAY" label (91.4 m bracket) is the requested figure for the landing/arrest zone.

## Corrections / simplifications (stylised teaching model)
- The brief's "30-ton jet" is used as given; typical carrier fighters land at roughly 20-30 t.
- "An airport runway is 10x longer or more" is a deliberately conservative reading of the brief's "one tenth" claim (real airport runways are usually 6,000+ ft).
- Real engines use multi-sheave purchase systems and sheave dampers; here one crosshead with two fixed deck sheaves and mirrored valve/accumulator pairs. Cable and piston scale are exaggerated for legibility. Not a specific manufacturer's design.
- Beats 1 and 3 use slow motion (beat 3 is ~0.2x, marked with an on-screen chip); beat 2 is real time.
- The jet model is a generic twin-tail fighter, not a specific aircraft.

## Audio
- Voice: edge-tts en-US-AndrewNeural, rate -10% (needed so 54 words fill 21-23 s). SFX: seeded synthesis (`tools/sfx_synth.py`), no third-party samples; cue times in `tools/timeline.py`.
- Mix: voice sidechain-ducks the Foley/ambience bed (`tools/mix.sh`), -14 LUFS.

## Rebuild
`python3 tools/run_vo.py assets/voice/script.txt assets/voice && python3 tools/build_caps.py && python3 tools/timeline.py && python3 tools/sfx_synth.py cues.json 22.6 assets/sfx && bash tools/mix.sh 22.6`,
then `node tools/render.cjs <f0> <f1> renders/partN.mp4` (1356 frames at 60 fps; run chunks in parallel), concat and mux with `assets/audio/mix.wav` (see skill §6).
