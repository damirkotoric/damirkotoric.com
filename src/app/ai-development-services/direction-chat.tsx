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
// Same source the toolbelt uses for the Claude mark, so there is one of them.
const CLAUDE_MARK = "https://cdn.simpleicons.org/claude";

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

// Larsen's easing-gradients approach: many stops, slow at the top, quick
// through the middle, soft at the bottom, so neither end has a visible edge.
const EASED = [
  "rgba(0,0,0,1) 40%",
  "rgba(0,0,0,0.97) 50%",
  "rgba(0,0,0,0.88) 58%",
  "rgba(0,0,0,0.74) 66%",
  "rgba(0,0,0,0.55) 74%",
  "rgba(0,0,0,0.35) 82%",
  "rgba(0,0,0,0.18) 89%",
  "rgba(0,0,0,0.06) 95%",
  "rgba(0,0,0,0) 100%",
].join(", ");
// Two stops: a kink where the ramp starts, and still a quarter opaque at the
// bottom, so the element's own edge shows through the fade meant to hide it.
const LINEAR = "rgba(0,0,0,1) 58%, rgba(0,0,0,0.22) 100%";

/**
 * A dummy card, so the fade has content to act on. It sits on the opposite
 * value to the canvas, or fading its background changes nothing you can see.
 */
function FadedCard() {
  const pale = "rgba(255,255,255,0.32)";
  return (
    <div className="flex h-full flex-col gap-2.5 rounded-xl bg-foreground p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="size-7 rounded-lg bg-background/90" />
        <span className="h-2.5 w-28 rounded-full bg-background/90" />
      </div>
      {["94%", "80%", "90%", "72%", "86%", "76%"].map((width) => (
        <span key={width} className="h-1.5 rounded-full" style={{ width, background: pale }} />
      ))}
      <div className="mt-auto flex gap-2.5">
        <span className="h-10 flex-1 rounded-lg" style={{ background: pale }} />
        <span className="h-10 flex-1 rounded-lg" style={{ background: pale }} />
      </div>
    </div>
  );
}

/**
 * A fade that is technically right and optically wrong. Two stops is what
 * you reach for and it reads as a band rather than a fade. Masks do not
 * interpolate, so both states are stacked and crossfaded.
 */
function Fade({ after }: Phase) {
  return (
    <div className="relative h-44 w-full">
      {[
        { id: "linear", stops: LINEAR, on: !after },
        { id: "eased", stops: EASED, on: after },
      ].map(({ id, stops, on }) => {
        const mask = `linear-gradient(to bottom, ${stops})`;
        return (
          <motion.div
            key={id}
            className="absolute inset-0"
            animate={{ opacity: on ? 1 : 0 }}
            transition={change}
            style={{ maskImage: mask, WebkitMaskImage: mask }}
          >
            <FadedCard />
          </motion.div>
        );
      })}
    </div>
  );
}

/**
 * Also from Beamy. The model picked a duration that feels considered and is
 * just long enough to be a wait.
 */
function Timing({ after, polished, note, pinned }: Phase) {
  const seconds = after ? 2 : 3;
  return (
    <div className="relative w-full">
      <div className={`${panel} relative h-24 overflow-hidden`}>
        <motion.div
          key={`${seconds}-${polished}`}
          className="absolute inset-y-3 left-3 w-[55%] rounded-lg border border-border bg-muted"
          initial={{ x: "150%" }}
          animate={{ x: polished ? ["150%", "0%", "0%"] : ["150%", "-7%", "0%"] }}
          transition={{
            duration: seconds,
            times: polished ? [0, 0.75, 1] : [0, 0.7, 1],
            ease: polished ? [0.22, 1, 0.36, 1] : "easeOut",
            repeat: Infinity,
            repeatDelay: 0.7,
          }}
        />
      </div>
      <CommentPin text={note} className="top-full left-[10%]" {...pin(pinned)} />
    </div>
  );
}

/**
 * An empty state that states the obvious, against one that gets someone
 * started. The first pass is not malformed, it just tells the person what
 * they can already see.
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
        {/* Anchors the pin to the middle of the gap it is about, at the line's
            left end, so it lands there whatever size the panel is. */}
        <motion.span
          className="relative h-0 w-[150px]"
          animate={{ y: (polished ? 20 : after ? 10 : 0) / 2 }}
          transition={change}
        >
          <CommentPin text={note} className="top-0 left-0" {...pin(pinned)} />
        </motion.span>
        <motion.span
          className="rounded-full bg-foreground"
          animate={{
            width: after ? 76 : 0,
            height: after ? 22 : 0,
            marginTop: polished ? 20 : after ? 10 : 0,
          }}
          transition={change}
        />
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
          animate={{ rowGap: polished ? "14px" : "30px" }}
          transition={change}
        >
          {/* On the gap between the first two rows (each 16px tall), which
              moves as the gaps tighten. */}
          <motion.span
            className="absolute top-0 left-[26%]"
            animate={{ y: 16 + (polished ? 14 : 30) / 2 }}
            transition={change}
          >
            <CommentPin text={note} className="top-0 left-0" {...pin(pinned)} />
          </motion.span>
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
      </motion.div>
    </div>
  );
}

