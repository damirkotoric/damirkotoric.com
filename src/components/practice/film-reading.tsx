import { Download, ArrowUpRight, Play } from "lucide-react";
import Link from "@/components/route-link";
import { chapters, filmAsset, filmTime, type FilmId } from "@/data/films";
import text from "@/data/film-text.json";

/** Loaded in the player only on request. A separate server-rendered copy is
 * available in the article, and every film also has a plain text version. */
export function FilmReading({ slug }: { slug: FilmId }) {
  const copy = text[slug];
  return (
    <div className="dk-film-reading">
      {copy.text.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h3>On screen</h3>
      <p>{copy.visual}</p>
      <h3>Credits</h3>
      <p>{copy.credit}</p>
      <a href={filmAsset(slug, "transcript.txt")} download={slug + ".txt"}>
        <Download size={16} aria-hidden="true" /> Download transcript (.txt)
      </a>
    </div>
  );
}

export function Chapters({
  current,
  play,
  close,
  replace,
}: {
  current: number;
  play: (time: number) => void;
  close: () => void;
  replace: boolean;
}) {
  return (
    <ol className="dk-reel-chapters">
      {chapters.map(({ time, label, href }, i) => (
        <li key={time} aria-current={current === i ? "step" : undefined}>
          <button type="button" onClick={() => play(time)} aria-label={"Play " + label + " at " + filmTime(time)}>
            <Play size={14} fill="currentColor" />
            {filmTime(time)}
          </button>
          <Link href={href} replace={replace} onNavigate={close}>
            {label} <ArrowUpRight size={20} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
