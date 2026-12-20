"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";

export function AboutLoop() {
  const ready = useHydrated();
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const preference = useRef<"auto" | "play" | "pause">("auto");

  useEffect(() => {
    const video = player.current;
    if (!video || !ready) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = false;
    const sync = () => {
      const requested = preference.current === "play" ||
        (preference.current === "auto" && !motion.matches && !connection?.saveData);
      if (!visible || document.hidden || document.querySelector("dialog[open]") || !requested) {
        video.pause();
      } else if (video.paused) {
        video.muted = true;
        void video.play().catch(() => {});
      }
    };
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const modal = new MutationObserver(sync);
    const stop = () => video.pause();
    viewport.observe(video);
    modal.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    return () => {
      viewport.disconnect();
      modal.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
      stop();
    };
  }, [ready]);

  function toggle() {
    const video = player.current;
    if (!video) return;
    preference.current = video.paused ? "play" : "pause";
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  return (
    <figure id="reel" className="dk-about-video">
      <video
        ref={player}
        controls={!ready}
        muted
        loop
        playsInline
        width={800}
        height={600}
        poster="/videos/about-loop-poster.jpg"
        src="/videos/about-loop.mp4"
        aria-label="Damir teaching UX, running a design sprint and sketching ideas. Silent video."
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {ready && !failed && (
        <button
          type="button"
          className="dk-preview-control"
          aria-label={playing ? "Pause workshop video" : "Play workshop video"}
          onClick={toggle}
        >
          {playing ? <Pause fill="currentColor" aria-hidden="true" /> : <Play fill="currentColor" aria-hidden="true" />}
        </button>
      )}
    </figure>
  );
}
