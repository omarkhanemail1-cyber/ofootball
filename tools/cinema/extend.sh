#!/bin/sh
# Supply the original walkout, rendered frame directory and a distinct output.
set -eu
original=$1
dir=$2
output=$3
cdpath=$(realpath "$dir")
ffmpeg -loglevel error -y -i "$original" -an -t 15 -c:v copy "$dir/opening.mp4"
ffmpeg -loglevel error -y -framerate 24 -start_number 360 -i "$dir/intro%04d.jpg" -frames:v 600 -c:v libx264 -threads 2 -crf 21 -preset veryfast -pix_fmt yuvj420p "$dir/attack.mp4"
printf 'file opening.mp4\nfile attack.mp4\n' >"$dir/list.txt"
ffmpeg -loglevel error -y -f concat -i "$cdpath/list.txt" -i "$original" -i "$dir/intro.wav" \
 -filter_complex '[1:a]atrim=end_sample=720000,asetpts=PTS-STARTPTS[a];[2:a]atrim=start_sample=720000,asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1[out]' \
 -map 0:v -map '[out]' -c:v copy -c:a aac -b:a 192k -movflags +faststart -t 40 "$output"
test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 "$output")" = 960
