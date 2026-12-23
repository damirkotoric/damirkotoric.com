export type CaptionPart = string | { text: string; href: string };

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * A caption arrives from MDX as a plain string, because the pipeline drops
 * expression props. This lets that string still carry a link, written the
 * Markdown way: `[text](https://…)`.
 */
export function captionParts(caption: string): CaptionPart[] {
  const parts: CaptionPart[] = [];
  let last = 0;
  for (const match of caption.matchAll(LINK)) {
    const [whole, text, href] = match;
    const at = match.index ?? 0;
    if (at > last) parts.push(caption.slice(last, at));
    parts.push({ text, href });
    last = at + whole.length;
  }
  if (last < caption.length) parts.push(caption.slice(last));
  return parts;
}
