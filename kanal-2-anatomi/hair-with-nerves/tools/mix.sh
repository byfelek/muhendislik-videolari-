#!/usr/bin/env bash
# STANDARD mix. Run inside the video folder: bash mix.sh <duration_s> [out.wav]
# Inputs: assets/voice/vo.wav, assets/sfx/{sfx.wav,amb.wav,body.wav}
set -euo pipefail
D=$1; OUT=${2:-assets/audio/mix.wav}; mkdir -p "$(dirname "$OUT")"
IN="-i assets/voice/vo.wav -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -i assets/sfx/body.wav"
# voice chain -> Foley+ambience ducked by the voice -> body SFX added after the ducker (already level-limited)
G="[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,apad=whole_dur=$D,asplit=2[vo][key];[1:a][2:a]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];[vo][duck][3:a]amix=inputs=3:normalize=0:duration=longest"
L="loudnorm=I=-14:TP=-1.8:LRA=11"
M=$(ffmpeg -hide_banner $IN -filter_complex "$G,$L:print_format=json[m]" -map "[m]" -f null - 2>&1 | sed -n '/^{/,/^}/p')
P=$(echo "$M" | python -c "import json,sys;d=json.load(sys.stdin);print('measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'%(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset']))")
ffmpeg -y -v error $IN -filter_complex "$G,$L:$P:linear=true,aresample=48000[m]" -map "[m]" -t "$D" -c:a pcm_s16le "$OUT"
