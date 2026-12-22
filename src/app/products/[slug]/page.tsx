import { Heading } from "@/components/practice/heading";
import Image from "next/image";
import { MarkedLead } from "@/components/practice/marked-lead";
import Link from "@/components/route-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Breadcrumb, Frame } from "@/components/practice/frame";
import { ProjectDecisions } from "@/components/practice/decisions";
import { decisionRefs } from "@/lib/decision-links";
import { ProductTour } from "@/components/practice/product-tour";
import { tourSchema } from "@/lib/tour-schema";
import "../tour.css";
import { WatchBookmark } from "@/components/practice/watch-bookmark";
import { OutfitCheck } from "@/components/practice/outfit-check";
import { Example } from "@/components/practice/examples";
import { products, productKeys, poster, isProductKey } from "@/data/products";
import { Artwork } from "@/components/practice/artwork";
import { getImageDimensions } from "@/lib/image-dimensions";
import { getProjectBySlug } from "@/lib/portfolio-data";
import { FULL_NAME, PERSON_ID, SITE_URL } from "@/data/socials";
import { pageMetadata } from "@/lib/page-metadata";
import { StructuredData, author } from "@/lib/practice-schema";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return productKeys.map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!isProductKey(slug)) notFound();
  const product = products[slug];
  return pageMetadata({
    title: product.title + " — " + FULL_NAME,
    description: product.summary,
    path: "/products/" + slug,
    image: {
      url: "/images/share/" + slug + ".jpg",
      width: 1200,
      height: 630,
      alt: product.name + " by " + FULL_NAME,
    },
  });
}
export default async function Product({ params }: Props) {
  const { slug } = await params;
  if (!isProductKey(slug)) notFound();
  const p = products[slug];
  const related = getProjectBySlug(p.related);
  const relatedImage = related?.slug === "oracy" ? "/images/portfolio/oracy/app.avif" : related?.ogImage.src;
  const url = SITE_URL + "/products/" + slug;
  return (
    <Frame entry={{ type: "case_opened", item: slug }}>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            author,
            {
              "@type": "SoftwareApplication",
              "@id": url + "#product",
              name: p.name,
              description: p.summary,
              operatingSystem:
                slug === "beamy" ? "iOS, iPadOS, macOS, tvOS" : slug === "donotstay" ? "Chrome" : "Web",
              creator: { "@id": PERSON_ID },
              video: tourSchema(slug),
              subjectOf: decisionRefs(slug).length ? decisionRefs(slug) : undefined,
              url: p.url,
              mainEntityOfPage: url,
              screenshot: SITE_URL + poster(slug),
              ...(slug === "beamy" ? { installUrl: "https://apps.apple.com/app/id6825644259" } : {}),
            },
          ],
        }}
      />
      <header className="dk-wrap dk-pagehead dk-product-head">
        <Breadcrumb section="Work" via={{ href: "/portfolio#products", label: "My products" }}>
          {p.name}
        </Breadcrumb>
        <Heading as="h1">
          {p.headline.includes(p.highlight) ? <MarkedLead text={p.headline} phrase={p.highlight} /> : p.headline}
        </Heading>
        <p className="dk-body-lead"><MarkedLead text={p.summary} phrase={p.highlight} /></p>
        <div className="dk-actions">
          <a className="dk-button" href={p.url} target="_blank" rel="noopener noreferrer">
            {p.cta} <ArrowUpRight />
          </a>
          <Link href="#demo" className="dk-button dk-secondary">
            Try the demo <ArrowRight />
          </Link>
        </div>
      </header>
      <ProductTour product={slug} key={slug} />
      {slug !== "stylespin" && "decision" in p && (
        <section className="dk-section" id="demo">
          <div className="dk-wrap">
            <div className="dk-chapter-copy">
              <Heading as="h2">{p.decision}</Heading>
              <p>{p.detail}</p>
            </div>
          </div>
          <Example name={slug} detail />
          {slug === "beamy" && (
            <div className="dk-wrap dk-devices">
              <div className="dk-device-layout">
                <Image
                  width={2320}
                  height={1516}
                  src="/images/studio/beamy-mac-library.jpg"
                  alt="Beamy’s Mac library showing Alice’s Adventures in Wonderland and other books"
                  sizes="(max-width:900px) 75vw,900px"
                />
                <Image
                  width={1206}
                  height={2622}
                  src="/images/studio/beamy-iphone-player.jpg"
                  alt="The Beamy iPhone player with the cover of Alice’s Adventures in Wonderland and a chapter waveform"
                  sizes="(max-width:900px) 23vw,290px"
                />
              </div>
              <a
                className="dk-text-link"
                target="_blank"
                rel="noopener noreferrer"
                href="https://apps.apple.com/app/id6825644259"
              >
                Beamy on the App Store <ArrowUpRight />
              </a>
            </div>
          )}
        </section>
      )}
      <div className="dk-wrap dk-product-decisions" id={slug === "stylespin" ? "demo" : undefined}>
        <ProjectDecisions
          project={slug}
          exhibits={{
            "the-cost-of-a-good-photo": <OutfitCheck />,
            "watch-bookmark": <WatchBookmark />,
          }}
        />
      </div>
      {related && relatedImage && (
        <nav className="dk-wrap dk-product-next" aria-label="Next project">
          <Link nearby href={"/portfolio/" + related.slug}>
            <div>
              <span>Next project · {related.year}</span>
              <Heading as="h2">{related.title}</Heading>
              <p>{p.relatedIntro}</p>
              <span className="dk-round-link" aria-hidden="true"><ArrowRight /></span>
            </div>
            <div className="dk-product-next-art">
              <Artwork
                src={relatedImage}
                {...getImageDimensions(relatedImage)}
                alt=""
                sizes="(max-width:755px) 90vw, (max-width:1700px) 46vw, 785px"
              />
            </div>
          </Link>
        </nav>
      )}
    </Frame>
  );
}
