import { Play } from "lucide-react";
import { artSet } from "@/lib/art";
import { filmAsset, films, filmSource, filmTime, type FilmId } from "@/data/films";

/** Keep one still on the page until the viewer requests playback. */
export function FilmPoster({ id, from, lazy = false }: { id: FilmId; from?: "right" | "left"; lazy?: boolean }) {
  const movie = films[id];
  const cover = filmAsset(id, "poster.jpg");
  return (
    <a
      href={filmSource(id)}
      data-film-play={id}
      className="dk-featured-play"
      aria-label={"Watch video. " + movie.title + " " + Math.round(movie.duration) + " seconds"}
      aria-haspopup="dialog"
    >
      {/* Sizes are generated together with the other static artwork. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cover}
        srcSet={artSet(cover)}
        alt=""
        width={1600}
        height={900}
        loading={lazy ? "lazy" : "eager"}
        fetchPriority={lazy ? "auto" : "high"}
        sizes="(max-width: 860px) 90vw, (max-width: 1550px) 48vw, 762px"
        key={id}
        data-from={from}
        draggable={false}
      />
      <span className="dk-watch dk-watch-hero">
        <span className="dk-watch-icon" aria-hidden="true">
          <Play size={14} fill="currentColor" />
        </span>
        <span>Watch video</span>
        <span className="dk-time">{filmTime(movie.duration)}</span>
      </span>
    </a>
  );
}
