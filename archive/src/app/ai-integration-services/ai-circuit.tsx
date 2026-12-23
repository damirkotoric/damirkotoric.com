"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  easeInOut,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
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
import { useHeroStory } from "./hero-scroll";

// Everything is laid out on one 1000 × 1320 board, in board units, and the
// board scales as a whole: the products and chips are placed in shares of it,
// and the wiring is an SVG drawn in the same units.
const W = 1000;
const H = 1320;
// The part of the board shown beside the copy in the hero: its top two rows.
// The rest comes into view as the board turns flat and scrolls by.
const HERO_H = 780;

type Box = { x: number; y: number; w: number; h: number };

/** A product, shown flat as its looping screen. */
type Product = Box & { id: string };

/** A service a product runs on. */
type Chip = Box & { id: string; name: string; role: string; Icon: ComponentType<IconProps> };

// The board's dot grid is 20 units apart, and every edge sits on it. Chips
// are 60 tall and products are sized so their screens come out 20 short of a
// multiple of 40, which puts each wire halfway between two rows of dots and
// lines the middles up along it.
const GRID = 20;
const CHIP_W = 240;
const CHIP_H = 60;

// Heights follow each screen's own shape (with the browser bar for browsers).
// One row per product, each wired to its own services. The last row is
// mirrored, so the board zigzags as it scrolls by.
const PRODUCTS: Product[] = [
  { id: "stylespin", x: 0, y: 20, w: 420, h: 300 },
  { id: "rankdat", x: 0, y: 420, w: 420, h: 300 },
  { id: "donotstay-panel", x: 740, y: 800, w: 260, h: 380 },
];

// What each product actually calls, from its code. Every node sits 40 units
// from the next along its wire.
const CHIPS: Chip[] = [
  { id: "fal", name: "fal.ai", role: "Model hosting", Icon: Lightning, x: 460, y: 140, w: 200, h: CHIP_H },
  { id: "gemini", name: "Gemini 2.5 Flash", role: "Edits the photo", Icon: ImageSquare, x: 700, y: 40, w: CHIP_W, h: CHIP_H },
  { id: "kling", name: "Kling 2.5 Turbo", role: "Animates it", Icon: FilmSlate, x: 700, y: 140, w: CHIP_W, h: CHIP_H },
  { id: "minimax", name: "MiniMax Video", role: "Fallback video", Icon: FilmSlate, x: 700, y: 240, w: CHIP_W, h: CHIP_H },
  { id: "rankdat-claude", name: "claude.ai", role: "Writes the rankings", Icon: Sparkle, x: 460, y: 540, w: 220, h: CHIP_H },
  { id: "data", name: "OECD, WHO, World Bank", role: "Source data", Icon: Database, x: 720, y: 540, w: 280, h: CHIP_H },
  { id: "donotstay-claude", name: "claude.ai", role: "Judges the hotel", Icon: Sparkle, x: 480, y: 960, w: 220, h: CHIP_H },
  { id: "reviews", name: "Booking.com, Airbnb", role: "Guest reviews", Icon: ChatsCircle, x: 180, y: 960, w: 260, h: CHIP_H },
];

const boxes: Record<string, Box> = Object.fromEntries([...PRODUCTS, ...CHIPS].map((b) => [b.id, b]));

type Side = "left" | "right" | "top" | "bottom";
type Wire = { from: string; fromSide: Side; to: string; toSide: Side };

const WIRES: Wire[] = [
  { from: "stylespin", fromSide: "right", to: "fal", toSide: "left" },
  { from: "fal", fromSide: "right", to: "gemini", toSide: "left" },
  { from: "fal", fromSide: "right", to: "kling", toSide: "left" },
  { from: "fal", fromSide: "right", to: "minimax", toSide: "left" },
  // Data runs into Claude, and what Claude writes runs into the product; the
  // pulses travel that way.
  { from: "data", fromSide: "left", to: "rankdat-claude", toSide: "right" },
  { from: "rankdat-claude", fromSide: "left", to: "rankdat", toSide: "right" },
  { from: "reviews", fromSide: "right", to: "donotstay-claude", toSide: "left" },
  { from: "donotstay-claude", fromSide: "right", to: "donotstay-panel", toSide: "left" },
];

