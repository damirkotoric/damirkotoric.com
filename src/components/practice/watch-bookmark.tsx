"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./watch-bookmark.css";

type Phase = "idle" | "holding" | "filled" | "flying" | "saved";
const hold = 550;

function Skip({ seconds }: { seconds: 15 | 30 }) {
  return (
    <svg viewBox="0 0 40 40">
      <path
        d="M20 7a13 13 0 1 1-10 4m14-8-5 4 5 4"
        transform={seconds === 30 ? "translate(40) scale(-1 1)" : undefined}
        fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"
      />
      <text x="20" y="24.5" fill="currentColor" textAnchor="middle" fontSize="12" fontWeight="650">{seconds}</text>
    </svg>
  );
}

export function WatchBookmark() {
  const [wrist, setWrist] = useState<"left" | "right">("left");
  const [phase, setPhase] = useState<Phase>("idle");
  const [preview, setPreview] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const pointer = useRef<number | null>(null);
  const started = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function reset() {
    window.clearTimeout(timer.current);
    pointer.current = null;
    setPreview(false);
    setPhase("idle");
  }

  function release() {
    reset();
    setPhase("flying");
    timer.current = window.setTimeout(() => {
      setPhase("saved");
      timer.current = window.setTimeout(reset, 2300);
    }, 350);
  }

  function begin(id: number | null) {
    reset();
    pointer.current = id;
    started.current = performance.now();
    setPreview(id === null);
    setPhase("holding");
    timer.current = window.setTimeout(() => {
      setPhase("filled");
      if (id === null) timer.current = window.setTimeout(release, 500);
    }, hold);
  }

  const saved = phase === "flying" || phase === "saved";
  return (
    <div className="dk-wrist" data-wrist={wrist} data-phase={phase}>
      <div className="dw-stage">
        <div className="dw-case">
          <div className="dw-face">
            <div className="dw-top" aria-hidden="true">
              <span>×</span>9:41<span>•••</span>
            </div>
            <button
              className="dw-book" type="button"
              aria-label="Hold to bookmark, or press Enter to play the example"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                begin(e.pointerId);
              }}
              onPointerUp={(e) => {
                if (pointer.current !== e.pointerId) return;
                if (performance.now() - started.current >= hold) release();
                else reset();
              }}
              onLostPointerCapture={(e) => {
                if (pointer.current === e.pointerId) reset();
              }}
              onClick={(e) => { if (e.detail === 0) begin(null); }}
            >
              <Image unoptimized src="/images/studio/gatsby.jpg" alt="" width={469} height={688} draggable={false} />
            </button>
            {preview && <span className="dw-touch" aria-hidden="true" />}
            <span className="dw-mark" aria-hidden="true" style={{ "--hold": hold + "ms" } as React.CSSProperties} />
            <div className="dw-caption" role="status">
              {saved ? "Bookmark added" : phase === "idle" ? (
                <><strong>Chapter 3</strong><span>22 min left</span></>
              ) : phase === "filled" ? "Lift to finish" : "Hold to bookmark"}
            </div>
            <div className="dw-player" aria-hidden="true">
              <Skip seconds={15} />
              <svg viewBox="0 0 54 54">
                <circle cx="27" cy="27" r="25.5" stroke="currentColor" fill="none" strokeWidth="3"
                  transform="rotate(-90 27 27)" pathLength="100" strokeDasharray="31 69" strokeLinecap="round" />
                <path fill="currentColor" d="M21 17h3a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V18a1 1 0 0 1 1-1m9 0h3a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V18a1 1 0 0 1 1-1"/>
              </svg>
              <Skip seconds={30} />
            </div>
          </div>
        </div>
      </div>
      <div className="dw-options" role="group" aria-label="Watch position">
        {(["left", "right"] as const).map((side) => (
          <button type="button" key={side} aria-pressed={side === wrist}
            onClick={() => { reset(); setWrist(side); }}>
            {side === "left" ? "Left wrist" : "Right wrist"}
          </button>
        ))}
      </div>
      <div className="dw-hint">
        Hold the cover or <button type="button" onClick={() => begin(null)}>play the demo</button>.
      </div>
    </div>
  );
}
