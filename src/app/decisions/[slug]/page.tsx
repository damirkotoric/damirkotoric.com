import { ArchiveStudy } from "@/components/practice/archive-study";
import { EraNote } from "@/components/practice/era-note";
import { exhibitAction } from "@/data/films";
import { Heading } from "@/components/practice/heading";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MarkedLead } from "@/components/practice/marked-lead";
import Link from "@/components/route-link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { Watch } from "@/components/practice/watch";
import { FilmReading } from "@/components/practice/film-reading";
import { filmSchema } from "@/lib/film-schema";
import { Exhibit } from "@/components/practice/exhibit";
import { FilterScreens } from "@/components/practice/filter-screens";
import { Gallery } from "@/components/practice/artifacts";
import { DecisionStrip } from "@/components/practice/decisions";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { essayFor, essays, topics, type EssayKey } from "@/data/decisions";
import { decisionStories, type DecisionStory } from "@/data/decision-stories";
import { projectPath, projectLabel } from "@/lib/decision-links";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData, author } from "@/lib/practice-schema";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return essays.map((d) => ({ slug: d.slug }));
}

function share(slug: EssayKey) {
  return "/images/share/decision-" + slug + ".jpg";
}
export async function generateMetadata({ params }: Props) {
  const item = essayFor((await params).slug);
  if (!item) notFound();
  return pageMetadata({
    title: decisionStories[item.slug].searchTitle + " — " + FULL_NAME,
    description: item.summary,
    path: "/decisions/" + item.slug,
    image: {
      url: share(item.slug),
      width: 1200,
      height: 630,
      alt: projectLabel(item.project) + " · " + item.title,
    },
  });
}

