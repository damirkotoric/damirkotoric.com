"use client";

import { ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Artwork } from "./artwork";

type Props = { youtubeId: string; title: string; poster: string; eager?: boolean };

export function ProjectFilm({ youtubeId, title, poster, eager = true }: Props) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!playing) return;
    const dialog = player.current?.closest("dialog");
    function stop() { setPlaying(false); }
    dialog?.addEventListener("close", stop);
    player.current?.focus({ preventScroll: true });
    return () => dialog?.removeEventListener("close", stop);
  }, [playing]);
  const url = "https://www.youtube.com/watch?v=" + youtubeId;

  // The poster works as a normal link without JS. Only contact YouTube on play.
  if (!playing) return (
    <a
      className="dk-project-film"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={"Play " + title + " on YouTube"}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        setPlaying(true);
      }}
    >
      <Artwork src={poster} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} fill />
      <span><Play fill="currentColor" aria-hidden="true" /></span>
    </a>
  );

  return (
    <figure className="dk-project-player">
      <iframe
        className="dk-project-film"
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        ref={player}
      />
      <figcaption>
        <a href={url} target="_blank" rel="noopener noreferrer">
          Watch on YouTube <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
