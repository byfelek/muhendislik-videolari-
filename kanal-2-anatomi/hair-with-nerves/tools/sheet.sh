#!/usr/bin/env bash
# bash tools/sheet.sh <new_dir> t1 t2 ...  -> snapshot frames and a contact sheet
set -euo pipefail
export SNAP="$1"; shift; mkdir -p "$SNAP/g"; L=$(IFS=,; echo "$*")
node tools/render.js snap "$L" >/dev/null
n=0; for t in "$@"; do n=$((n+1)); ffmpeg -y -v error -i "$SNAP/s_$t.jpg" -vf scale=360:640 "$SNAP/g/$(printf %02d $n).jpg"; done
ffmpeg -y -v error -framerate 1 -i "$SNAP/g/%02d.jpg" -vf tile=5x$(( (n+4)/5 )) -frames:v 1 "$SNAP/sheet.jpg"