function Part({ part: [title, ...body], id }: { part: DecisionStory["second"]; id?: string }) {
  return (
    <section className="dk-essay-copy" id={id} tabIndex={id ? -1 : undefined}>
      <Heading as="h2">{title}</Heading>
      {body.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </section>
  );
}

function OriginalWork({ slug }: { slug: EssayKey }) {
  const story = decisionStories[slug];
  const d = essayFor(slug)!;
  if (slug === "undo-audiobook-skips")
    return (
      <figure className="dk-essay-proof">
        <div className="dk-essay-apps">
          <Image
            unoptimized
            src="/images/studio/appstore-undo.webp"
            width={804}
            height={1748}
            alt="An Undo action above the cover in Beamy on iPhone"
          />
          <Image
            unoptimized
            src="/images/studio/appstore-places.webp"
            width={804}
            height={1748}
            alt="Bookmarks and recent listening positions for The Great Gatsby"
          />
        </div>
        <figcaption>{story.caption}</figcaption>
      </figure>
    );
  if (slug === "filters-in-a-busy-workflow") return <FilterScreens />;
  if (slug === "right-to-left-layouts")
    return (
      <div className="dk-essay-proof">
        <figure>
          <ArchiveStudy />
          <figcaption className="dk-exhibit-note">{story.caption}</figcaption>
        </figure>
        <EraNote id="orpheusTranslation" />
      </div>
    );
  if (!story.gallery.length) return null;
  const project = getProjectBySlug(d.project);
  const images = project?.sections.flatMap((s) => s.imageBlocks.flatMap((b) => b.images));
  const matches = story.gallery.map((k) => {
    const image = images?.find((i) => i.src.endsWith("/" + k + ".avif"));
    if (!image) throw new Error("Unknown illustration " + k + " on " + slug);
    return { ...image, caption: undefined };
  });
  return (
    <figure className="dk-essay-proof">
      <Gallery images={matches} />
      <figcaption>{story.caption}</figcaption>
    </figure>
  );
}

const illustrated = new Set<EssayKey>([
  "three-platforms-two-variants",
  "one-sign-in-flow",
  "semantic-colours",
  "after-the-last-entry",
]);
export default async function DecisionPage({ params }: Props) {
  const d = essayFor((await params).slug);
  if (!d) notFound();
  const story = decisionStories[d.slug];
  const project = projectLabel(d.project),
    path = projectPath(d.project);
  const url = SITE_URL + "/decisions/" + d.slug;
  const source = SITE_URL + path;
  const isWeb = path.startsWith("/products/");
  return (
    <Frame entry={{ type: "decision_opened", item: d.slug }}>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "Article",
              "@id": url + "#decision",
              headline: d.title,
              description: d.summary,
              url,
              mainEntityOfPage: url,
              author: { "@id": PERSON_ID },
              articleSection: topics[d.topic],
              about: { "@type": isWeb ? "SoftwareApplication" : "CreativeWork", name: project, url: source },
              isPartOf: { "@type": "CollectionPage", name: "Design decisions", url: SITE_URL + "/decisions" },
              image: SITE_URL + share(d.slug),
              video: filmSchema(d.slug),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                ["Home", SITE_URL],
                ["Craft", SITE_URL + "/craft"],
                ["Design decisions", SITE_URL + "/decisions"],
                [d.title, url],
              ].map(([name, item], idx) => ({ "@type": "ListItem", position: idx + 1, name, item })),
            },
          ],
        }}
      />
      <article className="dk-wrap dk-essay">
        <header className="dk-essay-head">
          <Breadcrumb section="Craft" via={{ href: "/decisions", label: "Design decisions" }}>
            <Link nearby href={path}>
              {project} <ArrowUpRight size={16} />
            </Link>
          </Breadcrumb>
          <Heading as="h1">{d.title}</Heading>
          <p className="dk-body-lead"><MarkedLead text={d.summary} phrase={d.highlight} /></p>
          {d.era && <EraNote id={d.era} />}
          <div className="dk-decision-actions">
            <Watch slug={d.slug} variant="solid" anchor />
            <a href="#try" className="dk-text-link">
              {exhibitAction[d.slug]}{" "}
              <ArrowRight className="dk-point-down" size={17} />
            </a>
          </div>
        </header>
        {story.first && <Part part={story.first} />}
        <div className="dk-essay-stage" id="try" tabIndex={-1}>
          {d.slug === "ar-inside-a-tomb" ? (
            <Gallery
              images={[
                {
                  src: "/images/portfolio/harvard/giza-hero.avif",
                  alt: "An augmented reality prototype showing an interpretation of the painted carvings in a Giza tomb",
                },
              ]}
              eager
            />
          ) : <Exhibit slug={d.slug} />}
          {illustrated.has(d.slug) && (
            <p className="dk-exhibit-note">Illustration of the decision. Original designs below.</p>
          )}
          {d.slug === "right-to-left-layouts" && (
            <p className="dk-exhibit-note">Interactive reconstruction using photos from the Red Monastery Archive in Sohag, Egypt.</p>
          )}
          {["evidence-in-ai-reviews", "percentage-points"].includes(d.slug) && (
            <p className="dk-exhibit-note">{story.caption}</p>
          )}
        </div>
        <Part part={story.second} id={d.slug === "right-to-left-layouts" ? "archive-layouts" : undefined} />
        <OriginalWork slug={d.slug} />
        {story.third && <Part part={story.third} />}
        {d.slug === "testing-the-pay-button" && (
          <div className="dk-essay-copy dk-payment-plan">
            <Link nearby className="dk-text-link" href="/services/week-one#prototype">
              Compare two sample checkouts based on this study <ArrowRight />
            </Link>
          </div>
        )}
        <details className="dk-essay-copy dk-reading-version">
          <summary>Video transcript and credits</summary>
          <FilmReading slug={d.slug} />
        </details>
        <div className="dk-essay-copy dk-essay-credit">
          <p>
            By{" "}
            <Link nearby href="/about">
              {FULL_NAME}
            </Link>
          </p>
          <Link nearby className="dk-button" href={path}>
            Explore {project} <ArrowRight />
          </Link>
        </div>
      </article>
      <section className="dk-wrap dk-more-decisions">
        <div className="dk-section-head">
          <Heading as="h2">More decisions</Heading>
          <Link href="/decisions" nearby className="dk-text-link">
            All design decisions <ArrowRight />
          </Link>
        </div>
        <DecisionStrip ids={story.related} />
      </section>
    </Frame>
  );
}
