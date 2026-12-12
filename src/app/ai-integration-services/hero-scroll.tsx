"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

/**
 * The hero's scroll story on large screens: the section runs several screens
 * tall while its content stays pinned. As you scroll, the copy fades away and
 * the circuit board turns flat and grows to fill the window, then holds so it
 * can be read, then the page carries on.
 */
const LARGE = "(width >= 64rem)";

/** Where each stage of the story starts and ends, as shares of the scroll. */
export const STORY = {
  copyOut: [0.04, 0.24],
  boardFlat: [0.08, 0.5],
} as const;

const ProgressContext = createContext<MotionValue<number> | null>(null);

/** The story's progress, 0 to 1, or null where it doesn't run (small screens, reduced motion). */
export function useHeroStory() {
  return useContext(ProgressContext);
}

export function HeroScroll({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const [large, setLarge] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(LARGE);
    const update = () => setLarge(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const on = large && !(hydrated && reduced);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} className={cn(className, on && "h-[260vh]")}>
      <ProgressContext.Provider value={on ? scrollYProgress : null}>{children}</ProgressContext.Provider>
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
  const progress = story ?? still;
  const opacity = useTransform(progress, [...STORY.copyOut], [1, 0]);
  const x = useTransform(progress, [...STORY.copyOut], [0, -48]);
  return (
    <motion.div className={className} style={story ? { opacity, x } : undefined}>
      {children}
    </motion.div>
  );
}
