import type { ComponentPropsWithoutRef, CSSProperties } from "react";

// Approximate left side bearings in em for General Sans at the site's display weights.
function bearing(word: string) {
  const initial = word[0];
  if ("BDEFHIKLMNPRU".includes(initial)) return 0.072;
  if ("bhklmnpru".includes(initial)) return 0.06;
  if ("AJVWY4fwx".includes(initial)) return 0.01;
  if ("TX17".includes(initial)) return 0.018;
  if ("tvy".includes(initial)) return 0;
  if ("Z0iz".includes(initial)) return 0.04;
  return 0.03;
}

type Props = ComponentPropsWithoutRef<"h2"> & { as: "h1" | "h2" | "h3" };

/** Left-aligned display headings. Keep the browser in charge of line breaking. */
export function Heading({ as: Tag, children, ...props }: Props) {
  // Leave rich text (e.g. links and emphasis in an article) intact.
  if (typeof children !== "string") return <Tag {...props}>{children}</Tag>;

  const words = children.trim().split(/ +/);
  const offsets = words.map(bearing);
  return (
    <Tag {...props}>
      {words.map((word, i) => {
        // A space cancels the next word’s negative margin. At a line break the
        // space collapses, leaving just the optical correction on the new line.
        const next = offsets[i + 1];
        const style = { "--bearing": offsets[i], "--compensation": next ?? 0 } as CSSProperties;
        return (
          <span key={i} className="dk-heading-word" style={style}>
            {next === undefined ? word : word + " "}
          </span>
        );
      })}
    </Tag>
  );
}
