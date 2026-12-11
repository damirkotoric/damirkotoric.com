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
# matte as it is: the head moves a few pixels, so the backdrop shows as a white
# edge that grows and shrinks.
#
# Light theme: each frame gets its own mask from macOS Vision's subject
# segmentation (scripts/subject-masks.swift), so the edge follows the head and
# keeps the bright rim, which disappears into a light page. Needs macOS 14.
#
# Dark theme: there the rim reads as a halo, so the still's alpha is choked
# ~3px and feathered and used as one fixed matte; pulled in that far it covers
# the motion. The still gets the same choke (damir-dark.avif) so the handover
# from still to loop matches.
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

# Dark: the still's alpha, choked ~3px and feathered: blur, then stretch so
# the half-way point of the blur becomes fully transparent. Written as the
# loop's matte and onto the dark still.
node -e "
const sharp = require('sharp');
(async () => {
  const choke = async (src, size) => {
    const a = await sharp(src).resize(size, size).extractChannel('alpha').png().toBuffer();
    const soft = await sharp(a).blur(3 * size / $S).png().toBuffer();
    return sharp(soft).linear(2, -255).extractChannel(0).raw().toBuffer();
  };
  await sharp(await choke('public/images/damir.avif', $S), { raw: { width: $S, height: $S, channels: 1 } }).png().toFile('$TMP/matte.png');
  const { data, info } = await sharp('public/images/damir.avif').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const a = await choke('public/images/damir.avif', info.width);
  for (let i = 0; i < info.width * info.height; i++) data[i * 4 + 3] = a[i];
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).avif({ quality: 70 }).toFile('public/images/damir-dark.avif');
})();
"

# Drop the final frame: it repeats the first, and a doubled frame at the loop
# point reads as a hitch.
FRAMES=$(($(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$SRC") - 1))
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$SRC")

ffmpeg -loglevel error -y -i "$SRC" -vf "scale=$S:$S" -frames:v "$FRAMES" "$TMP/frames/f%04d.png"
swift scripts/subject-masks.swift "$TMP/frames" "$TMP/masks"

# The segmentation keeps a pocket of backdrop where the hair meets the top of
# the right ear (as seen), which shows as a white notch against anything grey
# behind it. In that patch only, clear the mask wherever the frame is
# backdrop-coloured: bright and nearly colourless. Skin there is warm and hair
# is dark, so neither matches.
node -e "
const sharp = require('sharp');
const fs = require('fs');
const NOTCH = { x0: 715, x1: 780, y0: 505, y1: 615 };
(async () => {
  for (const name of fs.readdirSync('$TMP/masks')) {
    const rgb = await sharp('$TMP/frames/' + name).removeAlpha().raw().toBuffer();
    const mask = await sharp('$TMP/masks/' + name).extractChannel(0).raw().toBuffer();
    for (let y = NOTCH.y0; y < NOTCH.y1; y++) {
      for (let x = NOTCH.x0; x < NOTCH.x1; x++) {
        const i = y * $S + x;
        const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
        const lo = Math.min(r, g, b), spread = Math.max(r, g, b) - lo;
        if (spread > 40) continue;
        const keep = Math.min(1, Math.max(0, (205 - lo) / 40));
        mask[i] = Math.round(mask[i] * keep);
      }
    }
    await sharp(mask, { raw: { width: $S, height: $S, channels: 1 } }).png().toFile('$TMP/masks/' + name);
  }
})();
"

MATTE="[0:v]format=rgba[rgb];[1:v]format=gray[a];[rgb][a]alphamerge"

# Encodes one loop: VP9 with alpha for Chrome, Firefox and Edge, and HEVC with
# alpha for Safari, which decodes alpha from nothing else. The HEVC goes through
# AVFoundation (scripts/encode-hevc-alpha.swift) by way of a ProRes 4444 master:
# Safari refuses to decode what ffmpeg's hevc_videotoolbox writes.
encode() {
  local name=$1 crf=$2; shift 2
  ffmpeg -loglevel error -y "$@" \
    -filter_complex "$MATTE,format=yuva420p[v]" -map "[v]" -frames:v "$FRAMES" -an \
    -c:v libvpx-vp9 -crf "$crf" -b:v 0 -row-mt 1 -deadline good -cpu-used 2 \
    "$OUT/$name.webm"
  ffmpeg -loglevel error -y "$@" \
    -filter_complex "$MATTE,format=yuva444p10le[v]" -map "[v]" -frames:v "$FRAMES" -an \
    -c:v prores_ks -profile:v 4444 \
    "$TMP/$name-master.mov"
  swift scripts/encode-hevc-alpha.swift "$TMP/$name-master.mov" "$OUT/$name.mov"
}

encode portrait-loop 30 -framerate "$FPS" -i "$TMP/frames/f%04d.png" -framerate "$FPS" -i "$TMP/masks/f%04d.png"
encode portrait-loop-dark 34 -framerate "$FPS" -i "$TMP/frames/f%04d.png" -loop 1 -i "$TMP/matte.png"

ls -lh "$OUT"/portrait-loop*
