// Extends the portrait still below its bottom edge, for the small-screen hero,
// where the bust blurs and fades into the copy and needs more of itself to do
// it over. The bottom of the photo never moves in the loop, so the extension is
// the still's bottom row carried down, widening as the shoulders do, then left
// to the blur. Writes damir-base.avif and damir-dark-base.avif.
// Usage: node scripts/build-portrait-base.mjs
import sharp from "sharp";

const HEIGHT_SHARE = 0.4; // of the still's width
const SLOPE = 1.7; // shoulder widening per row, each side, at the photo's bottom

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
  }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .avif({ quality: 50 })
    .toFile(`public/images/${name}-base.avif`);
  console.log(name, W, H);
}
