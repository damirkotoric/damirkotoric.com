import { NotePreview } from "./note-preview";
import { CopyLink } from "./copy-link";
import { EraNote } from "@/components/practice/era-note";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "@/components/route-link";
import { decisionFor, type Decision } from "@/data/decisions";
import { Artwork } from "./artwork";
import type { Detail } from "./detail-link";
import { WatchBookmark } from "./watch-bookmark";

function NoteImage({ decision }: { decision: Decision }) {
  const alt = decision.artAlt ?? decision.title;
  const preview = (
    <Artwork src={"/images/decisions/" + decision.slug + ".jpg"} alt={alt} loading="eager"
      sizes="(max-width: 760px) 90vw, 430px" />
  );
  if (!decision.original) return preview;
  return (
    <div className="dk-note-image">
      <div className="dk-note-crop">
        <NotePreview decision={decision} alt={alt} eager>{preview}</NotePreview>
      </div>
      <a href={decision.original} target="_blank" rel="noopener noreferrer" className="dk-text-link">
        View full design <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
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
