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
import { services } from "@/data/services";
import { products, productKeys, poster, isProductKey } from "@/data/products";
import { NextProject } from "@/components/practice/next-project";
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
  const introduced = slug === "beamy" ? "listening-without-an-account" : undefined;
  const url = SITE_URL + "/products/" + slug;
  return (
    <Frame invite={false} entry={{ type: "case_opened", item: slug }}>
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
              ...("store" in p ? { installUrl: p.store } : {}),
            },
          ],
        }}
      />
      <header className="dk-wrap dk-pagehead dk-product-head">
        <Breadcrumb section="Work">{p.name}</Breadcrumb>
        <Heading as="h1">
          {p.headline.includes(p.highlight) ? <MarkedLead text={p.headline} phrase={p.highlight} /> : p.headline}
        </Heading>
        <p className="dk-body-lead"><MarkedLead text={p.summary} phrase={p.highlight} /></p>
        <div className="dk-actions">
          <a className="dk-button" href={"store" in p ? p.store : p.url} target="_blank" rel="noopener noreferrer">
            {slug === "beamy" ? "App Store" : slug === "donotstay" ? "Chrome Web Store" : p.cta} <ArrowUpRight />
          </a>
          <Link href="#demo" className="dk-button dk-secondary">
            {p.demo} <ArrowRight />
          </Link>
        </div>
        {slug === "beamy" && (
          <p className="dk-product-terms">Add up to three books for free. A one-time purchase removes the limit.</p>
        )}
        {slug === "donotstay" && (
          <p className="dk-product-terms">Use Chrome on your computer to check a place on Booking.com or Airbnb. Your first five checks are free. No account needed.</p>
        )}
      </header>
      <ProductTour product={slug} key={slug} />
      {slug !== "stylespin" && "decision" in p && (
        <section className="dk-section dk-product-example" id={introduced ? "decision-" + introduced : undefined}>
          <div className="dk-wrap">
            <div className="dk-chapter-copy">
              <Heading as="h2">{p.decision}</Heading>
              <p>{p.detail}</p>
              {slug === "beamy" && (
                <p>
                  I chose iCloud so you could start with the Apple Account you already use. You can listen offline on your iPhone, iPad or Mac, and I never need a copy of your files.
                </p>
              )}
            </div>
          </div>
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

            </div>
          )}
          <div id={slug === "donotstay" ? undefined : "demo"}>
            <Example name={slug} detail />
          </div>
        </section>
      )}
      {slug === "stylespin" ? (
        <section id="demo" className="dk-wrap dk-section dk-style-retrospective">
          <p className="dk-kicker">What I’d change today</p>
          <Heading as="h2">How long are those sleeves?</Heading>
          <p className="dk-body-lead">
            In StyleSpin’s generated photo, the jumper bunches up at the wrist. A shopper can’t tell how
            long the sleeves really are. I’d put the seller’s original photo beside the AI version so
            shoppers could check the fit. Select the cuff to see why.
          </p>
          <OutfitCheck />
        </section>
      ) : (
        <div className="dk-wrap dk-product-decisions">
          <ProjectDecisions project={slug} introduced={introduced} exhibits={{ "watch-bookmark": <WatchBookmark /> }} />
        </div>
      )}
      <div className="dk-wrap dk-actions dk-product-install">
        {"store" in p && (
          <a className="dk-button" target="_blank" rel="noopener noreferrer" href={p.url}>
            {p.cta} <ArrowUpRight />
          </a>
        )}
        <Link nearby className="dk-text-link" href={services[p.service].path}>
          {p.service === "mvp" ? "Build an app with me"
            : p.service === "ai" ? "How I build AI features" : "How I design interactive charts"} <ArrowRight />
        </Link>
      </div>
      {related && <NextProject project={related} intro={p.relatedIntro} />}
    </Frame>
  );
}
