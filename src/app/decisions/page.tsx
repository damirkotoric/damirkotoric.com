import Link from "@/components/route-link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Frame } from "@/components/practice/frame";
import { DecisionIndex } from "@/components/practice/decisions";
import { FeaturedFilm } from "@/components/practice/featured-film";
import { programme } from "@/data/films";
import { decisionList } from "@/data/decisions";
import { decisionPath } from "@/lib/decision-links";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData } from "@/lib/practice-schema";

const description =
  `Explore ${decisionList.length} design decisions from Booking.com, Harvard’s Giza Project, Beamy and more. Watch ${programme.length} short videos and try the designs yourself.`;
export const metadata = pageMetadata({
  title: "Design decisions in real products — " + FULL_NAME,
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
        <header className="dk-pagehead dk-movies-head">
          <div>
            <h1>Design decisions.</h1>
            <p className="dk-body-lead">
              {programme.length} short videos and {decisionList.length - programme.length} notes on the choices
              behind my work. <strong className="dk-brush">Try the designs</strong> and see why I made each call.
            </p>
            <div className="dk-actions">
              <Link nearby href="/craft" className="dk-text-link"><ArrowLeft /> Craft</Link>
              <Link nearby href="/portfolio" className="dk-text-link">
                Browse by project <ArrowRight />
              </Link>
            </div>
          </div>
          <FeaturedFilm />
        </header>
        <DecisionIndex />
      </div>
    </Frame>
  );
}
