import { EraNote } from "@/components/practice/era-note";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import Link from "@/components/route-link";
import { decisionFor, type EssayKey } from "@/data/decisions";
import { filmAsset, films, filmSource, filmTime, hasFilm } from "@/data/films";
import { useDemoPlayback } from "@/hooks/use-demo-playback";
import { track } from "@/lib/analytics";
import { watchPlayback } from "@/lib/playback";
import { Artwork } from "./artwork";
import type { Detail } from "./detail-link";
import { FilterScreens } from "./filter-screens";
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
    "Two buttons can be the same purple today and need different colours tomorrow. I named colours by what they do, so changing a hover state leaves the rest of the palette alone.",
    "what they do",
  ],
  "percentage-points": [
    "From 37% to 57% is a 54% increase. Reverse the comparison and it’s a 35% decrease. I show the gap in percentage points because it stays at 20 whichever country you pick first.",
    "percentage points",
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
    "In Arabic, the arrow for the next item points left. I mirrored the controls and left the photographs alone. Flipping the whole screen would reverse any writing in the image.",
    "mirrored the controls",
  ],
  "ar-inside-a-tomb": [
    "I wanted visitors to be able to compare the reconstruction with the stone in front of them. We tested the overlay inside the tomb at Giza, where they’d actually use it.",
    "inside the tomb",
  ],
};

function Film({ id }: { id: EssayKey }) {
  const player = useRef<HTMLVideoElement>(null);
  useDemoPlayback(player);
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    video.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    const stopWatching = watchPlayback(video);
    return () => {
      stopWatching();
      if (!video.isConnected) {
        video.removeAttribute("src");
        video.load();
      }
    };
  }, []);
  return (
    <video
      ref={player}
      controls
      autoPlay
      playsInline
      data-demo-media=""
      src={filmSource(id)}
      poster={filmAsset(id, "poster.jpg")}
      aria-label={films[id].title}
      onPlay={() => track("film_played", { item: id })}
      onEnded={() => track("film_finished", { item: id })}
    >
      <track label="English" kind="captions" srcLang="en" src={filmAsset(id, "en.vtt")} />
    </video>
  );
}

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

export default function DecisionDetail({ detail }: { detail: Detail }) {
  const [watching, setWatching] = useState(detail.playFilm ?? false);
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
          {id && !(watching && id === "ar-inside-a-tomb") && (
            <button type="button" className="dk-watch dk-watch-solid" onClick={() => setWatching(!watching)}>
              {watching ? "Try the example" : (
                <>
                  <Play size={13} fill="currentColor" aria-hidden="true" /> Watch video
                  <span className="dk-time">{filmTime(films[id].duration)}</span>
                </>
              )}
            </button>
          )}
          <Link replace href={detail.href} className="dk-text-link">
            {id ? "Full story" : "View project"} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="dk-detail-visual">
        {id ? (
          watching ? <Film id={id} /> : <Example id={id} />
        ) : demo ?? (
          <Artwork
            src={"/images/decisions/" + d.slug + ".jpg"}
            width={840}
            height={560}
            alt={d.artAlt ?? ""}
            sizes="(max-width: 760px) 90vw, 430px"
            loading="eager"
          />
        )}
      </div>
      {id === "filters-in-a-busy-workflow" && <FilterScreens />}
    </article>
  );
}
