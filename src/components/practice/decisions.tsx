import { NotePreview } from "./note-preview";
import { ClaimMessages } from "./claim-messages";
import { Heading } from "@/components/practice/heading";
import type { ReactNode } from "react";
import { DetailLink } from "./detail-link";
import { ArrowRight, Plus } from "lucide-react";
import Link from "@/components/route-link";
import { getImageDimensions } from "@/lib/image-dimensions";
import { ZoomImage } from "./zoom";
import { Artwork } from "@/components/practice/artwork";
import {
  decisionList,
  decisionsForProject,
  decisionFor,
  topics,
  type Decision,
  type DecisionKey,
} from "@/data/decisions";
import { projectLabel, decisionPath } from "@/lib/decision-links";
import { films, filmTime, hasFilm } from "@/data/films";
import { Watch } from "./watch";
import { Listening } from "./listening";
import { DecisionFilter } from "./decision-filter";
import { CraftLink } from "./craft-link";

const decisionSizes = {
  strip: "(max-width: 760px) 30vw, (max-width: 1550px) 28vw, 438px",
  index: "(max-width: 590px) 90vw, (max-width: 920px) 43vw, (max-width: 1550px) 28vw, 438px",
  project: "(max-width: 760px) 90vw, (max-width: 1550px) 36vw, 566px",
};
function DecisionArt({
  d,
  eager = false,
  format = "project",
}: {
  d: Decision;
  eager?: boolean;
  format?: keyof typeof decisionSizes;
}) {
  if (d.slug === "the-last-collectible") {
    return <span className="dk-decision-art"><ClaimMessages decorative={format !== "project"} /></span>;
  }
  const preview = (
    <NotePreview decision={d} alt={format === "project" ? d.artAlt ?? "" : ""} eager={eager}>
      <Artwork
        src={"/images/decisions/" + d.slug + ".jpg"}
        width={840}
        height={560}
        alt={format === "project" ? d.artAlt ?? "" : ""}
        sizes={decisionSizes[format]}
        fetchPriority={eager ? "auto" : "low"}
        loading={eager ? "eager" : "lazy"}
      />
    </NotePreview>
  );
  if (format !== "project" || !d.original) {
    return (
      <span className="dk-decision-art">
        {preview}
        {format !== "project" && hasFilm(d.slug) && <Watch variant="badge" slug={d.slug} />}
      </span>
    );
  }
  const dimensions = getImageDimensions(d.original);
  if (!dimensions) throw new Error("Missing decision screenshot " + d.original);
  return <ZoomImage src={d.original} alt={d.artAlt ?? d.title} {...dimensions} preview={preview} />;
}

export function DecisionCard({
  d,
  level = "h3",
  eager = false,
}: {
  d: Decision;
  level?: "h2" | "h3";
  eager?: boolean;
}) {
  const Heading = level;
  const project = projectLabel(d.project);
  const film = hasFilm(d.slug) ? films[d.slug] : undefined;
  return (
    <DetailLink
      playFilm={!!film}
      detail={d.slug}
      project={project}
      href={decisionPath(d)}
      aria-label={film ? `Watch video, ${filmTime(film.duration)}. ${project}. ${d.title}` : undefined}
      className="dk-decision-card"
    >
      <DecisionArt d={d} eager={eager} format={level === "h2" ? "index" : "strip"} />
      <span className="dk-decision-by">{project}</span>
      <Heading>
        {d.title}
        {!film && <Plus aria-hidden="true" />}
      </Heading>
    </DetailLink>
  );
}
export function DecisionIndex() {
  return (
    <DecisionFilter
      categories={topics}
      items={decisionList.map((d, i) => ({
        id: d.slug,
        topic: d.topic,
        project: d.project,
        projectName: projectLabel(d.project),
        card: <DecisionCard d={d} level="h2" eager={i < 3} />,
      }))}
    />
  );
}
export function DecisionStrip({ ids }: { ids: DecisionKey[] }) {
  return (
    <ul className="dk-decision-tiles">
      {ids.map((id) => (
        <li key={id}>
          <DecisionCard d={decisionFor(id)!} />
        </li>
      ))}
    </ul>
  );
}
export function DecisionTitle({ simple = false }: { simple?: boolean }) {
  return (
    <div className="dk-section-head">
      <Heading as="h2">Design decisions</Heading>
      <Link nearby href={simple ? "/decisions" : "/decisions#library"} className="dk-text-link">
        {simple ? "All design decisions" : "Browse decisions across projects"} <ArrowRight />
      </Link>
    </div>
  );
}
export function HomeDecisions() {
  return (
    <section className="dk-wrap dk-feature-decisions" id="decisions" aria-label="Design decisions">
      <DecisionTitle />
      <Listening feature />
      <DecisionStrip ids={["camera-permission", "three-platforms-two-variants", "evidence-in-ai-reviews"]} />
      <CraftLink />
    </section>
  );
}

export function ProjectDecisions({
  project,
  exhibits,
  introduced,
}: {
  project: string;
  exhibits?: Partial<Record<DecisionKey, ReactNode>>;
  introduced?: DecisionKey;
}) {
  const set = decisionsForProject(project).filter((d) => d.slug !== introduced);
  if (!set.length) return null;
  return (
    <section className="dk-project-decisions" id="decisions" aria-label="Design decisions">
      <DecisionTitle />
      <div className="dk-decision-list">
        {set.map((d) =>
          exhibits?.[d.slug] ? (
            <article
              className="dk-illustrated-note"
              id={"decision-" + d.slug}
              key={d.slug}
              aria-labelledby={"label-" + d.slug}
            >
              <div className="dk-decision-row dk-short-note">
                <h3 id={"label-" + d.slug}>{d.title}</h3>
                <p>{d.note || d.summary}</p>
              </div>
              {exhibits[d.slug]}
            </article>
          ) : (
            <article
              key={d.slug}
              id={"decision-" + d.slug}
              className={"dk-decision-row" + (d.note ? " dk-short-note" : "")}
              aria-labelledby={"label-" + d.slug}
            >
              <DecisionArt d={d} />
              <div>
                <h3 id={"label-" + d.slug}>{d.title}</h3>
                <p>{d.slug === "undo-audiobook-skips"
                  ? "Listen for “my father” in the opening line of The Great Gatsby. After an accidental skip, you’ll hear those words again. That’s how you know you’re back in the right place."
                  : d.note || d.summary}</p>
                {!d.note && (
                  <div className="dk-decision-actions">
                    {hasFilm(d.slug) && <Watch variant="solid" slug={d.slug} />}
                    <Link
                      nearby
                      href={decisionPath(d)}
                      className="dk-text-link"
                      aria-label={"Read the decision. " + d.title}
                    >
                      Read the decision <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
