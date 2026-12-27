"use client";

import type { PointerEvent, ReactNode } from "react";

export function LightTrail({ children }: { children: ReactNode }) {
  function scrub(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const light = e.currentTarget.querySelector(".dk-light");
    const trace = light?.getAnimations({ subtree: true })[0];
    if (!light || !trace) return;
    const { left, width } = light.getBoundingClientRect();
    trace.pause();
    // The middle half of the sweep spans the visible width.
    trace.currentTime = 380 + 3600 * (.25 + .5 * (e.clientX - left) / width);
  }
  function resume(e: PointerEvent<HTMLElement>) {
    if (e.pointerType === "mouse") e.currentTarget.querySelector(".dk-light")?.getAnimations({ subtree: true })[0]?.play();
  }
  return (
    <figure className="dk-flow" onPointerEnter={scrub} onPointerMove={scrub}
      onPointerLeave={resume} onPointerCancel={resume}>
      {children}
    </figure>
  );
}
