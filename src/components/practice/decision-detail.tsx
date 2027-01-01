import { NotePreview } from "./note-preview";
import { useRef, useState } from "react";
import { CopyLink } from "./copy-link";
import { EraNote } from "@/components/practice/era-note";
import { ArrowRight, Maximize2, Minimize2 } from "lucide-react";
import Link from "@/components/route-link";
import { decisionFor, type Decision } from "@/data/decisions";
import { Artwork } from "./artwork";
import type { Detail } from "./detail-link";
import { WatchBookmark } from "./watch-bookmark";

// Keep the original design in this sheet. The card art shows the part to look for.
function NoteImage({ decision }: { decision: Decision }) {
  const [view, setView] = useState<"preview" | "detail" | "screen">("preview");
  const [large, setLarge] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const preview = "/images/decisions/" + decision.slug + ".jpg";
  if (!decision.original) {
    return <Artwork src={preview} alt={decision.artAlt ?? ""} width={840} height={560} sizes="(max-width:760px) 90vw, 430px" loading="eager" />;
  }
  const expanded = view !== "preview";
  const original = view === "screen";
  function position(x: number, y: number) {
    requestAnimationFrame(() => {
      const area = frame.current;
      if (!area) return;
      area.scrollTo(x * area.scrollWidth - area.clientWidth / 2, y * area.scrollHeight - area.clientHeight / 2);
      area.closest("figure")?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }
  function show(next: typeof view, x = 0.5, y = 0.5) {
    setView(next);
    // In one column the preview already fills the sheet. Zoom on the first tap.
    const zoom = next === "detail" && window.matchMedia("(max-width: 799px)").matches;
    setLarge(zoom);
    position(zoom ? x : 0, zoom ? y : 0);
  }
  return (
    <figure className="dk-note-image" data-expanded={expanded}>
      <figcaption className="sr-only" id={"note-art-" + decision.slug}>
        {decision.artAlt ?? decision.title}
      </figcaption>
      <div className="dk-note-crop" ref={frame} data-large={large} data-original={original}
        role={large ? "region" : undefined} aria-label={large ? "Scrollable design" : undefined}
        tabIndex={large ? 0 : undefined}>
        <button type="button"
          aria-label={!expanded ? "Enlarge detail" : large ? "Fit to window" : "Zoom in"}
          aria-describedby={"note-art-" + decision.slug}
          onClick={event => {
            const box = event.currentTarget.getBoundingClientRect();
            const x = event.detail ? (event.clientX - box.left) / box.width : 0.5;
            const y = event.detail ? (event.clientY - box.top) / box.height : 0.5;
            if (!expanded) return show("detail", x, y);
            if (large && !original && window.matchMedia("(max-width: 799px)").matches) return show("preview");
            setLarge(!large);
            position(large ? 0 : x, large ? 0 : y);
          }}>
          {original ? (
            <Artwork src={decision.original} alt="" loading="eager" />
          ) : (
            <NotePreview decision={decision} alt="" eager>
              <Artwork src={preview} alt="" loading="eager" sizes={large ? "1500px" : expanded ? "900px" : "430px"} />
            </NotePreview>
          )}
        </button>
      </div>
      {large && <p className="dk-note-hint">Scroll to see more. Select the image to zoom out.</p>}
      <div className="dk-note-tools">
        <button type="button" onClick={() => show(expanded ? "preview" : "detail")}>
          {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {expanded ? "Back to note" : "Enlarge detail"}
        </button>
        <button type="button" onClick={() => show(original ? "detail" : "screen")}>
          {original ? "Show detail" : "Full design"}
        </button>
      </div>
    </figure>
  );
}

export default function DecisionDetail({ detail }: { detail: Detail }) {
  const d = decisionFor(detail.id);
  // Only notes open this sheet. A restored tab may predate a move to Craft.
  if (!d?.note) {
    return (
      <p id="detail-title">
        <Link replace href={detail.href} className="dk-text-link">
          Open {detail.project ?? "the project"} <ArrowRight />
        </Link>
      </p>
    );
  }
  const project = detail.project;
  const demo = d.slug === "watch-bookmark";
  return (
    <article className="dk-detail-story" data-layout={demo ? "demo" : "note"}>
      <header>
        {project && <p className="dk-decision-by">{project}</p>}
        <h2 id="detail-title">{d.title}</h2>
      </header>
      <div className="dk-detail-copy">
        <p className="dk-detail-lead">{d.note}</p>
        {d.era && <EraNote id={d.era} />}
        <div className="dk-actions">
          <Link replace href={detail.href.split("#")[0]} className="dk-text-link">
            {project ? "Explore " + project : "View project"} <ArrowRight aria-hidden="true" />
          </Link>
          <CopyLink path={detail.href} label="Design decision link" />
        </div>
      </div>
      <div className="dk-detail-visual">
        {demo ? <WatchBookmark /> : <NoteImage decision={d} />}
      </div>
    </article>
  );
}
