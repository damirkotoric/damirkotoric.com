"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "@phosphor-icons/react/dist/ssr";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";

/**
 * Build-session corrections, played one exchange at a time.
 *
 * The states mirror a real session: the model thinks, streams its reply in
 * word chunks, then the correction is typed out at human speed. Everything is
 * derived from a single clock, so the progress bar cannot drift from the text
 * and pausing freezes the two together.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";

const THINK_MS = 1100;
const AI_MS_PER_CHAR = 11;
const GAP_MS = 1900;
const HOLD_MS = 3200;

const exchanges: { id: string; theirs: string; mine: string }[] = [
  {
    id: "shadow",
    theirs: "Added the three feature cards. Each one has an icon, a heading and a drop shadow.",
    mine: "The shadow should just be a shadow. Only the things you can click get the lighter one, so it says hey, I'm interactive. Call it interactive shadow and put it in the tokens, so we stop deciding this per component.",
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

/**
 * Per-character timings for the typed message. A fixed interval reads as a
 * machine. Real typing comes in bursts: letters run quickly, a space costs a
 * little more, punctuation buys a beat, and every so often the hands stop
 * while the next clause gets worked out. The wobble is derived from the
 * character position rather than randomness, so the server and the client
 * agree and the slide is the same length every loop.
 */
function cadence(text: string) {
  const stops: number[] = [];
  let clock = 0;
  let word = 0;
  for (let i = 0; i < text.length; i += 1) {
    const previous = text[i - 1];
    let step = 36;
    if (text[i] === " ") {
      step = 46;
      word += 1;
      if (word % 6 === 4) step += 240;
    }
    if (previous === ",") step = 190;
    if (previous === ".") step = 360;
    step *= 0.6 + 0.8 * (((i * 2654435761) % 97) / 97);
    clock += step;
    stops.push(clock);
  }
  return { stops, total: clock };
}

/** Never reveal half a word: the model streams in chunks, not letters. */
function toWordBoundary(text: string, count: number) {
  if (count >= text.length) return text.length;
  if (count <= 0) return 0;
  const space = text.lastIndexOf(" ", count);
  return space <= 0 ? 0 : space;
}

export function DirectionChat() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const playing = !paused && !reduced;

  const timings = useMemo(
    () =>
      exchanges.map(({ theirs, mine }) => {
        const think = THINK_MS;
        const stream = theirs.length * AI_MS_PER_CHAR;
        const typed = cadence(mine);
        return {
          think,
          streamEnd: think + stream,
          typeStart: think + stream + GAP_MS,
          stops: typed.stops,
          total: think + stream + GAP_MS + typed.total + HOLD_MS,
        };
      }),
    [],
  );

  const step = timings[index];
  const show = (next: number) => {
    setIndex(next);
    setElapsed(0);
  };

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let origin: number | null = null;
    const tick = (now: number) => {
      if (origin === null) origin = now;
      const next = now - origin;
      if (next >= step.total) {
        setIndex((current) => (current + 1) % exchanges.length);
        setElapsed(0);
        return;
      }
      setElapsed(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, index, step.total]);

  const exchange = exchanges[index];
  const done = reduced || paused;
  const thinking = !done && elapsed < step.think;
  const theirs = done
    ? exchange.theirs
    : exchange.theirs.slice(
        0,
        toWordBoundary(
          exchange.theirs,
          Math.round(((elapsed - step.think) / (step.streamEnd - step.think)) * exchange.theirs.length),
        ),
      );
  const typed = done ? exchange.mine.length : countTyped(step.stops, elapsed - step.typeStart);
  const mine = done ? exchange.mine : exchange.mine.slice(0, typed);
  const typing = !done && typed > 0 && typed < exchange.mine.length;
  const caret = typing && Math.floor(elapsed / 500) % 2 === 0;
  const progress = done ? 1 : Math.min(1, elapsed / step.total);

  return (
    <figure className="lg:sticky lg:top-24">
      <ul className="sr-only">
        {exchanges.map(({ id, theirs: said, mine: replied }) => (
          <li key={id}>
            <span>{said}</span> <span>{replied}</span>
          </li>
        ))}
      </ul>

      <div aria-hidden="true" className="flex h-[360px] flex-col items-start gap-3 sm:h-[320px]">
        <div className="max-w-[86%] rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-2.5 text-sm leading-relaxed">
          {thinking ? (
            <span className="flex h-5 items-center gap-1">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`size-1.5 rounded-full transition-colors duration-200 ${Math.floor(elapsed / 220) % 3 === dot ? "bg-foreground" : "bg-muted-foreground/30"}`}
                />
              ))}
            </span>
          ) : (
            theirs
          )}
        </div>

        {(mine.length > 0 || done) && (
          <div className="flex max-w-[94%] items-end gap-2.5 self-end">
            <p className="rounded-2xl rounded-br-sm bg-foreground px-4 py-2.5 text-sm leading-relaxed text-background">
              {mine}
              <span
                className={`ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-background ${caret ? "opacity-100" : "opacity-0"}`}
              />
            </p>
            <Image src={AVATAR} alt="" width={192} height={192} className="size-8 shrink-0 rounded-full" />
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex items-center rounded-full bg-background px-3 py-1.5">
          {exchanges.map(({ id, theirs: said }, position) => (
            <button
              key={id}
              type="button"
              aria-label={said}
              aria-current={position === index}
              onClick={() => show(position)}
              className="group cursor-pointer rounded-full p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={`relative block h-2 overflow-hidden rounded-full bg-muted-foreground/40 transition-[width,background-color] duration-300 ${position === index ? "w-10" : "w-2 group-hover:bg-foreground"}`}
              >
                {position === index && (
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-foreground"
                    style={{ transform: `scaleX(${progress})` }}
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
          onClick={() => setPaused(!paused)}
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

function countTyped(stops: number[], since: number) {
  if (since <= 0) return 0;
  let low = 0;
  let high = stops.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (stops[mid] <= since) low = mid + 1;
    else high = mid;
  }
  return low;
}
