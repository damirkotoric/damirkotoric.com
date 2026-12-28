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
  // Use the same courtyard and doorway as in the Orpheus film. Serving the
  // relevant part here avoids decoding the entire 3200 × 11320 archive page.
  await sharp(asset("/images/portfolio/orpheus/red-monastery.avif"))
    .extract({ left: 178, top: 330, width: 1452, height: 442 })
    .resize(1320)
    .webp({ quality: 86 })
    .toFile(asset("/fit/red-monastery-courtyard.webp"));
  for (const [name, left, top, width, height] of [
    ["dome", 185, 2910, 884, 268],
    ["wall", 1039, 3367, 656, 200],
  ] as const) {
    await sharp(asset("/images/portfolio/orpheus/red-monastery.avif"))
      .extract({ left, top, width, height })
      .resize(1320, 402)
      .webp({ quality: 89 })
      .toFile(asset(`/fit/red-monastery-${name}.webp`));
  }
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
