import type { Decision, DecisionKey } from "@/data/decisions";
import { Artwork } from "./artwork";

// Two details from the same screen, in the original file’s pixel coordinates.
// Use the same crop in the grid, the note and the project. Full design always
// opens the uncropped screenshot.
const details: Partial<Record<DecisionKey, {
  width: number;
  height: number;
  crops: [number, number, number, number][];
}>> = {
  "tune-an-idea": {
    width: 3200,
    height: 2000,
    crops: [[1320, 384, 1280, 1280], [256, 680, 704, 426]],
  },
  "buying-and-receiving": {
    width: 3120,
    height: 4004,
    crops: [[440, 850, 1380, 462], [1770, 2808, 1212, 519]],
  },
};

export function NotePreview({ decision, alt, eager = false, children }: {
  decision: Decision;
  alt: string;
  eager?: boolean;
  children: React.ReactNode;
}) {
  const { slug, original } = decision;
  const detail = details[slug];
  if (!original || !detail) return children;
  const { width, height, crops } = detail;
  return (
    <span className="dk-note-preview" data-note={slug} role={alt ? "img" : undefined}
      aria-label={alt || undefined} aria-hidden={!alt || undefined}>
      {crops.map(([x, y, w, h]) => (
        <span key={x} style={{ aspectRatio: w / h }}>
          <Artwork src={original} width={width} height={height} alt="" loading={eager ? "eager" : "lazy"}
            style={{ width: width / w * 100 + "%", left: -x / w * 100 + "%", top: -y / h * 100 + "%" }} />
        </span>
      ))}
    </span>
  );
}
