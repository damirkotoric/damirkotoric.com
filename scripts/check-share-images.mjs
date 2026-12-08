// Runs before every build. A public post whose share image isn't on disk
// stops the build here, so a post can never go live with a broken card.
//
// This is a plain script rather than part of the app because the app can't
// look inside /public by a computed path without Next packing the whole
// folder into its functions.

import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = "content/blog";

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

  const ogImage = field(frontmatter, "ogImage");
  if (!ogImage) {
    problems.push(`${file} has no ogImage. A public post needs its own share image.`);
  } else if (!fs.existsSync(path.join("public", ogImage))) {
    problems.push(`${file} points at a share image that doesn't exist: ${ogImage}`);
  }
}

if (problems.length > 0) {
  console.error(`\nCan't publish:\n${problems.map((line) => `  - ${line}`).join("\n")}\n`);
  process.exit(1);
}
