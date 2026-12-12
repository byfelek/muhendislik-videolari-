# 01 — How a Heart Stent Opens a Blocked Artery — sources & fact notes

Educational content, not medical advice (card shown in the last seconds of the video).

| Claim in video | Source / note |
|---|---|
| Plaque = cholesterol build-up inside the artery wall (tunica intima) | OpenStax *Anatomy & Physiology 2e*, §20.1 / §19 (atherosclerosis); NHLBI "Atherosclerosis" |
| Severe stenosis can reach ~90 % narrowing; reduced flow starves heart muscle of oxygen (ischaemia) and can lead to a heart attack | NHLBI "Coronary Heart Disease"; American Heart Association "Heart attack" |
| Access through a small opening in the wrist (radial) — groin (femoral) is the other route | NHLBI "Percutaneous Coronary Intervention" |
| Guidewire first, then balloon catheter over it; coronary guidewires are typically 0.014 inch | NHLBI PCI; standard interventional cardiology practice (0.014" workhorse wires) |
| Balloon inflated at high pressure (≈ 8–16 atm typical; video shows ≈ 12 atm) compresses plaque and expands the stent | Standard stent deployment pressures (manufacturer compliance charts) |
| Balloon deflated and withdrawn; the metal stent stays permanently as scaffolding | NHLBI "Stents"; AHA "Stent" |
| Procedure usually takes about an hour (often 30 min – 2 h) and avoids open-heart surgery | NHLBI PCI ("usually takes 1 hour or more"); Mayo Clinic "Coronary angioplasty and stents" |

## Accuracy flag
The on-screen label "TITANIUM MESH STENT" was requested by the producer. Modern coronary stents are
usually **cobalt-chromium, platinum-chromium or stainless steel** (mostly drug-eluting); titanium is
not a standard coronary-stent alloy. The voiceover therefore just says "metal mesh stent".
Decision: kept as requested for this video. From the next video on, the anatomi-shorts skill
corrects such wording automatically (see SKILL.md §5).

## Production notes
- Voice: edge-tts `en-US-AndrewNeural` (+5 %) — producer's choice for this video (channel default is ChristopherNeural).
- Captions: active word `#38BDF8` — producer's choice for this video (channel default is `#2DD4BF`).
- SFX: seeded Python synthesis (`tools/sfx_synth.py`), no third-party recordings.
