import { Heading } from "@/components/practice/heading";
import { extras } from "@/data/project-gallery";
import { MarkedLead } from "@/components/practice/marked-lead";
import { isPreview } from "@/lib/preview";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Breadcrumb, Frame } from "./practice/frame";
import { ProjectDecisions } from "./practice/decisions";
import { decisionsForProject } from "@/data/decisions";
import { Endorsement } from "./practice/quotes";
import { Comparison } from "./practice/compare";
import { Gallery, type Artifact } from "./practice/artifacts";
import { ProjectFilm } from "./practice/project-film";
import type { PortfolioProject } from "@/lib/portfolio-data";
import { stories } from "@/data/chapters";
import { cases } from "@/data/projects";
import { services } from "@/data/services";

function key({ src }: Artifact) {
  return src.split("/").pop()!.split(".")[0];
}

function ProjectStory({ project: p }: { project: PortfolioProject }) {
  const story = stories[p.slug];
  const edit = cases[p.slug];
  const images = p.sections.flatMap((block) => block.imageBlocks.flatMap((b) => b.images));
  const used = new Set(story ? [story.cover, ...story.chapters.flatMap((c) => c.plates.flat())] : []);
  const more = extras[p.slug];
  const groups = p.sections
    .map((section) => ({
      heading: section.heading,
      context: more?.notes[section.heading] ?? section.description,
      media: section.imageBlocks.flatMap((b) => b.images).filter((img) => !used.has(key(img))),
    }))
    .filter((g) => g.media.length);
  const count = groups.reduce((total, g) => total + g.media.length, 0);
  const select = (keys: string[]) =>
    keys.map((k) => images.find((i) => key(i) === k)).filter((v): v is Artifact => !!v);
  const dedication = p.slug === "oracy" || p.slug === "teaching-at-general-assembly";
  if (!story) {
    return (
      <>
        {p.coverFilm ? (
          <ProjectFilm {...p.coverFilm} poster={p.ogImage.src} />
        ) : (
          <Gallery images={[p.coverImage ?? p.ogImage]} eager />
        )}
        {p.sections.map((section, i) => (
          <div key={section.heading}>
            {dedication && i === p.sections.length - 1 && <ProjectDecisions project={p.slug} />}
            <section className="dk-chapter">
              <div className="dk-chapter-copy">
                <Heading as="h2">{section.heading}</Heading>
                <div>{section.description}</div>
              </div>
              {section.imageBlocks.map((block, index) => (
                <Gallery images={block.images} key={index} />
              ))}
            </section>
          </div>
        ))}
        {!dedication && <ProjectDecisions project={p.slug} />}
      </>
    );
  }
  return (
    <>
      {story.cover === "comparison" ? <Comparison /> : <Gallery images={select([story.cover])} eager />}
      {story.chapters.map((c) => (
        <section className="dk-chapter" key={c.title}>
          <div className="dk-chapter-copy">
            <Heading as="h2">{c.title}</Heading>
            <p>{c.copy}</p>
          </div>
          {c.plates.map((keys) => (
            <Gallery key={keys[0]} images={select(keys)} />
          ))}
        </section>
      ))}
      <section className="dk-conclusion">
        <div className="dk-chapter-copy">
          <Heading as="h2">{story.resultTitle}</Heading>
          <div>
            <p>{edit.outcome}</p>
            {story.source && (
              <a className="dk-text-link" href={story.source[1]} target="_blank" rel="noopener noreferrer">
                {story.source[0]} <ArrowUpRight />
              </a>
            )}
            {isPreview && p.slug === "booking-com" && (
              <Link nearby className="dk-text-link" href="/blog/checkout-usability-test">
                How I’d test your checkout <ArrowRight />
              </Link>
            )}
          </div>
        </div>
      </section>
      <ProjectDecisions project={p.slug} />
      {count > 0 && (
        <details className="dk-appendix dk-group-gallery">
          <summary>
            <span>
              <small>{"Project gallery · " + count + (count === 1 ? " item" : " items")}</small>
              {more?.label ?? "Additional screens"}
            </span>
            <Plus aria-hidden="true" />
          </summary>
          {groups.map((g) => (
            <section className="dk-gallery-part" key={g.heading}>
              <div className="dk-chapter-copy">
                <Heading as="h2">{g.heading}</Heading>
                <div>{g.context}</div>
              </div>
              <div className="dk-gallery-art">
                {g.media.map((i) => (
                  <Gallery images={[i]} key={i.src} />
                ))}
              </div>
            </section>
          ))}
        </details>
      )}
    </>
  );
}

export function PortfolioDetail({
  project: p,
  nextProject: next,
}: {
  project: PortfolioProject;
  nextProject: PortfolioProject;
}) {
  const edit = cases[p.slug];
  const service = services[edit?.service ?? "product"];
  const tribute = p.slug === "oracy";
  const number = decisionsForProject(p.slug).length;
  return (
    <Frame invite={!tribute} entry={{ type: "case_opened", item: p.slug }}>
      <article className="dk-wrap dk-study">
        <header className="dk-pagehead">
          <Breadcrumb section="Work">{edit?.heading ? p.title : null}</Breadcrumb>
          <Heading as="h1">{edit?.heading ?? p.title}</Heading>
          <p className="dk-body-lead">
            {edit ? <MarkedLead text={edit.summary} phrase={edit.highlight} /> : p.description}
          </p>
          <dl className="dk-project-meta">
            <div>
              <dt>{/Project/.test(p.client) ? "Project" : "Client"}</dt>
              <dd>{p.client}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{p.year}</dd>
            </div>
            {!!number && (
              <div className="dk-choices-jump">
                <dt>In this project</dt>
                <dd>
                  <Link href="#decisions">
                    {number} design {number === 1 ? "decision" : "decisions"} <ArrowRight size={17} />
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </header>
        <ProjectStory project={p} />
      </article>
      {p.testimonialName && <Endorsement name={p.testimonialName} />}
      {!tribute && (
        <nav className="dk-wrap dk-next" aria-label="Continue exploring">
          <Link nearby href={service.path}>
            <span>How I work</span>
            <strong>
              {service.name} <ArrowRight />
            </strong>
          </Link>
          <Link href={"/portfolio/" + next.slug} nearby>
            <span>Next project</span>
            <strong>
              {next.title} <ArrowRight />
            </strong>
          </Link>
        </nav>
      )}
    </Frame>
  );
}
