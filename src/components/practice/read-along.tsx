import { BookOpen, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import "./read-along.css";

// Cue times are relative to the 2:20 LibriVox excerpt bundled with the player.
const passages = [
  {
    at: 0,
    text: "In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since.",
  },
  {
    at: 8.1,
    text: "“Whenever you feel like criticizing anyone,” he told me, “just remember that all the people in this world haven’t had the advantages that you’ve had.”",
  },
  {
    at: 18.15,
    text: "He didn’t say any more, but we’ve always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that.",
  },
  {
    at: 27.65,
    text: "In consequence I’m inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.",
  },
  {
    at: 40.6,
    text: "The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men.",
  },
  {
    at: 58.3,
    text: "Most of the confidences were unsought—frequently I have feigned sleep, preoccupation, or a hostile levity when I realized by some unmistakable sign that an intimate revelation was quivering on the horizon—for the intimate revelations of young men, or at least the terms in which they express them, are usually plagiaristic and marred by obvious suppressions.",
  },
  {
    at: 87.5,
    text: "Reserving judgments is a matter of infinite hope.",
  },
  {
    at: 91.55,
    text: "I am still a little afraid of missing something if I forget that, as my father snobbishly suggested, and I snobbishly repeat, a sense of the fundamental decencies is parcelled out unequally at birth.",
  },
  {
    at: 109.65,
    text: "And, after boasting this way of my tolerance, I come to the admission that it has a limit.",
  },
  {
    at: 116.1,
    text: "Conduct may be founded on the hard rock or the wet marshes, but after a certain point I don’t care what it’s founded on.",
  },
  {
    at: 124.15,
    text: "When I came back from the East last autumn I felt that I wanted the world to be in uniform and at a sort of moral attention forever. I wanted no more riotous excursions with privileged glimpses into the human heart.",
  },
];

function Attribution() {
  return (
    <p className="dk-reader-credit">
      Read by Kara Shallenberg for{" "}
      <a href="https://librivox.org/the-great-gatsby-by-f-scott-fitzgerald/" target="_blank" rel="noopener noreferrer">LibriVox</a>.
    </p>
  );
}

type ReaderProps = {
  audioId: string;
  time: number;
  duration: number;
  clock: (value: number) => string;
  playing: boolean;
  play: () => void;
  error: boolean;
};

/** Opening the book never reflows the demo or creates another audio stream. */
export function ReadAlong({ audioId, time, duration, clock, playing, play, error }: ReaderProps) {
  const ready = useHydrated();
  const book = useRef<HTMLDialogElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [follow, setFollow] = useState(true);
  const active = passages.reduce((current, passage, i) => time >= passage.at ? i : current, 0);

  // A shared link opens just the reader in the standalone decision. The
  // same demo can also appear inside a decision dialog or a project page.
  useEffect(() => {
    const button = trigger.current;
    const demo = button?.closest<HTMLElement>("#try");
    if (!button || !demo) return;
    function syncReader() {
      if (location.hash === "#read-along") {
        if (!book.current?.open) {
          demo?.scrollIntoView({ block: "center", behavior: "instant" });
          button?.focus({ preventScroll: true });
          button?.click();
        }
      } else if (book.current?.open) book.current.close();
    }
    syncReader();
    window.addEventListener("hashchange", syncReader);
    return () => window.removeEventListener("hashchange", syncReader);
  }, [ready]);

  useEffect(() => {
    const viewport = pages.current;
    if (!viewport || !open || !follow) return;
    const cue = viewport.querySelector<HTMLElement>('[aria-current="true"]');
    if (!cue) return;
    const top = cue.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
    const animate = playing && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ top: Math.max(0, top - viewport.clientHeight * 0.2), behavior: animate ? "smooth" : "instant" });
  }, [open, active, follow, playing]);

  if (!ready) {
    return (
      <details className="dk-transcript-fallback">
        <summary>Read the transcript</summary>
        <Attribution />
        {passages.map(({ at, text }) => <p key={at}>{text}</p>)}
      </details>
    );
  }

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="dk-transcript"
        aria-haspopup="dialog"
        aria-label="Read along with the transcript"
        onClick={() => {
          book.current?.showModal();
          setFollow(true);
          setOpen(true);
        }}
      >
        <BookOpen size={17} aria-hidden="true" /> Read along
      </button>
      <dialog
        ref={book}
        className="dk-reader"
        aria-labelledby={audioId + "-book"}
        data-reading-for={audioId}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onClose={() => {
          setOpen(false);
          if (location.hash === "#read-along" && trigger.current?.closest("#try")) {
            history.replaceState(history.state, "", "#try");
          }
        }}
      >
        <div className="dk-reader-page">
          <header>
            <div>
              <h2 id={audioId + "-book"}>The Great Gatsby</h2>
              <p>F. Scott Fitzgerald <span aria-hidden="true">·</span> Chapter I</p>
            </div>
            <button onClick={() => book.current?.close()} type="button" aria-label="Close transcript">
              <X size={21} aria-hidden="true" />
            </button>
          </header>
          <div
            ref={pages}
            className="dk-reader-text"
            tabIndex={0}
            role="region"
            aria-label="Chapter I transcript"
            onTouchMove={() => setFollow(false)}
            onWheel={() => setFollow(false)}
            onKeyDown={(event) => {
              if (["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", " "].includes(event.key)) setFollow(false);
            }}
          >
            {passages.map(({ text, at }, i) => (
              <p key={at} aria-current={active === i ? "true" : undefined}><span>{text}</span></p>
            ))}
            <Attribution />
          </div>
          <footer>
            <button
              type="button"
              aria-label={playing ? "Pause excerpt" : "Play excerpt"}
              disabled={error}
              onClick={play}
            >
              {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>
            {error ? <p role="alert">Audio unavailable</p> : (
              <>
                <span>{clock(time)} <span className="dk-reader-duration">/ {clock(duration)}</span></span>
                <progress max={duration} value={time} aria-label="Reading progress" />
                {!follow && <button type="button" onClick={() => setFollow(true)}>Follow audio</button>}
              </>
            )}
          </footer>
        </div>
      </dialog>
    </>
  );
}
