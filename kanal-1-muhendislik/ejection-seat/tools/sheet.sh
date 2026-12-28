#!/bin/bash
# bash tools/sheet.sh <new_dir> t1 t2 ...   contact sheet of scene snapshots at <new_dir>/sheet.jpg
d=$1; shift; mkdir -p "$d"; SNAP=$d node tools/render.js snap "$(IFS=,; echo "$*")" >/dev/null
i=0; for t in "$@"; do i=$((i+1)); ffmpeg -y -v error -i "$d/s_$t.jpg" -vf scale=360:640 "$d/$(printf 'c%02d.jpg' $i)"; done
ffmpeg -y -v error -framerate 1 -i "$d/c%02d.jpg" -frames:v 1 -vf tile=5x$(( ($#+4)/5 )) "$d/sheet.jpg"
