import { Heading } from "@/components/practice/heading";
import { pageMetadata } from "@/lib/page-metadata";
import { FULL_NAME, SITE_URL } from "@/data/socials";
import { Frame } from "@/components/practice/frame";
import { Archive } from "@/components/practice/archive";
import { BookingFeature, Cover, ProductCover } from "@/components/practice/work";
import { portfolioProjects } from "@/lib/portfolio-data";
import { cases, archiveCategories, featuredSlugs } from "@/data/projects";
import { products, productKeys, poster } from "@/data/products";
import { StructuredData } from "@/lib/practice-schema";
import { ArrowDown } from "lucide-react";
import { DecisionStrip, DecisionTitle } from "@/components/practice/decisions";
import type { DecisionKey } from "@/data/decisions";

export const metadata = pageMetadata({
  title: "Product design portfolio and case studies — " + FULL_NAME,
  description:
    "Explore the products I’ve designed and built, including Beamy and DoNotStay, and client work for Booking.com, Harvard and Envato.",
  path: "/work",
  image: {
    url: "/images/share/portfolio.jpg",
    width: 1200,
    height: 630,
    alt: "Selected work by " + FULL_NAME,
  },
});
const lines: Record<string, string> = {
  cosmitto: "A training marketplace for remote teams",
  oracy: "A player for public domain audiobooks",
  orpheus: "A heritage archive in English, Greek and Arabic",
  storyverse: "Location-based storytelling",
  krakatoa: "A marketplace for digital collections",
  "boston-north-end": "The stories of a neighbourhood, told in AR",
  "zhejiang-museum-ar": "An augmented reality tour for a university museum",
  "teaching-at-general-assembly": "Teaching a three-month UX course in Melbourne",
};
function stories(intro: string, ids: DecisionKey[]) {
  return (
    <>
      <p className="dk-decision-intro">{intro}</p>
      <DecisionStrip ids={ids} />
    </>
  );
}
export default function Work() {
  const projects = portfolioProjects
    .map((p) => ({
      slug: p.slug,
      preview: p.ogImage.src,
      href: "/work/" + p.slug,
      title: p.title,
      year: p.year,
      category: cases[p.slug]?.category ?? archiveCategories[p.slug] ?? "Product design",
      product: p.slug === "beyondwords",
      line: cases[p.slug]?.subject ?? lines[p.slug] ?? p.role,
    }))
    .sort((a, b) => b.year.slice(-4).localeCompare(a.year.slice(-4)));
  const items = [
    ...productKeys.map((slug) => ({
      slug,
      href: "/products/" + slug,
      preview: poster(slug),
      title: products[slug].name,
      line: products[slug].line,
      year: products[slug].year,
      category: { ai: "AI", data: "Data", mvp: "Product design" }[products[slug].service],
      product: true,
    })),
    ...projects,
  ];
  return (
    <Frame className="dk-work">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          url: SITE_URL + "/work",
          name: "Work by " + FULL_NAME,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: items.map((p, i) => ({
              "@type": "ListItem",
              name: p.title,
              url: SITE_URL + p.href,
              position: i + 1,
            })),
          },
        }}
      />
      <header className="dk-wrap dk-workhead">
        <div className="dk-section-head">
          <Heading as="h1">Work</Heading>
        </div>
        <nav aria-label="On this page">
          <a href="#products">
            Products <ArrowDown />
          </a>
          <a href="#selected">
            Client work <ArrowDown />
          </a>
          <a href="#index">
            All {items.length} projects <ArrowDown />
          </a>
        </nav>
      </header>
      <section className="dk-wrap dk-workboard" id="products">
        <Heading as="h2">Products I’ve designed and built</Heading>
        <div className="dk-duo">
          {productKeys.map((key) => <ProductCover key={key} slug={key} />)}
        </div>
      </section>
      <section className="dk-mist dk-section" id="selected">
        <div className="dk-wrap">
          <div className="dk-section-head"><Heading as="h2">Client work</Heading></div>
          <BookingFeature />
          <div className="dk-duo">
            {["brokerengine", "nametag", ...featuredSlugs.filter(slug => slug !== "booking-com" && slug !== "nametag")].map((slug) => (
              <Cover slug={slug} key={slug} />
            ))}
          </div>
        </div>
      </section>
      <Archive
        projects={items}
        decisionTitle={<DecisionTitle simple />}
        stories={{
          All: stories(
            "A collection of short videos about the choices behind my work, from what a button promises to where an audiobook resumes.",
            ["testing-the-pay-button", "undo-audiobook-skips", "evidence-in-ai-reviews"],
          ),
          "Product design": stories(
            "Three short videos about what people expect when they pay for a room, undo a skip or filter a list of loans.",
            ["testing-the-pay-button", "undo-audiobook-skips", "filters-in-a-busy-workflow"],
          ),
          Data: stories(
            "How I helped people compare two countries, find local climate projections and download large datasets.",
            ["percentage-points", "tree-test-or-first-click", "a-queue-for-large-downloads"],
          ),
          AI: stories(
            "What would you want to check before trusting an AI summary, buying a jumper or changing a design?",
            ["evidence-in-ai-reviews", "the-cost-of-a-good-photo", "tune-an-idea"],
          ),
          Culture: stories(
            "How to show the colours of an ancient carving, explain why a museum guide needs the camera and unlock a story on a walk.",
            ["ar-inside-a-tomb", "camera-permission", "the-location-is-the-key"],
          ),
          Practice: stories(
            "Two field notes on bringing colleagues into a research session and handing a workshop over to students.",
            ["a-seat-in-the-test", "teach-the-handoff"],
          ),
        }}
      />
    </Frame>
  );
}
