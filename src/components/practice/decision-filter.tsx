"use client";
import { type ReactNode, useState, useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";

type Props = { items: { id: string; topic: string; card: ReactNode }[]; categories: Record<string, string> };
export function DecisionFilter({ items, categories }: Props) {
  const ready = useHydrated();
  const [choice, change] = useState("all");
  const visible = items.filter((i) => choice === "all" || i.topic === choice);
  useEffect(() => {
    const sync = () => {
      const topic = location.hash.replace(/^#topic-/, "");
      change(Object.hasOwn(categories, topic) ? topic : "all");
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [categories]);
  function choose(key: string) {
    if (key === choice) return;
    change(key);
    const target = location.pathname + location.search + (key === "all" ? "" : "#topic-" + key);
    history.pushState(null, "", target);
  }
  return (
    <>
      <div className="dk-decision-bar">
        <div className="dk-decision-topics" role="group" aria-label="Filter design decisions">
          {Object.entries({ all: "All", ...categories }).map(([key, title]) => (
            <button
              disabled={!ready}
              type="button"
              key={key}
              aria-pressed={choice === key}
              onClick={() => choose(key)}
            >
              {title}
            </button>
          ))}
        </div>
        <p className="dk-kicker" role="status" aria-live="polite" aria-atomic="true">
          {visible.length} {visible.length === 1 ? "decision" : "decisions"}
        </p>
      </div>
      <ul className="dk-decision-tiles">
        {visible.map((i) => (
          <li key={i.id}>{i.card}</li>
        ))}
      </ul>
    </>
  );
}
