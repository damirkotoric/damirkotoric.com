"use client";

import { useEffect, useId, useRef, type PointerEvent } from "react";
import { Artwork } from "./artwork";
import "./beyondwords-art.css";

const corners = [[0, 0], [1600, 0], [0, 1067], [1600, 1067]];

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const node = event.currentTarget;
  const rect = node.getBoundingClientRect();
  node.style.setProperty("--x", String((event.clientX - rect.left) / rect.width - .5));
  node.style.setProperty("--y", String((event.clientY - rect.top) / rect.height - .5));
}

export function BeyondWordsArt() {
  const frame = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const node = frame.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-in-view", entry.isIntersecting);
    }, { threshold: .2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      className="dk-beyondwords-art"
      aria-hidden="true"
      onPointerMove={tilt}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--x");
        event.currentTarget.style.removeProperty("--y");
      }}
    >
      <svg viewBox="0 0 1600 1067" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#fc3a41" />
            <stop offset="1" stopColor="#943afc" />
          </linearGradient>
        </defs>
        {corners.map(([x, y]) => (
          <g key={x + "-" + y} transform={`translate(${x} ${y})`} stroke={`url(#${id})`} strokeWidth="2.5">
            <circle r="280" />
            <circle r="450" />
          </g>
        ))}
      </svg>
      <div>
        <div className="shadow-layered">
          <Artwork src="/images/portfolio/beyondwords/beyondwords-ui.avif" width={2884} height={1604}
            sizes="(max-width: 755px) 72vw, (max-width: 1700px) 34vw, 580px" alt="" />
        </div>
      </div>
    </div>
  );
}
