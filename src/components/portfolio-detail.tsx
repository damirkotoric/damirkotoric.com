import { Fragment } from "react";
import { EraNote } from "@/components/practice/era-note";
import { Heading } from "@/components/practice/heading";
import { extras } from "@/data/project-gallery";
import { MarkedLead } from "@/components/practice/marked-lead";
import { isPreview } from "@/lib/preview";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumb, Frame } from "./practice/frame";
import { DecisionExhibit } from "./practice/decision-exhibits";
import { ProjectDecisions } from "./practice/decisions";
import { decisionsForProject } from "@/data/decisions";
import { Endorsement } from "./practice/quotes";
import { DealCards, ComponentDetails } from "./practice/brokerengine";
import { Comparison } from "./practice/compare";
import { Gallery, type Artifact } from "./practice/artifacts";
import { Closeup } from "./practice/closeup";
import { screenDetails } from "@/data/screen-details";
import { ProjectFilm } from "./practice/project-film";
import type { PortfolioProject } from "@/lib/portfolio-data";
import { stories } from "@/data/chapters";
import { cases } from "@/data/projects";
import { ProjectCover } from "./practice/project-cover";
import { ProjectScreens } from "./practice/project-screens";
import { NextProject } from "./practice/next-project";

function key({ src }: Artifact) {
  return src.split("/").pop()!.split(".")[0];
}

function StoryScreens({ images, full, nested }: { images: Artifact[]; full?: boolean; nested?: boolean }) {
  if (images[0]?.src.endsWith("/booking-ui-1.avif")) {
    return (
      <div className="dk-booking-journey" style={{ backgroundImage: "url(/images/portfolio/booking/booking-bg.avif)" }}>
        <Gallery images={images} />
      </div>
    );
  }
  if (full && images.length > 1) {
    return images.map((image) => <StoryScreens key={image.src} images={[image]} nested={nested} />);
  }
  if (images.length === 1) {
    const image = images[0];
    if (image.src.endsWith("/brokerengine-ui.avif")) {
      return (
        <div className="dk-original-view dk-loan-options">
          <video muted playsInline preload="none" aria-hidden="true"
            poster="/images/portfolio/brokerengine/_brokerengine-bg-poster.avif"
            src="/images/portfolio/brokerengine/_brokerengine-bg.mp4" />
          <Gallery images={images} />
        </div>
      );
    }
    const detail = screenDetails[image.src.replace("/images/portfolio/", "").replace(/\.avif$/, "")];
    if (detail) return (
      <>
        {detail.overview && <Gallery images={images} />}
        <div className="dk-photo-grid">
          <Closeup image={image} detail={detail} nested={nested} />
        </div>
      </>
    );
  }
  return <Gallery images={images} enlarge={nested} />;
}

function ProjectStory({ project: p }: { project: PortfolioProject }) {
  const story = stories[p.slug];
  const edit = cases[p.slug];
  const images = p.sections.flatMap((block) => block.imageBlocks.flatMap((b) => b.images));
  if (p.coverImage) images.push(p.coverImage);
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
          <ProjectCover slug={p.slug} image={p.coverImage ?? p.ogImage} />
        )}
        {p.coverEra && <EraNote id={p.coverEra} />}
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
              {p.slug === "orpheus" && section.heading === "Design System & Internationalisation" && (
                <>
                  <DecisionExhibit type="direction" />
                  <p className="dk-archive-note">
                    Look closely at the Arabic in the{" "}
                    <a href="/images/portfolio/orpheus/internationalisation.avif" target="_blank" rel="noopener noreferrer">original layout study<span className="sr-only"> (image, opens in a new tab)</span></a>.
                    The letters appear in reverse order. It’s a good reason to check the words with a reader of the language, even when the layout looks right.
                  </p>
                </>
              )}
              {section.imageBlocks.map((block, index) => (
                <StoryScreens images={block.images} key={index} full={block.layout === "full"} />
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
        <Comparison />
      ) : (
        <ProjectCover slug={p.slug} image={select([story.cover])[0]} />
      )}
      {p.coverEra && <EraNote id={p.coverEra} />}
      {story.chapters.map((c) => (
        <section className="dk-chapter" key={c.title}>
          <div className="dk-chapter-copy">
            <Heading as="h2">{c.title}</Heading>
            <div>
              <p>{c.copy}</p>
            </div>
          </div>
          {c.feature === "cards" && <DealCards />}
          {c.feature === "deal" && <Comparison view="deal" />}
          {c.feature === "components" && <ComponentDetails />}
          {c.plates.map((keys) => (
            <StoryScreens key={keys[0]} images={select(keys)} />
          ))}
          {c.more && (
            <ProjectScreens label={c.more[0]}>
              {c.more.slice(1).map((heading) => {
                const group = groups.find((item) => item.heading === heading);
                if (!group) throw new Error("Missing project screens for " + p.slug + " / " + heading);
                return (
                  <section key={heading} className="dk-screen-group">
                    <Heading as="h3">{heading === "SaaS Design" ? "Setting up an editor’s account" : heading}</Heading>
                    <div className="dk-detail-lead">{group.context}</div>
                    <StoryScreens images={group.media} full nested />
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
            {story.source && (
              <a className="dk-text-link" href={story.source[1]} target="_blank" rel="noopener noreferrer">
                {story.source[0]} <ArrowUpRight />
              </a>
            )}
            {p.slug === "beyondwords" && (
              <Link nearby className="dk-text-link" href="/ai-integration-services">
                How I build AI features <ArrowRight />
              </Link>
            )}
            {["nsw-climate-data-portal", "gsq-open-data-portal"].includes(p.slug) && (
              <Link nearby className="dk-text-link" href="/work?category=Data#index">
                More data projects <ArrowRight />
              </Link>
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
