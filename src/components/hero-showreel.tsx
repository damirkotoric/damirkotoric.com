"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/hooks/use-hydrated";

type Reel = {
  /** Best format first; the browser plays the first it can. */
  sources: { src: string; type: string }[];
  /** Shown before playback, and instead of it under reduced motion. */
  poster: string;
  label: string;
};

const PRODUCT_REEL: Reel = {
  sources: [
    { src: "/videos/hero-reel.webm", type: "video/webm" },
    { src: "/videos/hero-reel.mp4", type: "video/mp4" },
  ],
  poster: "/videos/hero-reel-poster.avif",
  label: "A montage of product interfaces designed and built by Damir Kotorić",
};

type HeroShowreelProps = {
  className?: string;
  /** What plays. Defaults to the product montage. */
  reel?: Reel;
  /** Delay the entry animation to fall in behind the hero copy */
  delay?: number;
  /** Mobile renders a lighter, fully contained panel */
  variant?: "large" | "mobile";
};

/**
 * A contained, silent, endlessly looping reel — by default the montage of
 * shipped product UI. Plays while it is on or near the screen; falls back to
 * the poster frame when the visitor prefers reduced motion.
 */
export function HeroShowreel({
  className,
  reel = PRODUCT_REEL,
  delay = 0.4,
  variant = "large",
}: HeroShowreelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Applied only once hydrated, so the first render matches the server's.
  const hydrated = useHydrated();
  const reduceMotion = useReducedMotion();
  const prefersReducedMotion = hydrated && reduceMotion;
  const inView = useInView(containerRef, { margin: "25% 0px" });

  // The reel plays while it is on or near the screen and the tab is in front,
  // and picks up where it paused. A page can hold many loops, and a phone or
  // tablet will not run them all at once: a reel that asked to play once, on
  // load, could be refused and then sit on its poster for good. Asking each
  // time it comes into view, and again once it can play, gets it going.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;

    const sync = () => {
      if (inView && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    sync();
    video.addEventListener("canplay", sync);
    // Some browsers drop out of a loop after a stall; nudge it back.
    video.addEventListener("ended", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      video.removeEventListener("canplay", sync);
      video.removeEventListener("ended", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [inView, prefersReducedMotion]);

  return (
    <motion.div
      ref={containerRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay }
      }
      className={cn(
        "flex w-full items-center",
        variant === "large" ? "h-full justify-end" : "justify-center",
        className
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-layered",
          "aspect-[4/3]"
        )}
        style={
          variant === "large"
            ? { maxWidth: "min(1000px, calc(76vh * 4 / 3))" }
            : undefined
        }
      >
        {prefersReducedMotion ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={reel.poster}
            alt={reel.label}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="metadata"
            poster={reel.poster}
            aria-label={reel.label}
            className="absolute inset-0 h-full w-full object-cover"
          >
            {reel.sources.map((source) => (
              <source key={source.src} {...source} />
            ))}
          </video>
        )}
      </div>
    </motion.div>
  );
}
