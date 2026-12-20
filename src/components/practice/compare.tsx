"use client";

import { Artwork } from "@/components/practice/artwork";
import { ChevronsLeftRight } from "lucide-react";
import { useState } from "react";

export function Comparison() {
  const [before, setBefore] = useState(43);
  return (
    <figure className="dk-comparison">
      <div className="dk-comparison-stage">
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
      <figcaption>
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
