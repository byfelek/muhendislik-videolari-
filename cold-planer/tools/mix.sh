#!/usr/bin/env bash
# Voice-first mix (muhendislik-shorts 5c). Voice is padded to the full video length so the
# sidechain keeps running and late effects are not cut. The key is advanced 80 ms (lookahead)
# so effects dip just before each word instead of after it.
set -euo pipefail
DUR=${1:-18.5}
ffmpeg -v error -y -i assets/voice/vo.mp3 -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=mono,apad=whole_dur=${DUR},highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,asplit=2[vo][key0];\
[key0]atrim=start=0.08,asetpts=PTS-STARTPTS,apad=whole_dur=${DUR}[key];\
[1:a][2:a]amix=inputs=2:normalize=0[bed];\
[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];\
[vo][duck]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,atrim=0:${DUR}[mix]" \
-map "[mix]" -c:a pcm_s16le assets/audio/mix.wav
