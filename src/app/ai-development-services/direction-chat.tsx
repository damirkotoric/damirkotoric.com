"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { Pause, Play } from "@phosphor-icons/react/dist/ssr";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { dottedCanvas } from "@/lib/utils";

/**
 * A build session, replayed one correction at a time.
 *
 * Chat on the left, the thing being changed on the right, the way the work
 * actually happens: the model produces something reasonable, the correction
 * lands, and the screen changes because of it. Each exchange is drawn from a
 * real session and tightened for someone with no context, so it is labelled
 * as a recreation.
 *
 * Every phase is derived from one clock, so the progress bar cannot drift
 * from the text and pausing freezes the lot.
 */

const AVATAR = "/images/mvp-montage/damir-avatar.webp";

const THINK_MS = 900;
const AI_MS_PER_CHAR = 11;
const GAP_MS = 1500;
const WORK_MS = 2000;
const REPLY_MS_PER_CHAR = 11;
const HOLD_MS = 3600;

const ease = [0.22, 1, 0.36, 1] as const;
const change = { duration: 0.65, ease };

/* The right pane: what the model made, and what it became. ---------------- */

function Pane({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-2">{children}</div>;
}

const bar = "rounded-full bg-muted-foreground/25";
const block = "rounded-lg border border-border bg-background";

/** Four cells that do not line up, against one honest stack. */
function Stack({ after }: { after: boolean }) {
  return (
    <Pane>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((cell) => (
          <motion.div
            key={cell}
            className={block}
            animate={{
              height: after ? 34 : cell % 2 === 0 ? 62 : 34,
              width: after ? "100%" : undefined,
            }}
            transition={change}
            style={after ? { gridColumn: "span 2" } : undefined}
          />
        ))}
      </div>
    </Pane>
  );
}

/** A section written around an image nobody has. */
function Invented({ after }: { after: boolean }) {
  return (
    <Pane>
      <div className={`${bar} h-2 w-1/3`} />
      <div className={`${bar} h-1.5 w-full`} />
      <div className={`${bar} h-1.5 w-4/5`} />
      <motion.div
        className="mt-1 flex items-center justify-center rounded-lg border border-dashed border-muted-foreground/40 text-[10px] text-muted-foreground"
        animate={{ height: after ? 0 : 64, opacity: after ? 0 : 1, marginTop: after ? 0 : 4 }}
        transition={change}
      >
        Deal pipeline diagram
      </motion.div>
      <div className={`${bar} h-1.5 w-full`} />
      <div className={`${bar} h-1.5 w-2/3`} />
    </Pane>
  );
}

/** The same label in both themes: hardcoded, then answering to the theme. */
function Tokens({ after }: { after: boolean }) {
  return (
    <div className="flex w-full gap-2">
      {[false, true].map((dark) => (
        <div
          key={String(dark)}
          className={`relative flex-1 overflow-hidden rounded-lg border border-border ${dark ? "bg-foreground" : "bg-background"}`}
        >
          <div className="flex h-20 flex-col justify-end gap-1.5 p-2">
            <div className={`h-1.5 w-2/3 rounded-full ${dark ? "bg-background/30" : "bg-muted-foreground/25"}`} />
            <div className={`h-1.5 w-1/2 rounded-full ${dark ? "bg-background/30" : "bg-muted-foreground/25"}`} />
          </div>
          <motion.span
            className="absolute top-2 left-2 rounded px-1.5 py-0.5 text-[9px] font-medium"
            animate={
              after
                ? dark
                  ? { backgroundColor: "var(--color-background)", color: "var(--color-foreground)" }
                  : { backgroundColor: "var(--color-foreground)", color: "var(--color-background)" }
                : { backgroundColor: "#ffffff", color: "#000000" }
            }
            transition={change}
          >
            Caption
          </motion.span>
        </div>
      ))}
    </div>
  );
}

