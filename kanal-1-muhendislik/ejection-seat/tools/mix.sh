#!/bin/bash
# bash tools/mix.sh <duration_s>  : voice ducks the bed, two-pass loudnorm to -14 LUFS
set -e; D=$1
ffmpeg -y -v error -i assets/voice/vo.wav -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,apad=whole_dur=$D,asplit=2[vo][key];[1:a][2:a]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];[vo][duck]amix=inputs=2:normalize=0:duration=longest[m]" -map "[m]" -c:a pcm_f32le assets/audio/pre.wav
M=$(ffmpeg -i assets/audio/pre.wav -af loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
read I TP LRA TH OFF < <(echo "$M" | python -c "import json,sys;m=json.load(sys.stdin);print(m['input_i'],m['input_tp'],m['input_lra'],m['input_thresh'],m['target_offset'])")
ffmpeg -y -v error -i assets/audio/pre.wav -af "loudnorm=I=-14:TP=-1.7:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true,aresample=48000" -c:a pcm_s16le assets/audio/mix.wav
