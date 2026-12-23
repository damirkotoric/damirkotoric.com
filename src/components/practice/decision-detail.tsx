import { EraNote } from "@/components/practice/era-note";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import Link from "@/components/route-link";
import { decisionFor, topics, type EssayKey } from "@/data/decisions";
import { filmAsset, films, filmSource, filmTime, hasFilm } from "@/data/films";
import { useDemoPlayback } from "@/hooks/use-demo-playback";
import { track } from "@/lib/analytics";
import { watchPlayback } from "@/lib/playback";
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
    "Jump from 12:00 to 38:00 by mistake and Undo starts you at 11:58. Those two familiar seconds let you recognise the sentence before it carries on.",
    "two familiar seconds",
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
    "Some travellers tapped Pay expecting one last review. A successful tap hid the misunderstanding. I linked the finding to the moment in the recording when they told us what they expected.",
    "one last review",
  ],
  "evidence-in-ai-reviews": [
    "Why does the AI suggest a garden room? I put the original review one tap away so you can check what the guest actually heard.",
    "original review",
  ],
  "filters-in-a-busy-workflow": [
    "Brokers switch between a deal board and a task list. I gave both filter panels the same grammar. The field sits on the left, its value on the right. Any means the field isn’t filtering anything.",
    "the same grammar",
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
    "An Arabic reader starts on the right. The reading order and navigation arrows need to follow. The archive’s photographs stay exactly as they are, so the material itself remains faithful to the original.",
    "photographs stay",
  ],
  "ar-inside-a-tomb": [
    "We tried the prototype inside the tomb at Giza. I used the carving itself as a reference, so visitors could hold up a phone to compare the stone with a reconstruction of its original colours.",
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
        <p className="dk-decision-by">{project} · {topics[d.topic]}</p>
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
          <Link replace href={id ? detail.href : detail.href.split("#")[0]} className="dk-text-link">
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
            alt=""
            sizes="(max-width: 760px) 90vw, 430px"
            loading="eager"
          />
        )}
      </div>
    </article>
  );
}
