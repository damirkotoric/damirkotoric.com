"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import "./page-index.css";

type Stop = { target: HTMLElement; label: string };

function sections(main: HTMLElement): Stop[] {
  const result: Stop[] = [];
  for (const target of main.querySelectorAll<HTMLElement>(
    ".dk-pagehead h1, .dk-chapter-copy > h2, .dk-prose > h2, #tour, #decisions, .dk-appendix > summary",
  )) {
    if (target.closest(".dk-gallery-part")) continue;
    const label = target.matches("h1") ? "Overview"
      : target.matches("summary") ? "Project gallery"
      : target.id === "tour" ? "Product tour"
      : target.id === "decisions" ? "Design decisions"
      : target.textContent.trim();
    if (label) result.push({ target, label });
  }
  return result;
}

export function PageIndex({ name }: { name?: string }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [current, setCurrent] = useState(0);
  const label = name ? (name.length > 18 ? "Explore project" : "Explore " + name) : "In this article";

  // Keep the current chapter in view even in long articles and short landscape viewports.
  useLayoutEffect(() => {
    const panel = menu.current!;
    const active = panel.querySelector<HTMLElement>("[aria-current]");
    if (active) panel.scrollTop = active.offsetTop - (panel.clientHeight - active.offsetHeight) / 2;
  }, [stops]);

  useEffect(() => {
    const bar = root.current!;
    const panel = menu.current!;
    const main = bar.closest("main")!;
    const head = bar.closest("header")!;
    const end = main.querySelector(".dk-study, .dk-article, .dk-product-decisions");
    if (!end || !panel.showPopover) return;

    const items = sections(main);
    if (items.length < 2) return;
    let idle: number;
    const update = () => {
      const visible = head.getBoundingClientRect().bottom < innerHeight * 0.35 &&
        end.getBoundingClientRect().bottom > innerHeight - 60;
      const open = panel.matches(":popover-open");
      clearTimeout(idle);
      bar.hidden = !visible;
      if (!visible) {
        if (open) panel.hidePopover();
        return;
      }

      bar.removeAttribute("data-idle");
      if (open) {
        const index = items.findLastIndex(({ target }) => target.getBoundingClientRect().top <= innerHeight * 0.32);
        setCurrent(Math.max(0, index));
      } else {
        idle = window.setTimeout(() => bar.setAttribute("data-idle", ""), 2800);
      }
    };
    function toggle() {
      setStops(panel.matches(":popover-open") ? items : []);
      update();
    }
    panel.addEventListener("toggle", toggle);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const resize = new ResizeObserver(update);
    resize.observe(main);
    update();
    return () => {
      clearTimeout(idle);
      panel.removeEventListener("toggle", toggle);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      resize.disconnect();
    };
  }, []);

  function jump(target: HTMLElement) {
    menu.current!.hidePopover();
    if (target.parentElement instanceof HTMLDetailsElement) target.parentElement.open = true;
    if (!target.matches("summary")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    target.scrollIntoView({ behavior });
  }

  return (
    <div className="dk-index" ref={root} hidden>
      <button className="dk-index-toggle" type="button" popoverTarget={id}>
        <span>{label}</span>
        <Plus aria-hidden="true" strokeWidth={2.5} />
      </button>
      <nav ref={menu} id={id} popover="auto" aria-label={label}>
        {stops.map(({ target, label }, i) => (
          <button
            key={i}
            type="button"
            aria-current={i === current ? "location" : undefined}
            onClick={() => jump(target)}
          >
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
