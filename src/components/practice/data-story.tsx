import { ArrowDown, ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";
import { HIRE_LABEL, PRICE } from "@/data/offer";
import Link from "@/components/route-link";
import { Ranking } from "./ranking";
import { Breadcrumb, SectionHead } from "./frame";
import { Artwork } from "./artwork";
import { ParticleField } from "./particle-field";
import "./data-story.css";

export function DataStory() {
  return <>
    <header className="dv-opening">
      <div className="dk-wrap">
        <Breadcrumb section="Services">Data visualization</Breadcrumb>
        <h1>See the <span>difference.</span></h1>
        <p>{services.data.pitch}</p>
        <div className="dk-actions">
          <Link nearby href="/contact?service=data" className="dk-button">{HIRE_LABEL} <ArrowUpRight /></Link>
          <a href="#pricing" className="dk-text-link">{PRICE} USD / month <ArrowDown /></a>
        </div>
      </div>
      <ParticleField />
    </header>
    <section className="dv-study" id="example">
      <div className="dk-wrap">
        <p className="dk-eyebrow">Rankdat · Comparing countries</p>
        <h2>One dot. One person.</h2>
        <p>I built Rankdat to help people compare countries. Pick two and see how many people in each group of 100 volunteered through an organisation.</p>
        <Ranking people />
      </div>
    </section>
  </>;
}


const portals = [
  {
    slug: "gsq-open-data-portal",
    name: "Queensland Open Data Portal",
    title: "Search by drawing a box.",
    story: "A surveyor might know the site but have no idea what the report is called. In my prototype, they can draw a box around the land to find the reports.",
    image: "gsq/map-region-selector",
    height: 2000,
  },
  {
    slug: "nsw-climate-data-portal",
    name: "NSW Climate Data Portal",
    title: "Download one stretch of coast.",
    story: "A marine scientist studying local sea temperatures could end up with files for the whole state. My prototype lets them choose a smaller area before downloading.",
    image: "nsw-cdp/scale-download",
    height: 2400,
  },
];

export function DataProjects() {
  return (
    <section id="projects" className="dk-wrap dk-section dv-places">
      <SectionHead title="Client projects" href="/work" more="All projects" />
      <Link href="/work/beyondwords" nearby className="dv-dashboard">
        <div>
          <span>BeyondWords <ArrowUpRight size={19} aria-hidden="true" /></span>
          <h3>More plays. More listeners?</h3>
          <p>One person can play an article twice. I put plays and unique users side by side so publishers can see whether their audience grew.</p>
          <small>Dashboard design with sample data</small>
        </div>
        <div className="dv-analytics">
          <Artwork src="/fit/beyondwords-analytics.webp" alt="" width={1760} height={960} />
        </div>
      </Link>
      <div className="dk-duo">
        {portals.map(({slug, name, title, story, image, height}) => (
          <Link key={slug} href={"/work/" + slug} nearby>
            <div>
              <span>{name} <ArrowUpRight size={19} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{story}</p>
            </div>
            <div className="dv-screen">
              <Artwork src={"/images/portfolio/" + image + ".avif"}
                width={3200} height={height} alt=""
                sizes="(max-width:755px) 91vw, (max-width:1600px) 44vw, 760px" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
