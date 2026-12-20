/** Rebuild the favicon family with `node scripts/generate-icons.mjs`.
 * The body sits on pixel boundaries. The separate acute sits flush with the cap line in a tab.
 * In the 16px drawing the accent is 2px tall, with a 1px gap to the K.
 */
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";

const colors = { tile: "#141518", letter: "#ffffff", accent: "#ffdd33" };
const app = new URL("../src/app/", import.meta.url);
const publicDir = new URL("../public/", import.meta.url);
const tiny = {
  width: 112,
  d: "M0 0H22C39.5 0 50 12.5 50 32S39.5 64 22 64H0ZM16 16V48H21C29.8 48 34 42 34 32S29.8 16 21 16Z",
  k: "M56 0H72V24H94L88 32L112 64H89L77 47L72 53V64H56Z",
  accent: "M78 16L90 0H112L100 16Z",
};
const standard = {
  width: 120,
  d: "M0 0H25C44.5 0 57 12.8 57 32S44.5 64 25 64H0ZM18 16V48H24C34.6 48 39.5 42 39.5 32S34.6 16 24 16Z",
  k: "M63 0H80V25L81.5 23H102.5L95.75 32L120 64H98L85.25 46L80 53V64H63Z",
  accent: "M86.75 16L98.75 0H119.75L107.75 16Z",
};
const grid = new Map([
  [16, [12, 8]], [24, [20, 12]], [32, [26, 14]],
  [48, [40, 22]], [64, [52, 28]],
]);

function icon(size) {
  const mark = size < 32 ? tiny : standard;
  const w = 2 * Math.round(size * 0.41);
  const [width, height] = grid.get(size) ?? [w, 2 * Math.round((w * 32) / mark.width)];
  // The D's solid left edge gives it more weight than the tips of the K.
  // At 16 px the narrower drawing leaves one full pixel clear on the right.
  const x = (size - width) / 2 + 1;
  const y = (size - height) / 2;
  // iOS adds its own mask. Opaque corners prevent a second rounded edge.
  const radius = size === 180 ? 0 : size * 0.22;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" rx="${radius}" fill="${colors.tile}"/>
    <g transform="translate(${x} ${y}) scale(${width/mark.width} ${height/64})">
      <path fill="${colors.letter}" fill-rule="evenodd" d="${mark.d}"/>
      <path fill="${colors.letter}" d="${mark.k}"/>
      <path fill="${colors.accent}" d="${mark.accent}"/>
    </g>
  </svg>`);
}

const frames = [];
// Keep /icon.png available without Next adding it as a competing tab icon.
// Chrome otherwise downsamples the 64 px PNG instead of reading the ICO frames.
const outputs = new Map([
  [64, new URL("icon.png", publicDir)],
  [180, new URL("apple-icon.png", app)],
  [512, new URL("favicon.png", app)],
]);
for (const size of [16,24,32,48,64,128,180,256,512]) {
  let draw = sharp(icon(size));
  if (size === 180) draw = draw.removeAlpha();
  const png = await draw.png({ compressionLevel: 9 }).toBuffer();
  const {data, info} = await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width, size);
  assert.equal(info.height, size);
  let top = size, bottom = 0, left = size, right = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (data[i + 3] < 200 || data[i] < 40) continue;
      top = Math.min(y, top);
      bottom = Math.max(y, bottom);
      left = Math.min(x, left);
      right = Math.max(x, right);
    }
  }
  assert.equal(top, size - 1 - bottom, "Unequal vertical margins at " + size);
  assert.equal(left - (size - 1 - right), 2, "Expected a 1 px optical offset at " + size);
  assert.ok(right < size - 1, "The K touches the edge at " + size);
  console.log(size + " px  ·  " + top + " px above and below  ·  " + left + " px left, " + (size - 1 - right) + " px right");
  if (outputs.has(size)) await writeFile(outputs.get(size), png);
  if (size !== 180 && size <= 256) frames.push({size, png});
}
const directory = Buffer.alloc(6 + frames.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(frames.length, 4);
let offset = directory.length;
for (const [i, {size,png}] of frames.entries()) {
  const entry = 6 + i * 16;
  directory[entry] = directory[entry+1] = size % 256;
  directory.writeUInt16LE(1,entry + 4);
  directory.writeUInt16LE(32,entry + 6);
  directory.writeUInt32LE(png.length,entry + 8);
  directory.writeUInt32LE(offset,entry + 12);
  offset += png.length;
}
await writeFile(new URL("favicon.ico",app), Buffer.concat([directory,...frames.map(f=>f.png)]));
