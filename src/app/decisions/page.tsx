import { Heading } from "@/components/practice/heading";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { DecisionIndex } from "@/components/practice/decisions";
import { programme } from "@/data/films";
import { decisionList } from "@/data/decisions";
import { decisionPath } from "@/lib/decision-links";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData } from "@/lib/practice-schema";

const description =
  `Explore ${decisionList.length} design decisions from Beamy, BrokerEngine, Harvard’s Giza Project and more. Watch ${programme.length} short videos and try the designs.`;
export const metadata = pageMetadata({
  title: "Design decisions in products and prototypes — " + FULL_NAME,
  description,
  path: "/decisions",
  image: {
    url: "/images/share/decisions.jpg",
    width: 1200,
    height: 630,
    alt: "Design decisions by " + FULL_NAME,
  },
});
export default function Decisions() {
  return (
    <Frame>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Design decisions",
          url: SITE_URL + "/decisions",
          description,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: decisionList.length,
            itemListElement: decisionList.map((d, i) => ({
              "@type": "ListItem",
              name: d.title,
              position: i + 1,
              url: SITE_URL + decisionPath(d),
            })),
          },
        }}
      />
      <div className="dk-wrap dk-choice-index">
        <header className="dk-pagehead">
          <Breadcrumb section="Craft" />
          <Heading as="h1">Design decisions.</Heading>
          <p className="dk-body-lead">
            How far back should Undo take you? Why would a mortgage broker need both a heart and a pin?
            These short videos and notes explain <strong className="dk-brush">the choices behind my work</strong>.
          </p>
        </header>
        <DecisionIndex />
      </div>
    </Frame>
  );
}
