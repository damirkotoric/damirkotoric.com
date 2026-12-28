import { useRef, useState } from "react";
import { ClaimMessages } from "./claim-messages";
import { CopyLink } from "./copy-link";
import { EraNote } from "@/components/practice/era-note";
import { ArrowRight, Maximize2, Minimize2 } from "lucide-react";
import Link from "@/components/route-link";
import { decisionFor, type Decision, type EssayKey } from "@/data/decisions";
import { films, hasFilm } from "@/data/films";
import { Artwork } from "./artwork";
import type { Detail } from "./detail-link";
import { Exhibit } from "./exhibit";
import { MarkedLead } from "./marked-lead";
import { WatchBookmark } from "./watch-bookmark";
import { OutfitCheck } from "./outfit-check";

// Give each short read a conclusion. The longer essays keep the evidence,
// original design files and trade-offs at their own permanent addresses.
const explanations: Record<EssayKey, [string, string]> = {
  "undo-audiobook-skips": [
    "Scrub from 12:00 to 38:00 by mistake and Undo takes you to 11:58. I replay those two seconds so you recognise the sentence and can follow what comes next.",
    "recognise the sentence",
  ],
  "camera-permission": [
    "I let visitors see a painting come to life before the museum guide asks for camera access. By the time the permission prompt appears, they know what the camera will do.",
    "before",
  ],
  "three-platforms-two-variants": [
    "I shared the Claim button across web and Android. In the iPhone concept, I gave it the shape and icons people knew from iOS.",
    "shared the Claim button",
  ],
  "testing-the-pay-button": [
    "Some travellers tapped Pay expecting one last review. I linked the team to those moments in the recordings. Next time I’d ask what they expect before they tap.",
    "one last review",
  ],
  "evidence-in-ai-reviews": [
    "Why does the AI suggest a garden room? I put the original review one tap away so you can check what the guest actually heard.",
    "original review",
  ],
  "filters-in-a-busy-workflow": [
    "A broker filters the list, takes a call and comes back. Where did the other tasks go? I marked each active filter with a blue dot and put the total beside Clear.",
    "a blue dot",
  ],
  "one-sign-in-flow": [
    "People know their email address. They might have forgotten whether they signed up. I gave everyone the same starting point and let Nametag work out who needed onboarding.",
    "the same starting point",
  ],
  "semantic-colours": [
    "An editor asks for a darker Publish button. Should the links in every article change too? I named colours by what they do so the team could change one without touching the other.",
    "what they do",
  ],
  "percentage-points": [
    "Picture 100 people in each country. In Indonesia, 57 volunteered. In New Zealand, 37 did. I marked the gap on the chart so you can see those 20 extra volunteers at a glance.",
    "20 extra volunteers",
  ],
  "after-the-last-entry": [
    "A countdown hitting zero tells you entries have closed. The winner may still be unknown. I designed a separate state for the draw so a late visitor and an entrant both know what happens next.",
    "a separate state",
  ],
  "tree-test-or-first-click": [
    "I tested the navigation labels on their own, then watched where people clicked on the homepage. That helped me tell an unfamiliar word from a useful link people simply couldn’t see.",
    "labels on their own",
  ],
  "right-to-left-layouts": [
    "Imagine showing a colleague the doorway on the left of a monastery photo. You’re browsing the Orpheus archive in English. They’re reading in Arabic. The navigation follows each reader’s language, but you can both point to the same doorway.",
    "navigation follows each reader’s language",
  ],
  "ar-inside-a-tomb": [
    "I wanted visitors to be able to compare the reconstruction with the stone in front of them. We tested the overlay inside the tomb at Giza, where they’d actually use it.",
    "inside the tomb",
  ],
};

function Example({ id }: { id: EssayKey }) {
  if (id === "ar-inside-a-tomb") {
    return (
      <Artwork
        src="/images/portfolio/harvard/giza-hero.avif"
        alt="The phone overlays reconstructed colours on carvings inside a tomb at Giza."
        sizes="(max-width: 920px) 90vw, 820px"
        loading="eager"
      />
    );
  }
  return <Exhibit slug={id} />;
}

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
          <Artwork key={original ? "original" : "crop"} src={original ? decision.original : preview}
            alt=""
            loading="eager" sizes={large ? "1500px" : expanded ? "900px" : "430px"} />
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
  if (!d) return null;
  const id = hasFilm(d.slug) ? d.slug : undefined;
  const project = detail.project ?? (id && films[id].project);
  const demo = d.slug === "the-cost-of-a-good-photo" ? <OutfitCheck />
    : d.slug === "watch-bookmark" ? <WatchBookmark /> : null;
  const [text, phrase] = id ? explanations[id] : [d.note ?? d.summary, undefined];

  return (
    <article className="dk-detail-story" data-layout={id || demo ? "demo" : "note"}>
      <header>
        {project && <p className="dk-decision-by">{project}</p>}
        <h2 id="detail-title">{d.title}</h2>
      </header>
      <div className="dk-detail-copy">
        <p className="dk-detail-lead"><MarkedLead text={text} phrase={phrase} /></p>
        {d.era && <EraNote id={d.era} />}
        <div className="dk-actions">
          <Link replace href={id ? detail.href : detail.href.split("#")[0]} className="dk-text-link">
            {id ? "Full story" : project ? "Explore " + project : "View project"} <ArrowRight aria-hidden="true" />
          </Link>
          <CopyLink path={detail.href} label="Design decision link" />
        </div>
      </div>
      <div className="dk-detail-visual">
        {id ? (
          <Example id={id} />
        ) : d.slug === "the-last-collectible" ? <ClaimMessages /> : demo ?? <NoteImage decision={d} />}
      </div>
    </article>
  );
}
