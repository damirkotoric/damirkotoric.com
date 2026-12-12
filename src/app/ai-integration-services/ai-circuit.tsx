"use client";

import { useEffect, useRef, type ComponentType } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  ChatsCircle,
  Database,
  FilmSlate,
  ImageSquare,
  Lightning,
  Sparkle,
  type IconProps,
} from "@phosphor-icons/react";
import { PIECES, PieceFrame } from "@/components/hero-stage";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

// Everything is laid out on one 1000 × 780 board, in board units, and the
// board scales as a whole: the products and chips are placed in shares of it,
// and the wiring is an SVG drawn in the same units.
const W = 1000;
const H = 780;

type Box = { x: number; y: number; w: number; h: number };

/** A product, shown flat as its looping screen. */
type Product = Box & { id: string };

/** A service a product runs on. */
type Chip = Box & { id: string; name: string; role: string; Icon: ComponentType<IconProps> };

const CHIP_W = 240;
const CHIP_H = 56;

// Heights follow each screen's own shape (with the browser bar for browsers).
const PRODUCTS: Product[] = [
  { id: "stylespin", x: 20, y: 30, w: 400, h: 288 },
  { id: "rankdat", x: 20, y: 400, w: 400, h: 288 },
  { id: "donotstay-panel", x: 760, y: 360, w: 220, h: 322 },
];

// What each product actually calls, from its code.
const CHIPS: Chip[] = [
  { id: "fal", name: "fal.ai", role: "Model hosting", Icon: Lightning, x: 470, y: 146, w: 200, h: CHIP_H },
  { id: "gemini", name: "Gemini 2.5 Flash", role: "Edits the photo", Icon: ImageSquare, x: 730, y: 40, w: CHIP_W, h: CHIP_H },
  { id: "kling", name: "Kling 2.5 Turbo", role: "Animates it", Icon: FilmSlate, x: 730, y: 130, w: CHIP_W, h: CHIP_H },
  { id: "minimax", name: "MiniMax Video", role: "Fallback video", Icon: FilmSlate, x: 730, y: 220, w: CHIP_W, h: CHIP_H },
  { id: "claude", name: "Claude", role: "Writes and judges", Icon: Sparkle, x: 470, y: 516, w: 200, h: CHIP_H },
  { id: "data", name: "OECD, WHO, World Bank", role: "Source data", Icon: Database, x: 60, y: 716, w: 320, h: CHIP_H },
  { id: "reviews", name: "Booking.com, Airbnb", role: "Guest reviews", Icon: ChatsCircle, x: 740, y: 716, w: 260, h: CHIP_H },
];

const boxes: Record<string, Box> = Object.fromEntries([...PRODUCTS, ...CHIPS].map((b) => [b.id, b]));

type Side = "left" | "right" | "top" | "bottom";
type Wire = { from: string; fromSide: Side; to: string; toSide: Side };

const WIRES: Wire[] = [
  { from: "stylespin", fromSide: "right", to: "fal", toSide: "left" },
  { from: "fal", fromSide: "right", to: "gemini", toSide: "left" },
  { from: "fal", fromSide: "right", to: "kling", toSide: "left" },
  { from: "fal", fromSide: "right", to: "minimax", toSide: "left" },
  { from: "rankdat", fromSide: "right", to: "claude", toSide: "left" },
  { from: "claude", fromSide: "right", to: "donotstay-panel", toSide: "left" },
  { from: "data", fromSide: "top", to: "rankdat", toSide: "bottom" },
  { from: "reviews", fromSide: "top", to: "donotstay-panel", toSide: "bottom" },
];

function anchor(box: Box, side: Side) {
  switch (side) {
    case "left":
      return { x: box.x, y: box.y + box.h / 2 };
    case "right":
      return { x: box.x + box.w, y: box.y + box.h / 2 };
    case "top":
      return { x: box.x + box.w / 2, y: box.y };
    case "bottom":
      return { x: box.x + box.w / 2, y: box.y + box.h };
  }
}

const R = 14;

/** A right-angled wire with rounded corners, like a trace on a board. */
function trace(wire: Wire) {
  const a = anchor(boxes[wire.from], wire.fromSide);
  const b = anchor(boxes[wire.to], wire.toSide);
  const horizontal = wire.fromSide === "left" || wire.fromSide === "right";
  if (horizontal ? a.y === b.y : a.x === b.x) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  if (horizontal) {
    const mid = (a.x + b.x) / 2;
    const dy = Math.sign(b.y - a.y);
    const r = Math.min(R, Math.abs(b.y - a.y) / 2);
    return `M ${a.x} ${a.y} H ${mid - r} Q ${mid} ${a.y} ${mid} ${a.y + dy * r} V ${b.y - dy * r} Q ${mid} ${b.y} ${mid + r} ${b.y} H ${b.x}`;
  }
  const mid = (a.y + b.y) / 2;
  const dx = Math.sign(b.x - a.x);
  const r = Math.min(R, Math.abs(b.x - a.x) / 2);
  return `M ${a.x} ${a.y} V ${mid + r} Q ${a.x} ${mid} ${a.x + dx * r} ${mid} H ${b.x - dx * r} Q ${b.x} ${mid} ${b.x} ${mid - r} V ${b.y}`;
}

