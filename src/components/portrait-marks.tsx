"use client";

import { motion, useReducedMotion } from "motion/react";

// Hand-drawn marks around the portrait, in the highlighter's yellow: a brush
// swipe behind the head and a spark off it. Drawn from a fixed seed, so the
// server and the browser draw the same strokes.

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Stroke = { d: string; width: number; opacity: number };

// Parallel marker strokes filling a tilted ellipse, each a little short or
// long at its ends and slightly bowed, so the edge comes out ragged.
function brushStrokes(): Stroke[] {
  const rand = seeded(7);
  const cx = 50;
  const cy = 30;
  const rx = 45;
  const ry = 20;
  const tilt = (-14 * Math.PI) / 180;
  const angle = (-38 * Math.PI) / 180;
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const normal = { x: -dir.y, y: dir.x };
  const toLocal = (x: number, y: number) => {
    const dx = x - cx;
    const dy = y - cy;
    return {
      x: dx * Math.cos(-tilt) - dy * Math.sin(-tilt),
      y: dx * Math.sin(-tilt) + dy * Math.cos(-tilt),
    };
  };
  const strokes: Stroke[] = [];
  for (let offset = -50; offset <= 50; offset += 1.7) {
    const px = cx + normal.x * offset;
    const py = cy + normal.y * offset;
    // Where the line through (px, py) along `dir` meets the ellipse.
    const p = toLocal(px, py);
    const d = toLocal(px + dir.x, py + dir.y);
    const vx = d.x - p.x;
    const vy = d.y - p.y;
    const a = (vx * vx) / (rx * rx) + (vy * vy) / (ry * ry);
    const b = 2 * ((p.x * vx) / (rx * rx) + (p.y * vy) / (ry * ry));
    const c = (p.x * p.x) / (rx * rx) + (p.y * p.y) / (ry * ry) - 1;
    const disc = b * b - 4 * a * c;
    if (disc <= 0) continue;
    const t1 = (-b - Math.sqrt(disc)) / (2 * a) + (rand() - 0.3) * 6;
    const t2 = (-b + Math.sqrt(disc)) / (2 * a) + (rand() - 0.7) * 6;
    if (t2 - t1 < 4) continue;
    const bow = (rand() - 0.5) * 2.4;
    const mid = (t1 + t2) / 2;
    const mx = px + dir.x * mid + normal.x * bow;
    const my = py + dir.y * mid + normal.y * bow;
    const path = (from: number, to: number) => {
      const ax = px + dir.x * from;
      const ay = py + dir.y * from;
      const bx = px + dir.x * to;
      const by = py + dir.y * to;
      return `M${ax.toFixed(2)} ${ay.toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}`;
    };
    strokes.push({ d: path(t1, t2), width: 3.4 + rand() * 2, opacity: 0.85 + rand() * 0.15 });
    // Now and then a thin streak where the brush ran dry, past the swipe's edge.
    if (rand() < 0.3) {
      const reach = 4 + rand() * 10;
      strokes.push({
        d: rand() < 0.5 ? path(t1 - reach, t1 + 6) : path(t2 - 6, t2 + reach),
        width: 0.6 + rand() * 0.9,
        opacity: 0.7,
      });
    }
  }
  return strokes;
}

const BRUSH = brushStrokes();

// Three short strokes flying off the top of the head, drawn in one after the
// other.
const SPARK = ["M70 74 L40 44", "M84 58 L90 20", "M56 86 L16 92"];

export function PortraitMarks({ delay }: { /** Seconds before the spark draws in. */ delay: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="absolute left-[2%] top-[13%] h-[60%] w-[98%] text-highlight dark:text-[color-mix(in_oklab,var(--highlight)_92%,black)]"
      >
        {BRUSH.map((stroke, i) => (
          <path
            key={i}
            d={stroke.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke.width}
            strokeLinecap="round"
            opacity={stroke.opacity}
          />
        ))}
      </svg>
      <svg viewBox="0 0 100 100" className="absolute left-[12%] top-[3%] w-[17%] text-highlight dark:text-[color-mix(in_oklab,var(--highlight)_92%,black)]">
        {SPARK.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={9}
            strokeLinecap="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, ease: "easeOut", delay: delay + i * 0.12 }}
          />
        ))}
      </svg>
    </div>
  );
}
