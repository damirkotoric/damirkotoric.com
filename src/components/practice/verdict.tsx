"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// The server renders the finished verdict. Play the reveal once, as the card
// comes into view, keeping the score readable with reduced motion or no JS.
export function Verdict({ score, children }: { score: number; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = card.current;
    if (!node || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      node.dataset.reveal = "";
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="dk-stay-verdict" ref={card} style={{ "--dk-score": score } as CSSProperties}>
      {children}
    </div>
  );
}