const at = (box: Box) => ({
  left: `${(box.x / W) * 100}%`,
  top: `${(box.y / H) * 100}%`,
  width: `${(box.w / W) * 100}%`,
});

const pieces = Object.fromEntries(PIECES.map((p) => [p.id, p]));

// Products come in first, then the wires draw out to the services.
const WIRE_DELAY = 1.2;

/**
 * The AI page's hero visual on large screens: my products, laid flat on a
 * board seen at an angle and wired to the AI services they run on, with data
 * moving along the wires. Each product screen is its looping build from the home hero.
 */
export function AiCircuit() {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const playing = useInView(ref, { margin: "20% 0px" });
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const animated = !(hydrated && prefersReducedMotion);

  // The pulses run on the SVG's own clock; it stops with the loops off screen.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (playing && animated) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [playing, animated]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="StyleSpin wired to fal.ai and its image and video models, Rankdat and DoNotStay wired to Claude, with their data sources"
      className="relative aspect-[1000/780] w-full"
    >
      {/* The board lies flat and is seen from above at an angle, like a
          circuit board on a desk. It is drawn larger than its column and runs
          off the window's right edge (the hero clips it). */}
      <div className="@container absolute inset-0 [transform:translateX(var(--board-shift))_rotateX(var(--board-tilt))_rotateZ(var(--board-turn))_scale(var(--board-scale))] [--board-scale:1.1] [--board-shift:14%] [--board-tilt:55deg] [--board-turn:-30deg]">
      {/* The board: a dot grid that fades out towards its edges. */}
      <div
        aria-hidden
        className="absolute -inset-[8%] text-muted-foreground/30 [background-image:radial-gradient(currentColor_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_72%)]"
      />
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        {WIRES.map((wire, index) => {
          const d = trace(wire);
          return (
            <g key={`${wire.from}-${wire.to}`}>
              <motion.path
                d={d}
                fill="none"
                className="stroke-muted-foreground/45"
                strokeWidth={1.5}
                initial={animated ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: "easeInOut", delay: WIRE_DELAY + index * 0.1 }}
              />
              {animated && (
                <circle r={3.5} className="fill-foreground" opacity={0}>
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="2.4s" begin={`${WIRE_DELAY + 1 + index * 0.35}s`} repeatCount="indefinite" />
                  <animateMotion path={d} dur="2.4s" begin={`${WIRE_DELAY + 1 + index * 0.35}s`} repeatCount="indefinite" />
                </circle>
              )}
            </g>
          );
        })}
        {WIRES.flatMap((wire) => [anchor(boxes[wire.from], wire.fromSide), anchor(boxes[wire.to], wire.toSide)]).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={4} className="fill-background stroke-muted-foreground" strokeWidth={1.5} />
        ))}
      </svg>

      {PRODUCTS.map((product, index) => (
        <motion.div
          key={product.id}
          className="absolute text-[1.2cqw]"
          style={at(product)}
          initial={animated ? { opacity: 0, y: 16 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.5 + index * 0.15 }}
        >
          <PieceFrame piece={pieces[product.id]} animated={animated} playing={playing} delay={0.5 + index * 0.45} />
        </motion.div>
      ))}

      {CHIPS.map((chip, index) => (
        <motion.div
          key={chip.id}
          className={cn(
            "absolute flex items-center gap-[0.7em] rounded-[0.8em] border border-border bg-card p-[0.4em] pr-[1em] text-[1.6cqw] shadow-sm",
            "dark:border-muted-foreground/35"
          )}
          style={{ ...at(chip), height: `${(chip.h / H) * 100}%` }}
          initial={animated ? { opacity: 0, scale: 0.94 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: WIRE_DELAY + 0.5 + index * 0.1 }}
        >
          <span className="flex aspect-square h-full items-center justify-center rounded-[0.55em] bg-muted text-foreground">
            <chip.Icon weight="duotone" className="size-[1.3em]" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{chip.name}</span>
            <span className="block truncate text-[0.85em] text-muted-foreground">{chip.role}</span>
          </span>
        </motion.div>
      ))}
      </div>
    </div>
  );
}
