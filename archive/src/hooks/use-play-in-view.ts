"use client";

import { useEffect, type RefObject } from "react";
import { useInView } from "motion/react";

/**
 * Plays a silent loop while it is on or near the screen and the tab is in
 * front, and pauses it otherwise; it picks up where it paused. A page can hold
 * many loops, and a phone or tablet will not run them all at once: a video
 * that asked to play once, on load, could be refused and then sit on its
 * poster for good. Asking each time it comes into view, and again once it can
 * play, gets it going.
 */
export function usePlayInView(video: RefObject<HTMLVideoElement | null>, enabled = true) {
  const inView = useInView(video, { margin: "25% 0px" });

  useEffect(() => {
    const element = video.current;
    if (!element || !enabled) return;

    const sync = () => {
      if (inView && !document.hidden) {
        element.play().catch(() => {});
      } else {
        element.pause();
      }
    };

    sync();
    element.addEventListener("canplay", sync);
    // Some browsers drop out of a loop after a stall; nudge it back.
    element.addEventListener("ended", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      element.removeEventListener("canplay", sync);
      element.removeEventListener("ended", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [video, inView, enabled]);
}
