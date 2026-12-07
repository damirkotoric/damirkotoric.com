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
const FRAME = "overflow-hidden rounded-xl border border-border bg-muted";
/** Screenshots are cropped tight, so the frame gives them room to breathe. */
const MAT = "rounded-xl border border-border bg-muted p-3 sm:p-6";

function Caption({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <figcaption className="mt-3 max-w-[680px] text-sm text-muted-foreground">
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
  const frame = "w-full overflow-hidden rounded-lg";
  return (
    <figure className={cn("my-10", BLEED)}>
      <div className={bare ? undefined : MAT}>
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
      </div>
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
        className={cn(FRAME, "w-full")}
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
