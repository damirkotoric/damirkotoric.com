import { isPreview } from "@/lib/preview";
import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import { mdxComponents } from "@/components/mdx-components";
import { DEFAULT_OG_IMAGE } from "@/lib/page-metadata";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

type Frontmatter = {
  title: string;
  description: string;
  date: string;
  updated?: string;
  draft?: boolean;
  /**
   * A permanent name for the post, set once and never changed. The newsletter
   * files its send under this, so a renamed URL is never emailed twice. A post
   * without one is never emailed.
   */
  id?: string;
  /**
   * The post's own share image, 1200 by 630, as a path under /public. Shown
   * when the post is shared and at the top of its email. A post can't go
   * public without one.
   */
  ogImage?: string;
  /**
   * An illustration shown beside the title, usually the one from the share
   * image, so the page and its card look like the same thing. One file per
   * colour scheme, with the size they were drawn at.
   */
  hero?: { light: string; dark: string; width: number; height: number };
};

export type Post = Frontmatter & {
  slug: string;
  content: ReactNode;
  sections: { id: string; title: string }[];
};
// Drafts are visible locally and on Vercel preview deployments, so a post can
// be reviewed on a real URL, and hidden on the production site.
const showDrafts = isPreview;

/**
 * Stops the build if a public post has no share image of its own. Whether the
 * file is really on disk is checked by scripts/check-posts.mjs, which
 * runs before the build: reading /public from here would make Next pack the
 * whole folder into every function that reads posts.
 */
function assertShareImage(slug: string, ogImage: string | undefined) {
  if (!ogImage) {
    throw new Error(
      `Blog post "${slug}" can't be published without its own share image. Add ogImage to its frontmatter.`,
    );
  }
  if (ogImage === DEFAULT_OG_IMAGE) {
    throw new Error(`Blog post "${slug}" uses the site-wide share image. It needs one of its own.`);
  }
}

// Extract titles and assign their links in the same pass through the compiled article.
type ArticleNode = {
  tagName?: string;
  properties?: Record<string, unknown>;
  value?: unknown;
  children?: ArticleNode[];
};

function sectionTitles(sections: Post["sections"]) {
  function titleOf(node: ArticleNode): string {
    return typeof node.value === "string" ? node.value : (node.children ?? []).map(titleOf).join("");
  }
  return () => (root: ArticleNode) => {
    for (const node of root.children ?? []) {
      if (node.tagName !== "h2") continue;
      const title = titleOf(node).trim();
      const slug = title.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
      if (!slug) continue;
      let id = slug;
      let suffix = 1;
      while (sections.some(item => item.id === id)) id = slug + "-" + ++suffix;
      node.properties = { ...node.properties, id };
      sections.push({ title, id });
    }
  };
}

async function readPost(slug: string): Promise<Post | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;

  const sections: Post["sections"] = [];
  const { content, frontmatter } = await compileMDX<Frontmatter>({
    source: fs.readFileSync(file, "utf8"),
    components: mdxComponents,
    options: { parseFrontmatter: true, mdxOptions: { rehypePlugins: [sectionTitles(sections)] } },
  });

  if (!frontmatter.title || !frontmatter.description || !frontmatter.date) {
    throw new Error(`Blog post "${slug}" needs title, description and date.`);
  }
  if (frontmatter.draft && !showDrafts) return null;
  if (!frontmatter.draft) assertShareImage(slug, frontmatter.ogImage);

  return { ...frontmatter, slug, content, sections };
}

export async function getPost(slug: string): Promise<Post | null> {
  return readPost(slug);
}

export async function getAllPosts(): Promise<Post[]> {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const slugs = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));

  const posts = await Promise.all(slugs.map(readPost));

  const visible = posts.filter((post): post is Post => post !== null);

  const images = visible.flatMap((post) => (post.ogImage ? [post.ogImage] : []));
  const reused = images.find((image, index) => images.indexOf(image) !== index);
  if (reused) {
    throw new Error(`Two blog posts share the image ${reused}. Each needs its own.`);
  }

  return visible.sort((a, b) => b.date.localeCompare(a.date));
}

export function formatPostDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
