import fs from "node:fs";
import path from "node:path";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import { SITE_URL } from "@/data/socials";
import { formatPostDate, type Post } from "@/lib/blog";
import { captionParts } from "@/lib/caption-links";

/**
 * The email version of a post: its share image, the whole post, and a button
 * back to the site.
 *
 * Mail clients ignore stylesheets, so every style is inline. No colours are
 * set anywhere: text, links, rules and the button all take the reader's own
 * light or dark theme.
 */

const WIDTH = 600;
/** Resend swaps this for each subscriber's own unsubscribe link. */
export const UNSUBSCRIBE_PLACEHOLDER = "{{{RESEND_UNSUBSCRIBE_URL}}}";

function absolute(href: string) {
  return href.startsWith("/") ? `${SITE_URL}${href}` : href;
}

/**
 * Builds image addresses for one email. Images come from the live site, at
 * email size, through its image optimiser. The browser preview passes its own
 * deployment instead, so a draft's images show before they are live.
 */
function imageSource(origin: string) {
  const sharp = WIDTH * 2;
  return (src: string) =>
    `${origin}/_next/image?url=${encodeURIComponent(src)}&w=${sharp}&q=75`;
}

const text = { margin: "0 0 20px", lineHeight: 1.6 } as const;
const picture = {
  display: "block",
  width: "100%",
  height: "auto",
  borderRadius: 10,
  border: "1px solid",
} as const;

type ShotProps = {
  src?: string;
  light?: string;
  alt: string;
  caption?: ReactNode;
};

const shotFor = (emailImage: (src: string) => string) =>
  function Shot({ src, light, alt, caption }: ShotProps) {
    const file = src ?? light;
    if (!file) return null;
    return (
      <div style={{ margin: "28px 0" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- email, not a page */}
        <img src={emailImage(file)} alt={alt} width={WIDTH} style={picture} />
        {caption ? (
          <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.5 }}>
            <em>
              {typeof caption === "string"
                ? captionParts(caption).map((part, i) =>
                    typeof part === "string" ? (
                      part
                    ) : (
                      <a key={i} href={part.href}>
                        {part.text}
                      </a>
                    ),
                  )
                : caption}
            </em>
          </p>
        ) : null}
      </div>
    );
  };

/** A recording can't play in an email, so it becomes a link to the post. */
function Clip({ caption }: { caption?: ReactNode }) {
  return caption ? (
    <p style={text}>
      <em>{caption}</em> (video, on the website)
    </p>
  ) : null;
}

const emailComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      style={{ margin: "40px 0 12px", fontSize: 24, lineHeight: 1.25 }}
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      style={{ margin: "32px 0 10px", fontSize: 19, lineHeight: 1.3 }}
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => <p style={text} {...props} />,
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul style={{ ...text, paddingLeft: 22 }} {...props} />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol style={{ ...text, paddingLeft: 22 }} {...props} />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li style={{ marginBottom: 8 }} {...props} />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      style={{
        margin: "0 0 20px",
        paddingLeft: 16,
        borderLeft: "4px solid",
        fontSize: 18,
      }}
      {...props}
    />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      style={{
        fontFamily: "ui-monospace, Menlo, Consolas, monospace",
        fontSize: "0.92em",
      }}
      {...props}
    />
  ),
  hr: () => (
    <hr style={{ margin: "32px 0", border: 0, borderTop: "1px solid" }} />
  ),
  a: ({ href = "", ...props }: ComponentPropsWithoutRef<"a">) => (
    <a href={absolute(href)} {...props} />
  ),
  Clip,
  // The mail client's own marker style, since no colours are set here.
  Highlight: ({ children }: { children: ReactNode }) => <mark>{children}</mark>,
  // Side by side on the site, one under the other in a narrow email.
  Compare: ({ children }: { children: ReactNode }) => <>{children}</>,
  // A placeholder for a visual that doesn't exist yet has no place in an email.
  Slot: () => null,
};

export function postUrl(slug: string) {
  return `${SITE_URL}/blog/${slug}`;
}

export async function renderPostEmail(
  post: Post,
  imageOrigin: string = SITE_URL,
) {
  const emailImage = imageSource(imageOrigin);
  const source = fs.readFileSync(
    path.join(process.cwd(), "content/blog", `${post.slug}.mdx`),
    "utf8",
  );
  const { content } = await compileMDX({
    source,
    components: { ...emailComponents, Shot: shotFor(emailImage) },
    options: { parseFrontmatter: true },
  });

  const url = postUrl(post.slug);
  const host = new URL(SITE_URL).host;

  const email = (
    <div
      style={{
        maxWidth: WIDTH,
        margin: "0 auto",
        fontFamily: "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
        fontSize: 17,
      }}
    >
      {post.ogImage ? (
        <a href={url}>
          {/* eslint-disable-next-line @next/next/no-img-element -- email, not a page */}
          <img
            src={emailImage(post.ogImage)}
            alt={post.title}
            width={WIDTH}
            style={{ ...picture, border: 0, marginBottom: 28 }}
          />
        </a>
      ) : null}
      <h1 style={{ margin: "0 0 8px", fontSize: 32, lineHeight: 1.15 }}>
        {post.title}
      </h1>
      <p style={{ margin: "0 0 28px", fontSize: 14 }}>
        {formatPostDate(post.date)}
      </p>

      {content}

      <p style={{ margin: "36px 0" }}>
        <a
          href={url}
          style={{
            display: "inline-block",
            padding: "12px 22px",
            border: "2px solid",
            borderRadius: 8,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Read on {host}
        </a>
      </p>
      <hr style={{ margin: "0 0 16px", border: 0, borderTop: "1px solid" }} />
      <p style={{ margin: 0, fontSize: 13 }}>
        You subscribed to new posts at {host}.{" "}
        <a href={UNSUBSCRIBE_PLACEHOLDER}>Unsubscribe</a>
      </p>
    </div>
  );

  // Imported here, not at the top: Next refuses a static import of the
  // server renderer in app code, and this is the one place that needs a
  // string of HTML rather than a rendered page.
  const { renderToStaticMarkup } = await import("react-dom/server");

  // React adds a preload hint for every image, which means nothing in an email.
  const html = renderToStaticMarkup(email).replace(
    /<link rel="preload"[^>]*>/g,
    "",
  );

  return {
    html,
    text: `${post.title}\n\n${post.description}\n\nRead the post: ${url}\n\nYou subscribed to new posts at ${host}. Unsubscribe: ${UNSUBSCRIBE_PLACEHOLDER}`,
  };
}
