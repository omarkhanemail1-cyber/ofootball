#!/bin/sh
set -eu
for kind in intro ad; do
 duration=15
 if [ "$kind" = ad ]; then duration=40; fi
 if [ -n "${2:-}" ] && [ "$2" != "$kind" ]; then continue; fi
 ffmpeg -loglevel error -y -framerate 24 -i "$1/$kind%04d.jpg" -i "$1/$kind.wav" \
  -c:v libx264 -threads 2 -crf 23 -preset veryfast -pix_fmt yuv420p \
  -c:a aac -b:a 160k -movflags +faststart -t "$duration" "assets/cinema/$kind.mp4"
 test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 assets/cinema/$kind.mp4)" = "$((duration*24))"
done
