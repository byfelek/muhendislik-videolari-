# Hydraulic rock breaker — sources & accuracy notes

Hook pattern: **Extreme Pressure + Mechanism Reveal** (§2e). Background: **field** (quarry, daylight + industrial light towers).

## Process facts used
- A hydraulic breaker is driven by carrier-supplied high-pressure oil (typically ~100-200 bar); oil lifts the piston, and a
  nitrogen-charged chamber (gas spring) is compressed on the up-stroke and, together with oil, accelerates the piston down onto the tool.
- The piston strikes the chisel (moil point / tool steel); the stress wave fractures brittle rock.
- Buffer / recoil dampers and bushings protect the housing and carrier from rebound.
- Water spray at the tool tip is common dust suppression.

## Corrections made to the brief
- Brief says "15 blows per second" (= 900 BPM) and also "1,500 BPM". These disagree, so the voice says only
  "up to fifteen hundred times a minute" and the label reads "1,500 BPM IMPACT RATE · up to" (light breakers reach this; large ones are slower).
  On-screen strike rhythm is stylised.
- Hose, ring and chamber layout is a simplified teaching model, not a specific manufacturer's design. "≈170 bar" is representative.
- Final file is `final.mp4` (as requested) with an identical copy `hydraulic-rock-breaker.mp4` for the channel naming rule.

## Audio
- Voice: edge-tts en-US-AndrewNeural (rate +0%). SFX: seeded synthesis (`tools/sfx_synth.py`), no third-party samples.
- Strike times: single source `tools/timeline.py` -> `assets/voice/timeline.js` (visuals) and `cues.json` (Foley).
