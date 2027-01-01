# usage (from the project folder): bash tools/build.sh  ->  final.mp4
set -e
D=26.4
python3 tools/sfx_synth.py assets/sfx/cues.json $D assets/sfx
ffmpeg -y -v error -i assets/voice/vo.mp3 -i assets/sfx/sfx.wav -i assets/sfx/amb.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=mono,adelay=100,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,apad=whole_dur=$D,asplit=2[vo][key];[1:a][2:a]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];[vo][duck]amix=inputs=2:normalize=0:duration=longest,aresample=48000,atrim=0:$D[mix]" -map "[mix]" -c:a pcm_s16le assets/audio/raw.wav
M=$(ffmpeg -i assets/audio/raw.wav -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i assets/audio/raw.wav -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" assets/audio/mix.wav
node tools/render.js video 4
ffmpeg -y -v error -i assets/video.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -af apad -t $D -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4
rm assets/video.mp4
