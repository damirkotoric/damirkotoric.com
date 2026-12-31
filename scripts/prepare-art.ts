import { mkdir, readdir, stat, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { filmSource, programme } from "../src/data/films";
import { artWidths, artPath } from "../src/lib/art";

const root = join(process.cwd(), "public");
const registry = join(process.cwd(), "node_modules", ".cache", "practice-media.json");
const files = [join(root, "images"), join(root, "films")];
const asset = (p: string) => join(root, p);
const digest = (source: Buffer) => createHash("sha256").update(source).digest("hex");
const log: Record<string, string> = {};

// Only the photographs and the original wordmark are fixed artwork. Keep
// translated type in the browser, where shaping and text direction are native.
async function archiveImages(
  board: string,
  prefix: string,
  regions: [string, number, number, number, number, number?][],
) {
  const { data, info } = await sharp(asset(`/images/portfolio/orpheus/${board}.avif`))
    .raw().toBuffer({ resolveWithObject: true });
  for (const [name, left, top, width, height, size = width] of regions) {
    await sharp(data, { raw: info })
      .extract({ left, top, width, height })
      .resize(size)
      .webp({ quality: 86 })
      .toFile(asset(`/fit/${prefix}-${name}.webp`));
  }
}

async function compile() {
  // Measure the desktop cuts here. A dynamic filesystem lookup in the Craft
  // route makes Next.js package the entire public directory with its function.
  const cuts = await Promise.all(programme.map((id) => stat(asset(filmSource(id)))));
  const videoBytes = cuts.reduce((sum, cut) => sum + cut.size, 0);
  await writeFile(join(process.cwd(), "src/data/film-size.json"), JSON.stringify({ videoBytes }) + "\n");

  let existing: Record<string, string> = {};
  try {
    existing = JSON.parse(await readFile(registry, "utf8"));
  } catch {
    /* A first or clean install has no media cache. */
  }
  const inputs: string[] = [];
  for (const folder of files) {
    for (const item of await readdir(folder, { recursive: true, withFileTypes: true })) {
      if (!item.isFile()) continue;
      const src =
        "/" +
        join(item.parentPath, item.name)
          .slice(root.length + 1)
          .replaceAll("\\", "/");
      if (artWidths(src).length) inputs.push(src);
    }
  }
  // Generate an intrinsic paint layer. Its gradient and the dry bristles come
  // from the original brush, without two separate late CSS masks.
  const brush = (await readFile(asset("/images/hero/brush.svg"), "utf8"))
    .replace(
      "<defs>",
      '<defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="-60" y1="122" x2="798" y2="522"><stop stop-color="#ffda1e"/><stop offset=".5" stop-color="#ffd425"/><stop offset="1" stop-color="#ffca14"/></linearGradient>',
    )
    .replace('<g mask="url(#dry)" fill="#000">', '<g mask="url(#dry)" fill="url(#ink)">');
  if (!brush.includes('fill="url(#ink)"')) throw new Error("Brush format changed. Check the ink layer.");
  await mkdir(join(root, "fit"), { recursive: true });
  await writeFile(join(root, "fit", "paint.svg"), brush);
  // The original board includes four dashboard states. Only the first
  // one appears on the service page. Keep the full board in the case study.
  await sharp(asset("/images/portfolio/beyondwords/dashboard.avif"))
    .extract({ left: 619, top: 164, width: 2420, height: 1320 })
    .resize(1760)
    .webp({ quality: 90 })
    .toFile(asset("/fit/beyondwords-analytics.webp"));
  await archiveImages("red-monastery", "red-monastery", [
    ["courtyard", 165, 267, 2870, 507, 2100],
    ["arce", 428, 832, 294, 256, 220],
    ["dome", 184, 2886, 888, 390],
    ["wall", 1034, 3306, 664, 386],
    ["capital", 1104, 2886, 590, 390],
    ["painting", 185, 3726, 590, 388],
  ]);
  // The Arabic gallery reverses the order of the tiles, never their contents.
  await archiveImages("internationalisation", "sinai", [
    ["header", 241, 290, 1372, 245],
    ["gallery", 241, 1823, 1372, 595],
    ["gallery-rtl", 3187, 1852, 1372, 596],
    ["icons", 393, 2598, 282, 40],
    ["books", 706, 2598, 278, 40],
    ["murals", 1018, 2598, 278, 40],
  ]);
  let made = 0;
  sharp.concurrency(1);
  async function next() {
    while (inputs.length) {
      const src = inputs.pop()!;
      const b = await readFile(asset(src));
      const hash = digest(b) + "#3";
      const jobs = [];
      for (const w of artWidths(src)) {
        const dest = artPath(src, w);
        if (dest === src) continue;
        log[dest] = hash;
        if (existing[dest] === hash && (await stat(asset(dest)).catch(() => undefined))?.size) continue;
        jobs.push({ dest, w });
      }
      if (!jobs.length) continue;
      const { data, info } = await sharp(b).rotate().raw().toBuffer({ resolveWithObject: true });
      for (const { dest, w } of jobs) {
        await mkdir(dirname(asset(dest)), { recursive: true });
        const buffer = sharp(data, { raw: info }).resize({ width: w });
        const face = src.startsWith("/images/damir");
        if (dest.endsWith(".avif"))
          await buffer
            .avif({ effort: 3, quality: face ? 58 : 55, chromaSubsampling: "4:4:4" })
            .toFile(asset(dest));
        else
          await buffer
            .webp({ quality: src.includes("decisions/") ? 83 : 86, effort: 4, smartSubsample: true })
            .toFile(asset(dest));
        made++;
      }
    }
  }
  await Promise.all([next(), next()]);
  await mkdir(dirname(registry), { recursive: true });
  await writeFile(registry, JSON.stringify(log));
  console.log("Prepared the hero and " + Object.keys(log).length + " responsive images (" + made + " new).");
}
compile().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
