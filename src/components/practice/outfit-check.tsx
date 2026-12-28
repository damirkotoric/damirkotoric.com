"use client";

import "./outfit-check.css";
import { useDemoPlayback } from "@/hooks/use-demo-playback";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { Maximize, Play, Plus } from "lucide-react";
import { track } from "@/lib/analytics";
import { useHydrated } from "@/hooks/use-hydrated";

// Coordinates are reference points on this exact input and output pair.
// These crops are visual checks. They don't predict dimensions or fit.
type Crop = [x: number, y: number, size: number];
type Point = [x: number, y: number];
type View = {
  label: string;
  note: string;
  source: Crop;
  result: Crop;
  marker?: [Point, Point?];
  video?: boolean;
};
const views: View[] = [
  {
    label: "Outfit",
    note: "The generated photo gives me a sense of the outfit. The original shows me what I’d be buying.",
    source: [0, 0, 100],
    result: [0, 0, 100],
  },
  {
    label: "Neckline",
    note: "The original has a wide ribbed collar. Hair hides the edges in the generated image. I’d show the original so buyers can see the shape.",
    source: [9, 0, 51],
    result: [35, 14, 31],
    marker: [
      [35, 13],
      [51, 27],
    ],
  },
  {
    label: "Cuff",
    note: "The cuff lies flat in the original. The sleeve bunches above the wrist on the model. I wouldn’t use that to judge sleeve length.",
    source: [0, 41, 34],
    result: [30, 39, 23],
    marker: [
      [8, 63],
      [41, 51],
    ],
  },
  {
    label: "Shoes",
    note: "The white trainers disappear below the frame. Play the video to see the same outfit from head to toe.",
    source: [54, 54, 46],
    result: [0, 0, 100],
    marker: [[78, 78]],
  },
  {
    label: "Video",
    video: true,
    note: "Now I can see the white trainers as she turns. For the shape of the toe and the laces, I’d still look at the original.",
    source: [0, 0, 100],
    result: [0, 0, 100],
  },
];

const clip = "/images/studio/stylespin-walk.mp4";

function crop([x, y, width]: Crop) {
  return {
    transform: "scale(" + 100 / width + ") translate(" + -x + "%," + -y + "%)",
  } satisfies CSSProperties;
}

export function OutfitCheck() {
  const ready = useHydrated();
  const [current, select] = useState(0);
  const selected = views[current];
  const [failed, setFailed] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  useDemoPlayback(film, film);
  function change(to: number, focus = false) {
    const player = film.current;
    if (player && views[to].video) {
      setFailed(false);
      if (!player.hasAttribute("src") || player.error) player.src = clip;
      if (player.readyState > 0) player.currentTime = 0;
      // Request playback directly from the tap. Native controls remain
      // available if a device blocks playback or the reader wants to pause.
      void player.play().catch((error: DOMException) => {
        if (error.name !== "AbortError" && error.name !== "NotAllowedError") setFailed(true);
      });
    } else player?.pause();
    select(to);
    if (focus) document.getElementById("check-" + to)?.focus({ preventScroll: true });
    if (to !== current) track("demo_used", { item: "stylespin_" + views[to].label.toLowerCase() });
  }
  return (
    <section className="dk-outfit" aria-label="Compare the StyleSpin photos and video">
      <div className="dk-outfit-nav">
        <div role="group" aria-label="Compare details">
          {views.map((view, i) => (
            <button
              type="button"
              id={"check-" + i}
              key={view.label}
              aria-pressed={current === i}
              aria-label={view.video ? "Video. Play five seconds of the outfit in motion." : undefined}
              disabled={!ready}
              onClick={() => change(i)}
            >
              {i === 0 && <Maximize size={15} aria-hidden="true" />}
              {view.video && <Play size={14} aria-hidden="true" fill="currentColor" />}
              {view.label}
            </button>
          ))}
        </div>
      </div>
      <div className="dk-outfit-pair">
        {[false, true].map((generated) => (
          <figure key={String(generated)}>
            <div className="dk-outfit-image">
              <Image
                aria-hidden={generated && selected.video && !failed ? true : undefined}
                style={crop(generated ? selected.result : selected.source)}
                src={"/images/studio/stylespin-" + (generated ? "output" : "flatlay-1") + ".jpg"}
                width={generated ? 630 : 1024}
                height={generated ? 630 : 1024}
                alt={
                  generated
                    ? "StyleSpin’s model wears a cream jumper and jeans. The frame ends above her feet."
                    : "A flat lay with a ribbed jumper, blue jeans, white trainers and a brown handbag."
                }
                unoptimized
              />
              {generated && (
                <video
                  ref={film}
                  data-demo-media=""
                  muted
                  playsInline
                  preload="none"
                  width={720}
                  height={720}
                  hidden={!selected.video || failed}
                  controls
                  onError={() => setFailed(true)}
                  aria-label="The generated model turns in a park, showing the cream jumper, jeans and white trainers. Silent."
                />
              )}
              {ready &&
                current === 0 &&
                views.map((view, i) => {
                  const point = view.marker?.[generated ? 1 : 0];
                  return point ? (
                    <button
                      type="button"
                      key={i}
                      className="dk-outfit-marker"
                      aria-label={
                        "Inspect " +
                        view.label.toLowerCase() +
                        (generated ? " on the model" : " on the original")
                      }
                      style={{ "--x": point[0] + "%", "--y": point[1] + "%" } as CSSProperties}
                      onClick={() => change(i, true)}
                    >
                      <span>
                        <Plus size={18} strokeWidth={2.1} aria-hidden="true" />
                      </span>
                    </button>
                  ) : null;
                })}
              {current === 3 && generated && <span className="dk-outfit-crop">Out of frame ↓</span>}
            </div>
            <figcaption>
              {generated
                ? selected.video && !failed
                  ? "StyleSpin video"
                  : "Generated with StyleSpin"
                : "Original photo"}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="dk-outfit-note" role="status" aria-atomic="true">
        {selected.video && failed ? (
          <>
            The video couldn’t play. In the full shot she turns in the park, wearing white trainers.{" "}
            <a href={clip}>Open the MP4</a>
          </>
        ) : (
          selected.note
        )}
      </p>
    </section>
  );
}
