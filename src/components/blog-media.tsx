import Image from "next/image";
import { captionParts } from "@/lib/caption-links";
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
      {typeof children === "string"
        ? captionParts(children).map((part, i) =>
            typeof part === "string" ? (
              part
            ) : (
              <a
                key={i}
                href={part.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition-colors hover:text-foreground"
              >
                {part.text}
              </a>
            ),
          )
        : children}
    </figcaption>
  );
}

type ShotProps = {
  src?: string;
  light?: string;
  dark?: string;
  alt: string;
  /**
   * Strings, because the MDX pipeline drops expression props on the way in
   * and `width={1416}` arrives as undefined. Without them next/image reserves
   * no space and the page jumps as each shot loads.
   */
  width: number | string;
  height: number | string;
  caption?: React.ReactNode;
  /** A screenshot of a whole screen reads better without a frame around it. */
  bare?: boolean;
  /**
   * Stay inside the text column. For a shot near the top of a post, where
   * breaking out to the right would run into the hero.
   */
  column?: boolean;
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
  column,
}: ShotProps) {
  const w = Number(width);
  const h = Number(height);
  const frame = cn(
    "w-full overflow-hidden rounded-xl",
    !bare && "shadow-media",
  );
  return (
    // Never shown larger than it was captured, or it goes soft.
    <figure
      className={cn("my-10", column ? "w-full" : BLEED)}
      style={{ maxWidth: w }}
    >
      {light && dark ? (
        <>
          <Image
            src={light}
            alt={alt}
            width={w}
            height={h}
            sizes="(max-width:1100px) 88vw, 1024px"
            className={cn(frame, "dark:hidden")}
          />
          <Image
            src={dark}
            alt={alt}
            width={w}
            height={h}
            sizes="(max-width:1100px) 88vw, 1024px"
            className={cn(frame, "hidden dark:block")}
          />
        </>
      ) : (
        <Image
          src={src ?? ""}
          alt={alt}
          width={w}
          height={h}
          sizes="(max-width:1100px) 88vw,1024px" className={frame}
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
