#!/bin/bash
# Voice-first mix: voice sidechain-ducks SFX+ambience bed, then 2-pass loudnorm to -14 LUFS / -1.5 dBTP.
set -e
DUR=${1:-47.6}
PRE="[0:a]aresample=48000,aformat=channel_layouts=mono,apad=whole_dur=$DUR,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,asplit=2[vo][key];\
[1:a][2:a]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];\
[vo][duck]amix=inputs=2:normalize=0:duration=longest,atrim=0:$DUR"
IN="-i assets/voice/vo.mp3 -i assets/sfx/sfx.wav -i assets/sfx/amb.wav"
J=$(ffmpeg -hide_banner -y $IN -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[m]" -map "[m]" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y $IN -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=192000,alimiter=limit=0.8:attack=1:release=50:level=false,aresample=48000[m]" \
  -map "[m]" -c:a pcm_s16le assets/audio/mix.wav
