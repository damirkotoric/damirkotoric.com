"use client";

import { Heading } from "./heading";
import { useDemoPlayback } from "@/hooks/use-demo-playback";
import { ReadAlong } from "./read-along";
import { Watch } from "./watch";
import { films } from "@/data/films";
import { useHydrated } from "@/hooks/use-hydrated";

import { useId, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { ArrowRight, Play, Pause, Check, RotateCcw, RotateCw } from "lucide-react";
import { track } from "@/lib/analytics";

const length = 140;
const bound = (v: number) => Math.max(0, Math.min(length, v));
const clock = (v: number) => Math.floor(bound(v) / 60) + ":" + String(Math.floor(bound(v)) % 60).padStart(2, "0");

export function Listening({
  detail = false,
  feature = false,
  product = false,
  essay = false,
}: {
  detail?: boolean;
  feature?: boolean;
  product?: boolean;
  essay?: boolean;
}) {
  const ready = useHydrated();
  const id = useId();
  const device = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const timeline = useRef<HTMLInputElement>(null);
  const origin = useRef<number | null>(null);
  // Start mid-sentence so it's easy to hear the two-second lead-in.
  const start = 12;
  const pausedTime = useRef(start);
  const [time, setTime] = useState<number>(start);
  const [restored, setRestored] = useState<number | null>(null);
  const [returnTo, setReturnTo] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState("");
  const progress = bound(time) / length;
  const bookmark = returnTo ?? (restored !== null && time <= restored ? restored : null);
  const beginScrub = () => {
    origin.current ??= time;
  };
  const finishScrub = () => {
    origin.current = null;
  };
  const setOrigin = (from: number, to: number) => {
    // A single drag can send hundreds of input events. Remember where it began.
    // In this short web excerpt, let visitors try Undo after any real move.
    const moved = from !== to;
    setRestored(null);
    setReturnTo(moved ? from : null);
    setMessage(moved
      ? "Moved to " + clock(to) + ". Undo returns to " + clock(from) + " with a two-second lead-in."
      : "");
  };
  const remember = (t: number) => {
    pausedTime.current = t;
    setTime(t);
  };
  const seek = (dest: number) => {
    const t = bound(dest);
    remember(t);
    const player = audio.current;
    if (player && player.readyState >= 1) player.currentTime = t;
  };
  const play = () => {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    if (time >= length) seek(0);
    setError(false);
    player.play().catch((e) => {
      if (e.name !== "AbortError") setError(true);
    });
    track("demo_used", { item: "beamy_play" });
  };
  const skip = (amount: number) => {
    const next = bound(time + amount);
    if (next === time) return;
    setOrigin(time, next);
    seek(next);
    track("demo_used", { item: "beamy_skip" });
  };
  const undo = () => {
    if (returnTo === null) return;
    // Mirrors Beamy's native AppModel undo action. Never go before the book.
    const at = Math.max(0, returnTo - 2);
    seek(at);
    setRestored(returnTo);
    setMessage(
      "Your place was " + clock(returnTo) + ". " + (returnTo >= 2
        ? "Moved two seconds before that, to " + clock(at) + "."
        : "Moved to the beginning."),
    );
    setReturnTo(null);
    timeline.current?.focus({ preventScroll: true });
    track("demo_used", { item: "beamy_undo" });
  };
  useDemoPlayback(audio, device);
  return (
    <section className="dk-listening" aria-labelledby={id}>
      <div className="dk-wrap dk-listening-grid">
        <div className="dk-listening-note">
          <span className="dk-beamy-logo" role="img" aria-label="Beamy" />
          <Heading as={feature ? "h3" : "h2"} id={id}>
            {feature ? films["undo-audiobook-skips"].title : product ? "Lost your place?" : essay ? "Hear where you left off." : "An undo button for your ears."}
          </Heading>
          {product ? (
            <p>Undo replays the <strong className="dk-brush">last two seconds</strong> so you recognise the sentence.</p>
          ) : (
          <p>
            {essay ? "Lost your place in a book?" : "Scrubbed too far by mistake?"}{" "}
            Undo takes you <strong className="dk-brush">back to your place</strong> and replays the last two seconds. Those familiar words help you pick up the thread of the story.
          </p>
          )}
          <p className="dk-demo-hint" id={id + "-instruction"}>
            {returnTo !== null ? (
              <>
                You left at <strong>{clock(returnTo)}</strong>. Tap <strong>Undo</strong> to go back to{" "}
                <strong>{clock(returnTo - 2)}</strong>.
              </>
            ) : restored !== null ? (
              <>
                {restored >= 2
                  ? <>You left at <strong>{clock(restored)}</strong>. Beamy rewound to <strong>{clock(restored - 2)}</strong>.</>
                  : <>Beamy went back to the start.</>}
                {!playing && !error && time <= restored && <> Press <strong>Play</strong> to listen.</>}
              </>
            ) : (
              <>{!playing && !error ? <>Press <strong>Play</strong>, then drag</> : "Drag"} the timeline and tap <strong>Undo</strong>.</>
            )}
          </p>
        </div>
        <div
          ref={device}
          className="dk-listen-device"
          data-playing={playing}
          role="group"
          aria-label="Interactive Beamy player demo"
        >
          <div className="dk-book">
            <Artwork
              width={300}
              height={300}
              src="/images/studio/gatsby-audio.jpg"
              alt="The Great Gatsby audiobook cover"
              sizes="(max-width:600px) 52vw, 238px"
              loading={essay ? "eager" : "lazy"}
              fetchPriority={essay ? "auto" : "low"}
            />
          </div>
          <div className="dk-listen-panel">
            <div className="dk-listen-meta">
              <b>The Great Gatsby</b>
              <span>F. Scott Fitzgerald</span>
            </div>
            <div className="dk-listen-chapter">
              {returnTo === null ? "Chapter 1" : (
                <div className="dk-undo">
                  <Check size={15} aria-hidden="true" />
                  Moved from {clock(returnTo)}
                  <button type="button" onClick={undo}>Undo</button>
                </div>
              )}
            </div>
            <audio
              ref={audio}
              id={id + "-audio"}
              data-demo-media=""
              preload="none"
              src="/audio/gatsby.mp3"
              onLoadedMetadata={(e) => {
                e.currentTarget.currentTime = pausedTime.current;
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                remember(length);
              }}
              onTimeUpdate={(e) => {
                if (origin.current === null && e.currentTarget.readyState > 0)
                  remember(bound(e.currentTarget.currentTime));
              }}
              onError={(e) => {
                e.currentTarget.pause();
                setPlaying(false);
                setError(true);
              }}
            />
            <div
              className="dk-audio-scrub"
              style={{ "--percent": progress * 100 + "%" } as CSSProperties}
            >
              {returnTo === null && restored === null && ready && (
                <span className="dk-scrub-guide" aria-hidden="true">
                  <span><span className="dk-brush">Scrub</span>{" "}<span className="dk-brush">here</span></span>
                  <svg viewBox="0 0 94 125" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M62 3 C87 25 105 90 51 121 M56 104 Q51 112 50 122 Q60 119 69 119" />
                  </svg>
                </span>
              )}
              <span className="dk-audio-wave" aria-hidden="true" />
              <input
                ref={timeline}
                disabled={!ready}
                aria-label="Listening position"
                aria-describedby={id + "-instruction"}
                aria-valuetext={clock(time) + " of " + clock(length)}
                type="range"
                min={0}
                max={length}
                step={0.1}
                value={time}
                onPointerDown={beginScrub}
                onPointerUp={finishScrub}
                onLostPointerCapture={finishScrub}
                onPointerCancel={finishScrub}
                onKeyDown={(e) => {
                  if (e.key.startsWith("Arrow") || ["Home", "End", "PageUp", "PageDown"].includes(e.key)) beginScrub();
                }}
                onKeyUp={finishScrub}
                onBlur={finishScrub}
                onChange={(e) => {
                  const next = e.currentTarget.valueAsNumber;
                  setOrigin(origin.current ?? time, next);
                  seek(next);
                }}
              />
              {bookmark !== null && (
                <span
                  aria-hidden="true"
                  className="dk-listen-bookmark"
                  style={{ left: bookmark / length * 100 + "%" }}
                />
              )}
              <div className="dk-listen-times" aria-hidden="true">
                <span>{clock(time)}</span>
                {restored !== null && bookmark !== null && <b>Back at {clock(restored - 2)}</b>}
                <span>{clock(length)}</span>
              </div>
            </div>
            <div className="dk-player-controls">
              <button
                type="button"
                onClick={() => skip(-15)}
                aria-label="Skip back 15 seconds"
                disabled={!ready || time <= 0}
              >
                <RotateCcw size={32} />
                <b aria-hidden="true">15</b>
              </button>
              <button
                type="button"
                className="dk-player-toggle"
                disabled={!ready}
                onClick={play}
                aria-label={playing ? "Pause excerpt" : "Play excerpt"}
              >
                {playing ? <Pause size={23} fill="currentColor" /> : <Play size={23} fill="currentColor" />}
              </button>
              <button
                type="button"
                onClick={() => skip(30)}
                aria-label="Skip forward 30 seconds"
                disabled={!ready || time >= length}
              >
                <RotateCw size={32} />
                <b aria-hidden="true">30</b>
              </button>
            </div>
            <span className="sr-only" aria-live="polite">
              {message}
            </span>
            {error && <p role="alert">Audio couldn’t load. You can still try Undo or read the transcript.</p>}
          </div>
          <ReadAlong
            audioId={id + "-audio"}
            time={time}
            duration={length}
            clock={clock}
            playing={playing}
            play={play}
            error={error}
          />
        </div>
        {!detail && (
          <div className="dk-listen-actions">
            {feature ? (
              <Watch slug="undo-audiobook-skips" variant="solid" />
            ) : (
              <Link nearby className="dk-text-link" href="/products/beamy">Explore Beamy <ArrowRight /></Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
