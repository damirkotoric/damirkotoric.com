// Optional one-time conversion. The preview and build never contact a model host.
// Run with a local copy of minishlab/potion-base-2M at the revision in NOTICE.txt.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function source(filename, sha) {
  const bytes = readFileSync(join(process.argv[2], filename));
  if (createHash("sha256").update(bytes).digest("hex") !== sha) throw Error("Check the revision of " + filename);
  return bytes;
}

const tokens = JSON.parse(source("tokenizer.json", "e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50")).model.vocab;
const model = source("model.safetensors", "f95ffde02ad06f63ae38eb9d400038cd5ccaf8411ec3cb650c6025113f96cbb8");
const first = Number(model.readBigUInt64LE()) + 8;
const words = Object.keys(tokens).filter((word) => /^[a-z]{3,}$/.test(word));
const vectors = Buffer.alloc(words.length * 64);
// Whole English words only, signed 8-bit weights. Preserve original relative
// word importance. The common scale cancels out in cosine similarity.
for (const [i, word] of words.entries()) {
  for (let k = 0; k < 64; k++) {
    const value = model.readFloatLE(first + (64 * tokens[word] + k) * 4);
    vectors.writeInt8(Math.round(value * 2.4), i * 64 + k);
  }
}
writeFileSync("public/assistant/potion-en-v1.bin", Buffer.concat([Buffer.from(words.join(" ") + "\n"), vectors]));
