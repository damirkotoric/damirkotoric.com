"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DetailLink } from "./detail-link";
import { FilmPoster } from "./film-poster";
import { films, programme } from "@/data/films";
import { useHydrated } from "@/hooks/use-hydrated";

/** Changing the programme cover only loads a still. Even on a fast connection,
 * no player or competing soundtrack is created until someone picks a film. */
export function FeaturedFilm({ lazy = false }: { lazy?: boolean }) {
  const ready = useHydrated();
  const [position, set] = useState(0);
  const [swipe, move] = useState(1);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const id = programme[position];
  const movie = films[id];
  function step(dir: number) {
    move(dir);
    set((n) => (programme.length + n + dir) % programme.length);
  }
  return (
    <section
      className="dk-featured-film"
      aria-label="Design videos"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(e) => {
        const point = e.touches[0];
        origin.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const point = e.changedTouches[0];
        const from = origin.current;
        origin.current = null;
        if (from && Math.abs(point.clientX - from.x) > Math.max(47, Math.abs(point.clientY - from.y) * 1.8)) {
          step(point.clientX < from.x ? 1 : -1);
        }
      }}
    >
      <FilmPoster lazy={lazy} id={id} from={swipe > 0 ? "right" : "left"} />
      <div className="dk-featured-control">
        <DetailLink detail={id} className="dk-featured-caption" aria-live="polite" aria-atomic="true">
          <strong>{movie.project}</strong>
          <span className="sr-only">{movie.title}</span>
          <span aria-hidden="true"> · </span>Read the decision
        </DetailLink>
        {ready && (
          <div>
            <span className="dk-line-count">
              {position + 1} <span>/</span> {programme.length}
            </span>
            <button aria-label="Previous video cover" type="button" onClick={() => step(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button aria-label="Next video cover" type="button" onClick={() => step(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
