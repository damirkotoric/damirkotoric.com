"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/**
 * A looping column of build-session corrections.
 *
 * It carries the section's argument better than a diagram of it: the model
 * produces something reasonable every time, and the value added is the note
 * that follows. Wording is drawn from real sessions and tightened for someone
 * with no context, so it is labelled as a recreation.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";
const SECONDS = 90;

const exchanges: [string, string][] = [
  [
    "Added three feature cards with icons and a drop shadow.",
    "The shadow should just be a shadow. Only the things you can click get the lighter one, so it says hey, I'm interactive. Call it interactive shadow.",
  ],
  [
    "Dark mode is in.",
    "You inverted it. The shadows vanished and one chart is still white. Every colour needs a dark value, not a filter over the light one.",
  ],
  [
    "Here is the pricing section, three tiers.",
    "We sell one thing. Three tiers because every SaaS has three is not a reason.",
  ],
  [
    "Empty state added.",
    "No items yet is not an empty state. Say what goes here and put the button that creates the first one.",
  ],
  ["Icons added to each menu item.", "Generic glyphs in a row is the tell that nobody looked at it. Lose them."],
  [
    "The form validates on submit.",
    "On blur. Nobody wants to learn about five mistakes at once after they thought they were finished.",
  ],
  [
    "Added a loading spinner.",
    "Eleven seconds of spinner reads as broken. Show what it is working through and let them cancel it.",
  ],
  ["Copy is in.", "This is written for me. Write it for someone who landed ten seconds ago and owes us nothing."],
  [
    "Shipped the iOS build.",
    "It drifted from web two sprints ago. Same tokens on both or it is not a design system, it is two apps.",
  ],
  [
    "Testimonials are in a carousel.",
    "A carousel hides everything after the first slide. Show three and stack them on mobile.",
  ],
];

function Thread({ ariaHidden }: { ariaHidden?: boolean }) {
  return (
    <div className="flex flex-col gap-3" aria-hidden={ariaHidden}>
      {exchanges.map(([theirs, mine]) => (
        <div key={mine} className="flex flex-col gap-3">
          <p className="max-w-[86%] self-start rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-2.5 text-sm leading-relaxed">
            {theirs}
          </p>
          <div className="flex max-w-[92%] items-end gap-2.5 self-end">
            <p className="rounded-2xl rounded-br-sm bg-foreground px-4 py-2.5 text-sm leading-relaxed text-background">
              {mine}
            </p>
            <Image
              src={AVATAR}
              alt=""
              width={192}
              height={192}
              className="size-8 shrink-0 rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DirectionChat() {
  const still = useReducedMotion() === true;

  return (
    <div className="lg:sticky lg:top-24">
      <div
        className="group relative h-[520px] overflow-hidden lg:h-[640px]"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
        }}
      >
        {still ? (
          <Thread />
        ) : (
          <motion.div
            className="flex flex-col gap-3"
            animate={{ y: ["0%", "-50%"] }}
            transition={{ duration: SECONDS, repeat: Infinity, ease: "linear" }}
          >
            {/* twice, so the loop has no seam */}
            <Thread />
            <Thread ariaHidden />
          </motion.div>
        )}
      </div>
      <p className="mt-5 text-right text-xs text-muted-foreground">
        Recreated from real build sessions
      </p>
    </div>
  );
}
