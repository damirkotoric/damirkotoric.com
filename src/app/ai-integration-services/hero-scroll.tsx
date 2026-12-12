"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

/**
 * The hero's scroll story on large screens. The hero pins to the window: as
 * you scroll, the copy fades away and the circuit board turns flat and grows
 * to the window's width. Then the board scrolls by at the page's own pace,
 * row by row, and when its last row is in view the page carries on.
 */
const LARGE = "(width >= 64rem)";

/** How far you scroll, in windows, while the board turns flat. */
const FLIP_SCREENS = 1.1;

type Story = {
  /** 0 to 1 while the copy fades and the board turns flat. */
  flip: MotionValue<number>;
  /** 0 to 1 while the flat board scrolls by. */
  pan: MotionValue<number>;
  /** The board reports how far past the window it runs once flat, in px. */
  setOverflow: (px: number) => void;
};

const StoryContext = createContext<Story | null>(null);

/** The story, or null where it doesn't run (small screens, reduced motion). */
export function useHeroStory() {
  return useContext(StoryContext);
}

export function HeroScroll({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const [large, setLarge] = useState(false);
  const [viewport, setViewport] = useState(0);
  const [overflow, setOverflow] = useState(0);

  useEffect(() => {
    const query = window.matchMedia(LARGE);
    const update = () => {
      setLarge(query.matches);
      setViewport(window.innerHeight);
    };
    update();
    query.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const on = large && !(hydrated && reduced);
  const flipPx = viewport * FLIP_SCREENS;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Both stages run on the scroll in px, so the flat board moves exactly with
  // the page and hands over to it without a jolt.
  const scrolled = useTransform(scrollYProgress, (p) => p * (flipPx + overflow));
  const flip = useTransform(scrolled, (px) => (flipPx ? Math.min(1, px / flipPx) : 0));
  const pan = useTransform(scrolled, (px) => (overflow ? Math.min(1, Math.max(0, (px - flipPx) / overflow)) : 0));

  const story = useMemo(() => (on ? { flip, pan, setOverflow } : null), [on, flip, pan]);

  return (
    <section ref={ref} className={className} style={on ? { height: viewport + flipPx + overflow } : undefined}>
      <StoryContext.Provider value={story}>{children}</StoryContext.Provider>
    </section>
  );
}

/** Pins the hero's content to the window while the story runs. */
export function HeroPin({ className, children }: { className?: string; children: ReactNode }) {
  const story = useHeroStory();
  return <div className={cn(className, story && "sticky top-0 h-svh min-h-0")}>{children}</div>;
}

/** The copy: fades and drifts left as the board takes over. */
export function HeroCopyFade({ className, children }: { className?: string; children: ReactNode }) {
  const story = useHeroStory();
  const still = useMotionValue(0);
  const flip = story?.flip ?? still;
  const opacity = useTransform(flip, [0.05, 0.45], [1, 0]);
  const x = useTransform(flip, [0.05, 0.45], [0, -48]);
  return (
    <motion.div className={className} style={story ? { opacity, x } : undefined}>
      {children}
    </motion.div>
  );
}
