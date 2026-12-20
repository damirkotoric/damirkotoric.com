import type { CSSProperties } from "react";
import { artPath, artSet, artWidths } from "@/lib/art";

type ArtProps = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  style?: CSSProperties;
  loading?: "eager" | "lazy";
  decoding?: "async" | "auto" | "sync";
  fetchPriority?: "high" | "low" | "auto";
};

/** The browser can discover the responsive image from the very first HTML.
 * Resampling these particular assets at build time also prevents visitors
 * at the edge waiting for an AVIF decode followed by a second encode.
 */
export function Artwork({
  alt,
  src,
  sizes,
  fill,
  style,
  decoding = "async",
  loading = "lazy",
  ...props
}: ArtProps) {
  const variants = artWidths(src);
  const fallback = variants.length ? artPath(src, variants[variants.length - 1]) : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- artSet is generated at build time.
    <img
      {...props}
      style={fill ? { position: "absolute", width: "100%", height: "100%", inset: 0, ...style } : style}
      alt={alt}
      decoding={decoding}
      loading={loading}
      sizes={sizes}
      srcSet={artSet(src)}
      src={fallback}
    />
  );
}

/** Reverse the ink on dark paper while keeping the highlighter yellow. */
export function InkFilter() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter id="dk-ink-on-dark" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="
             .10 0 -1.10 0 1
            -.05 0  -.95 0 1
            -.80 0  -.20 0 1
               0 0     0 1 0" />
        </filter>
      </defs>
    </svg>
  );
}
