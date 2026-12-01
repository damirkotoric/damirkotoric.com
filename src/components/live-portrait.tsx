"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useInView, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

// Each theme has its own cut-out. On light, the edge keeps the photo's bright
// rim, which disappears into the page. On dark that rim reads as a halo, so
// the dark versions are trimmed a few pixels tighter.
const STILL = { light: "/images/damir.avif", dark: "/images/damir-dark.avif" };

// Both files carry an alpha channel so the portrait sits on whatever is
// behind it. Safari only decodes alpha from HEVC; everything else takes it
// from VP9.
const LOOP = "/videos/portrait-loop";
const EXTENSION = { hevc: ".mov", vp9: ".webm" };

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
export function LivePortrait({ className }: { className?: string }) {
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
    const sync = () => {
      if (inView && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [inView, src]);

  const live = !prefersReducedMotion && src;

  return (
    <div ref={wrapRef} className={cn("relative aspect-square", className)}>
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
    </div>
  );
}
