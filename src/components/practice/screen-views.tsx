"use client";

import { useState, type ReactNode } from "react";

// Keep the original presentation and let readers inspect each layer in place.
export function ScreenViews({ labels, children }: { labels: string[]; children: ReactNode[] }) {
  const [selected, select] = useState(0);
  return (
    <div className="dk-screen-views">
      <div role="group" className="dk-segments" aria-label="Choose a screen">
        {labels.map((label, index) => (
          <button key={label} type="button" aria-pressed={selected === index} onClick={() => select(index)}>
            {label}
          </button>
        ))}
      </div>
      {children.map((screen, index) => (
        <div key={labels[index]} hidden={selected !== index}>{screen}</div>
      ))}
    </div>
  );
}
