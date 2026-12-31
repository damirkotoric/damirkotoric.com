import { Play } from "lucide-react";
import { films, filmPath, filmTime, filmSource, type FilmId } from "@/data/films";

/** A normal link to a self-hosted movie is the fallback before hydration and
 * when scripting is unavailable. The shared player enhances unmodified clicks. */
export function Watch({
  slug,
  variant = "line",
  anchor = false,
}: {
  slug: FilmId;
  variant?: "line" | "badge" | "hero" | "reel" | "solid";
  anchor?: boolean;
}) {
  const film = films[slug];
  const reel = variant === "reel";
  if (variant === "badge") {
    return (
      <span className="dk-watch dk-watch-badge" aria-hidden="true">
        <span className="dk-watch-icon"><Play size={13} fill="currentColor" /></span>
        <span className="dk-time">{filmTime(film.duration)}</span>
      </span>
    );
  }
  return (
    <a
      id={anchor ? filmPath(slug).split("#")[1] : undefined}
      className={"dk-watch dk-watch-" + variant}
      href={filmSource(slug)}
      data-film-play={slug}
      aria-label={
        (reel ? "Watch reel " : "Watch video ") + filmTime(film.duration) + (reel ? "" : ". " + film.title)
      }
      aria-haspopup="dialog"
    >
      <span className="dk-watch-icon" aria-hidden="true">
        <Play size={reel ? 12 : 13} strokeWidth={1.8} fill="currentColor" />
      </span>
      <span>{reel ? "Watch reel" : "Watch video"}</span>{" "}
      <span className="dk-time">{filmTime(film.duration)}</span>
    </a>
  );
}

export function Showreel({ anchor = false }: { anchor?: boolean }) {
  return <Watch variant="reel" slug="reel" anchor={anchor} />;
}
