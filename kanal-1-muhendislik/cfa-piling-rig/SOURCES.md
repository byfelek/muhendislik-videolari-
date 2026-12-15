# CFA piling rig — sources & accuracy notes

Hook pattern: **Extreme Pressure** (§2e) — "grinding into weathered rock at crushing torque", proof shown from frame 0.

## Process facts used
- Continuous flight auger (CFA / auger-cast) piles: a hollow-stem continuous-flight auger is screwed to depth;
  concrete (or grout) is pumped under pressure through the hollow stem while the auger is withdrawn, so the
  hole is never left unsupported; the reinforcement cage is then inserted into the fresh concrete, by its own
  weight or pushed with a vibrator. — FHWA GEC 8, *Design and Construction of Continuous Flight Auger Piles*
  (FHWA-HIF-07-03, 2007); Deep Foundations Institute, *Augered Cast-in-Place Pile Manual*.
- Typical lengths up to about 30 m ("thirty meters underground" is a representative deep CFA pile, not a limit
  claim). — FHWA GEC 8.
- CFA augers penetrate soils and weak / weathered rock; they are not used to drill hard, intact bedrock. — FHWA GEC 8.
- Groups of piles under a concrete raft / pile cap carry a building's loads past weak upper soil into a stronger
  bearing layer. — standard deep-foundation practice (e.g. Tomlinson & Woodward, *Pile Design and Construction Practice*).

## Corrections made to the brief (§5 rule: choose the correct wording)
- "BEDROCK LAYER" → **"WEATHERED BEDROCK"**: CFA augers socket into weathered / weak rock, not hard intact bedrock.
- Voice says "grinding into weathered rock" for the same reason.

## Visual simplifications
- Depth is compressed (pile ≈ 10 scene units for ~30 m) so rig, auger and soil layers fit one vertical frame.
- The "sinking" ghost tower is an illustration of inadequate bearing, not a simulation.
- The tower rising floor by floor is a time-lapse illustration.

## Audio
- Voice: edge-tts `en-US-AndrewNeural`, rate −3 %.
- All SFX synthesized with seeded numpy (`tools/sfx_synth.py`) — no third-party recordings.