// Each product with the services it runs on: a group floats on its own,
// above the board, with its wires.
const GROUPS = [
  ["stylespin", "fal", "gemini", "kling", "minimax"],
  ["rankdat", "rankdat-claude", "data"],
  ["donotstay-panel", "donotstay-claude", "reviews"],
];
// How high a group rises off the board, in px, and its seconds per rise and fall.
const FLOAT = 20;
const FLOAT_S = [7, 8.5, 6.5];
// How far each group trails the one before it while the board turns flat,
// as a share of the turn: the first leads, the last arrives with the scroll.
const LAG = 0.1;

type Turn = { fit: Fit | null; pan: MotionValue<number> };

/** The board's place, size and angle at a point in its turn (0 tilted, 1 flat). */
function useTurn(t: MotionValue<number>, { fit, pan }: Turn) {
  const x = useTransform(t, (v) => (fit ? fit.dx * (1 - v) : 0));
  const y = useTransform([t, pan], ([v, p]: number[]) => (fit ? fit.dy * (1 - v) - fit.overflow * p : 0));
  const scale = useTransform(t, (v) => (fit ? fit.scale + (fit.flat - fit.scale) * v : 1));
  const rotateX = useTransform(t, (v) => TILT * (1 - v));
  const rotateZ = useTransform(t, (v) => TURN * (1 - v));
  return { x, y, scale, rotateX, rotateZ };
}

