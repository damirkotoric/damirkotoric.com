import { Heading } from "@/components/practice/heading";
import Link from "@/components/route-link";
import { Artwork } from "@/components/practice/artwork";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { PreviewCard } from "./preview-card";
import { BeyondWordsArt } from "./beyondwords-art";
import type { ReactNode } from "react";
import { poster, products, type ProductKey } from "@/data/products";
import { cases } from "@/data/projects";
import { getProjectBySlug } from "@/lib/portfolio-data";

export function BookingArt({ compact = false }: { compact?: boolean } = {}) {
  return (
    <div className="dk-booking-art" aria-hidden="true">
      {(compact ? [2, 3] : [1, 2, 3]).map((index) => (
        <div key={index} className={"dk-shot dk-shot-" + index}>
          <Artwork
            src={"/images/portfolio/booking/booking-ui-" + index + ".avif"}
            sizes="(max-width: 755px) 31vw, (max-width: 1550px) 19vw, 280px"
            width={800}
            height={1750}
            alt=""
            fetchPriority="low"
          />
        </div>
      ))}
    </div>
  );
}

export function BookingFeature() {
  return (
    <Link id="work-booking-com" className="dk-booking" href="/work/booking-com" nearby>
      <div className="dk-bk-copy">
        <span
          className="dk-logo logo-booking"
          style={{ maskImage: "url(/images/logos/logo-booking.svg)" }}
          role="img"
          aria-label="Booking.com"
        />
        <h3>{cases["booking-com"].heading}</h3>
        <p>
          Some guests expected a review screen. I led design across three teams, and Booking.com estimated the impact of our A/B tests at{" "}
          <strong className="dk-brush">€35M a year</strong>.
        </p>
        <span className="dk-text-link">
          Read case study <ArrowRight />
        </span>
        <small>Product designer, 2017–2018 · App screens from 2024</small>
      </div>
      <BookingArt />
    </Link>
  );
}

function Tile({ title, line, href, slug, children, preview }: {
  title: string;
  line: ReactNode;
  href: string;
  slug: string;
  children: ReactNode;
  preview?: string;
}) {
  const entry = (
    <Link id={"work-" + slug} className={"dk-cover cover-" + slug} href={href} nearby>
      <div className="dk-cover-visual">
        {children}
        {preview && <video data-src={preview} muted playsInline preload="none" aria-hidden="true" />}
      </div>
      <div className="dk-cover-info">
        <div><h3>{title}</h3><p>{line}</p></div>
        <span className="dk-round-link"><ArrowUpRight size={20} aria-hidden="true" /></span>
      </div>
    </Link>
  );
  return preview ? <PreviewCard label={title}>{entry}</PreviewCard> : entry;
}

function Still({ src }: { src: string }) {
  return <Artwork className="dk-cover-screen" src={src} alt="" fill
    sizes="(max-width:755px) 91vw, (max-width:2100px) 43vw, 890px" />;
}

export function Cover({ slug, related = false }: { slug: string; related?: boolean }) {
  const project = getProjectBySlug(slug);
  if (!project) return null;
  if (related) {
    return (
      <Tile slug={slug} href={"/work/" + slug} title={project.title} line={cases[slug]?.subject ?? project.description}>
        {slug === "booking-com" ? <BookingArt compact /> : slug === "beyondwords" ? <BeyondWordsArt /> : <Still src={project.ogImage.src} />}
      </Tile>
    );
  }
  const giza = slug === "harvard";
  const source = slug === "brokerengine"
    ? "/images/portfolio/brokerengine/brokerengine-ui.avif"
    : giza
      ? "/images/portfolio/harvard/giza-hero.avif"
      : project.ogImage.src;
  return <Tile slug={slug} href={"/work/" + slug} preview={giza ? "/media/selected/harvard.mp4" : slug === "envato" ? "/media/selected/envato.mp4" : undefined}
    title={giza ? "Harvard’s Giza Project" : project.title}
    line={giza ? "Testing augmented reality inside a tomb in Giza." : cases[slug]?.subject ?? project.description}>
    {slug === "beyondwords" ? <BeyondWordsArt /> : <Still src={slug === "envato" ? "/media/selected/envato.webp" : source} />}
  </Tile>;
}

// Use each product’s own tagline on both the homepage and the work index.
const taglines = {
  beamy: <><strong>Your</strong> audiobooks, beautifully kept.</>,
  donotstay: "Spot your dealbreakers before you book.",
  stylespin: "Turn a phone photo into a styled product shot.",
  rankdat: "Open data, ranked.",
};

export function ProductCover({ slug }: { slug: ProductKey }) {
  return (
    <Tile slug={slug} title={products[slug].name} href={"/products/" + slug}
      line={taglines[slug]} preview={slug === "beamy" ? undefined : "/media/selected/" + slug + ".mp4"}>
      {slug === "beamy" ? (
        <div className="dk-beamy-pair" aria-hidden="true">
          <Artwork src="/images/studio/beamy-mac-library.jpg" width={2320} height={1516}
            sizes="(max-width:755px) 68vw, (max-width:1700px) 32vw, 550px" alt="" />
          <span>
            <Artwork src="/images/studio/beamy-iphone-player.jpg" width={1206} height={2622}
              sizes="(max-width:755px) 21vw, (max-width:1700px) 10vw, 165px" alt="" />
          </span>
        </div>
      ) : <Still src={slug === "rankdat" ? "/media/selected/rankdat.avif" : poster(slug)} />}
    </Tile>
  );
}

export function SelectedWork() {
  return (
    <section className="dk-wrap dk-section dk-selected" id="work" aria-labelledby="work-title">
      <div className="dk-section-head">
        <Heading as="h2" id="work-title">Selected work</Heading>
      </div>
      <div className="dk-duo">
        <ProductCover slug="beamy" />
        <ProductCover slug="donotstay" />
      </div>
      <BookingFeature />
      <div className="dk-duo">
        <ProductCover slug="stylespin" />
        <Cover slug="harvard" />
      </div>
      <div className="dk-align-centre">
        <Link nearby href="/work" className="dk-button dk-secondary">
          View all work <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
