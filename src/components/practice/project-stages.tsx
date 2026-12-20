"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { useHydrated } from "@/hooks/use-hydrated";

const labels = ["Audit", "Prototype", "Build"];

export function ProjectStages({ initial, children }: { initial: number; children: ReactNode[] }) {
  const [current, setCurrent] = useState(initial);
  const ready = useHydrated();
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  return (
    <div className="dk-project-stages">
      {ready && (
        <div className="dk-stage-switch" ref={ref} role="tablist" aria-label="Sample project updates">
          {labels.map((label, i) => (
            <button
              type="button"
              role="tab"
              key={label}
              id={id + "-tab" + i}
              aria-controls={id + "-panel" + i}
              aria-selected={current === i}
              tabIndex={current === i ? 0 : -1}
              onClick={() => setCurrent(i)}
              onKeyDown={(e) => {
                const len = labels.length;
                const next = { ArrowRight: (i + 1) % len, ArrowLeft: (i + len - 1) % len, Home: 0, End: len - 1 }[e.key];
                if (next === undefined) return;
                e.preventDefault();
                setCurrent(next);
                ref.current?.querySelectorAll("button")[next]?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="dk-stage-stack">
        {children.map((child, i) => (
          <div
            key={labels[i]}
            id={id + "-panel" + i}
            role={ready ? "tabpanel" : undefined}
            aria-labelledby={ready ? id + "-tab" + i : undefined}
            aria-hidden={current !== i}
            inert={current !== i}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
