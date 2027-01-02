"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./watch-bookmark.css";

type Phase = "idle" | "hint" | "holding" | "filled" | "flying" | "saved";
const hold = 550;
const replayCooldown = 1000;

function Skip({ seconds }: { seconds: 15 | 30 }) {
  return (
    <svg viewBox="0 0 42 42">
      <path
        d="M18 11.7H21a10 10 0 1 1-8.45 4.65M21.3 8.45l-3.55 3.25 3.55 3.15"
        transform={seconds === 30 ? "translate(42) scale(-1 1)" : undefined}
        fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round"
      />
      <text x={seconds === 15 ? 20.6 : 21} y="25.2" textAnchor="middle"
        fill="currentColor" fontSize="9.8" fontWeight="700" letterSpacing="-.045em">{seconds}</text>
    </svg>
  );
}

export function WatchBookmark() {
  const [wrist, setWrist] = useState<"left" | "right">("left");
  const [phase, setPhase] = useState<Phase>("idle");
  const [replay, setReplay] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const pointer = useRef<number | null>(null);
  const started = useRef(0);
  const resumeMouseAt = useRef(0);
  const cursor = useRef<HTMLSpanElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function ignoreMouse(e: React.PointerEvent) {
    return e.pointerType === "mouse" && performance.now() < resumeMouseAt.current;
  }

  // Keep high-frequency pointer movement out of the React render cycle.
  function follow(e: React.PointerEvent<HTMLDivElement>) {
    if (!cursor.current || !e.isPrimary || ignoreMouse(e)) return;
    if (e.pointerType === "touch" && pointer.current === null) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const y = e.clientY - bounds.top;
    // Pointer capture on the cover can keep sending moves outside the demo.
    if (x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) {
      hideCursor();
      return;
    }
    cursor.current.style.setProperty("--position", `translate3d(${x}px, ${y}px, 0)`);
    cursor.current.dataset.tracking = "true";
  }

  function hideCursor() {
    if (cursor.current) delete cursor.current.dataset.tracking;
  }

  function reset() {
    window.clearTimeout(timer.current);
    pointer.current = null;
    resumeMouseAt.current = 0;
    setReplay(false);
    setPhase("idle");
  }

  // Beamy commits at the hold threshold, even while the finger is down.
  function save() {
    window.clearTimeout(timer.current);
    const automatic = pointer.current === null;
    pointer.current = null;
    setPhase("filled");
    timer.current = window.setTimeout(() => {
      setPhase("flying");
      setReplay(false);
      timer.current = window.setTimeout(() => {
        setPhase("saved");
        if (automatic) resumeMouseAt.current = performance.now() + replayCooldown;
        timer.current = window.setTimeout(reset, 2300);
      }, 260);
    }, 90);
  }

  function begin(id: number | null) {
    reset();
    if (id === null) {
      // Start the cooldown when the bookmark lands, even if the animation runs late.
      resumeMouseAt.current = Infinity;
      hideCursor();
      setReplay(true);
    }
    pointer.current = id;
    started.current = performance.now();
    setPhase("holding");
    timer.current = window.setTimeout(save, hold);
  }

  const saved = phase === "filled" || phase === "flying" || phase === "saved";
  return (
    <div className="dk-wrist" data-wrist={wrist} data-phase={phase} data-replay={replay || undefined}>
      <div className="dw-stage"
        onPointerEnter={follow}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={hideCursor}
        onPointerCancel={hideCursor}
        onPointerUp={hideCursor}
      >
        <div className="dw-case">
          <div className="dw-face">
            <div className="dw-top" aria-hidden="true">
              <svg viewBox="0 0 36 36">
                <path d="M12 12l12 12m0-12L12 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span>9:41</span>
              <svg viewBox="0 0 36 36" fill="currentColor">
                <circle cx="11" cy="18" r="1.9" />
                <circle cx="18" cy="18" r="1.9" />
                <circle cx="25" cy="18" r="1.9" />
              </svg>
            </div>
            <button
              className="dw-book" type="button"
              aria-label="Hold to bookmark, or press Enter to play the example"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0 || ignoreMouse(e)) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                begin(e.pointerId);
              }}
              onPointerUp={(e) => {
                if (pointer.current !== e.pointerId) return;
                if (performance.now() - started.current >= hold) save();
                else {
                  reset();
                  setPhase("hint");
                  timer.current = window.setTimeout(reset, 1200);
                }
              }}
              onLostPointerCapture={(e) => {
                if (pointer.current === e.pointerId) reset();
              }}
              onClick={(e) => { if (e.detail === 0) begin(null); }}
            >
              <Image unoptimized src="/images/studio/gatsby.jpg" alt="" width={469} height={688} draggable={false} />
            </button>
              <span key={wrist} className="dw-mark" aria-hidden="true" style={{ "--hold": hold + "ms" } as React.CSSProperties} />
            <div className="dw-caption" role="status">
              {saved ? "Bookmark added" : (
                <><strong>Chapter 3</strong><span>{phase === "hint" ? "Hold to bookmark" : "22 min left"}</span></>
              )}
            </div>
            <div className="dw-player" aria-hidden="true">
              <Skip seconds={15} />
              <svg viewBox="0 0 55 55" fill="currentColor">
                <circle cx="27.5" cy="27.5" r="26.25" stroke="currentColor" fill="none" strokeWidth="2.5"
                  transform="rotate(-90 27.5 27.5)" pathLength="100" strokeDasharray="31 69" strokeLinecap="round" />
                <rect x="19" y="17.5" width="6.2" height="20" rx="2" />
                <rect x="29.8" y="17.5" width="6.2" height="20" rx="2" />
              </svg>
              <Skip seconds={30} />
            </div>
          </div>
        </div>
        <span ref={cursor} className="dw-cursor" aria-hidden="true" />
      </div>
      <div className="dw-options" role="group" aria-label="Watch position">
        {(["left", "right"] as const).map((side) => (
          <button type="button" key={side} aria-pressed={side === wrist}
            onClick={() => { setWrist(side); begin(null); }}>
            {side === "left" ? "Left wrist" : "Right wrist"}
          </button>
        ))}
      </div>
    </div>
  );
}
