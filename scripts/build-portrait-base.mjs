// Extends the portrait still below its bottom edge, for the small-screen hero,
// where the bust blurs and fades into the copy and needs more of itself to do
// it over. The bottom of the photo never moves in the loop, so the extension is
// the still's bottom row carried down, widening as the shoulders do. A row
// carried down is a set of vertical streaks, so each row is blurred sideways,
// more the further it is from the photo.
// Writes damir-base-2.avif and damir-dark-base-2.avif. The image optimiser
// caches by URL, so when the output changes, raise the number here and in
// live-portrait.tsx.
// Usage: node scripts/build-portrait-base.mjs
import sharp from "sharp";

const HEIGHT_SHARE = 0.4; // of the still's width
const SLOPE = 1.7; // shoulder widening per row, each side, at the photo's bottom
const BLUR_SHARE = 0.025; // sideways blur (sigma) at full strength, of the still's width
const BLUR_RAMP_SHARE = 0.05; // rows over which the blur reaches full strength, of the still's width

/** A row of RGBA blurred along its length, with colour weighted by alpha so clear pixels add none. */
function blurRow(row, W, sigma) {
  if (sigma < 0.5) return row;
  const radius = Math.ceil(sigma * 3);
  const kernel = Float64Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const total = kernel.reduce((a, b) => a + b, 0);
  const out = Buffer.alloc(W * 4);
  for (let x = 0; x < W; x++) {
    const sum = [0, 0, 0, 0];
    for (let k = -radius; k <= radius; k++) {
      // Past either end the row is clear.
      const sx = x + k;
      if (sx < 0 || sx >= W) continue;
      const weight = kernel[k + radius] / total;
      const alpha = row[sx * 4 + 3] / 255;
      for (let c = 0; c < 3; c++) sum[c] += row[sx * 4 + c] * alpha * weight;
      sum[3] += alpha * weight;
    }
    for (let c = 0; c < 3; c++) out[x * 4 + c] = sum[3] > 0 ? Math.round(sum[c] / sum[3]) : 0;
    out[x * 4 + 3] = Math.round(sum[3] * 255);
  }
  return out;
}

for (const name of ["damir", "damir-dark"]) {
  const { data, info } = await sharp(`public/images/${name}.avif`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width;
  const row = data.subarray((info.height - 1) * W * 4, info.height * W * 4);
  let left = 0;
  let right = W - 1;
  while (left < W && row[left * 4 + 3] < 128) left++;
  while (right > 0 && row[right * 4 + 3] < 128) right--;

  const H = Math.round(W * HEIGHT_SHARE);
  const out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    const l = Math.max(0, left - SLOPE * (y + 1));
    const r = Math.min(W - 1, right + SLOPE * (y + 1));
    for (let x = 0; x < W; x++) {
      // Map this row's span back onto the bottom row's span.
      const src = x < l || x > r ? -1 : Math.round(left + ((x - l) / (r - l)) * (right - left));
      for (let c = 0; c < 4; c++) out[(y * W + x) * 4 + c] = src < 0 ? 0 : row[src * 4 + c];
    }
    const ramp = Math.min(1, y / (W * BLUR_RAMP_SHARE));
    const eased = ramp * ramp * (3 - 2 * ramp);
    // Half strength from the first row: the seam with the photo sits on the
    // frosted panel's top edge, and sharp streaks there show through it.
    blurRow(out.subarray(y * W * 4, (y + 1) * W * 4), W, W * BLUR_SHARE * (0.5 + 0.5 * eased)).copy(out, y * W * 4);
  }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .avif({ quality: 50 })
    .toFile(`public/images/${name}-base-2.avif`);
  console.log(name, W, H);
}
