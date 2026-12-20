#!/bin/sh
set -eu
python tools/cinema/render.py "$1" cup 768
ffmpeg -loglevel error -y -framerate 24 -i "$1/cup%04d.jpg" -c:v libwebp_anim -quality 66 -loop 1 assets/matchday/lift.webp
