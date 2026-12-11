// Extends the portrait still below its bottom edge, for the small-screen hero,
// where the bust blurs and fades into the copy and needs more of itself to do
// it over. The bottom of the photo never moves in the loop, so the extension is
// the still's bottom row carried down, widening as the shoulders do. It is
// wider than the still, so the shoulders run on past the photo's sides
// instead of stopping at them.
//
// A row carried down is a set of vertical streaks, so each row's colour is
// blurred sideways, more the further it is from the photo. Its outline is left
// sharp where it meets the photo, so the shoulders carry straight on, and
// softens below that.
//
// Writes damir-base-3.avif and damir-dark-base-3.avif. The image optimiser
// caches by URL, so when the output changes, raise the number here and in
// live-portrait.tsx, where BASE also holds this file's size and margin.
// Usage: node scripts/build-portrait-base.mjs
import sharp from "sharp";

const HEIGHT_SHARE = 0.4; // of the still's width
const MARGIN_SHARE = 0.15; // extra width on each side, of the still's width
const SLOPE = 1.7; // shoulder widening per row, each side, at the photo's bottom
const BLUR_SHARE = 0.025; // sideways blur (sigma) at full strength, of the still's width
const BLUR_RAMP_SHARE = 0.05; // rows over which the blur reaches full strength, of the still's width
const FEATHER_SHARE = 0.04; // fade to clear at the file's own left and right edges, of the still's width
const COLOUR_ROWS = { from: 8, to: 3 }; // rows above the photo's bottom whose average gives the colour

const smooth = (t) => t * t * (3 - 2 * t);

function kernelFor(sigma) {
  const radius = Math.ceil(sigma * 3);
  const weights = Float64Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const total = weights.reduce((a, b) => a + b, 0);
  return { radius, weights: weights.map((w) => w / total) };
}

/**
 * A row of RGBA blurred along its length: its colour by one amount, weighted
 * by alpha so clear pixels add none, and its alpha (the outline) by another.
 */
function blurRow(row, width, colourSigma, alphaSigma) {
  const out = Buffer.alloc(width * 4);
  const colour = kernelFor(Math.max(colourSigma, 0.01));
  const outline = alphaSigma < 0.5 ? null : kernelFor(alphaSigma);
  for (let x = 0; x < width; x++) {
    const sum = [0, 0, 0, 0];
    for (let k = -colour.radius; k <= colour.radius; k++) {
      // Past either end the row is clear.
      const sx = x + k;
      if (sx < 0 || sx >= width) continue;
      const weight = colour.weights[k + colour.radius];
      const alpha = row[sx * 4 + 3] / 255;
      for (let c = 0; c < 3; c++) sum[c] += row[sx * 4 + c] * alpha * weight;
      sum[3] += alpha * weight;
    }
    for (let c = 0; c < 3; c++) out[x * 4 + c] = sum[3] > 0 ? Math.round(sum[c] / sum[3]) : 0;

    let alpha = row[x * 4 + 3] / 255;
    if (outline) {
      alpha = 0;
      for (let k = -outline.radius; k <= outline.radius; k++) {
        const sx = x + k;
        if (sx >= 0 && sx < width) alpha += (row[sx * 4 + 3] / 255) * outline.weights[k + outline.radius];
      }
    }
    out[x * 4 + 3] = Math.round(alpha * 255);
  }
  return out;
}

for (const name of ["damir", "damir-dark"]) {
  const { data, info } = await sharp(`public/images/${name}.avif`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width;
  // The outline comes from the photo's last row. Its colour comes from a few
  // rows up: the encoder leaves the last two rows lighter than the shirt, and
  // carried down they show as a pale band under the photo.
  const row = Buffer.from(data.subarray((info.height - 1) * W * 4, info.height * W * 4));
  for (let x = 0; x < W; x++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (let y = info.height - COLOUR_ROWS.from; y < info.height - COLOUR_ROWS.to; y++) sum += data[(y * W + x) * 4 + c];
      row[x * 4 + c] = Math.round(sum / (COLOUR_ROWS.from - COLOUR_ROWS.to));
    }
  }
  let left = 0;
  let right = W - 1;
  while (left < W && row[left * 4 + 3] < 128) left++;
  while (right > 0 && row[right * 4 + 3] < 128) right--;

  const H = Math.round(W * HEIGHT_SHARE);
  const margin = Math.round(W * MARGIN_SHARE);
  const width = W + margin * 2;
  const feather = W * FEATHER_SHARE;
  const out = Buffer.alloc(width * H * 4);
  for (let y = 0; y < H; y++) {
    // This row's span, in the still's coordinates. It may run past the still.
    const l = left - SLOPE * (y + 1);
    const r = right + SLOPE * (y + 1);
    const line = Buffer.alloc(width * 4);
    for (let x = 0; x < width; x++) {
      const sx = x - margin;
      if (sx < l || sx > r) continue;
      // Map this row's span back onto the bottom row's span.
      const src = Math.round(left + ((sx - l) / (r - l)) * (right - left));
      for (let c = 0; c < 4; c++) line[x * 4 + c] = row[src * 4 + c];
    }
    const eased = smooth(Math.min(1, y / (W * BLUR_RAMP_SHARE)));
    const full = W * BLUR_SHARE;
    // Colour: half strength from the first row, where sharp streaks would show
    // through the frosted panel's edge. Outline: none at the first row.
    const blurred = blurRow(line, width, full * (0.5 + 0.5 * eased), full * eased);
    for (let x = 0; x < width; x++) {
      const edge = smooth(Math.min(1, Math.min(x, width - 1 - x) / feather));
      blurred[x * 4 + 3] = Math.round(blurred[x * 4 + 3] * edge);
    }
    blurred.copy(out, y * width * 4);
  }
  await sharp(out, { raw: { width, height: H, channels: 4 } })
    .avif({ quality: 50 })
    .toFile(`public/images/${name}-base-3.avif`);
  console.log(name, { width, height: H, margin });
}
