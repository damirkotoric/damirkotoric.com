"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { Pause, Play } from "@phosphor-icons/react/dist/ssr";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CommentPin } from "@/components/comment-pin";
import { dottedCanvas } from "@/lib/utils";

/**
 * A build session, replayed one correction at a time.
 *
 * Two kinds of direction, which is the point of the section: the call about
 * what the thing should be, typed into the chat on the left, and the note
 * about how it looks, pinned straight onto the screen on the right.
 *
 * Every phase comes from one clock, so the progress bar cannot drift from
 * the text and pausing freezes the lot.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";

const THINK_MS = 900;
const AI_MS_PER_CHAR = 12;
const GAP_MS = 1400;
const WORK_MS = 1600;
const NOTE_MS = 1400;
const POLISH_MS = 1200;
const HOLD_MS = 3000;

const ease = [0.22, 1, 0.36, 1] as const;
const change = { duration: 0.7, ease };

/* The screen being worked on ---------------------------------------------- */

const line = "rounded-full bg-muted-foreground/25";
const panel = "rounded-xl border border-border bg-background";

/** Two beats of change: what the chat asked for, then what the pinned note asked for. */
type Phase = {
  after: boolean;
  polished: boolean;
  since: number;
  note: string;
  pinned: boolean;
};

/** The note holds on screen until the slide ends, so the caller owns its timing. */
const pin = (pinned: boolean) => ({
  initial: false as const,
  animate: pinned ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 },
  transition: { duration: 0.32, ease },
});

