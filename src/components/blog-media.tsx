"use client";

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

type Cell = string | { text: string; tag?: string };

type DataTableProps = {
  /** Comma-separated column headings. Any after the first are right-aligned. */
  cols: string;
  /** JSON array of rows: each row an array of strings or {"text","tag"}. */
  rows: string;
  /** Shown above the table, where the tool's own summary bar would be. */
  meta?: string;
  caption?: React.ReactNode;
};

/**
 * A table of real figures, typeset rather than screenshotted.
 *
 * Screenshots of dense dashboards are capped by whatever took them and go
 * soft on a retina screen. When the numbers are the evidence and the tool's
 * interface is not, this stays sharp at any size.
 *
 * cols and rows are strings because the MDX pipeline drops array and object
 * props on the way in, keeping only primitives.
 */
export function DataTable({ cols, rows, meta, caption }: DataTableProps) {
  const head = cols.split(",").map((h) => h.trim());
  const body: Cell[][] = JSON.parse(rows);
  return (
    <figure className={cn("my-10", BLEED)}>
      <div className="overflow-hidden rounded-xl border border-border">
        {meta ? (
          <div className="border-b border-border bg-muted px-4 py-2.5 text-sm font-medium">
            {meta}
          </div>
        ) : null}
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-muted-foreground">
              {head.map((h, i) => (
                <th
                  key={h}
                  className={cn(
                    "px-4 py-2.5 font-medium",
                    i === 0 ? "text-left" : "text-right",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, ri) => (
              <tr key={ri}>
                {r.map((c, i) => {
                  const v =
                    typeof c === "string" ? { text: c, tag: undefined } : c;
                  return (
                    <td
                      key={i}
                      className={cn(
                        "border-t border-border px-4 py-2.5 align-middle",
                        i === 0 ? "text-left" : "text-right tabular-nums",
                      )}
                    >
                      {v.text}
                      {v.tag ? (
                        <span className="ml-2 rounded bg-destructive/10 px-1.5 py-0.5 align-middle text-[0.625rem] font-semibold tracking-wide text-destructive uppercase">
                          {v.tag}
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}
