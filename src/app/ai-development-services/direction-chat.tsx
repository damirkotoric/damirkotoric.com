"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";

/**
 * A build session, recreated. It carries the section's argument better than any
 * diagram: the model produces something reasonable, and the value added is the
 * correction. Wording is tightened from real messages, not transcribed.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";
const TYPE_MS = 24;

const messages = [
  { mine: false, text: "Done. Three feature cards, each with an icon and a drop shadow." },
  {
    mine: true,
    text: "The shadow should just be a shadow. Only the things you can click get the lighter one, so it says hey, I'm interactive. Call it interactive shadow.",
  },
  {
    mine: false,
    text: "Renamed the token. Interactive shadow on the cards that link somewhere, flat on the rest.",
  },
  {
    mine: true,
    text: "Now lose the icons. Three generic glyphs in a row is how people tell nobody looked at it.",
  },
];

const last = messages.length - 1;

export function DirectionChat() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4, once: true });
  const still = useReducedMotion() === true;
  const run = inView && !still;

  const [typed, setTyped] = useState(0);
  const full = messages[last].text;

  useEffect(() => {
    if (!run) return;
    const start = window.setTimeout(() => {
      const timer = window.setInterval(
        () => setTyped((n) => (n >= full.length ? (window.clearInterval(timer), n) : n + 1)),
        TYPE_MS,
      );
    }, 2200);
    return () => window.clearTimeout(start);
  }, [run, full.length]);

  const shown = still || !run ? full : full.slice(0, typed);

  return (
    <div ref={ref} className="w-full">
      <div className="flex flex-col gap-3">
        {messages.map((message, i) => (
          <motion.div
            key={message.text}
            initial={still ? false : { opacity: 0, y: 10 }}
            animate={still || run ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={
              still ? { duration: 0 } : { duration: 0.45, delay: i * 0.55, ease: "easeOut" }
            }
            className={`flex max-w-[86%] items-end gap-2.5 ${
              message.mine ? "self-end" : "self-start"
            }`}
          >
            <p
              className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                message.mine
                  ? "rounded-br-sm bg-foreground text-background"
                  : "rounded-bl-sm border border-border bg-background"
              }`}
            >
              {i === last ? shown : message.text}
            </p>
            {message.mine && (
              <Image
                src={AVATAR}
                alt=""
                width={192}
                height={192}
                className="size-8 shrink-0 rounded-full"
              />
            )}
          </motion.div>
        ))}
      </div>
      <p className="mt-5 text-right text-xs text-muted-foreground">A build session, recreated</p>
    </div>
  );
}
