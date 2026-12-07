import { readFileSync } from "node:fs";
import { join } from "node:path";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Media for blog posts.
 *
 * Posts are measured for reading at 680px, which is too narrow for a
 * screenshot of an interface. Media breaks out of that measure and uses the
 * space to its right, so a screenshot is read as a screenshot rather than a
 * thumbnail.
 */
const BLEED =
  "w-full lg:w-[min(1040px,calc(100vw-8rem))] 2xl:w-[min(1040px,calc(100vw-20rem))]";

function Caption({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <figcaption className="mt-5 max-w-[680px] text-sm font-medium text-muted-foreground">
      {children}
    </figcaption>
  );
}

type ShotProps = {
  src?: string;
  light?: string;
  dark?: string;
  alt: string;
  width: number;
  height: number;
  caption?: React.ReactNode;
  /** A screenshot of a whole screen reads better without a frame around it. */
  bare?: boolean;
};

/** A screenshot. Pass light and dark when the shot is of a themed interface. */
export function Shot({
  src,
  light,
  dark,
  alt,
  width,
  height,
  caption,
  bare,
}: ShotProps) {
  const frame = cn(
    "w-full overflow-hidden rounded-xl",
    !bare && "shadow-media",
  );
  return (
    // Never shown larger than it was captured, or it goes soft.
    <figure className={cn("my-10", BLEED)} style={{ maxWidth: width }}>
      {light && dark ? (
        <>
          <Image
            src={light}
            alt={alt}
            width={width}
            height={height}
            className={cn(frame, "dark:hidden")}
          />
          <Image
            src={dark}
            alt={alt}
            width={width}
            height={height}
            className={cn(frame, "hidden dark:block")}
          />
        </>
      ) : (
        <Image
          src={src ?? ""}
          alt={alt}
          width={width}
          height={height}
          className={frame}
        />
      )}
      <Caption>{caption}</Caption>
    </figure>
  );
}

type ClipProps = {
  src: string;
  poster?: string;
  caption?: React.ReactNode;
  /** Longer than a few seconds, or with anything worth scrubbing back to. */
  controls?: boolean;
};

/** A real recording: a screencast or a capture of the thing running. */
export function Clip({ src, poster, caption, controls }: ClipProps) {
  return (
    <figure className={cn("my-10", BLEED)}>
      <video
        className="w-full overflow-hidden rounded-xl shadow-media"
        src={src}
        poster={poster}
        controls={controls}
        autoPlay={!controls}
        loop={!controls}
        muted
        playsInline
        preload="metadata"
      />
      <Caption>{caption}</Caption>
    </figure>
  );
}

/** Two shots the reader is meant to compare, side by side on a wide screen. */
export function Compare({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption?: React.ReactNode;
}) {
  return (
    <figure className={cn("my-10", BLEED)}>
      <div className="grid gap-3 sm:grid-cols-2 [&_figure]:my-0 [&_figure]:w-full [&_figcaption]:mt-2">
        {children}
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}

type SlotProps = {
  /** Which component will stand here once the asset exists. */
  as: "Shot" | "Clip" | "Compare";
  /** What to capture, and how to crop it. */
  children: React.ReactNode;
};

/**
 * A visual that is specified but not captured yet. Drafts only: a post with a
 * Slot left in it is not finished, and the dashed box is there to make that
 * obvious while reading rather than hidden in a comment.
 */
export function Slot({ as, children }: SlotProps) {
  return (
    <figure className={cn("my-10", BLEED)}>
      <div className="rounded-xl border-2 border-dashed border-border p-6">
        <span className="font-display text-xs font-bold tracking-wide uppercase text-muted-foreground">
          {as}
        </span>
        <p className="mt-2 max-w-[680px] text-sm text-muted-foreground">
          {children}
        </p>
      </div>
    </figure>
  );
}

type CodeProps = {
  /** Path shown in the header row. */
  file: string;
  /** Hunk header from the diff, e.g. "@@ -0,0 +1,42 @@". */
  hunk?: string;
  /** File under content/snippets/ holding the lines to show. */
  snippet: string;
  /** Line number the first line sits at. */
  start?: number;
  caption?: React.ReactNode;
};

/**
 * A diff of added lines, set as real text rather than screenshotted.
 *
 * A screenshot of code is capped by whatever took it and goes soft on a
 * retina screen. This stays sharp at any size and the reader can select it.
 *
 * The lines are read from a file rather than passed in, because the MDX
 * pipeline drops expression props on the way in, keeping only literals.
 */
export function Code({ file, hunk, snippet, start = 1, caption }: CodeProps) {
  const code = readFileSync(
    join(process.cwd(), "content/snippets", snippet),
    "utf8",
  );
  const lines = code.replace(/^\n+|\n+$/g, "").split("\n");
  const width = String(start + lines.length - 1).length;
  return (
    <figure className={cn("my-10", BLEED)} style={{ maxWidth: 880 }}>
      <div className="overflow-hidden rounded-xl border border-border shadow-media">
        <div className="border-b border-border bg-muted px-4 py-2.5 font-mono text-sm">
          {file}
        </div>
        <div className="bg-lighthouse-pass/8 py-3 font-mono text-[0.8125rem] leading-relaxed">
          {hunk ? (
            <div className="mb-1 flex gap-3 px-4 text-muted-foreground">
              <span
                className="shrink-0 text-right tabular-nums select-none"
                style={{ width: `${width + 1}ch` }}
                aria-hidden
              >
                &#8943;
              </span>
              <span>{hunk}</span>
            </div>
          ) : null}
          {lines.map((line, i) => (
            <div key={i} className="flex gap-3 px-4">
              <span
                className="shrink-0 text-right tabular-nums text-muted-foreground select-none"
                style={{ width: `${width + 1}ch` }}
                aria-hidden
              >
                {start + i}
              </span>
              <span
                className="shrink-0 text-lighthouse-pass-foreground select-none"
                aria-hidden
              >
                +
              </span>
              <span className="whitespace-pre-wrap break-words">
                {line === "" ? "\u00a0" : line}
              </span>
            </div>
          ))}
        </div>
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}