/** Three tiers because every product has three, against the one thing on sale. */
function Pricing({ after, polished, note, pinned }: Phase) {
  return (
    <div className="flex w-full items-stretch justify-center gap-3">
      {[0, 1, 2].map((tier) => (
        <motion.div
          key={tier}
          className={`${panel} relative flex flex-col items-center justify-center gap-2 p-3`}
          animate={{
            opacity: after && tier !== 1 ? 0 : 1,
            width: after && tier !== 1 ? 0 : after ? 150 : 86,
            height: after ? 112 : tier === 1 ? 108 : 88,
          }}
          transition={change}
        >
          <span className={`${line} h-1.5 w-10`} />
          <motion.span
            className="rounded-full bg-foreground"
            animate={{ width: polished ? 104 : after ? 56 : 44, height: polished ? 28 : after ? 16 : 12 }}
            transition={change}
          />
          <motion.span
            className="rounded-full bg-foreground"
            animate={{ width: after ? 80 : 40, height: 18, opacity: polished ? 1 : 0.85 }}
            transition={change}
          />
          {tier === 1 && <CommentPin text={note} className="top-full left-0" {...pin(pinned)} />}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * An inverted palette, against a dark mode that was designed. Inverting does
 * not produce something broken, it produces something flat: every surface
 * lands on the same value, so the cards stop being cards and the hierarchy
 * the light theme had is gone.
 */
function DarkMode({ after, polished, note, pinned }: Phase) {
  const flat = "rgba(255,255,255,0.04)";
  const lifted = "rgba(255,255,255,0.10)";
  const hairline = "inset 0 0 0 1px rgba(255,255,255,0.16)";
  const none = "inset 0 0 0 0 rgba(255,255,255,0)";
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl bg-foreground p-4 dark:bg-background">
      <div className="flex items-center justify-between">
        <motion.span
          className="h-2.5 w-1/3 rounded-full"
          animate={{ backgroundColor: after ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.3)" }}
          transition={change}
        />
        <motion.span
          className="h-5 w-14 rounded-full"
          animate={{ backgroundColor: after ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.14)" }}
          transition={change}
        />
      </div>
      <div className="flex gap-2.5">
        {[0, 1, 2].map((card) => (
          <motion.div
            key={card}
            className="relative flex h-[72px] flex-1 flex-col justify-end gap-1.5 rounded-lg p-2"
            animate={{
              backgroundColor: after ? lifted : flat,
              boxShadow: polished ? hairline : none,
            }}
            transition={change}
          >
            <motion.span
              className="h-1.5 w-2/3 rounded-full"
              animate={{ backgroundColor: after ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.16)" }}
              transition={change}
            />
            <motion.span
              className="h-1.5 w-1/2 rounded-full"
              animate={{ backgroundColor: after ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)" }}
              transition={change}
            />
            {card === 0 && <CommentPin text={note} className="top-full left-full" {...pin(pinned)} />}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * A shrug, against an empty state that gets someone started. The first pass
 * is not malformed, it is just a centred apology: an icon and a line saying
 * there is nothing here, which the person already knew.
 */
function EmptyState({ after, polished, note, pinned }: Phase) {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className={`${line} h-2.5 w-20`} />
        <span className="h-5 w-14 rounded-full border border-border" />
      </div>
      <motion.div
        className={`${panel} relative flex flex-col items-center justify-center px-4`}
        animate={{ paddingTop: 24, paddingBottom: 24 }}
        transition={change}
      >
        <span className="mb-3 size-7 rounded-lg bg-muted-foreground/15" />
        <span className={`${line} h-2 w-20`} />
        <motion.span
          className={`${line} h-1.5`}
          animate={{ width: after ? 150 : 0, opacity: after ? 1 : 0, marginTop: 7 }}
          transition={change}
        />
        <motion.span
          className="rounded-full bg-foreground"
          animate={{
            width: after ? 76 : 0,
            height: after ? 22 : 0,
            marginTop: polished ? 20 : after ? 10 : 0,
          }}
          transition={change}
        />
        <CommentPin text={note} className="top-full left-[22%]" {...pin(pinned)} />
      </motion.div>
    </div>
  );
}

const STEP_MS = 1700;

/**
 * A spinner, against something that says what it is doing. The list works
 * through its steps the way the real thing would: one running, then ticked,
 * then the next.
 */
function Loading({ after, polished, since, note, pinned }: Phase) {
  const stage = Math.floor(Math.max(0, since) / STEP_MS);
  return (
    <div className="relative flex h-36 w-full items-center justify-center">
      <motion.span
        className="absolute size-9 rounded-full border-2 border-border border-t-foreground"
        animate={after ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1, rotate: 360 }}
        transition={after ? change : { rotate: { duration: 1, repeat: Infinity, ease: "linear" } }}
      />
      <motion.div
        className={`${panel} w-full p-3`}
        animate={{ opacity: after ? 1 : 0, scale: after ? 1 : 0.97 }}
        transition={change}
      >
        <motion.div
          className="relative flex flex-col"
          animate={{ gap: polished ? 8 : 22 }}
          transition={change}
        >
          <CommentPin text={note} className="top-full left-[8%]" {...pin(pinned)} />
          {[0, 1, 2].map((row) => {
            const running = stage === row;
            const ticked = stage > row;
            return (
              <div key={row} className="flex items-center gap-2.5">
                <span className="relative flex size-4 shrink-0 items-center justify-center">
                  {ticked ? (
                    <motion.svg
                      viewBox="0 0 16 16"
                      className="size-4 fill-foreground"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3, ease }}
                    >
                      <circle cx="8" cy="8" r="8" />
                      <path
                        d="M4.6 8.2l2.2 2.2 4.6-4.6"
                        className="fill-none stroke-background"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </motion.svg>
                  ) : running ? (
                    <motion.span
                      className="size-4 rounded-full border-2 border-border border-t-foreground"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <span className="size-4 rounded-full border border-border" />
                  )}
                </span>
                <motion.span
                  className={`${line} h-1.5`}
                  animate={{
                    width: after ? ["64%", "50%", "42%"][row] : "0%",
                    opacity: ticked || running ? 1 : 0.5,
                  }}
                  transition={change}
                />
              </div>
            );
          })}
        </motion.div>
        <motion.span
          className="block h-5 w-16 rounded-full border border-border"
          animate={{ opacity: after ? 1 : 0, marginTop: polished ? 10 : 20 }}
          transition={change}
        />
      </motion.div>
    </div>
  );
}

/* The exchanges ----------------------------------------------------------- */

const exchanges: {
  id: string;
  theirs: string;
  mine: string;
  note: string;
  extra?: number;
  Screen: (props: Phase) => ReactNode;
}[] = [
  {
    id: "pricing",
    theirs: "Here is the pricing section. Three tiers, with the middle one marked most popular.",
    mine: "We sell one thing. Three tiers because every product has three is not a reason.",
    note: "Price should be bigger",
    Screen: Pricing,
  },
  {
    id: "dark",
    theirs: "Dark mode is in. I inverted the palette and adjusted the greys.",
    mine: "That is a filter, not dark mode. Every colour needs its own dark value from the first commit.",
    note: "Cards need a hairline",
    Screen: DarkMode,
  },
  {
    id: "empty",
    theirs: "Added the empty state for the library.",
    mine: "No items yet is a shrug. Say what goes here and give them the button that makes the first one.",
    note: "More room above this",
    Screen: EmptyState,
  },
  {
    id: "loading",
    theirs: "Added a loading spinner while the analysis runs.",
    mine: "Eleven seconds of spinner reads as broken. Show a granular list of the actions it is working through, and let them cancel.",
    note: "Tighten these gaps",
    extra: 3200,
    Screen: Loading,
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
    let step = 34;
    if (text[i] === " ") {
      step = 44;
      word += 1;
      if (word % 6 === 4) step += 230;
    }
    if (previous === ",") step = 185;
    if (previous === ".") step = 350;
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

export function DirectionChat() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const playing = !paused && !reduced;

  const timings = useMemo(
    () =>
      exchanges.map(({ theirs, mine, extra = 0 }) => {
        const streamEnd = THINK_MS + theirs.length * AI_MS_PER_CHAR;
        const typeStart = streamEnd + GAP_MS;
        const typed = cadence(mine);
        const workStart = typeStart + typed.total;
        const changeAt = workStart + WORK_MS;
        const noteAt = changeAt + NOTE_MS;
        return {
          streamEnd,
          typeStart,
          stops: typed.stops,
          workStart,
          changeAt,
          noteAt,
          polishAt: noteAt + POLISH_MS,
          total: noteAt + POLISH_MS + HOLD_MS + extra,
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
  const thinking = !done && elapsed < THINK_MS;
  const theirs = done
    ? exchange.theirs
    : exchange.theirs.slice(
        0,
        toWordBoundary(
          exchange.theirs,
          Math.round(((elapsed - THINK_MS) / (step.streamEnd - THINK_MS)) * exchange.theirs.length),
        ),
      );
  const typed = done ? exchange.mine.length : countTyped(step.stops, elapsed - step.typeStart);
  const mine = done ? exchange.mine : exchange.mine.slice(0, typed);
  const typing = !done && typed > 0 && typed < exchange.mine.length;
  const caret = typing && Math.floor(elapsed / 500) % 2 === 0;
  const working = !done && elapsed >= step.workStart && elapsed < step.changeAt;
  const after = done || elapsed >= step.changeAt;
  const note = done || elapsed >= step.noteAt;
  const polished = done || elapsed >= step.polishAt;
  const progress = done ? 1 : Math.min(1, elapsed / step.total);
  const { Screen } = exchange;

  return (
    <figure className="lg:sticky lg:top-1/2 lg:-translate-y-1/2">
      <ul className="sr-only">
        {exchanges.map(({ id, theirs: said, mine: replied, note: pinned }) => (
          <li key={id}>
            <span>{said}</span> <span>{replied}</span> <span>{pinned}</span>
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        // Side by side from sm up. On a phone the columns would be too narrow
        // for the messages, so the chat sits above the screen it changes.
        className="grid h-[560px] grid-rows-[250px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-card shadow-layered sm:h-[380px] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-rows-1 dark:bg-accent"
      >
        {/* Left: the call about what the thing should be. */}
        <div className="flex flex-col gap-3 overflow-hidden border-b border-border bg-muted/40 p-4 text-sm leading-relaxed sm:border-r sm:border-b-0">
          <div className="rounded-2xl rounded-bl-sm bg-background px-3 py-2">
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
            <div className="flex items-end gap-2 self-end">
              <p className="rounded-2xl rounded-br-sm bg-foreground px-3 py-2 text-background">
                {mine}
                <span
                  className={`ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-background ${caret ? "opacity-100" : "opacity-0"}`}
                />
              </p>
              <Image src={AVATAR} alt="" width={192} height={192} className="size-6 shrink-0 rounded-full" />
            </div>
          )}

          {working && (
            <span className="flex items-center gap-2 text-muted-foreground">
              <motion.span
                className="size-1.5 rounded-full bg-foreground"
                animate={{ opacity: [1, 0.25, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
              />
              Making the change
            </span>
          )}
        </div>

        {/* Right: the screen it changes, and the note pinned onto it. */}
        <div className={`${dottedCanvas} relative flex items-center justify-center p-6`}>
          <Screen
            after={after}
            polished={polished}
            since={elapsed - step.changeAt}
            note={exchange.note}
            pinned={note}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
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
