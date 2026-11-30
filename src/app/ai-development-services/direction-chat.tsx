"use client";

import { Fragment, useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "@phosphor-icons/react/dist/ssr";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { Button } from "@/components/ui/button";

/**
 * Build-session corrections, one exchange at a time.
 *
 * It carries the section's argument better than a diagram of it: the model
 * produces something reasonable every time, and the value added is the note
 * that follows. Wording is drawn from real sessions and tightened for someone
 * with no context, so it is labelled as a recreation.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";
const SLIDE_MS = 9000;

const exchanges: { id: string; theirs: string; mine: string; ms?: number }[] = [
  {
    id: "shadow",
    theirs: "Added the three feature cards. Each one has an icon, a heading and a drop shadow.",
    mine: "The shadow should just be a shadow. Only the things you can click get the lighter one, so it says hey, I'm interactive. Call it interactive shadow and put it in the tokens, so we stop deciding this per component.",
    ms: 10500,
  },
  {
    id: "dark",
    theirs: "Dark mode is in. I inverted the palette and adjusted the greys.",
    mine: "That is a filter, not dark mode. The shadows have vanished, the borders glow and one chart is still white. Every colour needs its own dark value from the first commit.",
  },
  {
    id: "pricing",
    theirs: "Here is the pricing section. Three tiers, with the middle one marked most popular.",
    mine: "We sell one thing. Three tiers because every SaaS has three is not a reason. One price, one button, and make the number the biggest thing on the page.",
  },
  {
    id: "empty",
    theirs: "Added the empty state for the library.",
    mine: "No items yet is not an empty state, it is a shrug. Say what goes here, say why it is worth doing, and put the button that creates the first one right next to it.",
  },
  {
    id: "copy",
    theirs: "Copy is in for the services section.",
    mine: "This is written for me, not for someone who landed ten seconds ago and owes us nothing. Cut every sentence that explains a decision instead of making a promise.",
  },
  {
    id: "drift",
    theirs: "Shipped the iOS build with the new settings screen.",
    mine: "It drifted from web two sprints ago. The spacing scale is different and the switch is a different shape. Same tokens on both, or it is not a design system, it is two apps that look similar.",
    ms: 10500,
  },
  {
    id: "loading",
    theirs: "Added a loading spinner while the analysis runs.",
    mine: "Eleven seconds of spinner reads as broken. Show what it is working through, keep it cancellable, and if it is always going to take that long, say so before they start.",
  },
  {
    id: "contrast",
    theirs: "Used a lighter grey for the secondary text so the hierarchy reads better.",
    mine: "It drops to 3:1 on the muted background. Hierarchy comes from size and weight before it comes from colour. Check it in both themes before it goes in.",
  },
  {
    id: "carousel",
    theirs: "Testimonials are in a carousel so they all fit.",
    mine: "A carousel hides everything after the first slide and nobody clicks the arrows. Show three and stack them on mobile. If they do not all fit, they are not all worth showing.",
  },
  {
    id: "icons",
    theirs: "Added icons to each menu item for scannability.",
    mine: "Three generic glyphs in a row is the tell that nobody looked at it. An icon earns its place when you can recognise it without the label. Lose them.",
  },
];

const thread: Variants = {
  hide: { opacity: 0, transition: { duration: 0.3 } },
  show: { opacity: 1, transition: { staggerChildren: 0.9, delayChildren: 0.15 } },
};

const bubble: Variants = {
  hide: { opacity: 0, y: 12, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
};

export function DirectionChat() {
  const reduced = useReducedMotion();
  const [{ index, stamp }, setShown] = useState({ index: 0, stamp: 0 });
  const [paused, setPaused] = useState(false);
  const playing = !paused && !reduced;
  const duration = exchanges[index].ms ?? SLIDE_MS;
  const show = (next: number) => setShown({ index: next, stamp: stamp + 1 });

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setShown({ index: (index + 1) % exchanges.length, stamp: stamp + 1 }),
      duration,
    );
    return () => clearTimeout(timer);
  }, [playing, index, stamp, duration]);

  return (
    <figure className="lg:sticky lg:top-24">
      <div className="relative flex h-[340px] items-center sm:h-[300px]">
        {exchanges.map((exchange, position) => (
          <motion.div
            key={exchange.id}
            aria-hidden="true"
            variants={thread}
            initial={false}
            animate={position === index ? "show" : "hide"}
            className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-3"
          >
            {position === index && (
              <Fragment key={stamp}>
                <motion.p
                  variants={bubble}
                  className="max-w-[86%] self-start rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-2.5 text-sm leading-relaxed"
                >
                  {exchange.theirs}
                </motion.p>
                <motion.div variants={bubble} className="flex max-w-[94%] items-end gap-2.5 self-end">
                  <p className="rounded-2xl rounded-br-sm bg-foreground px-4 py-2.5 text-sm leading-relaxed text-background">
                    {exchange.mine}
                  </p>
                  <Image
                    src={AVATAR}
                    alt=""
                    width={192}
                    height={192}
                    className="size-8 shrink-0 rounded-full"
                  />
                </motion.div>
              </Fragment>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex items-center rounded-full bg-background px-3 py-1.5">
          {exchanges.map((exchange, position) => (
            <button
              key={exchange.id}
              type="button"
              aria-label={exchange.theirs}
              aria-current={position === index}
              onClick={() => show(position)}
              className="group cursor-pointer rounded-full p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={`relative block h-2 overflow-hidden rounded-full bg-muted-foreground/40 transition-[width,background-color] duration-300 ${position === index ? "w-10" : "w-2 group-hover:bg-foreground"}`}
              >
                {position === index && (
                  <motion.span
                    key={String(playing) + stamp}
                    className="absolute inset-0 origin-left rounded-full bg-foreground"
                    initial={{ scaleX: playing ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: playing ? duration / 1000 : 0, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full"
          aria-label={paused ? "Play" : "Pause"}
          onClick={() => {
            setPaused(!paused);
            show(index);
          }}
        >
          {paused ? <Play weight="fill" /> : <Pause weight="fill" />}
        </Button>
        <figcaption className="ml-auto text-xs text-muted-foreground">
          Recreated from real build sessions
        </figcaption>
      </div>
    </figure>
  );
}
