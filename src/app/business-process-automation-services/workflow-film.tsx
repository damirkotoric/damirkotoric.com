"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Artwork } from "@/components/practice/artwork";
import { useHydrated } from "@/hooks/use-hydrated";

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

function playFilm(video: HTMLVideoElement) {
  // Keep the MP4 out of the network queue until the card is visible.
  if (!video.hasAttribute("src")) video.src = video.dataset.src!;
  video.muted = true;
  void video.play().catch(() => {}); // Leave manual play available if autoplay is blocked.
}

export function WorkflowFilm({ id, industry }: { id: string; industry: string }) {
  const ready = useHydrated();
  const player = useRef<HTMLVideoElement>(null);
  const preference = useRef<"auto" | "play" | "pause">("auto");
  const [state, setState] = useState<"poster" | "playing" | "paused" | "failed">("poster");
  const path = "/videos/automation/" + id;

  useEffect(() => {
    const video = player.current;
    if (!video || !ready) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    let visible = false;
    const sync = () => {
      const limitData = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
      const play = preference.current === "play" ||
        (preference.current === "auto" && !motion.matches && !limitData);
      if (!visible || !play || document.hidden || document.querySelector("dialog[open]")) {
        video.pause();
      } else if (video.paused && !video.error) {
        playFilm(video);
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
    connection?.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    return () => {
      viewport.disconnect();
      modal.disconnect();
      motion.removeEventListener("change", sync);
      connection?.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
      stop();
    };
  }, [ready]);

  function toggle() {
    const video = player.current;
    if (!video) return;
    if (video.paused) {
      preference.current = "play";
      playFilm(video);
    } else {
      preference.current = "pause";
      video.pause();
    }
  }

  const playing = state === "playing";
  return (
    <>
      <div className="dk-workflow-film" aria-hidden="true">
        <Artwork src={path + ".webp"} alt="" fill />
        <video
          ref={player}
          data-src={path + ".mp4"}
          muted loop playsInline preload="none"
          disablePictureInPicture
          style={{ opacity: playing || state === "paused" ? 1 : 0 }}
          onPlaying={() => setState("playing")}
          onPause={() => setState((prev) => prev === "playing" ? "paused" : prev)}
          onError={() => setState("failed")}
        />
      </div>
      {ready && state !== "failed" && (
        <button type="button" className="dk-preview-control" onClick={toggle}
          aria-label={(playing ? "Pause" : "Play") + " " + industry + " video"}>
          {playing ? <Pause fill="currentColor" aria-hidden="true" /> : <Play fill="currentColor" aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
