#!/bin/sh
# From repository root, with the renderer available on localhost:8081.
set -eu
frames=${1:?frame folder}
movie=assets/cinema/floodlights.mp4
python tools/cinema/long.py "$frames" 0 2880
python tools/cinema/score.py "$frames"
python tools/cinema/master.py "$frames"
ffmpeg -y -loglevel error -i "$frames/music.wav" -codec:a libmp3lame -b:a 256k \
  -metadata title='Under the Floodlights' -metadata artist='O FOOTBALL' assets/cinema/floodlights.mp3
ffmpeg -y -loglevel error -framerate 24 -i "$frames/%04d.jpg" -i "$frames/mix.wav" \
  -c:v libx264 -threads 2 -preset veryfast -crf 21 -maxrate 6150k -bufsize 12M -pix_fmt yuv420p \
  -metadata title='O FOOTBALL | Under the Floodlights' -c:a aac -b:a 192k -movflags +faststart -t 120 "$movie"
python tools/cinema/verify.py
