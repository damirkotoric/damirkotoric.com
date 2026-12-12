"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { useInView, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

// Each theme has its own cut-out. On light, the edge keeps the photo's bright
// rim, which disappears into the page. On dark that rim reads as a halo, so
// the dark versions are trimmed a few pixels tighter.
const STILL = { light: "/images/damir.avif", dark: "/images/damir-dark.avif" };

// The still's bottom edge carried further down (scripts/build-portrait-base.mjs),
// for layouts that blur and fade the bust out below the frame. The file is
// wider than the still by `margin` on each side, where the shoulders run on.
const BASE = {
  light: "/images/damir-base-3.avif",
  dark: "/images/damir-dark-base-3.avif",
  width: 1922,
  height: 591,
  margin: 222,
};
const BASE_STILL_WIDTH = BASE.width - BASE.margin * 2;
const BASE_OVERHANG = `${(-BASE.margin / BASE_STILL_WIDTH) * 100}%`;
// It starts three of the still's rows up, over the photo's last rows, which
// the encoder leaves lighter than the shirt and would show as a hairline.
const BASE_TOP = `${(1 - 3 / BASE_STILL_WIDTH) * 100}%`;

// Both files carry an alpha channel so the portrait sits on whatever is
// behind it. Safari only decodes alpha from HEVC; everything else takes it
// from VP9.
const LOOP = "/videos/portrait-loop";
const EXTENSION = { hevc: ".mov", vp9: ".webm" };

// How often, and how far apart, the loop asks to play again after a refusal.
const PLAY_RETRIES = 8;
const PLAY_RETRY_MS = 500;

// Which file this browser can show with its alpha intact. Read on the client
// only; the server renders the still.
const subscribeNever = () => () => {};
const pickCodec = () =>
  /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)
    ? "hevc"
    : "vp9";

/**
 * The portrait, breathing. A silent idle loop takes over from the still
 * photo once it is playing; the loop starts and ends on that same frame, so
 * the handover and the loop point are both invisible. It plays only while
 * on screen. Visitors who prefer reduced motion keep the still.
 *
 * It is a square; size and place it with `className`.
 */
export function LivePortrait({
  className,
  extend = false,
  paused = false,
  decor,
}: {
  className?: string;
  /** Drawn behind the bust, inside its square, e.g. marks around the head. */
  decor?: ReactNode;
  /** Hold the loop even while on screen, e.g. while something covers it. */
  paused?: boolean;
  /** Carry the bust on below the square, for a layout that fades it out there. */
  extend?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const codec = useSyncExternalStore(subscribeNever, pickCodec, () => null);
  // The theme is only known once hydrated; until then there is no loop.
  const hydrated = useHydrated();
  const { resolvedTheme } = useTheme();
  const src =
    codec && hydrated
      ? `${LOOP}${resolvedTheme === "dark" ? "-dark" : ""}${EXTENSION[codec]}`
      : null;
  const inView = useInView(wrapRef, { margin: "25% 0px" });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Safari on a phone or tablet refuses to start a video it does not yet
    // count as on screen, and this one has only just been added to the page
    // when it is first asked. One refusal would leave the still up for good,
    // so it asks again: when the file's details arrive, when it can play, and
    // a few more times after a refusal.
    let retry: number | undefined;
    let refusals = 0;
    const sync = () => {
      window.clearTimeout(retry);
      if (inView && !paused && !document.hidden) {
        video.play().catch(() => {
          if (refusals++ < PLAY_RETRIES) retry = window.setTimeout(sync, PLAY_RETRY_MS);
        });
      } else {
        video.pause();
      }
    };
    sync();
    video.addEventListener("loadedmetadata", sync);
    video.addEventListener("canplay", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(retry);
      video.removeEventListener("loadedmetadata", sync);
      video.removeEventListener("canplay", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [inView, paused, src]);

  const live = !prefersReducedMotion && src;

  return (
    <div ref={wrapRef} className={cn("relative aspect-square", className)}>
      {decor}
      {/* Once the loop runs the still steps aside, or it would show through
          the transparent video wherever the head has moved. */}
      <Image
        src={STILL.light}
        alt="Damir Kotorić"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className={cn("object-cover dark:hidden", live && playing && "opacity-0")}
      />
      <Image
        src={STILL.dark}
        alt=""
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className={cn("hidden object-cover dark:block", live && playing && "opacity-0")}
      />
      {live && (
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadStart={() => setPlaying(false)}
          onPlaying={() => setPlaying(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {extend && (
        <div className="absolute" style={{ top: BASE_TOP, insetInline: BASE_OVERHANG }} aria-hidden="true">
          <Image src={BASE.light} alt="" width={BASE.width} height={BASE.height} sizes="100vw" className="block h-auto w-full dark:hidden" />
          <Image src={BASE.dark} alt="" width={BASE.width} height={BASE.height} sizes="100vw" className="hidden h-auto w-full dark:block" />
        </div>
      )}
    </div>
  );
}
