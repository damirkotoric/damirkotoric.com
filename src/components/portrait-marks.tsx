"use client";

import { motion, useReducedMotion } from "motion/react";

// A hand-drawn spark off the portrait's head, in the highlighter's yellow.

const f = (n: number) => n.toFixed(2);

/** A tapered dash: a sharp point at (x0, y0) swelling to a round end at (x1, y1). */
function taper(x0: number, y0: number, x1: number, y1: number, w: number) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const nx = (-(y1 - y0) / len) * (w / 2);
  const ny = ((x1 - x0) / len) * (w / 2);
  const mx = x0 + (x1 - x0) * 0.55;
  const my = y0 + (y1 - y0) * 0.55;
  return (
    `M${f(x0)} ${f(y0)}` +
    `Q${f(mx + nx * 1.1)} ${f(my + ny * 1.1)} ${f(x1 + nx)} ${f(y1 + ny)}` +
    `A${f(w / 2)} ${f(w / 2)} 0 0 0 ${f(x1 - nx)} ${f(y1 - ny)}` +
    `Q${f(mx - nx * 1.1)} ${f(my - ny * 1.1)} ${f(x0)} ${f(y0)}Z`
  );
}

// Three dashes flying off the head, each from its point out, in a 100 × 100
// box, with the corner of its box where the point is, to grow out from.
const SPARK = [
  { d: taper(66, 70, 36, 38, 9), origin: "100% 100%" },
  { d: taper(80, 58, 86, 16, 8), origin: "0% 100%" },
  { d: taper(54, 84, 12, 88, 8), origin: "100% 0%" },
];

// Slightly muted on dark, where the full yellow glares.
const MARK_COLOUR = "text-highlight dark:text-[color-mix(in_oklab,var(--highlight)_92%,black)]";

/** The spark off the top-left of the head, in the portrait's square. */
export function SparkMark({ delay }: { /** Seconds before it pops out. */ delay: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`absolute left-[22%] top-[10%] w-[14%] -rotate-8 overflow-visible ${MARK_COLOUR}`}
    >
      {SPARK.map(({ d, origin }, i) => (
        <motion.path
          key={d}
          d={d}
          fill="currentColor"
          style={{ transformBox: "fill-box", transformOrigin: origin }}
          initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1], delay: delay + i * 0.1 }}
        />
      ))}
    </svg>
  );
}
