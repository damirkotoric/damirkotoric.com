import { Fragment } from "react";
import { EraNote } from "@/components/practice/era-note";
import { Heading } from "@/components/practice/heading";
import { extras } from "@/data/project-gallery";
import { MarkedLead } from "@/components/practice/marked-lead";
import { isPreview } from "@/lib/preview";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumb, Frame } from "./practice/frame";
import { ProjectDecisions } from "./practice/decisions";
import { decisionsForProject } from "@/data/decisions";
import { Endorsement } from "./practice/quotes";
import { DealCards, ComponentDetails } from "./practice/brokerengine";
import { Comparison } from "./practice/compare";
import { Gallery, type Artifact } from "./practice/artifacts";
import { ProjectFilm } from "./practice/project-film";
import type { PortfolioProject } from "@/lib/portfolio-data";
import { stories } from "@/data/chapters";
import { cases } from "@/data/projects";
import { ProjectScreens } from "./practice/project-screens";
import { NextProject } from "./practice/next-project";

function key({ src }: Artifact) {
  return src.split("/").pop()!.split(".")[0];
}

function ProjectStory({ project: p }: { project: PortfolioProject }) {
  const story = stories[p.slug];
  const edit = cases[p.slug];
  const images = p.sections.flatMap((block) => block.imageBlocks.flatMap((b) => b.images));
  const used = new Set(story ? [story.cover, ...story.chapters.flatMap((c) => c.plates.flat())] : []);
  const groups = p.sections
    .map((section) => ({
      heading: section.heading,
      context: extras[p.slug]?.[section.heading] ?? section.description,
      media: section.imageBlocks.flatMap((b) => b.images).filter((img) => !used.has(key(img))),
    }))
    .filter((g) => g.media.length);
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
          <Fragment key={section.heading}>
            {dedication && i === p.sections.length - 1 && <ProjectDecisions project={p.slug} />}
            <section
              className={i === p.sections.length - 1 && !section.imageBlocks.length ? "dk-conclusion" : "dk-chapter"}
            >
              <div className="dk-chapter-copy">
                <Heading as="h2">{section.heading}</Heading>
                <div>
                  {section.description}
                  {section.era && <EraNote id={section.era} />}
                </div>
              </div>
              {section.imageBlocks.map((block, index) => (
                <Gallery images={block.images} key={index} full={block.layout === "full"} />
              ))}
            </section>
          </Fragment>
        ))}
        {!dedication && <ProjectDecisions project={p.slug} />}
      </>
    );
  }
  return (
    <>
      {story.cover === "comparison" ? (
        <>
          <Comparison />
          <DealCards />
        </>
      ) : (
        <Gallery images={select([story.cover])} eager />
      )}
      {story.coverEra && <EraNote id={story.coverEra} />}
      {story.chapters.map((c) => (
        <section className="dk-chapter" key={c.title}>
          <div className="dk-chapter-copy">
            <Heading as="h2">{c.title}</Heading>
            <div>
              <p>{c.copy}</p>
              {c.era && <EraNote id={c.era} />}
            </div>
          </div>
          {c.feature === "deal" && <Comparison view="deal" />}
          {c.feature === "components" && <ComponentDetails />}
          {c.plates.map((keys) => (
            <Gallery key={keys[0]} images={select(keys)} />
          ))}
          {c.more && (
            <ProjectScreens label={c.more[0]}>
              {c.more.slice(1).map((heading) => {
                const group = groups.find((item) => item.heading === heading);
                if (!group) throw new Error("Missing project screens for " + p.slug + " / " + heading);
                return (
                  <section key={heading} className="dk-screen-group">
                    <Heading as="h3">{heading}</Heading>
                    <div className="dk-detail-lead">{group.context}</div>
                    <Gallery images={group.media} full />
                  </section>
                );
              })}
            </ProjectScreens>
          )}
        </section>
      ))}
      <section className="dk-conclusion" data-project={p.slug}>
        <div className="dk-chapter-copy">
          <Heading as="h2">{story.resultTitle}</Heading>
          <div>
            <p>{edit.outcome}</p>
            {story.resultEra && <EraNote id={story.resultEra} />}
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
  const number = decisionsForProject(p.slug).length;
  return (
    <Frame invite={false} entry={{ type: "case_opened", item: p.slug }}>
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
      <NextProject project={next} />
    </Frame>
  );
}