/** A group's own turn, a step behind the group before it. */
function GroupLayer({
  group,
  turn,
  progress,
  animated,
  children,
}: {
  group: number;
  turn: Turn;
  progress: MotionValue<number>;
  animated: boolean;
  children: ReactNode;
}) {
  const span = 1 - LAG * (GROUPS.length - 1);
  const t = useTransform(progress, (p) => easeInOut(Math.min(1, Math.max(0, (p - LAG * group) / span))));
  return (
    <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={useTurn(t, turn)}>
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        animate={animated ? { z: [0, FLOAT, 0] } : undefined}
        transition={{ duration: FLOAT_S[group], ease: "easeInOut", repeat: Infinity, delay: group * 1.1 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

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

// When a product or chip starts to show: products one after another, chips
// once the wires have started out.
function shownAt(id: string) {
  const product = PRODUCTS.findIndex((p) => p.id === id);
  return product >= 0 ? 0.5 + product * 0.15 : WIRE_DELAY + 0.5 + CHIPS.findIndex((c) => c.id === id) * 0.1;
}

/**
 * The AI page's hero visual on large screens: my products, laid flat on a
 * board seen at an angle and wired to the AI services they run on, with data
 * moving along the wires. Each product screen is its looping build from the home hero.
 */
export function AiCircuit() {
  const slotRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const playing = useInView(slotRef, { margin: "20% 0px" });
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const animated = !(hydrated && prefersReducedMotion);
  const story = useHeroStory();

  // The pulses run on each SVG's own clock; they stop with the loops off screen.
  useEffect(() => {
    for (const svg of boardRef.current?.querySelectorAll("svg") ?? []) {
      if (playing && animated) svg.unpauseAnimations();
      else svg.pauseAnimations();
    }
  }, [playing, animated]);

  // The board is laid out at the size it ends at, flat and filling the
  // pinned window, so its text stays sharp all the way. In the hero it is
  // that board turned and scaled down onto its slot beside the copy.
  const [fit, setFit] = useState<Fit | null>(null);
  useEffect(() => {
    const slot = slotRef.current;
    const stage = boardRef.current?.offsetParent;
    if (!slot || !(stage instanceof HTMLElement)) return;
    const headline = slot.closest("section")?.querySelector("h1") ?? null;
    const measure = () => {
      const next = fitBoard(slot, stage, headline);
      setFit(next);
      story?.setOverflow(next.overflow);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(stage);
    if (headline) observer.observe(headline);
    return () => observer.disconnect();
  }, [story]);

  const still = useMotionValue(0);
  // How far through the turn the scroll is; each group eases through its own
  // stretch of it, and the grid goes with the board as a whole.
  const progress = useTransform(story?.flip ?? still, [0.15, 1], [0, 1]);
  const flat = useTransform(progress, (p) => easeInOut(p));
  const turn = { fit, pan: story?.pan ?? still };
  const board = useTurn(flat, turn);
  const grid = useTransform(progress, [0, 0.08, 0.92, 1], [1, 0, 0, 1]);

  return (
    <>
      {/* Holds the board's place in the hero, and is where it starts from. */}
      <div ref={slotRef} className="aspect-[1000/780] w-full" />
      <motion.div
        ref={boardRef}
        role="img"
        aria-label="StyleSpin wired to fal.ai and its image and video models, Rankdat and DoNotStay wired to Claude, with their data sources"
        // A picture laid over the hero: clicks go through it to the buttons.
        className={cn("@container pointer-events-none absolute aspect-[1000/1320]", !fit && "invisible")}
        style={
          fit
            ? { left: fit.left, top: fit.top, width: fit.width }
            : undefined
        }
      >
      {/* The board: a dot grid that fades out towards its edges, and out of
          sight while the board turns, back once it lies flat. */}
      <motion.div
        aria-hidden
        // A dot every GRID units, on the board's own lines: the layer starts
        // a whole number of steps out, and each tile's dot sits at its centre.
        style={{ ...board, opacity: grid, backgroundSize: `${GRID / 10}cqw ${GRID / 10}cqw`, backgroundPosition: `${GRID / 20}cqw ${GRID / 20}cqw` }}
        className="absolute -inset-x-[8cqw] -inset-y-[10cqw] text-muted-foreground/30 [background-image:radial-gradient(currentColor_1px,transparent_1.5px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_72%)]"
      />
      {/* Each group rises and falls off the board on its own, and turns flat
          a step behind the one before it. Seen flat, the rise doesn't show. */}
      {GROUPS.map((ids, group) => {
        const wires = WIRES.filter((wire) => ids.includes(wire.from));
        const first = WIRES.indexOf(wires[0]);
        return (
          <GroupLayer key={ids[0]} group={group} turn={turn} progress={progress} animated={animated}>
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              {wires.map((wire, i) => {
                const index = first + i;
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
              {/* A wire's end dots show once their piece is on the board and
                  the wire has reached them, never ahead of either. */}
              {wires.flatMap((wire, i) => {
                const start = WIRE_DELAY + (first + i) * 0.1;
                return [
                  { p: anchor(boxes[wire.from], wire.fromSide), delay: Math.max(start, shownAt(wire.from)) },
                  { p: anchor(boxes[wire.to], wire.toSide), delay: Math.max(start + 0.8, shownAt(wire.to)) },
                ];
              }).map(({ p, delay }, i) => (
                <motion.circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={4}
                  className="fill-background stroke-muted-foreground"
                  strokeWidth={1.5}
                  initial={animated ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut", delay }}
                />
              ))}
            </svg>

            {PRODUCTS.filter((product) => ids.includes(product.id)).map((product) => {
              const index = PRODUCTS.indexOf(product);
              return (
                <motion.div
                  key={product.id}
                  className="absolute text-[1.2cqw]"
                  style={at(product)}
                  initial={animated ? { opacity: 0, y: 16 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: shownAt(product.id) }}
                >
                  <PieceFrame piece={pieces[product.id]} animated={animated} playing={playing} delay={0.5 + index * 0.45} />
                </motion.div>
              );
            })}

            {CHIPS.filter((chip) => ids.includes(chip.id)).map((chip) => (
                <motion.div
                  key={chip.id}
                  className={cn(
                    "absolute flex items-center gap-[0.7em] rounded-[0.8em] border border-border bg-card p-[0.4em] pr-[1em] text-[1.6cqw] shadow-sm",
                    "dark:border-muted-foreground/35"
                  )}
                  style={{ ...at(chip), height: `${(chip.h / H) * 100}%` }}
                  initial={animated ? { opacity: 0, scale: 0.94 } : false}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: shownAt(chip.id) }}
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
          </GroupLayer>
        );
      })}
      </motion.div>
    </>
  );
}

// The angle the board is seen at in the hero, and how much bigger than its
// slot it is drawn there, nudged right by a share of the slot's width.
const TILT = 42;
const TURN = -30;
const HERO_SCALE = 1.3;
const HERO_SHIFT = 0.14;
// The least room between the headline and the board's nearest corner (the
// StyleSpin screen's top left); the board moves right until it has it.
const HEADLINE_GAP = 32;
// The flat board's widest, and the room left around it in the window.
const FLAT_MAX_W = 1100;
const FLAT_PAD_X = 24;
const FLAT_PAD_Y = 48;

type Fit = { left: number; top: number; width: number; dx: number; dy: number; scale: number; flat: number; overflow: number };

/**
 * The flat board: as wide as the window allows (up to FLAT_MAX_W), its top
 * near the top of the window, running past the bottom by `overflow`, which
 * the story scrolls through. And the offset and scale that put it back
 * beside the copy, turned, with its top two rows over the slot.
 *
 * The board is laid out at whichever is bigger, its flat size or its size in
 * the hero, and only ever scaled down from there (`scale` turned, `flat` flat),
 * so it stays sharp at both ends of the turn.
 */
function fitBoard(slot: HTMLElement, stage: HTMLElement, headline: Element | null): Fit {
  const s = slot.getBoundingClientRect();
  const st = stage.getBoundingClientRect();
  const flatWidth = Math.min(st.width - FLAT_PAD_X * 2, FLAT_MAX_W);
  const flatHeight = (flatWidth * H) / W;
  const width = Math.max(flatWidth, s.width * HERO_SCALE);
  const height = (width * H) / W;
  const left = (st.width - width) / 2;
  // Scaled about its centre, the flat board's top lands at FLAT_PAD_Y.
  const top = FLAT_PAD_Y + flatHeight / 2 - height / 2;
  const scale = (s.width * HERO_SCALE) / width;
  // Where the hero part of the board sits relative to the board's centre,
  // once turned: rotateZ then rotateX, which foreshortens it, then scaled.
  const offset = ((HERO_H - H) / 2 / H) * height;
  const turn = (TURN * Math.PI) / 180;
  const tilt = (TILT * Math.PI) / 180;
  const offsetX = -offset * Math.sin(turn) * scale;
  const offsetY = offset * Math.cos(turn) * Math.cos(tilt) * scale;
  const k = width / W;
  const corner = boxes.stylespin;
  const cornerX = ((corner.x - W / 2) * Math.cos(turn) - (corner.y - H / 2) * Math.sin(turn)) * k * scale;
  let slotX = s.left - st.left + s.width / 2 + s.width * HERO_SHIFT;
  if (headline) {
    // The headline's text, not its box, which fills the column.
    const range = document.createRange();
    range.selectNodeContents(headline);
    const text = Math.max(...Array.from(range.getClientRects(), (r) => r.right));
    const clear = text - st.left + HEADLINE_GAP;
    slotX += Math.max(0, clear - (slotX - offsetX + cornerX));
  }
  const slotY = s.top - st.top + s.height / 2;
  return {
    left,
    top,
    width,
    dx: slotX - offsetX - (left + width / 2),
    dy: slotY - offsetY - (top + height / 2),
    scale,
    flat: flatWidth / width,
    overflow: Math.max(0, FLAT_PAD_Y + flatHeight + FLAT_PAD_Y - st.height),
  };
}
