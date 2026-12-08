// Runs before every build. A public post that breaks one of these rules stops
// the build here, so it can never go live that way:
//
// - It has its own share image.
// - Every image its frontmatter names is on disk.
// - It has two or three highlights, each around bold text.
//
// This is a plain script rather than part of the app because the app can't
// look inside /public by a computed path without Next packing the whole
// folder into its functions.

import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = "content/blog";
const MIN_HIGHLIGHTS = 2;
const MAX_HIGHLIGHTS = 3;

/** The value of one `key: value` line in a post's frontmatter block. */
function field(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*"?([^"\\n]*)"?\\s*$`, "m"));
  return match?.[1];
}

const posts = fs.readdirSync(BLOG_DIR).filter((file) => file.endsWith(".mdx"));
const problems = [];

for (const file of posts) {
  const source = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  if (field(frontmatter, "draft") === "true") continue;

  if (!field(frontmatter, "ogImage")) {
    problems.push(`${file} has no ogImage. A public post needs its own share image.`);
  }
  // Every image the frontmatter names, share image and hero alike.
  for (const [, image] of frontmatter.matchAll(/"(\/images\/[^"]+)"/g)) {
    if (!fs.existsSync(path.join("public", image))) {
      problems.push(`${file} points at an image that doesn't exist: ${image}`);
    }
  }

  const highlights = source.match(/<Highlight>/g)?.length ?? 0;
  const onBold = source.match(/\*\*<Highlight>[^<]+<\/Highlight>\*\*/g)?.length ?? 0;
  if (highlights < MIN_HIGHLIGHTS || highlights > MAX_HIGHLIGHTS) {
    problems.push(
      `${file} has ${highlights} highlights. A post needs ${MIN_HIGHLIGHTS} to ${MAX_HIGHLIGHTS}: its takeaways.`
    );
  }
  if (onBold !== highlights) {
    problems.push(
      `${file} has a highlight that isn't on bold text. Write it as **<Highlight>…</Highlight>**.`
    );
  }
}

if (problems.length > 0) {
  console.error(`\nCan't publish:\n${problems.map((line) => `  - ${line}`).join("\n")}\n`);
  process.exit(1);
}
