"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bay } from "./skyline";
import styles from "./tour.module.css";

export function Landing({
  children, credit, follow,
}: {
  children: ReactNode;
  credit: ReactNode;
  follow: ReactNode;
}) {
  const [night, setNight] = useState(false);
  const [watching, setWatching] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState<boolean>();
  const still = paused ?? reduced;
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      setReduced(reduce.matches);
      setPaused(null);
    }
    preference();
    reduce.addEventListener("change", preference);
    return () => reduce.removeEventListener("change", preference);
  }, []);

  function watch() {
    setWatching(true);
    dialog.current?.showModal();
    const trailer = video.current;
    if (trailer) {
      // Safari requires play() in the user gesture. No video bytes at page load.
      trailer.src = "/kaboom/quiet-please.mp4";
      void trailer.play().catch(() => {});
    }
  }

  function dismiss() {
    const trailer = video.current;
    if (trailer) {
      trailer.pause();
      trailer.removeAttribute("src");
      trailer.load();
    }
    setWatching(false);
  }

  return (
    <main className={styles.stage} data-night={night}>
      <header className={styles.top}>
        {credit}
        <div className={styles.actions}>
          {follow}
          <button type="button" className={styles.tool}
            aria-label={still ? "Play animation" : "Pause animation"}
            title={still ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!still)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={still ? "M5 2L22 12L4 22Z" : "M5 3L10 2.5L9.7 21L4.4 21.3ZM14.6 3L19.3 2.7L19.5 21L14 21.4Z"} />
            </svg>
          </button>
          <button type="button" className={styles.tool}
            aria-label={night ? "Show day" : "Show night"}
            title={night ? "Show day" : "Show night"}
            onClick={() => setNight(!night)}
          >
            <svg viewBox="0 0 26 26" width="24" height="24" fill="currentColor" aria-hidden="true">
              {night ? (
                <>
                  <path d="M18 13C18 20 7.5 20 7.4 13C7.3 6 18.6 5 18 13Z" />
                  <path d="M13 1L13 4M5 5L7 7M1 13H4M5 21L7 19M13 25V22M21 21L19 19M22 13H25M21 5L19 7"
                    fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
                </>
              ) : (
                <path d="M13 2C.6 1-2 21 11 24C17 25.5 22 21 23 17C12.4 20 7.5 9 13 2ZM20 2L21 6L25 7L21 8L20 12L18.4 8L15 7L18.5 6Z" />
              )}
            </svg>
          </button>
        </div>
      </header>
      <section className={styles.hero} aria-label="Kaboom!!">
        {children}
        <button type="button" className={styles.play} aria-haspopup="dialog" onClick={watch}>
          <svg viewBox="0 0 44 44" width="38" height="38" aria-hidden="true">
            <path d="M23 2C49 3 46 42 22 42C-4 42-6 1 23 2Z" fill="#f1371d" stroke="currentColor" strokeWidth="2.3"/>
            <path d="M17 12L32.5 21.5L16 32Z" fill="#fff7df" stroke="#201715" strokeWidth="1.6" strokeLinejoin="round"/>
          </svg>
          <span>Watch trailer</span>
        </button>
      </section>
      <Bay night={night} still={watching || still} />
      <dialog ref={dialog} className={styles.cinema} onClose={dismiss}
        aria-label="Kaboom!! game trailer"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
      >
        <button type="button" className={styles.close} aria-label="Close trailer"
          onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M4 5L20 20M20 4L4 20" />
          </svg>
        </button>
        <video ref={video} controls playsInline preload="none"
          aria-label="Quiet, please. A 26-second gameplay trailer with original music and sound effects."
          aria-describedby="trailer-story">
          <track kind="captions" srcLang="en" label="English" src="/kaboom/quiet-please.vtt" />
        </video>
        <p id="trailer-story" className="sr-only">
          Nino whistles. Baffo demands silence, then fires a cannon. A flag sticks out its tongue.
          A gunner flies over a village, a cable car falls and a piano crashes through a rooftop.
        </p>
      </dialog>
    </main>
  );
}
