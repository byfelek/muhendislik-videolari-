#!/bin/bash
# tools/finish.sh <segment dir>: join rendered segments, mux the mix -> final.mp4
set -e; cd "$(dirname "$0")/.."
ffmpeg -v error -y -f concat -safe 0 -i "$1/list.txt" -i assets/audio/mix.wav -map 0:v -map 1:a -vf "fps=60,format=yuv420p" -c:v libx264 -preset medium -crf 18 -maxrate 24M -bufsize 48M -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=duration,size -of default=nw=1 final.mp4
