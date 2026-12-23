#!/bin/bash
# voice-first mix: bed is sidechain-ducked by the voice; two-pass loudnorm to -14 LUFS / <= -1.5 dBTP
set -e; cd "$(dirname "$0")/.."; D=$(sed -n 's/^window.DUR=\([0-9.]*\);.*/\1/p' data.js)
python3 tools/make_cues.py; python3 tools/sfx_synth.py cues.json $D assets/sfx
ffmpeg -v error -y -i assets/voice/vo.wav -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,asplit=2[vo][key];\
[1:a][2:a]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=250,volume=-3.5dB[duck];\
[vo][duck]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.8:level=0[m]" -map "[m]" -t $D -c:a pcm_f32le assets/audio/pre.wav
J=$(ffmpeg -hide_banner -i assets/audio/pre.wav -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i assets/audio/pre.wav -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset),aresample=48000" -t $D -c:a pcm_s16le assets/audio/mix.wav
rm assets/audio/pre.wav; ffmpeg -hide_banner -i assets/audio/mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|Peak:"
