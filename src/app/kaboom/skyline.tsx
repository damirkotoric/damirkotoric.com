"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { createDuel } from "./duel";
import styles from "./tour.module.css";

export function Bay({ night, still, print = false }: { night: boolean; still?: boolean; print?: boolean }) {
  preload("/kaboom/comic/sicilia.webp", { as: "image", fetchPriority: "high" });
  const canvas = useRef<HTMLCanvasElement>(null);
  const duel = useRef<ReturnType<typeof createDuel> | null>(null);

  useEffect(() => {
    const display = canvas.current;
    if (!display) return;
    const animation = createDuel(display, print);
    duel.current = animation;
    return () => {
      animation.destroy();
      duel.current = null;
    };
  }, [print]);

  useEffect(() => {
    duel.current?.setDisplay(night, still ?? matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [night, still]);

  return (
    <button type="button" className={styles.duel} disabled={!!still}
      aria-label="Fire from Baffo’s cannon. Click or tap a target, or pull down and left, then release. Arrow keys aim and Space fires.">
      <canvas aria-hidden="true" ref={canvas} />
    </button>
  );
}
