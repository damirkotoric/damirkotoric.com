"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createDuel } from "./rooftops";
import { Skyline } from "./skyline";
import styles from "./tour.module.css";

export function Landing({
  children,
  credit,
  follow,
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
  const scene = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const stage = scene.current;
    if (!stage) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      setReduced(reduced.matches);
      setPaused(null);
    }
    preference();
    reduced.addEventListener("change", preference);
    let frame = 0;
    function pan(event: PointerEvent) {
      if (reduced.matches || stage?.dataset.paused === "true" || event.pointerType !== "mouse" || frame)
        return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        stage?.style.setProperty("--travel", String(1 - (2 * event.clientX) / innerWidth));
      });
    }
    window.addEventListener("pointermove", pan);
    return () => {
      window.removeEventListener("pointermove", pan);
      reduced.removeEventListener("change", preference);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.stage} ref={scene} data-paused={still}>
      <Skyline night={night} />
      <header className={styles.top}>
        {credit}
        <div className={styles.actions}>
          {follow}
          <button
            type="button"
            className={styles.pause}
            aria-label={still ? "Play animation" : "Pause animation"}
            title={still ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!still)}
          >
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path
                d={
                  still
                    ? "M3 1h2v1h2v1h2v1h2v1h2v2h2v2h-2v2h-2v1H9v1H7v1H5v1H3z"
                    : "M3 2h4v12H3zM10 2h4v12h-4z"
                }
              />
            </svg>
          </button>
          <button
            className={styles.time}
            type="button"
            aria-label={night ? "Show sunset" : "Show night"}
            title={night ? "Show sunset" : "Show night"}
            onClick={() => setNight(!night)}
          >
            <svg
              viewBox="0 0 16 16"
              width="22"
              height="22"
              shapeRendering="crispEdges"
              fill="currentColor"
              aria-hidden="true"
            >
              {night ? (
                <path d="M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 12h2v2h-2zM12 2h2v2h-2zM2 12h2v2H2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z" />
              ) : (
                <path d="M6 1h3v1H7v2H6v4h1v2h2v1h4v-1h2v1h-1v2h-2v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2zM12 2h1v2h2v1h-2v2h-1V5h-2V4h2z" />
              )}
            </svg>
          </button>
        </div>
      </header>
      <section className={styles.hero}>{children}</section>
      <RooftopDuel night={night} still={watching || still} />
      <button
        type="button"
        className={styles.play}
        aria-haspopup="dialog"
        onClick={() => {
          setWatching(true);
          dialog.current?.showModal();
        }}
      >
        <svg width="16" height="18" viewBox="0 0 8 9" fill="currentColor" aria-hidden="true">
          <path d="M0 0h2v1h2v1h1v1h2v1h1v1H7v1H5v1H4v1H2v1H0z" />
        </svg>
        Watch trailer
      </button>
      <dialog
        ref={dialog}
        className={styles.cinema}
        aria-label="Kaboom!! game trailer"
        onClose={() => setWatching(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          className={styles.close}
          type="button"
          aria-label="Close trailer"
          onClick={() => dialog.current?.close()}
        >
          ✕
        </button>
        {watching && (
          <video
            src="/kaboom/world-tour.mp4"
            controls
            muted
            playsInline
            autoPlay
            loop
            aria-label="Silent gameplay from all eight stops on the Kaboom!! world tour"
          />
        )}
      </dialog>
    </div>
  );
}

export function RooftopDuel({ night, still }: { night: boolean; still?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const duel = useRef<ReturnType<typeof createDuel> | null>(null);
  useEffect(() => {
    if (!canvas.current) return;
    const animation = createDuel(canvas.current);
    duel.current = animation;
    return () => {
      animation.destroy();
      duel.current = null;
    };
  }, []);
  useEffect(() => {
    duel.current?.setDisplay(night, still ?? matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [night, still]);

  return (
    <button
      type="button"
      className={styles.duel}
      disabled={!!still}
      aria-label="Launch a spark over the rooftops"
    >
      <canvas aria-hidden="true" ref={canvas} />
    </button>
  );
}
