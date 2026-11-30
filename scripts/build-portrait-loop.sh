#!/usr/bin/env bash
# Builds the live portrait loop for the hero from a generated clip.
#
# The source clip is a 10s image-to-video render of public/images/damir.avif
# with the same still as its first, middle and last keyframe, so it returns
# to where it began and loops without a seam. It comes on a flat backdrop;
# this script cuts the backdrop out so the portrait sits on the section's own
# background in light and dark themes alike.
#
# The cut-out does not key the backdrop colour: the photo's lit side has blown
# highlights on the temple and hair that are exactly the backdrop's colour, so
# any key eats into the face. Nor can the still's own alpha serve as the
# matte: the head moves a few pixels, so a fixed matte either clips the bright
# rim the still shows, or, left as is, uncovers the backdrop as a white edge
# that grows and shrinks. Instead each frame gets its own mask from macOS
# Vision's subject segmentation (scripts/subject-masks.swift), so the edge
# follows the head and keeps the rim. Needs macOS 14 or later.
#
# Usage: ./scripts/build-portrait-loop.sh /path/to/source.mp4
set -euo pipefail

SRC="${1:?usage: build-portrait-loop.sh /path/to/source.mp4}"
cd "$(dirname "$0")/.."
OUT="public/videos"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
S=1080

mkdir -p "$OUT" "$TMP/frames"

# Drop the final frame: it repeats the first, and a doubled frame at the loop
# point reads as a hitch.
FRAMES=$(($(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SRC") - 1))
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$SRC")

ffmpeg -loglevel error -y -i "$SRC" -vf "scale=$S:$S" -frames:v "$FRAMES" "$TMP/frames/f%04d.png"
swift scripts/subject-masks.swift "$TMP/frames" "$TMP/masks"

IN=(-framerate "$FPS" -i "$TMP/frames/f%04d.png" -framerate "$FPS" -i "$TMP/masks/f%04d.png")
MATTE="[0:v]format=rgba[rgb];[1:v]format=gray[a];[rgb][a]alphamerge"

# VP9 with alpha — Chrome, Firefox, Edge.
ffmpeg -loglevel error -y "${IN[@]}" \
  -filter_complex "$MATTE,format=yuva420p[v]" -map "[v]" -an \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 2 \
  "$OUT/portrait-loop.webm"

# HEVC with alpha — Safari, which decodes alpha from nothing else.
ffmpeg -loglevel error -y "${IN[@]}" \
  -filter_complex "$MATTE,format=bgra[v]" -map "[v]" -an \
  -c:v hevc_videotoolbox -alpha_quality 0.8 -q:v 52 -tag:v hvc1 \
  "$OUT/portrait-loop.mov"

ls -lh "$OUT"/portrait-loop.*