/**
 * A carousel that does not look like one. Four covers sized to fit the
 * column exactly is a reasonable thing to build and reads as a grid: nothing
 * on screen says there is more to the right. The note then breaks the row
 * out of the column it was sitting in, and it scrolls.
 */
function Carousel({ after, polished, note, pinned }: Phase) {
  const covers = after ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3];
  return (
    <div className="relative w-full">
      <div className={`${panel} overflow-hidden py-4`}>
        <div className="flex flex-col gap-2 px-5">
          <span className="h-2.5 w-24 rounded-full bg-foreground" />
          <span className={`${line} h-1.5 w-2/3`} />
        </div>

        {/* The column the row lives in. Widening it past the text is what
            edge to edge means, so it is what the note changes. */}
        <div className="px-5">
          <motion.div
            className="my-3.5 overflow-hidden"
            animate={{ marginLeft: polished ? -20 : 0, marginRight: polished ? -20 : 0 }}
            transition={change}
          >
            {/* The row's own inset keeps the first cover on the text edge, so
                only the right bleeds until it scrolls. */}
            <motion.div
              className="flex gap-2"
              animate={{
                x: polished ? ["0%", "-38%", "-38%", "-76%", "-76%", "-38%"] : "0%",
                paddingLeft: polished ? 20 : 0,
              }}
              // Swiped like someone browsing it: forward, forward, then back one.
              transition={
                polished
                  ? {
                      x: { delay: 1.2, duration: 5.4, times: [0, 0.17, 0.37, 0.54, 0.78, 0.95], ease },
                      paddingLeft: change,
                    }
                  : change
              }
            >
              {covers.map((cover) => (
                <motion.div
                  key={cover}
                  className="aspect-[2/3] shrink-0 rounded-md bg-muted-foreground/15"
                  initial={false}
                  animate={{ width: after ? "19.5%" : "calc((100% - 24px) / 4)" }}
                  transition={change}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>

        <div className="flex flex-col gap-2 px-5">
          <span className={`${line} h-1.5 w-full`} />
          <span className={`${line} h-1.5 w-1/2`} />
        </div>
      </div>
      <CommentPin text={note} side="left" className="top-1/2 right-4" {...pin(pinned)} />
    </div>
  );
}

/**
 * The same screen on two platforms, built from the same design, drifted
 * apart. In outlines, because side by side they have to read as a browser
 * and a phone rather than two panels.
 */
/**
 * One platform's list. Declared at module level: defined inside Drift it was
 * a new component every frame, remounted, and never finished animating.
 */
function DriftRows({ phone, after, polished, note, pinned }: Phase & { phone: boolean }) {
  return (
    <motion.div
      className="relative flex flex-col px-1.5 py-1"
      animate={{ rowGap: polished || !phone ? "12px" : "2px" }}
      transition={change}
    >
      {[0, 1, 2].map((row) => (
        <motion.div
          key={row}
          className="relative flex items-center gap-2"
          animate={{ height: after || !phone ? 18 : 13 }}
          transition={change}
        >
          <motion.span
            className="shrink-0 bg-muted-foreground/25"
            animate={{
              width: 12,
              height: 12,
              borderRadius: after || !phone ? 6 : 1,
            }}
            transition={change}
          />
          <span className={`${line} h-1.5 flex-1`} />
          {phone && row === 1 && (
            <CommentPin text={note} side="left" className="top-1/2 right-full" {...pin(pinned)} />
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}

function Drift(props: Phase) {
  return (
    <div className="relative flex w-full items-start gap-3">
      {/* Browser */}
      <div className="flex-1 overflow-hidden rounded-lg border border-border bg-background">
        <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
          {[0, 1, 2].map((light) => (
            <span key={light} className="size-1 rounded-full bg-muted-foreground/30" />
          ))}
        </div>
        <div className="p-1.5">
          <DriftRows {...props} phone={false} />
        </div>
      </div>

      {/* Phone */}
      <div className="w-[36%] shrink-0 rounded-[14px] border-2 border-border bg-background p-1.5">
        <span className="mx-auto mb-1.5 block h-1 w-6 rounded-full bg-muted-foreground/30" />
        <DriftRows {...props} phone />
      </div>
    </div>
  );
}

/** A desktop layout narrowed until it technically fits on a phone. */
function Thumbs({ after, polished, note, pinned }: Phase) {
  return (
    <div className="relative flex w-full justify-center">
      <div className={`${panel} w-[52%] p-2.5`}>
        <motion.div
          className="flex"
          animate={{ flexDirection: after ? "column" : "row", gap: after ? "8px" : "4px" }}
          transition={change}
        >
          {[0, 1, 2].map((item) => (
            <motion.div
              key={item}
              className="flex flex-1 items-center gap-2 rounded-md border border-border p-1.5"
              animate={{ flexDirection: after ? "row" : "column" }}
              transition={change}
            >
              <motion.span
                className="relative shrink-0 rounded-full bg-foreground"
                animate={{ width: polished ? 26 : after ? 18 : 9, height: polished ? 26 : after ? 18 : 9 }}
                transition={change}
              >
                {item === 0 && (
                  <CommentPin text={note} className="top-1/2 left-1/2" {...pin(pinned)} />
                )}
              </motion.span>
              <motion.span
                className={`${line} h-1.5`}
                animate={{ width: after ? "70%" : "80%" }}
                transition={change}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* The exchanges ----------------------------------------------------------- */

const exchanges: {
  id: string;
  theirs: string;
  mine: string;
  note?: string;
  extra?: number;
  Screen: (props: Phase) => ReactNode;
}[] = [
  {
    id: "fade",
    theirs: "Added the fade at the bottom of the card.",
    mine: "That is a linear fade, so you can see where it starts and where it stops. Ease it. Look up easing gradients, it needs a lot more stops than two.",
    Screen: Fade,
  },
  {
    id: "timing",
    theirs: "Added the transition between steps. Three seconds, ease out.",
    mine: "3 seconds is a wait, not a transition. Make it 2.",
    note: "Lose the bounce at the end",
    // The difference is only legible over a few cycles, so this one holds longer.
    extra: 4200,
    Screen: Timing,
  },
  {
    id: "empty",
    theirs: "Added the empty state for the library.",
    mine: "“No items yet” tells users nothing. Say what goes here, and put the button that makes the first one right there.",
    note: "Bigger gap here",
    Screen: EmptyState,
  },
  {
    id: "loading",
    theirs: "Added a loading spinner while the analysis runs.",
    mine: "Fifteen seconds of spinner reads as broken. Show a granular list of the actions it is working through.",
    note: "Tighten these gaps",
    extra: 3200,
    Screen: Loading,
  },
  {
    id: "carousel",
    theirs: "Added the shelf. Four covers across, sized to fit the container exactly.",
    mine: "It is a carousel but nothing says so. Four fitting exactly reads as a grid. Let the next one bleed off the edge.",
    note: "Run it edge to edge",
    // Holds long enough for the row to break out and then be swiped through.
    extra: 5200,
    Screen: Carousel,
  },
  {
    id: "drift",
    theirs: "Shipped the iOS settings screen.",
    mine: "It drifted from web. Different spacing scale, different corner radius on the icons. Same tokens on both, or it is two apps that look similar.",
    note: "Match the row gaps too",
    Screen: Drift,
  },
  {
    id: "thumbs",
    theirs: "Mobile layout is in. The columns narrow down at 390.",
    mine: "That is the desktop squeezed. Nobody is hitting a target that size with a thumb.",
    note: "44pt tap targets",
    Screen: Thumbs,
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
      exchanges.map(({ theirs, mine, note, extra = 0 }) => {
        const streamEnd = THINK_MS + theirs.length * AI_MS_PER_CHAR;
        const typeStart = streamEnd + GAP_MS;
        const typed = cadence(mine);
        const workStart = typeStart + typed.total;
        const changeAt = workStart + WORK_MS;
        const noteAt = changeAt + NOTE_MS;
        const polishAt = noteAt + POLISH_MS;
        return {
          streamEnd,
          typeStart,
          stops: typed.stops,
          workStart,
          changeAt,
          noteAt,
          polishAt,
          total: (note ? polishAt : changeAt) + HOLD_MS + extra,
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
  // The note clears a couple of seconds before the slide ends, the way a
  // resolved comment does once it has been actioned. Paused, it stays up so
  // it can be read.
  const note =
    Boolean(exchange.note) && (done || (elapsed >= step.noteAt && elapsed < step.total - 2000));
  const polished = done || elapsed >= step.polishAt;
  const progress = done ? 1 : Math.min(1, elapsed / step.total);
  const { Screen } = exchange;

  return (
    <figure className="w-full">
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
        className="grid h-[560px] grid-cols-1 grid-rows-[250px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-card shadow-layered sm:h-[380px] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-rows-1 dark:bg-accent"
      >
        {/* Left: the call about what the thing should be. */}
        <div className="flex flex-col gap-3 overflow-hidden border-b border-border bg-muted/40 p-4 text-sm leading-relaxed max-sm:justify-end max-sm:[mask-image:linear-gradient(to_bottom,transparent,black_1rem)] sm:border-r sm:border-b-0">
          <div className="flex items-end gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background">
              <img src={CLAUDE_MARK} alt="" width={28} height={28} className="size-3.5 dark:hidden" />
              <img
                src={`${CLAUDE_MARK}/ffffff`}
                alt=""
                width={28}
                height={28}
                className="hidden size-3.5 dark:block"
              />
            </span>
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
            note={exchange.note ?? ""}
            pinned={note}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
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
        {/* On its own line on phones, beside the controls from sm up. */}
        <figcaption className="basis-full text-xs text-muted-foreground sm:ml-auto sm:basis-auto">
          Recreated from real build sessions
        </figcaption>
      </div>
    </figure>
  );
}
