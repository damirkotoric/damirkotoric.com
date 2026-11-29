"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/**
 * Four small figures, one per point in "the hard part".
 *
 * Each one demonstrates the mechanism its paragraph describes rather than
 * decorating it: progress you can watch, a correction in one step, requests
 * that never reach the API, an answer that shows its source. Monochrome, slow,
 * and they only run while on screen. Reduced motion gets the resolved state.
 */

const CYCLE = 5;

type FigureProps = { kind: FigureKind };
export type FigureKind = "progress" | "correction" | "cost" | "provenance";

const VIEW_BOX = "0 0 240 88";

function useFigureState() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const still = useReducedMotion() === true;
  return { ref, running: inView && !still, still };
}

const loop = (times: number[]) => ({
  duration: CYCLE,
  times,
  repeat: Infinity,
  ease: "easeInOut" as const,
});

/** Lines that fill in sequence: a wait that shows its progress. */
function Progress() {
  const { ref, running, still } = useFigureState();
  const tracks = [
    { y: 18, w: 200, from: 0.04, to: 0.22 },
    { y: 40, w: 168, from: 0.18, to: 0.36 },
    { y: 62, w: 116, from: 0.32, to: 0.48 },
  ];

  return (
    <svg ref={ref} viewBox={VIEW_BOX} className="w-full" aria-hidden="true">
      {tracks.map((t) => (
        <rect key={`t${t.y}`} x="8" y={t.y} width={t.w} height="10" rx="5" className="fill-border" />
      ))}
      {tracks.map((t) => (
        <motion.rect
          key={`f${t.y}`}
          x="8"
          y={t.y}
          height="10"
          rx="5"
          className="fill-foreground"
          initial={false}
          animate={
            still || !running
              ? { width: t.w }
              : { width: [0, 0, t.w, t.w, 0, 0] }
          }
          transition={
            still || !running
              ? { duration: 0 }
              : loop([0, t.from, t.to, 0.86, 0.94, 1])
          }
        />
      ))}
    </svg>
  );
}

/** A wrong token struck through and replaced: the correction is one step. */
function Correction() {
  const { ref, running, still } = useFigureState();
  const resting = still || !running;
  const WRONG = { x: 84, w: 50 };
  const FIXED = { x: 142, w: 44 };
  const TAIL = { from: 142, to: 194, w: 30 };

  // The state worth holding is the corrected one: the old token struck through
  // and dimmed, the new one beside it. That reads on its own as a still frame,
  // which the bare "before" state does not.
  return (
    <svg ref={ref} viewBox={VIEW_BOX} className="w-full" aria-hidden="true">
      <rect x="8" y="39" width="38" height="10" rx="5" className="fill-border" />
      <rect x="52" y="39" width="26" height="10" rx="5" className="fill-border" />

      {/* the wrong token, struck through rather than removed */}
      <motion.rect
        x={WRONG.x}
        y="39"
        width={WRONG.w}
        height="10"
        rx="5"
        className="fill-foreground"
        initial={false}
        animate={resting ? { opacity: 0.3 } : { opacity: [1, 1, 1, 0.3, 0.3, 1] }}
        transition={resting ? { duration: 0 } : loop([0, 0.14, 0.26, 0.36, 0.9, 0.97])}
      />
      <motion.rect
        x={WRONG.x}
        y="43"
        height="2"
        rx="1"
        className="fill-foreground"
        initial={false}
        animate={resting ? { width: WRONG.w } : { width: [0, 0, WRONG.w, WRONG.w, 0] }}
        transition={resting ? { duration: 0 } : loop([0, 0.14, 0.26, 0.9, 0.97])}
      />

      {/* its replacement, and the text that moves aside for it */}
      <motion.rect
        x={FIXED.x}
        y="39"
        height="10"
        rx="5"
        className="fill-foreground"
        initial={false}
        animate={resting ? { width: FIXED.w } : { width: [0, 0, FIXED.w, FIXED.w, 0] }}
        transition={resting ? { duration: 0 } : loop([0, 0.3, 0.44, 0.9, 0.97])}
      />
      <motion.rect
        y="39"
        width={TAIL.w}
        height="10"
        rx="5"
        className="fill-border"
        initial={false}
        animate={resting ? { x: TAIL.to } : { x: [TAIL.from, TAIL.from, TAIL.to, TAIL.to, TAIL.from] }}
        transition={resting ? { duration: 0 } : loop([0, 0.3, 0.44, 0.9, 0.97])}
      />
    </svg>
  );
}

