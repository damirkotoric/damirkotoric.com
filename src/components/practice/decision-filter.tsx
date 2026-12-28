"use client";
import { type ReactNode, useState, useEffect } from "react";
import { ArrowDown, ChevronDown } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";

export function BrowseDecisions() {
  return (
    <a
      href="#library"
      className="dk-text-link"
      onClick={event => {
        if (!location.hash.match(/^#(project|topic)-/) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const bar = document.getElementById("library");
        bar?.focus({ preventScroll: true });
        bar?.scrollIntoView();
      }}
    >
      Browse by topic or project <ArrowDown />
    </a>
  );
}

type Props = { items: { id: string; topic: string; project: string; projectName: string; card: ReactNode }[]; categories: Record<string, string> };
export function DecisionFilter({ items, categories }: Props) {
  const ready = useHydrated();
  const [choice, change] = useState("all");
  const projects = new Map(items.map(i => [i.project, i.projectName]));
  const project = choice.startsWith("project-") ? choice.slice(8) : "";
  const visible = items.filter(i => choice === "all" || i.topic === choice || i.project === project);
  useEffect(() => {
    let frame: number;
    const sync = () => {
      const topic = location.hash.replace(/^#(topic-)?/, "");
      const valid = Object.hasOwn(categories, topic) || items.some(i => topic === "project-" + i.project);
      change(valid ? topic : "all");
      cancelAnimationFrame(frame);
      if (valid && window.scrollY < 2) {
        frame = requestAnimationFrame(() => document.getElementById("library")?.scrollIntoView({ behavior: "instant" }));
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [categories, items]);
  function choose(key: string) {
    if (key === choice) return;
    change(key);
    const hash = key.startsWith("project-") ? "#" + key : "#topic-" + key;
    const target = location.pathname + location.search + (key === "all" ? "" : hash);
    history.pushState(null, "", target);
  }
  return (
    <>
      <div id="library" tabIndex={-1} className="dk-decision-bar">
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
          <label className="dk-by-project" data-selected={!!project}>
            {projects.get(project) ?? "Project"} <ChevronDown size={16} aria-hidden="true" />
            <select
              aria-label="Filter by project"
              value={project}
              disabled={!ready}
              onChange={e => choose(e.target.value ? "project-" + e.target.value : "all")}
            >
              <option value="">All projects</option>
              {[...projects].sort((a, b) => a[1].localeCompare(b[1], "en")).map(([id, name]) =>
                <option key={id} value={id}>{name}</option>
              )}
            </select>
          </label>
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
