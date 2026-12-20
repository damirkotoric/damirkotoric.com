"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useHydrated } from "@/hooks/use-hydrated";

// One silent preview at a time, even when a whole row is visible.
const queue = new Set<() => void>();
let active: HTMLVideoElement | undefined;

export function PreviewCard({ children, label }: { children: ReactNode; label: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const ready = useHydrated();
  const [action, setAction] = useState<"Play" | "Pause" | "Replay" | "Unavailable">("Play");
  const toggle = useRef<() => void>(() => {});

  useEffect(() => {
    if (!ready) return;
    const node = wrapper.current;
    const player = node?.querySelector("video");
    const link = node?.querySelector("a");
    if (!node || !player || !link) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const canRun = () => !motion.matches && !connection?.saveData && !/^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
    let visible = false;
    let seen = false;
    let wait = 0;
    let hovering = 0;
    let hasPaused = false;
    let overButton = false;
    const control = node.querySelector("button");
    const nextInView = () => queue.forEach((check) => check());

    function play(explicit = false) {
      if (!player || document.hidden || document.querySelector("dialog[open]")) return;
      if (!explicit && (!canRun() || hasPaused || overButton || !visible)) return;
      if (explicit) hasPaused = false;
      if (active === player) return;
      const previous = active;
      active = player;
      previous?.pause();
      seen = true;
      if (!player.hasAttribute("src")) player.src = player.dataset.src!;
      if (player.ended) player.currentTime = 0;
      player.muted = true;
      player.play().catch(() => {
        if (active === player) {
          active = undefined;
          setAction("Play");
        }
      });
    }
    const schedule = () => {
      window.clearTimeout(wait);
      if (!visible || active || seen || overButton || !canRun()) return;
      wait = window.setTimeout(() => {
        if (!active && visible && !seen) play();
      }, 360);
    };
    const onPlaying = () => {
      if (active !== player) return player.pause();
      player.dataset.show = "true";
      setAction("Pause");
    };
    const onPause = () => {
      if (!player.paused) return;
      if (active === player) active = undefined;
      setAction(player.ended ? "Replay" : "Play");
      if (!visible && !active) nextInView();
    };
    const onEnd = () => {
      onPause();
      delete player.dataset.show;
      nextInView();
    };
    const onError = () => {
      if (active === player) active = undefined;
      delete player.dataset.show;
      setAction("Unavailable");
      nextInView();
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || active === player || hasPaused) return;
      hovering = window.setTimeout(() => play(), 160);
    };
    const onLeave = () => window.clearTimeout(hovering);
    const enterControl = () => {
      overButton = true;
      onLeave();
      window.clearTimeout(wait);
    };
    const leaveControl = () => {
      overButton = false;
      schedule();
    };
    const onFocus = () => {
      if (!seen && node.querySelector("a:focus-visible")) play();
    };
    const onChange = () => {
      if (document.hidden || motion.matches || document.querySelector("dialog[open]")) {
        onLeave();
        window.clearTimeout(wait);
        player.pause();
      }
      else schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.52;
      if (entry.intersectionRatio < 0.15) {
        onLeave();
        player.pause();
      }
      schedule();
    }, { threshold: [0, 0.15, 0.52] });
    const modal = new MutationObserver(onChange);
    modal.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    queue.add(schedule);
    observer.observe(player);
    player.addEventListener("playing", onPlaying);
    player.addEventListener("pause", onPause);
    player.addEventListener("ended", onEnd);
    player.addEventListener("error", onError);
    link.addEventListener("pointerenter", onEnter);
    link.addEventListener("pointerleave", onLeave);
    control?.addEventListener("pointerenter", enterControl);
    control?.addEventListener("pointerleave", leaveControl);
    control?.addEventListener("focus", enterControl);
    control?.addEventListener("blur", leaveControl);
    node.addEventListener("focusin", onFocus);
    motion.addEventListener("change", onChange);
    document.addEventListener("visibilitychange", onChange);
    toggle.current = () => {
      onLeave();
      if (player.paused) play(true);
      else {
        hasPaused = true;
        player.pause();
      }
    };
    return () => {
      queue.delete(schedule);
      if (active === player) active = undefined;
      window.clearTimeout(wait);
      onLeave();
      observer.disconnect();
      modal.disconnect();
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("pointerleave", onLeave);
      control?.removeEventListener("pointerenter", enterControl);
      control?.removeEventListener("pointerleave", leaveControl);
      control?.removeEventListener("focus", enterControl);
      control?.removeEventListener("blur", leaveControl);
      node.removeEventListener("focusin", onFocus);
      motion.removeEventListener("change", onChange);
      document.removeEventListener("visibilitychange", onChange);
      player.removeEventListener("playing", onPlaying);
      player.removeEventListener("pause", onPause);
      player.removeEventListener("ended", onEnd);
      player.removeEventListener("error", onError);
      player.pause();
    };
  }, [ready]);

  return (
    <div className="dk-preview-card" ref={wrapper}>
      {children}
      {ready && action !== "Unavailable" && (
        <button type="button" className="dk-preview-control" aria-label={action + " " + label + " preview"} onClick={() => toggle.current()}>
          {action === "Replay" ? <RotateCcw /> : action === "Pause" ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
      )}
    </div>
  );
}
