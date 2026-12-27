"use client";

import { useEffect, type RefObject } from "react";

/** A demo yields to another demo or the full film. Ambient loops such as
 * the portrait have their own lifecycle and never interrupt a listener. */
export function useDemoPlayback(ref: RefObject<HTMLMediaElement | null>, viewport?: RefObject<Element | null>) {
  useEffect(() => {
    const player = ref.current;
    if (!player) return;
    const quiet = () => {
      // The transcript follows its own player. Any other open dialog takes priority.
      const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
      if (document.hidden || Array.from(dialogs).some((dialog) => !dialog.contains(player) && dialog.dataset.readingFor !== player.id))
        player.pause();
    };
    const leave = () => player.pause();
    const other = (event: Event) => {
      const target = event.target;
      if (target !== player && target instanceof HTMLMediaElement && target.hasAttribute("data-demo-media"))
        player.pause();
    };
    // Audio has no visible box, so observe its controls. Scrolling back
    // never starts sound without another explicit play gesture.
    const visibility = viewport?.current && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting && !document.fullscreenElement && document.pictureInPictureElement !== player)
            player.pause();
        })
      : null;
    if (viewport?.current) visibility?.observe(viewport.current);
    const observer = new MutationObserver(quiet);
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    document.addEventListener("play", other, true);
    document.addEventListener("visibilitychange", quiet);
    window.addEventListener("pagehide", leave);
    return () => {
      visibility?.disconnect();
      observer.disconnect();
      document.removeEventListener("play", other, true);
      document.removeEventListener("visibilitychange", quiet);
      window.removeEventListener("pagehide", leave);
      player.pause();
    };
  }, [ref, viewport]);
}
