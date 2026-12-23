"use client";

import { Artwork } from "@/components/practice/artwork";
import { ChevronsLeftRight, Plus } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import "./compare.css";

// Pixel bounds of the first deal in each original 3200 × 1920 board.
const cards = [
  {
    version: "before", x: 200, y: 502, width: 468, height: 240,
    alt: "The original deal has a red border, coloured tags and three date fields.",
    caption: "The deadline had to compete with a red border, coloured tags and two other date fields.",
  },
  {
    version: "after", x: 626, y: 412, width: 464, height: 228,
    alt: "A red clock and a single timeline below the broker and loan amount.",
    caption: "I gave the deadline one place at the bottom of each card. A red clock flags deals that need attention.",
  },
];

function DealCards() {
  return (
    <div className="dk-deal-cards">
      {cards.map(({ version, x, y, width, height, alt, caption }) => (
        <div key={version}>
          <strong>{version === "before" ? "Before" : "After"}</strong>
          <div className="dk-card-crop" style={{ aspectRatio: width / height }}>
            <Image
              src={"/images/portfolio/brokerengine/deals-" + version + ".avif"}
              width={3200}
              height={1920}
              alt={alt}
              unoptimized
              loading="eager"
              style={{
                width: (3200 / width) * 100 + "%",
                transform: "translate(" + (-100 * x / 3200) + "%," + (-100 * y / 1920) + "%)",
              }}
            />
          </div>
          <p>{caption}</p>
        </div>
      ))}
    </div>
  );
}

export function Comparison() {
  const [before, setBefore] = useState(43);
  const [closeUp, setCloseUp] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const id = useId();

  function switchView() {
    setCloseUp(!closeUp);
    requestAnimationFrame(() => {
      const frame = view.current;
      if (!frame) return;
      const bounds = frame.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) {
        frame.scrollIntoView({ block: bounds.height > innerHeight ? "start" : "center" });
      }
    });
  }

  return (
    <figure className="dk-comparison">
      <div className="dk-board" ref={view}>
        <div id={id} className="dk-board-view" aria-live="polite">
          {closeUp && <DealCards />}
          <div className="dk-comparison-stage" inert={closeUp}>
            <Artwork
              src="/images/portfolio/brokerengine/deals-after.avif"
              alt="Redesigned pipeline with clearly grouped deal cards"
              width={3200}
              height={1920}
              sizes="(max-width:1550px) 88vw, 1320px"
              loading="eager"
            />
            <Artwork
              className="dk-before"
              src="/images/portfolio/brokerengine/deals-before.avif"
              alt="Original pipeline in BrokerEngine"
              width={3200}
              height={1920}
              sizes="(max-width:1550px) 88vw, 1320px"
              loading="eager"
              style={{ clipPath: "inset(0 " + (100 - before) + "% 0 0)" }}
            />
            <span className="dk-seam" aria-hidden="true" style={{ left: before + "%" }}>
              <span>
                <ChevronsLeftRight />
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={before}
              onChange={(e) => setBefore(Number(e.currentTarget.value))}
              aria-label="Compare the original and redesigned pipeline"
              aria-valuetext={before + "% before, " + (100 - before) + "% after"}
            />
          </div>
        </div>
        <div className="dk-board-action">
          <button type="button" onClick={switchView} aria-controls={id} aria-expanded={closeUp}>
            {closeUp ? "Back to the board" : "Compare deal cards"}
            <Plus aria-hidden="true" strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <figcaption hidden={closeUp}>
        <span>Drag the divider or choose a view.</span>
        <div role="group" aria-label="BrokerEngine interface">
          {(
            [
              ["Before", 100],
              ["Split", 50],
              ["After", 0],
            ] as const
          ).map(([name, p]) => (
            <button
              type="button"
              key={p}
              onClick={() => setBefore(p)}
              aria-pressed={p === 50 ? before > 0 && before < 100 : before === p}
            >
              {name}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
