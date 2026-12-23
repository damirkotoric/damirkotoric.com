"use client";

import { Artwork } from "@/components/practice/artwork";
import { ChevronsLeftRight } from "lucide-react";
import { useState } from "react";

const views = {
  board: {
    file: "deals",
    label: "pipeline",
    before: "Original pipeline in BrokerEngine",
    after: "Redesigned pipeline with clearly grouped deal cards",
  },
  deal: {
    file: "deal",
    label: "deal overview",
    before: "The original deal page with Stage Due in the top right corner",
    after: "The redesigned overview with a deadline warning directly below the current stage",
  },
};

export function Comparison({ view = "board" }: { view?: keyof typeof views }) {
  const { file, label, before: original, after: redesigned } = views[view];
  const [before, setBefore] = useState(view === "board" ? 43 : 32);
  return (
    <figure className="dk-comparison">
      <div className="dk-comparison-stage">
        <Artwork
          src={`/images/portfolio/brokerengine/${file}-after.avif`}
          alt={redesigned}
          width={3200}
          height={1920}
          sizes="(max-width:1550px) 88vw, 1320px"
          loading={view === "board" ? "eager" : "lazy"}
        />
        <Artwork
          className="dk-before"
          src={`/images/portfolio/brokerengine/${file}-before.avif`}
          alt={original}
          width={3200}
          height={1920}
          sizes="(max-width:1550px) 88vw, 1320px"
          loading={view === "board" ? "eager" : "lazy"}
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
          aria-label={"Compare the original and redesigned " + label}
          aria-valuetext={before + "% before, " + (100 - before) + "% after"}
        />
      </div>
      <figcaption>
        <span>Drag the divider or choose a view.</span>
        <div role="group" aria-label={"BrokerEngine " + label}>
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
