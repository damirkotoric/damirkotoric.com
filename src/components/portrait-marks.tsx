"use client";

import { motion, useReducedMotion } from "motion/react";

// Hand-drawn marks around the portrait, in the highlighter's yellow: a brush
// swipe behind the head and a spark off it. Drawn from a fixed seed, so the
// server and the browser draw the same marks.

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Line = { d: string; width: number; opacity: number };

const f = (n: number) => n.toFixed(2);

/**
 * The swipe: five overlapping strokes rising to the right, each made of
 * bristles, thin curves that start and stop at slightly different points so
 * the ends come out ragged. Thin streaks of the page colour across them give
 * the dry-paint texture.
 */
function brush() {
  const rand = seeded(11);
  const bristles: Line[] = [];
  const streaks: Line[] = [];
  // Centre lines in a 200 × 120 box, top stroke first.
  const strokes = [
    { from: [26, 52], to: [182, 14], width: 22 },
    { from: [12, 72], to: [190, 30], width: 24 },
    { from: [8, 92], to: [196, 50], width: 24 },
    { from: [18, 108], to: [188, 70], width: 22 },
    { from: [40, 118], to: [170, 90], width: 18 },
  ];
  for (const { from, to, width } of strokes) {
    const [x0, y0] = from;
    const [x1, y1] = to;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const nx = -uy;
    const ny = ux;
    const at = (t: number, o: number, wobble = 0) => [
      x0 + ux * len * t + nx * (o + wobble),
      y0 + uy * len * t + ny * (o + wobble),
    ];
    const curve = (t0: number, t1: number, o: number, wobble: number) => {
      const [ax, ay] = at(t0, o);
      const [c1x, c1y] = at(t0 + (t1 - t0) / 3, o, wobble);
      const [c2x, c2y] = at(t0 + ((t1 - t0) * 2) / 3, o, -wobble * 0.6);
      const [bx, by] = at(t1, o);
      return `M${f(ax)} ${f(ay)}C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(bx)} ${f(by)}`;
    };
    for (let i = 0; i < 110; i++) {
      // Out towards the stroke's edges the bristles thin out and fray.
      const across = (rand() + rand()) / 2 - 0.5;
      const edge = Math.abs(across) * 2;
      const o = across * width;
      const t0 = rand() * (0.04 + edge * 0.14);
      const t1 = 1 - rand() * (0.06 + edge * 0.22);
      bristles.push({
        d: curve(t0, t1, o, (rand() - 0.5) * 1.6),
        width: 0.7 + rand() * 1.5 * (1 - edge * 0.5),
        opacity: 0.55 + rand() * 0.45 * (1 - edge * 0.6),
      });
      // A few run dry past the end of the stroke.
      if (rand() < 0.08) {
        bristles.push({ d: curve(t1 - 0.05, t1 + 0.06 + rand() * 0.1, o, 0.4), width: 0.4 + rand() * 0.5, opacity: 0.6 });
      }
    }
    for (let i = 0; i < 9; i++) {
      const o = (rand() - 0.5) * width * 0.8;
      const t0 = rand() * 0.5;
      streaks.push({
        d: curve(t0, Math.min(0.98, t0 + 0.15 + rand() * 0.4), o, (rand() - 0.5) * 0.8),
        width: 0.3 + rand() * 0.6,
        opacity: 0.35 + rand() * 0.35,
      });
    }
  }
  return { bristles, streaks };
}

const BRUSH = brush();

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

/** The brush swipe behind the head. Fills the portrait's square. */
export function BrushMark() {
  return (
    <svg
      viewBox="0 0 200 120"
      aria-hidden="true"
      className={`pointer-events-none absolute left-[2%] top-[12%] w-[98%] overflow-visible ${MARK_COLOUR}`}
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {BRUSH.bristles.map((line, i) => (
          <path key={i} d={line.d} strokeWidth={line.width} opacity={line.opacity} />
        ))}
      </g>
      <g fill="none" strokeLinecap="round" className="stroke-background">
        {BRUSH.streaks.map((line, i) => (
          <path key={i} d={line.d} strokeWidth={line.width} opacity={line.opacity} />
        ))}
      </g>
    </svg>
  );
}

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