const RADIUS = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A picture of someone else's tool, rebuilt as the thing itself. */
function Rebuilt({ after }: { after: boolean }) {
  return (
    <div className="flex h-24 w-full items-center justify-center">
      <motion.div
        className="absolute flex h-20 w-2/3 items-center justify-center rounded-lg bg-muted-foreground/15 text-[10px] text-muted-foreground"
        animate={{ opacity: after ? 0 : 1, scale: after ? 0.96 : 1 }}
        transition={change}
      >
        lighthouse.png
      </motion.div>
      <motion.div
        className="flex items-center gap-4"
        animate={{ opacity: after ? 1 : 0, scale: after ? 1 : 0.96 }}
        transition={change}
      >
        {[100, 100, 98].map((score, ring) => (
          <div key={ring} className="relative flex size-10 items-center justify-center">
            <svg viewBox="0 0 36 36" className="absolute size-10 -rotate-90">
              <circle cx="18" cy="18" r={RADIUS} className="fill-none stroke-border" strokeWidth="3" />
              <motion.circle
                cx="18"
                cy="18"
                r={RADIUS}
                className="fill-none stroke-foreground"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                animate={{ strokeDashoffset: after ? CIRCUMFERENCE * (1 - score / 100) : CIRCUMFERENCE }}
                transition={{ duration: 1.1, delay: after ? 0.15 + ring * 0.12 : 0, ease }}
              />
            </svg>
            <span className="text-[10px] font-semibold">{score}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Words everywhere, then one thing to look at. */
function Wordy({ after }: { after: boolean }) {
  return (
    <Pane>
      {[0, 1, 2, 3].map((group) => (
        <motion.div
          key={group}
          className="flex flex-col gap-1"
          animate={{ height: after && group > 1 ? 0 : "auto", opacity: after && group > 1 ? 0 : 1 }}
          transition={change}
        >
          <div className={`${bar} h-2 w-2/5`} />
          <div className={`${bar} h-1.5 w-full`} />
          <motion.div className={`${bar} h-1.5`} animate={{ width: after ? "55%" : "85%" }} transition={change} />
        </motion.div>
      ))}
      <motion.div
        className={`${block} ${dottedCanvas} flex items-center justify-center`}
        animate={{ height: after ? 72 : 0, opacity: after ? 1 : 0 }}
        transition={change}
      >
        <span className="size-7 rounded-full bg-foreground" />
      </motion.div>
    </Pane>
  );
}

/* The exchanges ----------------------------------------------------------- */

const exchanges: {
  id: string;
  file: string;
  theirs: string;
  mine: string;
  reply: string;
  Visual: (props: { after: boolean }) => ReactNode;
}[] = [
  {
    id: "stack",
    file: "case-study.tsx",
    theirs:
      "The grid cells do not line up. I can crop them, stretch the embeds, or lock every cell to one ratio.",
    mine: "Or I stack them full width and the problem stops existing. Pick the option that deletes the problem, not the one that manages it.",
    reply: "Stacked. The grid and its three workarounds are gone.",
    Visual: Stack,
  },
  {
    id: "invented",
    file: "brokerengine.tsx",
    theirs: "Laid out the case study. The deal pipeline diagram goes in section two.",
    mine: "There is no deal pipeline diagram. You invented one and wrote the section around it. Use what I actually have, or cut the section.",
    reply: "You are right, I made it up. Section cut.",
    Visual: Invented,
  },
  {
    id: "tokens",
    file: "image-caption.tsx",
    theirs: "Added the caption label. Hardcoded white on black so it stays readable over the screenshot.",
    mine: "You are not using semantic colours? Everything else here flips with the theme and this will not. If there is a real reason, put it in a comment.",
    reply: "Moved to the tokens. It answers to the theme now.",
    Visual: Tokens,
  },
  {
    id: "rebuilt",
    file: "lighthouse.tsx",
    theirs: "Dropped in a screenshot of the Lighthouse report for the performance section.",
    mine: "Rebuild it in code instead. Then the numbers count up and it follows the theme. A screenshot of a tool is a picture of somebody else's interface.",
    reply: "Rebuilt as three rings that animate on scroll.",
    Visual: Rebuilt,
  },
  {
    id: "wordy",
    file: "hard-part.tsx",
    theirs: "Added the section: four points, each with a supporting paragraph.",
    mine: "That is a lot of words. It is decent, but there is text everywhere and nothing to look at. One visual carries the section. Four vague ones carry nothing.",
    reply: "Two points cut, one visual in.",
    Visual: Wordy,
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
      exchanges.map(({ theirs, mine, reply }) => {
        const streamEnd = THINK_MS + theirs.length * AI_MS_PER_CHAR;
        const typeStart = streamEnd + GAP_MS;
        const typed = cadence(mine);
        const workStart = typeStart + typed.total;
        const changeAt = workStart + WORK_MS;
        return {
          streamEnd,
          typeStart,
          stops: typed.stops,
          workStart,
          changeAt,
          total: changeAt + reply.length * REPLY_MS_PER_CHAR + HOLD_MS,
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
  const reply = done
    ? exchange.reply
    : exchange.reply.slice(
        0,
        toWordBoundary(exchange.reply, Math.round(((elapsed - step.changeAt) / (exchange.reply.length * REPLY_MS_PER_CHAR)) * exchange.reply.length)),
      );
  const progress = done ? 1 : Math.min(1, elapsed / step.total);
  const { Visual } = exchange;

  return (
    <figure className="lg:sticky lg:top-1/2 lg:-translate-y-1/2">
      <ul className="sr-only">
        {exchanges.map(({ id, theirs: said, mine: replied }) => (
          <li key={id}>
            <span>{said}</span> <span>{replied}</span>
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
      >
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
          {[0, 1, 2].map((light) => (
            <span key={light} className="size-2 rounded-full bg-muted-foreground/25" />
          ))}
          <span className="ml-2 text-[10px] text-muted-foreground">{exchange.file}</span>
        </div>

        <div className="grid h-[320px] grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
          <div className="flex flex-col gap-2 overflow-hidden border-r border-border p-3 text-[11px] leading-relaxed">
            <div className="rounded-xl rounded-bl-sm bg-muted px-2.5 py-1.5">
              {thinking ? (
                <span className="flex h-4 items-center gap-1">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className={`size-1 rounded-full transition-colors duration-200 ${Math.floor(elapsed / 220) % 3 === dot ? "bg-foreground" : "bg-muted-foreground/30"}`}
                    />
                  ))}
                </span>
              ) : (
                theirs
              )}
            </div>

            {(mine.length > 0 || done) && (
              <div className="flex items-end gap-1.5 self-end">
                <p className="rounded-xl rounded-br-sm bg-foreground px-2.5 py-1.5 text-background">
                  {mine}
                  <span
                    className={`ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-background ${caret ? "opacity-100" : "opacity-0"}`}
                  />
                </p>
                <Image src={AVATAR} alt="" width={192} height={192} className="size-5 shrink-0 rounded-full" />
              </div>
            )}

            {working && (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <motion.span
                  className="size-1.5 rounded-full bg-foreground"
                  animate={{ opacity: [1, 0.25, 1] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                />
                Editing {exchange.file}
              </span>
            )}

            {reply.length > 0 && (
              <div className="rounded-xl rounded-bl-sm bg-muted px-2.5 py-1.5">{reply}</div>
            )}
          </div>

          <div className={`${dottedCanvas} flex items-center justify-center p-5`}>
            <div className="relative flex w-full items-center justify-center">
              <Visual after={after} />
            </div>
          </div>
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
