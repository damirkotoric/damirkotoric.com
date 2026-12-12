"use client";

import { motion, useReducedMotion } from "motion/react";

// Hand-drawn marks around the portrait, in the highlighter's yellow: a brush
// swipe at the very back and a spark off the head in front. Both are placed in
// the portrait's square, so they scale and move with it.

// Slightly muted on dark, where the full yellow glares.
const MARK_COLOUR = "bg-highlight dark:bg-[color-mix(in_oklab,var(--highlight)_92%,black)]";

/**
 * Five overlapping bristle strokes in a loose Z, with dry-paint streaks cut
 * into their edges (public/images/hero/brush.svg, from a generator kit). The
 * file is a mask, so the brush takes the theme's yellow and the streaks are
 * real gaps. Wiped on left to right, as the screens come in.
 */
export function BrushMark({
  delay,
  duration,
}: {
  /** Seconds before it starts: with the screens. */
  delay: number;
  duration: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      // The kit's layout: a 740 × 645 box as wide as the square, sitting on its
      // bottom edge, the brush 3% down that box and turned 1°.
      className={`pointer-events-none absolute left-0 top-[15.4%] aspect-[740/645] w-full -rotate-1 ${MARK_COLOUR} [mask-image:url(/images/hero/brush.svg)] [mask-size:100%_100%] [mask-repeat:no-repeat]`}
      initial={reduceMotion ? false : { clipPath: "inset(0% 100% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration, ease: [0.65, 0, 0.35, 1], delay }}
    />
  );
}

// The kit's three flicks in a 106 × 96 box, each with the corner of its own
// box nearest the head, to pop out from.
const FLICKS = [
  { d: "M43 81Q4 77 2 84Q-1 89 10 90L44 87Q50 84 43 81Z", origin: "100% 50%" },
  { d: "M57 56Q21 4 13 15Q8 20 19 29Q42 49 55 60Z", origin: "100% 100%" },
  { d: "M83 40Q87 1 97 4Q105 7 87 42Z", origin: "0% 100%" },
];

/** The spark off the top-left of the head, in the portrait's square. It comes in last. */
export function SparkMark({ delay }: { /** Seconds before it pops out. */ delay: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 106 96"
      aria-hidden="true"
      className="absolute left-[22%] top-[10%] w-[13%] origin-bottom-right -rotate-8 overflow-visible text-highlight dark:text-[color-mix(in_oklab,var(--highlight)_92%,black)]"
    >
      {FLICKS.map(({ d, origin }, i) => (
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
