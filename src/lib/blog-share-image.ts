import fs from "node:fs";
import path from "node:path";
import type { Post } from "@/lib/blog";

/**
 * Stops the build if a public post's share image isn't on disk.
 *
 * This lives apart from blog.ts on purpose. Anything that touches /public by
 * a computed path makes Next pack the whole folder into every function that
 * imports it, and the newsletter functions import blog.ts. Only the blog
 * post page, which is built ahead and never runs as a function, calls this.
 */
export function assertShareImageExists(post: Post) {
  if (post.draft || !post.ogImage) return;

  if (!fs.existsSync(path.join(process.cwd(), "public", post.ogImage))) {
    throw new Error(
      `Blog post "${post.slug}" points at a share image that doesn't exist: ${post.ogImage}`
    );
  }
}