/** Most requests stop at the cache; one crosses the boundary. */
function Cost() {
  const { ref, running, still } = useFigureState();
  const resting = still || !running;
  const GATE = 92;
  const EDGE = 188;
  // They arrive early and stay: the picture that should sit on screen is four
  // requests stopped at the cache and one that went through.
  const held = [
    { cy: 20, s: 0.02 },
    { cy: 36, s: 0.06 },
    { cy: 52, s: 0.1 },
    { cy: 68, s: 0.14 },
  ];

  return (
    <svg ref={ref} viewBox={VIEW_BOX} className="w-full" aria-hidden="true">
      {/* the cache, then the API boundary */}
      <line x1={GATE} y1="6" x2={GATE} y2="82" strokeWidth="1.5" strokeDasharray="3 5" className="stroke-muted-foreground" />
      <line x1={EDGE} y1="6" x2={EDGE} y2="82" strokeWidth="2" className="stroke-foreground" />

      {held.map((d) => (
        <motion.circle
          key={d.cy}
          cy={d.cy}
          r="4.5"
          className="fill-muted-foreground"
          initial={false}
          animate={
            resting
              ? { cx: GATE - 12, opacity: 0.5 }
              : { cx: [8, 8, GATE - 12, GATE - 12, GATE - 12], opacity: [0, 1, 1, 1, 0] }
          }
          transition={
            resting ? { duration: 0 } : loop([0, d.s, d.s + 0.13, 0.88, 0.96])
          }
        />
      ))}

      {/* the one that actually costs something */}
      <motion.circle
        cy="44"
        r="5.5"
        className="fill-foreground"
        initial={false}
        animate={
          resting
            ? { cx: 226, opacity: 1 }
            : { cx: [8, 8, 226, 226, 226], opacity: [0, 1, 1, 1, 0] }
        }
        transition={resting ? { duration: 0 } : loop([0, 0.2, 0.46, 0.88, 0.96])}
      />
    </svg>
  );
}

/** An answer that shows where it came from. */
function Provenance() {
  const { ref, running, still } = useFigureState();
  const resting = still || !running;

  return (
    <svg ref={ref} viewBox={VIEW_BOX} className="w-full" aria-hidden="true">
      <rect x="8" y="10" width="196" height="9" rx="4.5" className="fill-border" />
      <rect x="8" y="27" width="170" height="9" rx="4.5" className="fill-border" />
      <rect x="8" y="44" width="124" height="9" rx="4.5" className="fill-border" />

      {/* the citation marker */}
      <motion.circle
        cx="142"
        cy="48"
        r="5"
        className="fill-foreground"
        initial={false}
        animate={resting ? { scale: 1, opacity: 1 } : { scale: [0, 0, 1, 1, 0], opacity: [0, 0, 1, 1, 0] }}
        transition={resting ? { duration: 0 } : loop([0, 0.16, 0.3, 0.88, 0.96])}
        style={{ transformOrigin: "142px 48px" }}
      />

      {/* the source it came from */}
      <motion.rect
        x="8"
        y="66"
        height="16"
        rx="8"
        strokeWidth="1.5"
        className="fill-background stroke-border"
        initial={false}
        animate={resting ? { width: 118, opacity: 1 } : { width: [0, 0, 118, 118, 0], opacity: [0, 0, 1, 1, 0] }}
        transition={resting ? { duration: 0 } : loop([0, 0.3, 0.46, 0.88, 0.96])}
      />
      <motion.circle
        cx="22"
        cy="74"
        r="3"
        className="fill-foreground"
        initial={false}
        animate={resting ? { opacity: 1 } : { opacity: [0, 0, 1, 1, 0] }}
        transition={resting ? { duration: 0 } : loop([0, 0.38, 0.5, 0.88, 0.94])}
      />
    </svg>
  );
}

const figures: Record<FigureKind, () => React.JSX.Element> = {
  progress: Progress,
  correction: Correction,
  cost: Cost,
  provenance: Provenance,
};

export function HardPartFigure({ kind }: FigureProps) {
  const Figure = figures[kind];
  return (
    <div className="mb-6 w-full max-w-[240px]">
      <Figure />
    </div>
  );
}
