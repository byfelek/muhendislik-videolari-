# 03 — How a Laser Turns a Kidney Stone Into Dust — sources & fact notes

Educational content, not medical advice (card shown in the last seconds). Stylised visuals, no blood.

| Claim in video | Source / note |
|---|---|
| Kidney stones are hard mineral crystals, mostly calcium (≈ 80 % calcium oxalate/phosphate) | NIDDK "Kidney Stones"; OpenStax *Anatomy & Physiology 2e* §25 |
| A stone blocking the kidney's outflow backs up urine and causes severe pain (renal colic) | NIDDK "Kidney Stones" (symptoms) |
| Ureteroscopy: a thin flexible scope passes through the urethra, bladder and ureter — no incision | NIDDK "Treatment for Kidney Stones" (ureteroscopy); Urology Care Foundation |
| Flexible ureteroscopes are ~3 mm — thinner than a pencil | Typical tip diameter 7.5–9.5 Fr (≈ 2.5–3.2 mm) |
| Holmium:YAG laser, fiber ~200–365 µm core ("barely thicker than a hair" — a hair is ~70–100 µm) | Standard Ho:YAG lithotripsy; Urology Care Foundation |
| Ho:YAG wavelength 2,100 nm — infrared, invisible to the eye | Ho:YAG laser physics |
| "Dusting": many low-energy, high-frequency pulses reduce the stone to fine dust that passes with urine | Standard dusting technique (EAU Urolithiasis guidelines) |
| Irrigation fluid keeps the view clear | Standard ureteroscopy practice |
| Remaining fragments are removed with a small nitinol wire basket | EAU Urolithiasis guidelines; Urology Care Foundation |
| Most patients go home the same day | NIDDK / Urology Care Foundation (usually outpatient) |

## Automatic corrections (anatomi-shorts §5)
- Requested "bright blue laser pulse" → **kept as a stylised blue visual**, but the label sub-text says
  "infrared · invisible to the eye" and the voiceover says "invisible infrared pulse": Ho:YAG light (2,100 nm) is not visible.
- Requested "hair-thin" → voiceover says **"barely thicker than a hair"** (fiber core ~0.2 mm vs a hair ~0.07–0.1 mm).

## Production notes
- Voice: edge-tts `en-US-AndrewNeural` (+5 %), captions active word `#38BDF8`, output `final.mp4` — producer's choices.
- One accurate line added ("That dust can simply pass out with the urine.") to reach the requested 45–52 s.
- SFX: seeded Python synthesis (`tools/sfx_synth.py`); a limiter after loudnorm keeps the sharp laser transients under −1.5 dBTP.
